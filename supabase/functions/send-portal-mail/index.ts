import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const ADMIN_EMAIL = "anowarali2707@outlook.com";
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

const clean = (v: unknown, max = 5000) => String(v ?? "").trim().slice(0, max);
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));

async function deliverSingleEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  resendKey?: string;
  fromAddress: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { to, subject, text, html, replyTo, resendKey, fromAddress } = params;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return { ok: false, error: "Invalid recipient email" };
  }

  // Primary provider: Resend API (works out-of-the-box in Supabase Edge Functions)
  if (resendKey) {
    try {
      const payload: Record<string, unknown> = {
        from: fromAddress,
        to: [to],
        subject,
        text,
        html,
      };
      if (replyTo) payload.reply_to = replyTo;

      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (resp.ok) return { ok: true };
      const errJson = await resp.json().catch(() => ({}));
      return { ok: false, error: clean(errJson?.message || errJson?.error || `HTTP ${resp.status}`, 300) };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  return { ok: false, error: "RESEND_API_KEY secret is not configured in Supabase Edge Functions." };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ success: false, message: "Method not allowed." }, 405);

  try {
    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) return json({ success: false, message: "Authentication token missing." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const resendKey = Deno.env.get("RESEND_API_KEY") || "";
    const fromAddress = Deno.env.get("CONTACT_FROM_EMAIL") || "Anowar Creation <onboarding@resend.dev>";

    if (!supabaseUrl || !anonKey || !serviceKey) {
      return json({ success: false, message: "Supabase environment secrets missing on server." }, 503);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: authErr } = await authClient.auth.getUser(token);
    const caller = userData?.user;
    if (authErr || !caller) {
      return json({ success: false, message: "Invalid or expired session." }, 401);
    }

    const body = await request.json().catch(() => ({}));
    const action = clean(body?.action, 50);
    const callerEmail = String(caller.email || "").toLowerCase();
    const isAdmin = callerEmail === ADMIN_EMAIL;

    const adminDb = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 1. NEW ORDER ALERT TO ADMIN (+ optional customer confirmation)
    if (action === "order_alert") {
      const orderId = clean(body?.order_id, 60);
      const serviceName = clean(body?.service, 160);
      const customerName = clean(body?.customer_name, 140);
      const phone = clean(body?.phone, 40);
      const amount = Number(body?.amount) || 0;
      const paymentMethod = clean(body?.payment_method, 60);
      const requirement = clean(body?.requirement, 3000);

      if (!resendKey) {
        return json({
          success: false,
          queued_fallback: true,
          message: "Order saved in database. Configure RESEND_API_KEY in Supabase Edge Function secrets for instant Gmail/email alerts.",
        });
      }

      const subj = `🛒 New Order [${orderId}] — ${serviceName} (${customerName})`;
      const plain = [
        `New Order Received on Anowar Creation`,
        `Order ID: ${orderId}`,
        `Service: ${serviceName}`,
        `Customer: ${customerName}`,
        `Customer Email: ${callerEmail}`,
        `Phone: ${phone}`,
        `Amount: ₹${amount} (${paymentMethod})`,
        `Details: ${requirement}`,
      ].join("\n");

      const html = `
        <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:20px;border:1px solid #dbeafe;border-radius:12px;background:#f8fafc;color:#0f172a">
          <div style="font-size:12px;font-weight:800;color:#2563eb;letter-spacing:1px">ANOWAR CREATION · NEW ORDER ALERT</div>
          <h2 style="margin:6px 0 14px">${esc(serviceName)}</h2>
          <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden">
            <tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0"><b>Order ID</b></td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${esc(orderId)}</td></tr>
            <tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0"><b>Customer</b></td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${esc(customerName)} (${esc(phone)})</td></tr>
            <tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0"><b>Account Email</b></td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">${esc(callerEmail)}</td></tr>
            <tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0"><b>Amount / Pay</b></td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0">₹${amount} (${esc(paymentMethod)})</td></tr>
            <tr><td style="padding:8px 12px"><b>Details</b></td><td style="padding:8px 12px;white-space:pre-wrap">${esc(requirement)}</td></tr>
          </table>
        </div>
      `;

      const res = await deliverSingleEmail({
        to: ADMIN_EMAIL,
        subject: subj,
        text: plain,
        html,
        replyTo: callerEmail || undefined,
        resendKey,
        fromAddress,
      });

      return json({
        success: res.ok,
        message: res.ok ? "Order email notification sent to Admin." : (res.error || "Could not send email."),
      });
    }

    // Remaining actions require Admin privileges
    if (!isAdmin) {
      return json({ success: false, message: "Admin authorization required." }, 403);
    }

    if (!resendKey) {
      return json({
        success: false,
        message: "Email plugin needs RESEND_API_KEY set in Supabase Dashboard → Edge Functions → Secrets.",
      }, 503);
    }

    // 2. DIRECT QUERY REPLY EMAIL TO CUSTOMER
    if (action === "query_reply") {
      const toEmail = clean(body?.to_email, 200).toLowerCase();
      const subject = clean(body?.subject, 200) || "Update from Anowar Creation";
      const messageBody = clean(body?.message, 4000);
      if (!toEmail || !messageBody) {
        return json({ success: false, message: "Recipient email and message are required." }, 400);
      }

      const plain = `${messageBody}\n\n— Anowar Creation Support (${ADMIN_EMAIL})`;
      const html = `
        <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:22px;color:#0f172a">
          <div style="font-size:11px;font-weight:800;color:#2563eb;letter-spacing:1.2px">ANOWAR CREATION · SUPPORT &amp; QUERY RESPONSE</div>
          <h2 style="margin:6px 0 14px">${esc(subject)}</h2>
          <div style="padding:16px;border-radius:10px;background:#f1f5f9;line-height:1.65;white-space:pre-wrap">${esc(messageBody)}</div>
          <p style="margin-top:18px;font-size:12px;color:#64748b">Sent by Anowar Creation · Contact: anowarali0499@gmail.com</p>
        </div>
      `;

      const res = await deliverSingleEmail({
        to: toEmail,
        subject: `[Anowar Creation] ${subject}`,
        text: plain,
        html,
        replyTo: ADMIN_EMAIL,
        resendKey,
        fromAddress,
      });

      return json({
        success: res.ok,
        message: res.ok ? `Email sent to ${toEmail}` : (res.error || "Failed to send email."),
      });
    }

    // 3. BROADCAST UPDATE TO SUBSCRIBERS / ALL MEMBERS / EVERYONE
    if (action === "broadcast") {
      const target = clean(body?.target, 40); // all_subscribers | specific_subscribers | all_members | everyone
      const subject = clean(body?.subject, 200) || "Important Update from Anowar Creation";
      const messageBody = clean(body?.message, 5000);
      const selectedEmails: string[] = Array.isArray(body?.emails) ? body.emails : [];

      if (!messageBody) {
        return json({ success: false, message: "Update message cannot be empty." }, 400);
      }

      let recipients: string[] = [];

      if (target === "specific_subscribers") {
        recipients = selectedEmails.map((e) => clean(e, 200).toLowerCase());
      } else {
        if (target === "all_subscribers" || target === "everyone") {
          const { data: subs } = await adminDb.from("email_subscribers").select("email").eq("is_active", true);
          (subs || []).forEach((r: { email?: string }) => {
            if (r?.email) recipients.push(clean(r.email, 200).toLowerCase());
          });
        }
        if (target === "all_members" || target === "everyone") {
          const { data: profs } = await adminDb.from("profiles").select("email");
          (profs || []).forEach((r: { email?: string }) => {
            if (r?.email) recipients.push(clean(r.email, 200).toLowerCase());
          });
        }
      }

      recipients = [...new Set(recipients.filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)))];

      if (!recipients.length) {
        return json({ success: false, message: "No valid recipient emails found for this selection." }, 400);
      }

      const plain = `${messageBody}\n\n— Anowar Creation Digital Service Portal`;
      const html = `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:24px;color:#0f172a">
          <div style="font-size:11px;font-weight:800;color:#2563eb;letter-spacing:1.4px">ANOWAR CREATION · PORTAL UPDATE</div>
          <h1 style="font-size:22px;margin:8px 0 14px">${esc(subject)}</h1>
          <div style="padding:18px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;line-height:1.7;white-space:pre-wrap">${esc(messageBody)}</div>
          <hr style="margin:22px 0;border:0;border-top:1px solid #e2e8f0">
          <p style="font-size:12px;color:#64748b">You received this update from Anowar Creation.</p>
        </div>
      `;

      let sent = 0;
      let failed = 0;
      for (let i = 0; i < recipients.length; i += 5) {
        const batch = recipients.slice(i, i + 5);
        const results = await Promise.all(
          batch.map((email) =>
            deliverSingleEmail({
              to: email,
              subject: `[Anowar Creation] ${subject}`,
              text: plain,
              html,
              replyTo: ADMIN_EMAIL,
              resendKey,
              fromAddress,
            })
          )
        );
        results.forEach((r) => {
          if (r.ok) sent += 1;
          else failed += 1;
        });
      }

      return json({
        success: sent > 0 || failed === 0,
        sent,
        failed,
        total: recipients.length,
        message: `Broadcast complete: ${sent} sent, ${failed} failed (out of ${recipients.length}).`,
      });
    }

    return json({ success: false, message: "Unknown action." }, 400);
  } catch (err) {
    console.error("send-portal-mail error:", err);
    return json({ success: false, message: "Internal mail error." }, 500);
  }
});
