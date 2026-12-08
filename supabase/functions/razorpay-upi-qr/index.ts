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
    const rzpKeyId = Deno.env.get("RAZORPAY_KEY_ID") || "";
    const rzpKeySecret = Deno.env.get("RAZORPAY_KEY_SECRET") || "";

    if (!rzpKeyId || !rzpKeySecret) {
      return json({
        success: false,
        configured: false,
        message: "RAZORPAY_KEY_ID এবং RAZORPAY_KEY_SECRET এখনো Supabase Edge Function Secrets-এ সেট করা হয়নি।"
      }, 200);
    }

    const authHeader = "Basic " + btoa(`${rzpKeyId}:${rzpKeySecret}`);
    const rzpHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "Authorization": authHeader,
    };

    const body = await req.json().catch(() => ({}));
    const action = clean(body?.action, 40);

    if (action === "create_qr") {
      const amountRupees = Math.max(1, Number(body?.amount) || 1);
      const amountPaise = Math.round(amountRupees * 100);
      const orderRef = clean(body?.order_id, 40).replace(/[^A-Za-z0-9_-]/g, "") || ("RZP_" + Date.now());
      const customerName = clean(body?.customer_name, 100) || "Customer";
      const note = clean(body?.note, 120) || "Anowar Creation Service";

      // Create Razorpay Order for checkout/intent reference
      const orderResp = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: rzpHeaders,
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: orderRef,
          notes: {
            service_note: note,
            customer_name: customerName,
            portal_order_id: orderRef,
          },
        }),
      });
      const orderJson = await orderResp.json().catch(() => ({}));
      if (!orderResp.ok || !orderJson?.id) {
        return json({
          success: false,
          message: orderJson?.error?.description || "Razorpay Order তৈরি করা যায়নি।",
        }, 200);
      }

      // Create single-use Dynamic UPI QR locked to exact amount
      const closeByUnix = Math.floor(Date.now() / 1000) + 600; // 10 minutes validity
      const qrResp = await fetch("https://api.razorpay.com/v1/payments/qr_codes", {
        method: "POST",
        headers: rzpHeaders,
        body: JSON.stringify({
          type: "upi_qr",
          name: "Anowar Creation",
          usage: "single_use",
          fixed_amount: true,
          payment_amount: amountPaise,
          description: `${note} (${orderRef})`,
          close_by: closeByUnix,
          notes: {
            portal_order_id: orderRef,
            razorpay_order_id: orderJson.id,
            customer_name: customerName,
          },
        }),
      });
      const qrJson = await qrResp.json().catch(() => ({}));

      return json({
        success: true,
        key_id: rzpKeyId,
        order_id: orderRef,
        razorpay_order_id: orderJson.id,
        qr_id: qrJson?.id || "",
        qr_image_url: qrJson?.image_url || "",
        amount_rupees: amountRupees,
        amount_paise: amountPaise,
      });
    }

    if (action === "verify_status") {
      const orderRef = clean(body?.order_id, 50).replace(/[^A-Za-z0-9_-]/g, "");
      const rzpOrderId = clean(body?.razorpay_order_id, 60);
      const qrId = clean(body?.qr_id, 60);

      let paid = false;
      let paymentId = "";

      if (rzpOrderId) {
        const pResp = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(rzpOrderId)}/payments`, {
          method: "GET",
          headers: rzpHeaders,
        });
        const pJson = await pResp.json().catch(() => ({}));
        const items = Array.isArray(pJson?.items) ? pJson.items : [];
        const hit = items.find((it: { status?: string; captured?: boolean; id?: string }) =>
          it?.status === "captured" || it?.captured === true
        );
        if (hit) {
          paid = true;
          paymentId = String(hit.id || "");
        }
      }

      if (!paid && qrId) {
        const qResp = await fetch(`https://api.razorpay.com/v1/payments/qr_codes/${encodeURIComponent(qrId)}/payments`, {
          method: "GET",
          headers: rzpHeaders,
        });
        const qJson = await qResp.json().catch(() => ({}));
        const qItems = Array.isArray(qJson?.items) ? qJson.items : [];
        const qHit = qItems.find((it: { status?: string; captured?: boolean; id?: string }) =>
          it?.status === "captured" || it?.captured === true
        );
        if (qHit) {
          paid = true;
          paymentId = String(qHit.id || "");
        }
      }

      if (paid && orderRef && supabaseUrl && serviceKey) {
        const adminDb = createClient(supabaseUrl, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        await adminDb
          .from("orders")
          .update({
            status: `Payment Verified (Razorpay ${paymentId || "UPI"})`,
          })
          .eq("order_id", orderRef)
          .catch(() => {});
      }

      return json({
        success: true,
        paid,
        payment_id: paymentId,
      });
    }

    return json({ success: false, message: "Invalid action." }, 400);
  } catch (err) {
    return json({ success: false, message: String(err?.message || err) }, 500);
  }
});
