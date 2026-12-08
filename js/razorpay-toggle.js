(function () {
  const STORAGE_KEY = 'ac_razorpay_auto_qr_enabled';

  window.isRazorpayAutoQrEnabled = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return true; // Default ON once configured; Admin can toggle ON/OFF anytime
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
    applyCheckoutVisibility();
  };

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

  function applyCheckoutVisibility() {
    const active = window.isRazorpayAutoQrEnabled();
    const wrap = document.getElementById('acRazorpayCheckoutSection');
    if (wrap) {
      wrap.style.display = active ? 'block' : 'none';
    }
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
        <div style="font-weight:800;font-size:0.92rem;color:#e2e8f0;">⚡ Razorpay Dynamic UPI QR & Auto-Verify</div>
        <div style="font-size:0.78rem;color:#94a3b8;">আগের পেমেন্ট পদ্ধতি অপরিবর্তিত রেখে Razorpay অটো QR অপশনটি ON/OFF করুন</div>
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

  function mountCheckoutSection() {
    if (!window.location.pathname.includes('upi-checkout')) return;
    if (document.getElementById('acRazorpayCheckoutSection')) {
      applyCheckoutVisibility();
      return;
    }
    const host =
      document.querySelector('.checkout-card, .payment-box, .container, main') ||
      document.body;

    const sec = document.createElement('div');
    sec.id = 'acRazorpayCheckoutSection';
    sec.style.cssText = 'margin-top:16px;';
    sec.innerHTML = `
      <div style="padding:14px;border-radius:14px;background:rgba(15,23,42,0.85);border:1px solid rgba(56,189,248,0.35);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong style="font-size:0.88rem;color:#67e8f9;">⚡ Razorpay Auto UPI QR / UPI App</strong>
          <button type="button" class="btn btn-primary btn-sm" id="acTriggerRazorpayBtn">Generate Auto QR</button>
        </div>
        <div id="rzpPaymentBox" style="display:none;margin-top:10px;"></div>
      </div>
    `;
    host.appendChild(sec);

    const btn = document.getElementById('acTriggerRazorpayBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        const amtInput = document.querySelector('input[name="amount"], #amount, #payAmount');
        const amt = amtInput ? Number(amtInput.value) || 1 : (Number(new URLSearchParams(window.location.search).get('amount')) || 1);
        if (typeof window.acStartRazorpayPayment === 'function') {
          window.acStartRazorpayPayment(amt, 'Customer', '9999999999', 'customer@anowarcreation.in', 'Anowar Creation');
        }
      });
    }
    applyCheckoutVisibility();
  }

  document.addEventListener('DOMContentLoaded', function () {
    mountAdminToggleCard();
    mountCheckoutSection();
  });
})();
