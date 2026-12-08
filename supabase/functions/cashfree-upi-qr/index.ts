import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });

const clean = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ success: false, message: "Method not allowed." }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const cfAppId = Deno.env.get("CASHFREE_APP_ID") || "";
    const cfSecret = Deno.env.get("CASHFREE_SECRET_KEY") || "";
    const cfEnv = (Deno.env.get("CASHFREE_ENV") || "production").toLowerCase();

    if (!cfAppId || !cfSecret) {
      return json({
        success: false,
        configured: false,
        message: "CASHFREE_APP_ID এবং CASHFREE_SECRET_KEY এখনো Supabase Edge Function Secrets-এ সেট করা হয়নি।"
      }, 200);
    }

    const baseUrl = cfEnv === "sandbox"
      ? "https://sandbox.cashfree.com/pg"
      : "https://api.cashfree.com/pg";

    const cfHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "x-client-id": cfAppId,
      "x-client-secret": cfSecret,
      "x-api-version": "2023-08-01",
    };

    const body = await req.json().catch(() => ({}));
    const action = clean(body?.action, 40);

    if (action === "create_qr") {
      const amount = Math.max(1, Number(body?.amount) || 1);
      const orderId = clean(body?.order_id, 45).replace(/[^A-Za-z0-9_-]/g, "") || ("CF_" + Date.now());
      const customerName = clean(body?.customer_name, 100) || "Customer";
      const customerPhone = clean(body?.customer_phone, 20).replace(/[^0-9]/g, "").slice(-10) || "9999999999";
      const customerEmail = clean(body?.customer_email, 120) || "customer@anowarcreation.in";
      const note = clean(body?.note, 120) || "Anowar Creation Service";

      const orderResp = await fetch(`${baseUrl}/orders`, {
        method: "POST",
        headers: cfHeaders,
        body: JSON.stringify({
          order_id: orderId,
          order_amount: amount,
          order_currency: "INR",
          order_note: note,
          customer_details: {
            customer_id: "CUST_" + orderId.slice(-12),
            customer_name: customerName,
            customer_phone: customerPhone,
            customer_email: customerEmail,
          },
        }),
      });
      const orderJson = await orderResp.json().catch(() => ({}));
      if (!orderResp.ok || !orderJson?.payment_session_id) {
        return json({
          success: false,
          message: orderJson?.message || "Cashfree Order তৈরি করা যায়নি।",
          raw: orderJson,
        }, 200);
      }

      const payResp = await fetch(`${baseUrl}/orders/sessions`, {
        method: "POST",
        headers: cfHeaders,
        body: JSON.stringify({
          payment_session_id: orderJson.payment_session_id,
          payment_method: {
            upi: {
              channel: "qrcode",
            },
          },
        }),
      });
      const payJson = await payResp.json().catch(() => ({}));
      const qrCodeData = payJson?.data?.payload?.qrcode || payJson?.data?.url || "";
      const upiIntentUrl = payJson?.data?.payload?.url || "";

      return json({
        success: true,
        cf_order_id: orderJson.cf_order_id || orderId,
        order_id: orderId,
        amount,
        qr_code: qrCodeData,
        upi_intent_url: upiIntentUrl,
        payment_session_id: orderJson.payment_session_id,
      });
    }

    if (action === "verify_status") {
      const orderId = clean(body?.order_id, 60).replace(/[^A-Za-z0-9_-]/g, "");
      if (!orderId) return json({ success: false, message: "Order ID প্রয়োজন।" }, 400);

      const stResp = await fetch(`${baseUrl}/orders/${encodeURIComponent(orderId)}`, {
        method: "GET",
        headers: cfHeaders,
      });
      const stJson = await stResp.json().catch(() => ({}));
      const status = String(stJson?.order_status || "").toUpperCase();
      const isPaid = status === "PAID";

      if (isPaid && supabaseUrl && serviceKey) {
        const adminDb = createClient(supabaseUrl, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        await adminDb
          .from("orders")
          .update({ status: "Payment Verified (Cashfree UPI QR)" })
          .eq("order_id", orderId)
          .catch(() => {});
      }

      return json({
        success: true,
        paid: isPaid,
        order_status: status || "PENDING",
        cf_order_id: stJson?.cf_order_id || "",
      });
    }

    return json({ success: false, message: "Invalid action." }, 400);
  } catch (err) {
    return json({ success: false, message: String(err?.message || err) }, 500);
  }
});
