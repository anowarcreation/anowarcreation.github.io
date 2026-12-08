(function () {
  if (window.__AC_RZP_V44_LOADED__) return;
  window.__AC_RZP_V44_LOADED__ = true;

  const RAZORPAY_ENABLED_KEY = 'ac_razorpay_enabled';
  const METHOD_STATES_KEY = 'ac_payment_methods_state';

  function loadMethodStates() {
    try {
      const raw = localStorage.getItem(METHOD_STATES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveMethodStates(st) {
    try {
      localStorage.setItem(METHOD_STATES_KEY, JSON.stringify(st));
    } catch (_) {}
    if (window.supabaseClient?.from) {
      window.supabaseClient
        .from('site_settings')
        .upsert({ setting_key: 'payment_methods_state', setting_value: JSON.stringify(st) }, { onConflict: 'setting_key' })
        .then(() => {})
        .catch(() => {});
    }
  }

  window.isRazorpayEnabled = function () {
    try {
      const raw = localStorage.getItem(RAZORPAY_ENABLED_KEY);
      if (raw === null) return true;
      return raw === 'true';
    } catch (_) {
      return true;
    }
  };

  window.setRazorpayEnabled = function (enabled) {
    const val = Boolean(enabled);
    try {
      localStorage.setItem(RAZORPAY_ENABLED_KEY, String(val));
    } catch (_) {}
    if (window.supabaseClient?.from) {
      window.supabaseClient
        .from('site_settings')
        .upsert({ setting_key: 'razorpay_enabled', setting_value: String(val) }, { onConflict: 'setting_key' })
        .then(() => {})
        .catch(() => {});
    }
    renderAdminControls();
    applyPaymentRules();
  };

  window.setPaymentMethodEnabled = function (methodKey, enabled) {
    const st = loadMethodStates();
    st[methodKey] = Boolean(enabled);
    saveMethodStates(st);
    renderAdminControls();
    applyPaymentRules();
  };

  window.isPaymentMethodEnabled = function (methodKey) {
    const st = loadMethodStates();
    if (Object.prototype.hasOwnProperty.call(st, methodKey)) {
      return Boolean(st[methodKey]);
    }
    return true;
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // 1) Completely remove/hide "Via UPI App" elements
  function removeViaUpiAppCompletely() {
    if (!document.body) return;
    const candidates = Array.from(document.querySelectorAll('button, a, label, div, span, li, input[type="radio"]'));
    for (const el of candidates) {
      if (el.closest('#acRazorpayOptionCard') || el.closest('#acPaymentControlPanel')) continue;
      const txt = (el.textContent || '').trim().toLowerCase();
      const val = (el.value || '').trim().toLowerCase();
      const idOrName = ((el.id || '') + ' ' + (el.name || '') + ' ' + (el.className || '')).toLowerCase();
      const isViaUpi =
        txt === 'via upi app' ||
        txt.includes('via upi app') ||
        val.includes('via_upi') ||
        val.includes('via upi') ||
        idOrName.includes('via-upi') ||
        idOrName.includes('via_upi');

      if (isViaUpi) {
        const container = el.closest('.payment-option, .payment-method-item, .pay-option, li, label') || el;
        container.style.display = 'none';
        container.setAttribute('aria-hidden', 'true');
      }
    }
  }

  // 2) Enforce OFF state: if a payment method (like "Via QR" or other options) is OFF,
  //    show "Unavailable" and hide its QR / other payment inputs/boxes completely.
  function applyOffPaymentMethodRules() {
    if (!document.body) return;
    const st = loadMethodStates();
    const knownKeys = Object.keys(st);

    const blocks = Array.from(document.querySelectorAll('.payment-option, .payment-method-item, .pay-option, [data-payment-method]'));
    for (const blk of blocks) {
      if (blk.dataset.acRazorpayOption === '1') continue;
      const rawLabel = (blk.getAttribute('data-payment-method') || blk.textContent || '').trim().toLowerCase();
      let matchedKey = '';
      for (const k of knownKeys) {
        if (rawLabel.includes(k.toLowerCase())) {
          matchedKey = k;
          break;
        }
      }
      if (!matchedKey && (rawLabel.includes('via qr') || rawLabel.includes('scan qr') || rawLabel === 'qr')) {
        matchedKey = 'via_qr';
      }
      if (!matchedKey && (rawLabel.includes('other') || rawLabel.includes('manual') || rawLabel.includes('bank'))) {
        matchedKey = 'other_payment';
      }

      if (matchedKey && window.isPaymentMethodEnabled(matchedKey) === false) {
        blk.classList.add('ac-method-unavailable');
        blk.querySelectorAll('input, button, select, textarea').forEach((inp) => {
          inp.disabled = true;
        });
        blk.querySelectorAll('img, canvas, svg, .qr-box, .qr-container, .qr-code, [id*="qr"], [class*="qr"], [id*="utr"], [class*="utr"]').forEach((media) => {
          media.style.display = 'none';
        });
        let badge = blk.querySelector('.ac-unavailable-badge');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'ac-unavailable-badge';
          badge.style.cssText =
            'display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:rgba(239,68,68,0.18);border:1px solid rgba(248,113,113,0.45);color:#fca5a5;font-size:0.74rem;font-weight:700;';
          badge.textContent = 'Unavailable';
          blk.prepend(badge);
        } else {
          badge.style.display = 'inline-block';
          badge.textContent = 'Unavailable';
        }
      } else if (matchedKey && window.isPaymentMethodEnabled(matchedKey) === true) {
        blk.classList.remove('ac-method-unavailable');
        blk.querySelectorAll('input, button, select, textarea').forEach((inp) => {
          inp.disabled = false;
        });
        const badge = blk.querySelector('.ac-unavailable-badge');
        if (badge) badge.style.display = 'none';
      }
    }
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

  // Strictly block submission unless Razorpay payment is verified PAID
  function preventPrematureSubmission(hostEl) {
    if (window.acRazorpayPaymentVerified === true) return false;
    const form = hostEl ? hostEl.closest('form') : document.querySelector('form');
    if (form && !form.dataset.acRzpGuardBound) {
      form.dataset.acRzpGuardBound = '1';
      form.addEventListener('submit', function (ev) {
        if (window.acRazorpayPaymentVerified !== true) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          const stEl = document.getElementById('acRzpStrictStatus');
          if (stEl) {
            stEl.style.color = '#fca5a5';
            stEl.textContent = '❌ পেমেন্ট সফল না হওয়া পর্যন্ত সাবমিট হবে না। QR স্ক্যান বা Razorpay পেমেন্ট সম্পন্ন করুন।';
          }
          return false;
        }
      }, true);
    }
    return true;
  }

  function triggerAutoSubmitWhenPaid(hostEl, paymentId) {
    window.acRazorpayPaymentVerified = true;
    window.acRazorpayPaymentId = paymentId || '';

    const stEl = document.getElementById('acRzpStrictStatus');
    if (stEl) {
      stEl.style.color = '#6ee7b7';
      stEl.textContent = '✅ পেমেন্ট সফলভাবে ভেরিফাই হয়েছে! অটো সাবমিট হচ্ছে...';
    }

    const form = (hostEl ? hostEl.closest('form') : null) || document.querySelector('form');
    if (form) {
      setTimeout(() => {
        if (typeof form.requestSubmit === 'function') {
          form.requestSubmit();
        } else {
          form.submit();
        }
      }, 600);
      return;
    }

    const submitBtn = document.querySelector('button[type="submit"], input[type="submit"], #submitOrderBtn, #confirmOrderBtn');
    if (submitBtn) {
      submitBtn.disabled = false;
      setTimeout(() => submitBtn.click(), 600);
    }
  }

  let pollTimer = null;
  let activeSession = null;

  window.acOpenRazorpayPaymentPage = function () {
    if (!activeSession || !activeSession.key_id) return;
    ensureRazorpaySdk(() => {
      if (!window.Razorpay) return;
      const qrBox = document.getElementById('acRazorpayQrDisplay');
      const rzp = new window.Razorpay({
        key: activeSession.key_id,
        amount: activeSession.amount_paise,
        currency: 'INR',
        name: 'Anowar Creation',
        description: activeSession.order_id,
        order_id: activeSession.razorpay_order_id,
        method: {
          upi: true,
          card: true,
          netbanking: true,
          wallet: false,
        },
        handler: function (resp) {
          if (pollTimer) clearInterval(pollTimer);
          triggerAutoSubmitWhenPaid(qrBox, resp?.razorpay_payment_id || '');
        },
      });
      rzp.open();
    });
  };

  window.acStartRazorpayPaymentFlow = async function () {
    if (!window.isRazorpayEnabled()) return;
    window.acRazorpayPaymentVerified = false;
    ensureRazorpaySdk(() => {});

    const qrBox = document.getElementById('acRazorpayQrDisplay');
    const stEl = document.getElementById('acRzpStrictStatus');
    if (!qrBox) return;

    const amountRupees = detectAmount();
    const orderId = 'RZP-' + Date.now() + '-' + Math.floor(100 + Math.random() * 899);

    qrBox.style.display = 'block';
    qrBox.innerHTML = '<div style="padding:10px;border-radius:10px;background:rgba(14,165,233,0.14);color:#e0f2fe;font-size:0.82rem;">⏳ Razorpay QR ও পেমেন্ট অপশন তৈরি হচ্ছে...</div>';
    if (stEl) {
      stEl.style.color = '#fde68a';
      stEl.textContent = '⏳ পেমেন্ট সফল হলেই অটো সাবমিট হবে; পেমেন্ট না হলে সাবমিট হবে না।';
    }

    preventPrematureSubmission(qrBox);

    if (!window.supabaseClient?.functions) {
      qrBox.innerHTML = '<div style="padding:10px;border-radius:10px;background:rgba(239,68,68,0.14);color:#fca5a5;font-size:0.82rem;">Supabase Functions যুক্ত নেই।</div>';
      return;
    }

    const { data, error } = await supabaseClient.functions.invoke('razorpay-upi-qr', {
      body: {
        action: 'create_qr',
        order_id: orderId,
        amount: amountRupees,
        customer_name: 'Customer',
        note: 'Anowar Creation Razorpay'
      }
    });

    if (error || !data?.success) {
      const msg = data?.message || error?.message || 'Razorpay পেমেন্ট শুরু করা যায়নি।';
      qrBox.innerHTML = `<div style="padding:10px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.4);color:#fde68a;font-size:0.82rem;">${esc(msg)}</div>`;
      return;
    }

    activeSession = data;

    const qrImgHtml = data.qr_image_url
      ? `<img src="${esc(data.qr_image_url)}" alt="Razorpay QR" style="width:186px;height:186px;border-radius:12px;background:#fff;padding:6px;margin:0 auto 10px;display:block;">`
      : '';

    qrBox.innerHTML = `
      <div style="padding:14px;border-radius:14px;background:rgba(7,15,34,0.95);border:1.5px solid rgba(56,189,248,0.45);text-align:center;">
        <div style="font-size:0.84rem;font-weight:800;color:#67e8f9;margin-bottom:8px;">Razorpay Payment (₹${esc(data.amount_rupees)})</div>
        ${qrImgHtml}
        <button type="button" onclick="window.acOpenRazorpayPaymentPage()" style="padding:9px 14px;border-radius:10px;border:0;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-weight:700;font-size:0.82rem;cursor:pointer;margin-bottom:8px;">Pay with Razorpay (UPI App / Card / Netbanking)</button>
        <div style="font-size:0.74rem;color:#94a3b8;">একটি ফোন থাকলে উপরের বাটন থেকে UPI App, Debit/Credit Card বা Netbanking দিয়ে পেমেন্ট করুন</div>
        <div style="font-size:0.72rem;color:#64748b;margin-top:4px;">Order: ${esc(orderId)}</div>
      </div>
    `;

    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(async () => {
      if (window.acRazorpayPaymentVerified === true) {
        clearInterval(pollTimer);
        return;
      }
      const { data: st } = await supabaseClient.functions.invoke('razorpay-upi-qr', {
        body: {
          action: 'verify_status',
          order_id: activeSession.order_id,
          razorpay_order_id: activeSession.razorpay_order_id,
          qr_id: activeSession.qr_id
        }
      });
      if (st?.paid === true) {
        clearInterval(pollTimer);
        triggerAutoSubmitWhenPaid(qrBox, st.payment_id || '');
      }
    }, 3500);
  };

  function isCheckoutOrPaymentPage() {
    const p = (window.location.pathname || '').toLowerCase();
    const txt = (document.body ? document.body.innerText : '').toLowerCase();
    return (
      p.includes('checkout') ||
      p.includes('order') ||
      p.includes('service') ||
      p.includes('pay') ||
      p.includes('rate') ||
      p.includes('request') ||
      txt.includes('payment') ||
      txt.includes('upi') ||
      txt.includes('qr')
    );
  }

  function mountRazorpayOptionInPaymentAreas() {
    if (!document.body || isAdminContext()) return;
    if (document.getElementById('acRazorpayOptionCard')) {
      applyPaymentRules();
      return;
    }
    if (!isCheckoutOrPaymentPage()) return;

    const host =
      document.querySelector('.payment-methods, .payment-options, .checkout-payments, .payment-box, .checkout-card, form, main') ||
      document.body;

    const card = document.createElement('div');
    card.id = 'acRazorpayOptionCard';
    card.setAttribute('data-ac-razorpay-option', '1');
    card.className = 'payment-option ac-rzp-controlled';
    card.style.cssText =
      'margin:14px 0;padding:14px;border-radius:14px;background:rgba(15,23,42,0.94);border:1.5px solid rgba(56,189,248,0.5);';
    card.innerHTML = `
      <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;flex-wrap:wrap;">
        <span style="display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:0.92rem;color:#e2e8f0;">
          <input type="radio" name="ac_payment_gateway_choice" value="razorpay_qr" id="acRazorpayRadio" style="width:18px;height:18px;cursor:pointer;">
          <span>Razorpay (QR / UPI App / Card / Netbanking)</span>
        </span>
        <span style="font-size:0.75rem;color:#6ee7b7;font-weight:700;">Auto-Verify & Auto-Submit</span>
      </label>
      <div id="acRazorpayQrDisplay" style="display:none;margin-top:12px;"></div>
      <div id="acRzpStrictStatus" style="margin-top:8px;font-size:0.78rem;color:#94a3b8;font-weight:600;"></div>
    `;

    host.appendChild(card);

    const radio = document.getElementById('acRazorpayRadio');
    if (radio) {
      radio.addEventListener('change', function () {
        if (this.checked) {
          window.acStartRazorpayPaymentFlow();
        }
      });
    }
    preventPrematureSubmission(card);
    applyPaymentRules();
  }

  function applyPaymentRules() {
    removeViaUpiAppCompletely();
    applyOffPaymentMethodRules();

    const rzpEnabled = window.isRazorpayEnabled();
    const rzpCard = document.getElementById('acRazorpayOptionCard');
    if (rzpCard) {
      rzpCard.style.display = rzpEnabled ? 'block' : 'none';
      if (!rzpEnabled) {
        const radio = document.getElementById('acRazorpayRadio');
        if (radio) radio.checked = false;
        const qrBox = document.getElementById('acRazorpayQrDisplay');
        if (qrBox) {
          qrBox.style.display = 'none';
          qrBox.innerHTML = '';
        }
      }
    }
  }

  function isAdminContext() {
    const p = (window.location.pathname || '').toLowerCase();
    const title = (document.title || '').toLowerCase();
    return p.includes('admin') || title.includes('admin');
  }

  function renderAdminControls() {
    const rzpChk = document.getElementById('acAdminRzpSwitch');
    const rzpLbl = document.getElementById('acAdminRzpLabel');
    const rzpOn = window.isRazorpayEnabled();
    if (rzpChk) rzpChk.checked = rzpOn;
    if (rzpLbl) {
      rzpLbl.textContent = rzpOn ? 'ON' : 'OFF';
      rzpLbl.style.color = rzpOn ? '#6ee7b7' : '#fca5a5';
    }

    const qrChk = document.getElementById('acAdminViaQrSwitch');
    const qrLbl = document.getElementById('acAdminViaQrLabel');
    const qrOn = window.isPaymentMethodEnabled('via_qr');
    if (qrChk) qrChk.checked = qrOn;
    if (qrLbl) {
      qrLbl.textContent = qrOn ? 'ON' : 'OFF';
      qrLbl.style.color = qrOn ? '#6ee7b7' : '#fca5a5';
    }

    const othChk = document.getElementById('acAdminOtherSwitch');
    const othLbl = document.getElementById('acAdminOtherLabel');
    const othOn = window.isPaymentMethodEnabled('other_payment');
    if (othChk) othChk.checked = othOn;
    if (othLbl) {
      othLbl.textContent = othOn ? 'ON' : 'OFF';
      othLbl.style.color = othOn ? '#6ee7b7' : '#fca5a5';
    }
  }

  function mountAdminControls() {
    if (!isAdminContext() || !document.body) return;
    if (document.getElementById('acPaymentControlPanel')) {
      renderAdminControls();
      return;
    }

    const target =
      document.querySelector('[data-payment-settings]') ||
      document.querySelector('#paymentSettings') ||
      document.querySelector('main') ||
      document.body;

    const panel = document.createElement('div');
    panel.id = 'acPaymentControlPanel';
    panel.style.cssText =
      'margin:14px 0;padding:14px 16px;border-radius:14px;background:rgba(15,23,42,0.92);border:1px solid rgba(56,189,248,0.35);display:grid;gap:10px;';
    panel.innerHTML = `
      <div style="font-weight:800;font-size:0.94rem;color:#e2e8f0;">Payment Methods Control (Razorpay & ON/OFF)</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.84rem;color:#cbd5e1;">Razorpay (QR / UPI App / Card / Netbanking)</span>
        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-weight:700;font-size:0.82rem;">
          <input id="acAdminRzpSwitch" type="checkbox">
          <span id="acAdminRzpLabel"></span>
        </label>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.84rem;color:#cbd5e1;">Via QR (OFF করলে Unavailable দেখাবে, QR লুকানো থাকবে)</span>
        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-weight:700;font-size:0.82rem;">
          <input id="acAdminViaQrSwitch" type="checkbox">
          <span id="acAdminViaQrLabel"></span>
        </label>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.84rem;color:#cbd5e1;">Other Payment Options (OFF করলে Unavailable দেখাবে)</span>
        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-weight:700;font-size:0.82rem;">
          <input id="acAdminOtherSwitch" type="checkbox">
          <span id="acAdminOtherLabel"></span>
        </label>
      </div>
    `;

    target.prepend(panel);

    document.getElementById('acAdminRzpSwitch')?.addEventListener('change', (e) => window.setRazorpayEnabled(e.target.checked));
    document.getElementById('acAdminViaQrSwitch')?.addEventListener('change', (e) => window.setPaymentMethodEnabled('via_qr', e.target.checked));
    document.getElementById('acAdminOtherSwitch')?.addEventListener('change', (e) => window.setPaymentMethodEnabled('other_payment', e.target.checked));

    renderAdminControls();
  }

  function initAll() {
    mountAdminControls();
    mountRazorpayOptionInPaymentAreas();
    applyPaymentRules();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  const obs = new MutationObserver(() => {
    mountAdminControls();
    mountRazorpayOptionInPaymentAreas();
    applyPaymentRules();
  });
  if (document.documentElement) {
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
