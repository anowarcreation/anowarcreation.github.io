(function () {
  const STORAGE_KEY = 'ac_razorpay_auto_qr_enabled';

  window.isRazorpayAutoQrEnabled = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return true;
      return raw === 'true';
    } catch (_) {
      return true;
    }
  };

  window.setRazorpayAutoQrEnabled = function (enabled) {
    const val = Boolean(enabled);
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch (_) {}
    if (window.supabaseClient?.from) {
      window.supabaseClient
        .from('site_settings')
        .upsert({ setting_key: 'razorpay_auto_qr_enabled', setting_value: String(val) }, { onConflict: 'setting_key' })
        .then(() => {})
        .catch(() => {});
    }
    renderAdminSwitchState();
    applyRazorpayVisibility();
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function detectAmount() {
    const candidates = [
      document.querySelector('input[name="amount"]'),
      document.querySelector('input[name="service_charge"]'),
      document.querySelector('#amount, #payAmount, #serviceCharge, #orderAmount'),
    ];
    for (const el of candidates) {
      if (el && el.value) {
        const n = parseFloat(String(el.value).replace(/[^0-9.]/g, ''));
        if (n > 0) return n;
      }
    }
    const qAmt = parseFloat(new URLSearchParams(window.location.search).get('amount') || '');
    if (qAmt > 0) return qAmt;

    const bodyText = document.body ? document.body.innerText : '';
    const m = bodyText.match(/(?:₹|INR\s*)([0-9]+(?:\.[0-9]{1,2})?)/i);
    if (m && parseFloat(m[1]) > 0) return parseFloat(m[1]);
    return 1;
  }

  function ensureRazorpaySdk(cb) {
    if (window.Razorpay) {
      cb();
      return;
    }
    const existing = document.getElementById('acRazorpayCheckoutSdk');
    if (existing) {
      existing.addEventListener('load', cb, { once: true });
      return;
    }
    const s = document.createElement('script');
    s.id = 'acRazorpayCheckoutSdk';
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = cb;
    document.head.appendChild(s);
  }

  let pollTimer = null;
  let activeSession = null;

  window.acLaunchRazorpayViaUpiApp = async function (hostBox) {
    if (!window.isRazorpayAutoQrEnabled()) return;
    ensureRazorpaySdk(() => {});

    const amountRupees = detectAmount();
    const orderId = 'RZP-' + Date.now() + '-' + Math.floor(100 + Math.random() * 899);

    const targetBox = hostBox || document.getElementById('acRazorpayLiveBox');
    if (targetBox) {
      targetBox.style.display = 'block';
      targetBox.innerHTML = '<div style="padding:10px 12px;border-radius:10px;background:rgba(14,165,233,0.14);border:1px solid rgba(56,189,248,0.35);font-size:0.82rem;color:#e0f2fe;">⏳ Razorpay Dynamic UPI QR & UPI App তৈরি হচ্ছে...</div>';
    }

    if (!window.supabaseClient?.functions) {
      if (targetBox) {
        targetBox.innerHTML = '<div style="padding:10px;border-radius:10px;background:rgba(239,68,68,0.14);color:#fca5a5;font-size:0.82rem;">Supabase Functions যুক্ত নেই।</div>';
      }
      return;
    }

    const { data, error } = await supabaseClient.functions.invoke('razorpay-upi-qr', {
      body: {
        action: 'create_qr',
        order_id: orderId,
        amount: amountRupees,
        customer_name: 'Customer',
        customer_phone: '9999999999',
        customer_email: 'customer@anowarcreation.in',
        note: 'Anowar Creation Via UPI App'
      }
    });

    if (error || !data?.success) {
      const msg = data?.message || error?.message || 'Razorpay API রেসপন্স পাওয়া যায়নি।';
      if (targetBox) {
        targetBox.innerHTML = `<div style="padding:10px 12px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.4);color:#fde68a;font-size:0.82rem;">${esc(msg)}</div>`;
      }
      return;
    }

    activeSession = data;

    if (targetBox) {
      const qrImg = data.qr_image_url
        ? `<img src="${esc(data.qr_image_url)}" alt="Razorpay Dynamic QR" style="width:176px;height:176px;border-radius:12px;background:#fff;padding:6px;margin:0 auto 10px;display:block;">`
        : '';
      targetBox.innerHTML = `
        <div style="padding:14px;border-radius:14px;background:rgba(7,15,34,0.95);border:1.5px solid rgba(56,189,248,0.45);text-align:center;">
          <div style="font-size:0.82rem;font-weight:800;color:#67e8f9;margin-bottom:8px;">⚡ Razorpay Auto UPI (₹${esc(data.amount_rupees)})</div>
          ${qrImg}
          <button type="button" onclick="window.acOpenRazorpayPopupNow()" style="padding:8px 14px;border-radius:10px;border:0;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-weight:700;font-size:0.82rem;cursor:pointer;margin-bottom:8px;">📱 Open UPI App / Razorpay</button>
          <div id="acRzpVerifyLabel" style="font-size:0.8rem;color:#fde68a;font-weight:700;">🔄 পেমেন্টের অপেক্ষায় (অটো-ভেরিফিকেশন চালু আছে)...</div>
          <div style="font-size:0.72rem;color:#94a3b8;margin-top:4px;">Order: ${esc(orderId)}</div>
        </div>
      `;
    }

    window.acOpenRazorpayPopupNow();

    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(async () => {
      const { data: st } = await supabaseClient.functions.invoke('razorpay-upi-qr', {
        body: {
          action: 'verify_status',
          order_id: activeSession.order_id,
          razorpay_order_id: activeSession.razorpay_order_id,
          qr_id: activeSession.qr_id
        }
      });
      if (st?.paid) {
        clearInterval(pollTimer);
        const lbl = document.getElementById('acRzpVerifyLabel');
        if (lbl) {
          lbl.style.color = '#6ee7b7';
          lbl.textContent = '✅ পেমেন্ট সফলভাবে অটো-ভেরিফাই হয়েছে!';
        }
      }
    }, 4000);
  };

  window.acOpenRazorpayPopupNow = function () {
    if (!activeSession) return;
    ensureRazorpaySdk(() => {
      if (!window.Razorpay) return;
      const rzp = new window.Razorpay({
        key: activeSession.key_id,
        amount: activeSession.amount_paise,
        currency: 'INR',
        name: 'Anowar Creation',
        description: activeSession.order_id,
        order_id: activeSession.razorpay_order_id,
        method: { upi: true, card: false, netbanking: false, wallet: false },
        handler: function (resp) {
          const lbl = document.getElementById('acRzpVerifyLabel');
          if (lbl) {
            lbl.style.color = '#6ee7b7';
            lbl.textContent = '✅ পেমেন্ট সফল! ID: ' + (resp?.razorpay_payment_id || '');
          }
        }
      });
      rzp.open();
    });
  };

  function attachToViaUpiElements() {
    if (!document.body) return;
    const allEls = Array.from(document.querySelectorAll('button, a, label, div, span'));
    for (const el of allEls) {
      if (el.dataset.acRzpBound === '1') continue;
      const txt = (el.textContent || '').trim().toLowerCase();
      if (txt === 'via upi app' || txt.includes('via upi app')) {
        el.dataset.acRzpBound = '1';
        el.addEventListener('click', function () {
          if (!window.isRazorpayAutoQrEnabled()) return;
          const parentBox =
            el.closest('.payment-card, .payment-option, .modal, form, section, div') ||
            document.body;
          let liveBox = parentBox.querySelector('.ac-via-upi-rzp-box');
          if (!liveBox) {
            liveBox = document.createElement('div');
            liveBox.className = 'ac-via-upi-rzp-box ac-rzp-controlled';
            liveBox.style.marginTop = '10px';
            parentBox.appendChild(liveBox);
          }
          window.acLaunchRazorpayViaUpiApp(liveBox);
        });
      }
    }
  }

  function renderAdminSwitchState() {
    const chk = document.getElementById('acRazorpayToggleInput');
    const badge = document.getElementById('acRazorpayToggleStatus');
    const active = window.isRazorpayAutoQrEnabled();
    if (chk) chk.checked = active;
    if (badge) {
      badge.textContent = active ? 'ON (সক্রিয়)' : 'OFF (বন্ধ)';
      badge.style.color = active ? '#6ee7b7' : '#fca5a5';
    }
  }

  function applyRazorpayVisibility() {
    const active = window.isRazorpayAutoQrEnabled();
    document.querySelectorAll('.ac-rzp-controlled').forEach((node) => {
      node.style.display = active ? '' : 'none';
    });
  }

  function mountAdminToggleCard() {
    if (!window.location.pathname.includes('/pages/admin')) return;
    if (document.getElementById('acRazorpayAdminCard')) {
      renderAdminSwitchState();
      return;
    }
    const target =
      document.querySelector('[data-payment-settings]') ||
      document.querySelector('#paymentSettings') ||
      document.querySelector('main') ||
      document.body;

    const card = document.createElement('div');
    card.id = 'acRazorpayAdminCard';
    card.style.cssText =
      'margin:14px 0;padding:14px 16px;border-radius:14px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.35);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;';
    card.innerHTML = `
      <div>
        <div style="font-weight:800;font-size:0.92rem;color:#e2e8f0;">⚡ Razorpay Auto UPI QR & Via UPI App</div>
        <div style="font-size:0.78rem;color:#94a3b8;">আগের পেমেন্ট ব্যবস্থা অপরিবর্তিত রেখে Via UPI App-এর সাথে Razorpay অটো QR চালু/বন্ধ করুন</div>
      </div>
      <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-weight:700;font-size:0.84rem;">
        <input id="acRazorpayToggleInput" type="checkbox" style="width:18px;height:18px;cursor:pointer;">
        <span id="acRazorpayToggleStatus"></span>
      </label>
    `;
    target.prepend(card);
    const inp = document.getElementById('acRazorpayToggleInput');
    if (inp) {
      inp.addEventListener('change', (e) => window.setRazorpayAutoQrEnabled(e.target.checked));
    }
    renderAdminSwitchState();
  }

  function initAll() {
    mountAdminToggleCard();
    attachToViaUpiElements();
    applyRazorpayVisibility();
  }

  document.addEventListener('DOMContentLoaded', initAll);
  const obs = new MutationObserver(() => {
    attachToViaUpiElements();
    applyRazorpayVisibility();
  });
  if (document.documentElement) {
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
