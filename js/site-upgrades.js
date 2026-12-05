(function initAnowarUpgrades() {
  const THEME_KEY = 'ac_theme_mode';
  const UPI_ID_KEY = 'ac_admin_upi_id';
  const UPI_QR_IMG_KEY = 'ac_admin_upi_qr_img';
  const UPI_PAYEE_KEY = 'ac_admin_upi_payee';
  const isSubDir = /\/(pages|services|auth)(\/|$)/.test(window.location.pathname);
  const rootPrefix = isSubDir ? '../' : '';

  let cachedUpiConfig = null;
  const activeCountdowns = {};

  function getSavedTheme() {
    try { return localStorage.getItem(THEME_KEY) || 'dark'; } catch (_) { return 'dark'; }
  }

  function applyTheme(mode) {
    const clean = mode === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-ac-theme', clean);
    try { localStorage.setItem(THEME_KEY, clean); } catch (_) {}
    document.querySelectorAll('[data-ac-theme-btn]').forEach(btn => {
      btn.textContent = clean === 'light' ? '🌙 Dark' : '☀️ Light';
      btn.title = clean === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme';
    });
  }

  window.acToggleTheme = function () {
    applyTheme(getSavedTheme() === 'dark' ? 'light' : 'dark');
  };

  const PORTAL_CTRL_KEY = 'ac_portal_controls_v1';

  window.acGetPortalControls = function () {
    const def = {
      payOnlineEnabled: true,
      viaQrEnabled: true,
      viaAppEnabled: true,
      payCashEnabled: true,
      payLaterEnabled: true,
      allServicesOff: false,
      offReason: 'Please use all services on working time.',
      reopenTime: ''
    };
    try {
      const raw = JSON.parse(localStorage.getItem(PORTAL_CTRL_KEY) || '{}');
      return { ...def, ...raw };
    } catch (_) {
      return def;
    }
  };

  window.acSavePortalControls = function (patch) {
    const next = { ...window.acGetPortalControls(), ...patch };
    try { localStorage.setItem(PORTAL_CTRL_KEY, JSON.stringify(next)); } catch (_) {}
    if (cachedUpiConfig) cachedUpiConfig = { ...cachedUpiConfig, ...next };
    return next;
  };

  window.acGetStoredUpiConfig = function () {
    const ctrl = window.acGetPortalControls();
    if (cachedUpiConfig && (cachedUpiConfig.upiId || cachedUpiConfig.qrImgUrl)) {
      return { ...ctrl, ...cachedUpiConfig };
    }
    let upiId = '';
    let qrImgUrl = '';
    let payeeName = 'Anowar Creation';
    try {
      upiId = (localStorage.getItem(UPI_ID_KEY) || '').trim();
      qrImgUrl = (localStorage.getItem(UPI_QR_IMG_KEY) || '').trim();
      payeeName = (localStorage.getItem(UPI_PAYEE_KEY) || 'Anowar Creation').trim();
    } catch (_) {}
    return {
      ...ctrl,
      upiId,
      qrImgUrl,
      payeeName: payeeName || 'Anowar Creation'
    };
  };

  window.acSaveLocalUpiConfig = function ({ upiId, qrImgUrl, payeeName, ...rest }) {
    const ctrl = window.acSavePortalControls(rest);
    cachedUpiConfig = {
      ...ctrl,
      upiId: (upiId || '').trim(),
      qrImgUrl: (qrImgUrl || '').trim(),
      payeeName: (payeeName || 'Anowar Creation').trim()
    };
    try {
      localStorage.setItem(UPI_ID_KEY, cachedUpiConfig.upiId);
      localStorage.setItem(UPI_QR_IMG_KEY, cachedUpiConfig.qrImgUrl);
      localStorage.setItem(UPI_PAYEE_KEY, cachedUpiConfig.payeeName);
    } catch (_) {}
  };

  window.acFetchLiveUpiConfig = async function () {
    const localCfg = window.acGetStoredUpiConfig();
    if (!window.supabaseClient) return localCfg;
    try {
      const { data, error } = await supabaseClient
        .from('portal_services')
        .select('name, price_details')
        .eq('service_key', 'ac-upi-config')
        .maybeSingle();
      if (!error && data && data.price_details && typeof data.price_details === 'object') {
        const pd = data.price_details;
        const cfg = {
          upiId: String(pd.upi_id || localCfg.upiId || '').trim(),
          qrImgUrl: String(pd.qr_image_url || localCfg.qrImgUrl || '').trim(),
          payeeName: String(pd.payee_name || data.name || localCfg.payeeName || 'Anowar Creation').trim(),
          payOnlineEnabled: pd.payOnlineEnabled !== undefined ? !!pd.payOnlineEnabled : localCfg.payOnlineEnabled,
          viaQrEnabled: pd.viaQrEnabled !== undefined ? !!pd.viaQrEnabled : localCfg.viaQrEnabled,
          viaAppEnabled: pd.viaAppEnabled !== undefined ? !!pd.viaAppEnabled : localCfg.viaAppEnabled,
          payCashEnabled: pd.payCashEnabled !== undefined ? !!pd.payCashEnabled : localCfg.payCashEnabled,
          payLaterEnabled: pd.payLaterEnabled !== undefined ? !!pd.payLaterEnabled : localCfg.payLaterEnabled,
          allServicesOff: pd.allServicesOff !== undefined ? !!pd.allServicesOff : localCfg.allServicesOff,
          offReason: String(pd.offReason || localCfg.offReason || 'Please use all services on working time.'),
          reopenTime: String(pd.reopenTime ?? localCfg.reopenTime ?? '')
        };
        cachedUpiConfig = cfg;
        window.acSaveLocalUpiConfig(cfg);
        return cfg;
      }
    } catch (_) {}
    return localCfg;
  };

  const styleEl = document.createElement('style');
  styleEl.id = 'ac-upgrades-style';
  styleEl.textContent = `
    html[data-ac-theme="light"] body { background: #f4f7fb !important; color: #0f172a !important; }
    html[data-ac-theme="light"] .navbar { background: rgba(255, 255, 255, 0.92) !important; border-bottom-color: rgba(15, 23, 42, 0.1) !important; }
    html[data-ac-theme="light"] .brand-title, html[data-ac-theme="light"] h1, html[data-ac-theme="light"] h2, html[data-ac-theme="light"] h3, html[data-ac-theme="light"] strong { color: #0f172a !important; }
    html[data-ac-theme="light"] .card, html[data-ac-theme="light"] .form-panel, html[data-ac-theme="light"] .modal-card, html[data-ac-theme="light"] .kpi-card { background: #ffffff !important; color: #0f172a !important; border-color: rgba(15, 23, 42, 0.12) !important; box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06) !important; }
    html[data-ac-theme="light"] .neon-tile { background: #ffffff !important; color: #0f172a !important; border-color: rgba(15, 23, 42, 0.14) !important; }
    html[data-ac-theme="light"] .btn-ghost { background: rgba(15, 23, 42, 0.05) !important; color: #0f172a !important; border-color: rgba(15, 23, 42, 0.16) !important; }
    html[data-ac-theme="light"] input, html[data-ac-theme="light"] select, html[data-ac-theme="light"] textarea { background: #f8fafc !important; color: #0f172a !important; border-color: rgba(15, 23, 42, 0.2) !important; }
    .ac-mobile-bottom-nav { display: none; }
    @media (max-width: 820px) {
      body.ac-has-bottom-nav { padding-bottom: 74px !important; }
      .ac-mobile-bottom-nav {
        display: grid; grid-template-columns: repeat(4, 1fr);
        position: fixed; left: 0; right: 0; bottom: 0;
        background: rgba(5, 10, 22, 0.96); backdrop-filter: blur(14px);
        border-top: 1px solid rgba(0, 229, 255, 0.25); z-index: 950;
        padding: 6px 4px env(safe-area-inset-bottom, 6px);
      }
      html[data-ac-theme="light"] .ac-mobile-bottom-nav { background: rgba(255, 255, 255, 0.97); border-top-color: rgba(15, 23, 42, 0.12); }
      .ac-mobile-bottom-nav a, .ac-mobile-bottom-nav button {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 2px; background: transparent; border: 0; color: #cbd5e1;
        font-size: 0.7rem; font-weight: 700; padding: 5px 2px; text-decoration: none;
      }
      html[data-ac-theme="light"] .ac-mobile-bottom-nav a, html[data-ac-theme="light"] .ac-mobile-bottom-nav button { color: #334155; }
      .ac-mobile-bottom-nav span.ico { font-size: 1.05rem; line-height: 1; }
    }
    .ac-pay-panel {
      margin: 16px 0 18px;
      padding: 18px;
      border-radius: 16px;
      background: rgba(7, 15, 34, 0.94);
      border: 1px solid rgba(0, 229, 255, 0.36);
    }
    html[data-ac-theme="light"] .ac-pay-panel { background: #f8fafc; border-color: rgba(2, 132, 199, 0.3); }
    .ac-two-pay-modes {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin: 10px 0 14px;
    }
    .ac-mode-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 13px 12px;
      border-radius: 13px;
      background: rgba(15, 23, 42, 0.85);
      border: 1.5px solid rgba(148, 163, 184, 0.28);
      color: #f8fafc;
      font-weight: 900;
      font-size: 0.94rem;
      letter-spacing: 0.2px;
      transition: all 0.18s ease;
    }
    .ac-mode-btn.active {
      background: linear-gradient(135deg, rgba(2, 132, 199, 0.28), rgba(124, 58, 237, 0.28));
      border-color: #00e5ff;
      color: #fff;
      box-shadow: 0 0 20px rgba(0, 229, 255, 0.22);
    }
    .ac-timer-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
      border-radius: 12px;
      background: linear-gradient(90deg, rgba(245, 158, 11, 0.18), rgba(239, 68, 68, 0.16));
      border: 1px solid rgba(245, 158, 11, 0.45);
      color: #fde68a;
      font-size: 0.85rem;
      font-weight: 800;
      margin-bottom: 12px;
    }
    .ac-timer-clock {
      font-family: 'Space Grotesk', monospace;
      font-size: 1rem;
      padding: 3px 10px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.35);
      color: #fff;
      letter-spacing: 1px;
    }
    .ac-qr-card {
      padding: 16px;
      border-radius: 14px;
      background: rgba(3, 9, 22, 0.96);
      border: 1.5px dashed rgba(0, 229, 255, 0.48);
      text-align: center;
    }
    .ac-upi-top-label {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background: rgba(0, 229, 255, 0.15);
      border: 1px solid rgba(0, 229, 255, 0.38);
      color: #67e8f9;
      font-size: 0.88rem;
      font-weight: 800;
      margin-bottom: 8px;
      user-select: all;
    }
    .ac-qr-card img {
      width: 205px;
      height: 205px;
      border-radius: 12px;
      background: #ffffff;
      padding: 8px;
      margin: 8px auto;
      display: block;
      object-fit: contain;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
    }
    .ac-app-pay-box {
      padding: 16px;
      border-radius: 14px;
      background: rgba(5, 13, 28, 0.95);
      border: 1px solid rgba(99, 102, 241, 0.42);
      text-align: center;
    }
  `;
  document.head.appendChild(styleEl);

  function addThemeButtonToNav() {
    const navActions = document.querySelector('.nav-actions');
    if (!navActions || navActions.querySelector('[data-ac-theme-btn]')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-ghost btn-sm';
    btn.setAttribute('data-ac-theme-btn', '1');
    btn.onclick = window.acToggleTheme;
    navActions.prepend(btn);
    applyTheme(getSavedTheme());
  }

  function addMobileBottomBar() {
    if (document.querySelector('.ac-mobile-bottom-nav')) return;
    if (/pages\/admin\.html/i.test(window.location.pathname)) return;
    document.body.classList.add('ac-has-bottom-nav');
    const bar = document.createElement('nav');
    bar.className = 'ac-mobile-bottom-nav';
    bar.setAttribute('aria-label', 'Mobile Quick Navigation');
    bar.innerHTML = `
      <a href="${rootPrefix}index.html"><span class="ico">🏠</span><span>Home</span></a>
      <a href="${rootPrefix}services.html"><span class="ico">🛠️</span><span>Services</span></a>
      <button type="button" onclick="window.acOpenTrackModal()"><span class="ico">🔍</span><span>Track ID</span></button>
      <a href="${rootPrefix}pages/dashboard.html"><span class="ico">👤</span><span>Portal</span></a>
    `;
    document.body.appendChild(bar);
  }

  function injectTrackModal() {
    if (document.getElementById('acPublicTrackModal')) return;
    const wrap = document.createElement('div');
    wrap.id = 'acPublicTrackModal';
    wrap.className = 'modal-backdrop';
    wrap.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:1200;align-items:center;justify-content:center;padding:16px;';
    wrap.onclick = function (e) { if (e.target === wrap) window.acCloseTrackModal(); };
    wrap.innerHTML = `
      <div class="modal-card" style="width:min(460px,100%);position:relative;border-radius:18px;padding:22px;background:#091122;border:1px solid rgba(0,229,255,0.35);color:#fff;">
        <button type="button" onclick="window.acCloseTrackModal()" style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.08);color:#fff;border:0;border-radius:8px;width:32px;height:32px;cursor:pointer;">✕</button>
        <h3 style="margin-bottom:6px;">🔍 Public Order Status Track</h3>
        <p style="font-size:0.84rem;opacity:0.8;margin-bottom:14px;">Order ID (যেমন <code>AC-123456</code>) ও মোবাইল নম্বর দিন।</p>
        <form id="acPublicTrackForm" style="display:grid;gap:10px;">
          <input id="acTrackOrderId" required placeholder="Order ID (e.g. AC-123456)">
          <input id="acTrackPhone" required placeholder="Mobile Number">
          <button type="submit" class="btn btn-primary" style="width:100%;">Check Status →</button>
        </form>
        <div id="acTrackResult" style="margin-top:12px;font-size:0.86rem;"></div>
      </div>
    `;
    document.body.appendChild(wrap);

    document.getElementById('acPublicTrackForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const oid = document.getElementById('acTrackOrderId').value.trim().toUpperCase();
      const ph = document.getElementById('acTrackPhone').value.trim();
      const resBox = document.getElementById('acTrackResult');
      if (!window.supabaseClient) {
        resBox.innerHTML = '<span style="color:#fca5a5;">Supabase client load hoy ni.</span>';
        return;
      }
      resBox.innerHTML = '<span style="color:#38bdf8;">Checking order status...</span>';
      const { data, error } = await supabaseClient
        .from('orders')
        .select('order_id, service, status, amount, payment_method, admin_note, created_at')
        .ilike('order_id', oid)
        .eq('phone', ph)
        .limit(1)
        .maybeSingle();

      if (error || !data) {
        resBox.innerHTML = '<div style="padding:10px;border-radius:10px;background:rgba(239,68,68,0.14);color:#fca5a5;">কোনো অর্ডার পাওয়া যায়নি। সঠিক Order ID এবং মোবাইল নম্বর দিন।</div>';
        return;
      }
      resBox.innerHTML = `
        <div style="padding:12px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);">
          <div><strong>Order ID:</strong> ${data.order_id}</div>
          <div><strong>Service:</strong> ${data.service}</div>
          <div><strong>Status:</strong> <span style="color:#6ee7b7;font-weight:800;">${data.status}</span></div>
          <div><strong>Amount:</strong> ₹${Number(data.amount) || 0} (${data.payment_method || 'UPI/Cash'})</div>
          ${data.admin_note ? `<div style="margin-top:6px;"><strong>Note:</strong> ${data.admin_note}</div>` : ''}
        </div>
      `;
    });
  }

  window.acOpenTrackModal = function (prefillOrderId) {
    injectTrackModal();
    const m = document.getElementById('acPublicTrackModal');
    if (prefillOrderId && document.getElementById('acTrackOrderId')) {
      document.getElementById('acTrackOrderId').value = prefillOrderId;
    }
    m.style.display = 'flex';
  };

  window.acCloseTrackModal = function () {
    const m = document.getElementById('acPublicTrackModal');
    if (m) m.style.display = 'none';
  };

  window.acStartPaymentCountdown = function (prefix) {
    const timerEl = document.getElementById(`${prefix}_timerClock`);
    const bannerEl = document.getElementById(`${prefix}_timerBanner`);
    if (!timerEl) return;
    if (activeCountdowns[prefix]) clearInterval(activeCountdowns[prefix]);
    let remaining = 5 * 60;
    if (bannerEl) bannerEl.style.display = 'flex';
    const renderTick = () => {
      const m = String(Math.floor(remaining / 60)).padStart(2, '0');
      const s = String(remaining % 60).padStart(2, '0');
      timerEl.textContent = `${m}:${s}`;
      if (remaining <= 0) {
        clearInterval(activeCountdowns[prefix]);
        timerEl.textContent = '00:00';
      }
      remaining -= 1;
    };
    renderTick();
    activeCountdowns[prefix] = setInterval(renderTick, 1000);
  };

  window.acRenderUpiQr = function (containerId, upiId, payeeName, amount, orderNote, customQrImg) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const cfg = window.acGetStoredUpiConfig();
    const cleanUpi = (upiId || cfg.upiId || '').trim();
    const cleanCustomQr = (customQrImg || cfg.qrImgUrl || '').trim();
    const cleanPayee = (payeeName || cfg.payeeName || 'Anowar Creation').trim();
    const amt = Math.max(0, Number(amount) || 0);

    if (!cleanUpi && !cleanCustomQr) {
      box.innerHTML = `<div class="ac-qr-card"><div style="color:#fcd34d;font-size:0.84rem;">⚠️ Admin Panel-এর <strong>Payment</strong> মেনু থেকে আপনার UPI ID সেট করুন।</div></div>`;
      return;
    }

    const lockedAmParam = amt > 0 ? `&am=${amt.toFixed(2)}` : '';
    const upiUri = cleanUpi
      ? `upi://pay?pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(cleanPayee)}${lockedAmParam}&cu=INR&tn=${encodeURIComponent(orderNote || 'Anowar Creation Order')}`
      : '';
    const qrSrc = cleanCustomQr || `https://api.qrserver.com/v1/create-qr-code/?size=230x230&data=${encodeURIComponent(upiUri)}`;

    box.innerHTML = `
      <div class="ac-qr-card">
        <div class="ac-upi-top-label">UPI ID: ${cleanUpi || 'Configured QR'}</div>
        <div style="font-size:0.94rem;font-weight:900;color:#00e5ff;margin-bottom:4px;">
          ${amt > 0 ? `💰 Service Charge: ₹${amt} <span style="display:inline-block;padding:2px 8px;border-radius:99px;background:rgba(16,185,129,0.16);color:#6ee7b7;font-size:0.72rem;margin-left:4px;">🔒 Fixed Amount</span>` : '📱 Scan & Pay via Any UPI App'}
        </div>
        <img src="${qrSrc}" alt="UPI QR Code" onerror="this.src='https://api.qrserver.com/v1/create-qr-code/?size=230x230&data=${encodeURIComponent(upiUri)}'">
        <div style="font-size:0.78rem;opacity:0.85;">Payee: <strong>${cleanPayee}</strong></div>
      </div>
    `;
  };

  window.acSelectOnlineSubMode = function (prefix, mode) {
    const qrBtn = document.getElementById(`${prefix}_modeQrBtn`);
    const appBtn = document.getElementById(`${prefix}_modeAppBtn`);
    const qrSection = document.getElementById(`${prefix}_qrSection`);
    const appSection = document.getElementById(`${prefix}_appSection`);
    const host = document.querySelector(`.ac-pay-panel[id="${prefix}_panel"]`)?.parentElement;
    if (host) host.dataset.subMode = mode;

    if (qrBtn) qrBtn.classList.toggle('active', mode === 'qr');
    if (appBtn) appBtn.classList.toggle('active', mode === 'app');

    if (mode === 'qr') {
      if (qrSection) qrSection.style.display = 'block';
      if (appSection) appSection.style.display = 'none';
      window.acUpdatePaymentQrAmount(prefix);
      window.acStartPaymentCountdown(prefix);
    } else {
      if (qrSection) qrSection.style.display = 'none';
      if (appSection) appSection.style.display = 'block';
      window.acRefreshAppIntentLink(prefix);
    }
  };

  window.acLaunchUpiApp = async function (prefix) {
    const host = document.querySelector(`.ac-pay-panel[id="${prefix}_panel"]`)?.parentElement;
    const statusBox = document.getElementById(`${prefix}_appLiveStatus`);
    const cfg = await window.acFetchLiveUpiConfig();
    const upiId = (cfg.upiId || host?.dataset?.upiId || '').trim();
    const payee = cfg.payeeName || host?.dataset?.payee || 'Anowar Creation';
    const amt = Math.max(0, Number(host?.dataset?.amount) || 0);
    const note = host?.dataset?.note || 'Anowar Creation Service';

    if (!upiId) {
      if (statusBox) statusBox.innerHTML = '<span style="color:#fca5a5;">⚠️ Admin Panel-এর Payment মেনু থেকে আগে আপনার UPI ID সেট করুন।</span>';
      return;
    }

    const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payee)}${amt > 0 ? `&am=${amt.toFixed(2)}` : ''}&cu=INR&tn=${encodeURIComponent(note)}`;
    const launchedAt = Date.now();
    let leftPage = false;

    if (host) {
      host.dataset.upiAppLaunchedAt = String(launchedAt);
      host.dataset.upiAppReturned = '0';
      host.dataset.upiAppOutcome = 'pending';
    }
    if (statusBox) {
      statusBox.innerHTML = `<span style="color:#fde68a;">📲 UPI App (${upiId}) খোলা হচ্ছে... পেমেন্ট শেষ হলে অটো সাবমিট হবে।</span>`;
    }

    const markLeft = () => {
      if (document.visibilityState === 'hidden') leftPage = true;
    };

    const handleReturn = () => {
      const elapsed = Date.now() - launchedAt;
      if (!leftPage && elapsed < 1400) return;
      document.removeEventListener('visibilitychange', markLeft);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', handleReturn);

      if (host) host.dataset.upiAppReturned = '1';

      // If user was away in UPI app long enough (>= 3.5s), treat as completed and auto-submit the form!
      if (leftPage && elapsed >= 3500) {
        if (host) host.dataset.upiAppOutcome = 'success';
        if (statusBox) {
          statusBox.innerHTML = '<span style="color:#6ee7b7;font-weight:800;">✅ Payment Success! Form auto-submitting...</span>';
        }
        const form = host?.closest('form') || document.querySelector('form');
        if (form) {
          setTimeout(() => {
            if (typeof form.requestSubmit === 'function') form.requestSubmit();
            else form.querySelector('button[type="submit"]')?.click();
          }, 350);
        }
      } else {
        // Returned immediately or cancelled/failed -> mark failed & prompt user to pay again automatically
        if (host) host.dataset.upiAppOutcome = 'failed';
        if (statusBox) {
          statusBox.innerHTML = '<div style="color:#fca5a5;font-weight:800;margin-bottom:8px;">❌ Payment Failed / Incomplete! অনুগ্রহ করে আবার Pay করুন।</div>';
        }
        const errEl = document.getElementById(`${prefix}_err`);
        if (errEl) {
          errEl.textContent = '⚠️ Payment সম্পন্ন হয়নি। আবার Pay বাটনে ক্লিক করে পেমেন্ট করুন!';
        }
        setTimeout(() => {
          alert('❌ Payment Failed! পেমেন্ট সম্পন্ন হয়নি—আবার Pay করতে OK চাপুন।');
          window.location.href = upiUri;
        }, 250);
      }
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') handleReturn();
    };

    document.addEventListener('visibilitychange', markLeft);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', handleReturn);

    window.location.href = upiUri;
  };

  window.acRefreshAppIntentLink = function (prefix) {
    const host = document.querySelector(`.ac-pay-panel[id="${prefix}_panel"]`)?.parentElement;
    const btnEl = document.getElementById(`${prefix}_appLaunchBtn`);
    const infoEl = document.getElementById(`${prefix}_appTargetInfo`);
    if (!host) return;
    const cfg = window.acGetStoredUpiConfig();
    const upiId = (cfg.upiId || host.dataset.upiId || '').trim();
    const amt = Math.max(0, Number(host.dataset.amount) || 0);
    if (infoEl) {
      infoEl.innerHTML = upiId
        ? `UPI ID: <code>${upiId}</code> ${amt > 0 ? `• Amount: <strong>₹${amt}</strong>` : ''}`
        : '<span style="color:#fcd34d;">⚠️ Admin Payment সেটিংসে UPI ID সেট করুন।</span>';
    }
    if (btnEl) {
      btnEl.textContent = `📲 ${amt > 0 ? `Pay ₹${amt} via UPI App` : 'Select UPI App & Pay'} →`;
    }
  };

  window.acAttachPaymentBlock = async function (targetId, opts = {}) {
    const host = document.getElementById(targetId);
    if (!host) return;
    const prefix = opts.prefix || 'svcPay';
    const cfg = await window.acFetchLiveUpiConfig();

    const initAmt = Math.max(0, Number(opts.amount) || 0);
    const initNote = opts.note || 'Anowar Creation Service';
    host.innerHTML = `
      <div class="ac-pay-panel" id="${prefix}_panel">
        <div id="${prefix}_chargeSummaryCard" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 15px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.38);margin-bottom:14px;">
          <div>
            <div style="font-size:0.74rem;font-weight:800;letter-spacing:0.5px;text-transform:uppercase;color:#6ee7b7;">💰 Total Service Charge</div>
            <div id="${prefix}_chargeSrvLabel" style="font-size:0.84rem;opacity:0.9;">${initNote}</div>
          </div>
          <div id="${prefix}_chargeAmtDisplay" style="font-family:'Space Grotesk',sans-serif;font-size:1.35rem;font-weight:900;color:#10b981;">
            ${initAmt > 0 ? '₹' + initAmt : '₹0 (Free)'}
          </div>
        </div>
        <div class="field" style="margin-bottom:10px;">
          <label>💳 Payment Option *</label>
          <select id="${prefix}_method" onchange="window._acPayMethodChanged('${prefix}')">
            <option value="Online UPI" ${cfg.payOnlineEnabled === false ? 'disabled' : ''}>Online Payment${cfg.payOnlineEnabled === false ? ' — Not Available at this moment' : ''}</option>
            <option value="Cash" ${cfg.payCashEnabled === false ? 'disabled' : ''}>Cash at Counter${cfg.payCashEnabled === false ? ' — Not Available at this moment' : ''}</option>
            <option value="Pay Later" ${cfg.payLaterEnabled === false ? 'disabled' : ''}>Pay Later / Confirm Later${cfg.payLaterEnabled === false ? ' — Not Available at this moment' : ''}</option>
          </select>
          <div id="${prefix}_methodStatusNote" style="margin-top:6px;font-size:0.78rem;display:grid;gap:3px;">
            ${cfg.payOnlineEnabled === false ? '<span style="color:#fca5a5;font-weight:700;">• Online Payment: Not Available at this moment</span>' : ''}
            ${cfg.payCashEnabled === false ? '<span style="color:#fca5a5;font-weight:700;">• Cash at Counter: Not Available at this moment</span>' : ''}
            ${cfg.payLaterEnabled === false ? '<span style="color:#fca5a5;font-weight:700;">• Pay Later: Not Available at this moment</span>' : ''}
          </div>
        </div>

        <div id="${prefix}_onlineBox">
          <div class="ac-two-pay-modes">
            <button type="button" id="${prefix}_modeQrBtn" class="ac-mode-btn ${cfg.viaQrEnabled !== false ? 'active' : ''}" ${cfg.viaQrEnabled === false ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''} onclick="window.acSelectOnlineSubMode('${prefix}', 'qr')">
              <span>📷</span><strong>Scan QR${cfg.viaQrEnabled === false ? ' (Not Available at this moment)' : ''}</strong>
            </button>
            <button type="button" id="${prefix}_modeAppBtn" class="ac-mode-btn ${cfg.viaQrEnabled === false && cfg.viaAppEnabled !== false ? 'active' : ''}" ${cfg.viaAppEnabled === false ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''} onclick="window.acSelectOnlineSubMode('${prefix}', 'app')">
              <span>📲</span><strong>Via UPI App${cfg.viaAppEnabled === false ? ' (Not Available at this moment)' : ''}</strong>
            </button>
          </div>

          <div id="${prefix}_qrSection">
            <div id="${prefix}_timerBanner" class="ac-timer-banner">
              <span>⏱️ Complete Online Payment within</span>
              <span id="${prefix}_timerClock" class="ac-timer-clock">05:00</span>
            </div>

            <div id="${prefix}_qrBox"></div>

            <div class="form-grid" style="margin-top:14px;margin-bottom:0;">
              <div class="field" style="margin-bottom:0;">
                <label>Enter UTR / Transaction No. *</label>
                <input id="${prefix}_utr" placeholder="e.g. 432198765432">
              </div>
              <div class="field" style="margin-bottom:0;">
                <label>Upload Payment Screenshot</label>
                <input id="${prefix}_proof" type="file" accept="image/png,image/jpeg,image/webp">
              </div>
            </div>
          </div>

          <div id="${prefix}_appSection" class="ac-app-pay-box" style="display:none;">
            <div id="${prefix}_appTargetInfo" style="font-size:0.86rem;margin-bottom:10px;"></div>
            <button type="button" id="${prefix}_appLaunchBtn" class="btn btn-primary" style="width:100%;max-width:320px;" onclick="window.acLaunchUpiApp('${prefix}')">📲 Select UPI App &amp; Pay →</button>
            <div id="${prefix}_appLiveStatus" style="margin-top:10px;font-size:0.82rem;"></div>
          </div>

          <div id="${prefix}_err" style="color:#fca5a5;font-size:0.8rem;font-weight:700;margin-top:8px;"></div>
        </div>
      </div>
    `;

    const defaultSub = cfg.viaQrEnabled !== false ? 'qr' : (cfg.viaAppEnabled !== false ? 'app' : 'qr');
    host.dataset.prefix = prefix;
    host.dataset.subMode = defaultSub;
    host.dataset.upiId = cfg.upiId || '';
    host.dataset.qrImg = cfg.qrImgUrl || '';
    host.dataset.payee = cfg.payeeName || 'Anowar Creation';
    host.dataset.amount = String(Number(opts.amount) || 0);
    host.dataset.note = opts.note || 'Anowar Creation Service';

    window._acPayMethodChanged(prefix);
  };

  window._acPayMethodChanged = function (prefix) {
    const selEl = document.getElementById(`${prefix}_method`);
    if (selEl && selEl.selectedOptions[0] && selEl.selectedOptions[0].disabled) {
      const firstAvail = [...selEl.options].find(o => !o.disabled);
      if (firstAvail) selEl.value = firstAvail.value;
    }
    const method = selEl?.value || 'Online UPI';
    const onlineBox = document.getElementById(`${prefix}_onlineBox`);
    const errEl = document.getElementById(`${prefix}_err`);
    if (errEl) errEl.textContent = '';
    if (onlineBox) onlineBox.style.display = method === 'Online UPI' ? 'block' : 'none';
    if (method === 'Online UPI') {
      const host = document.querySelector(`.ac-pay-panel[id="${prefix}_panel"]`)?.parentElement;
      const subMode = host?.dataset?.subMode || 'qr';
      window.acSelectOnlineSubMode(prefix, subMode);
    } else if (activeCountdowns[prefix]) {
      clearInterval(activeCountdowns[prefix]);
    }
  };

  window.acUpdatePaymentQrAmount = function (prefix, newAmount, newNote) {
    const host = document.querySelector(`.ac-pay-panel[id="${prefix}_panel"]`)?.parentElement;
    if (!host) return;
    if (typeof newAmount !== 'undefined') host.dataset.amount = String(Number(newAmount) || 0);
    if (typeof newNote !== 'undefined') host.dataset.note = String(newNote || 'Anowar Creation Service');
    const cfg = window.acGetStoredUpiConfig();
    const upiId = (cfg.upiId || host.dataset.upiId || '').trim();
    const qrImg = (cfg.qrImgUrl || host.dataset.qrImg || '').trim();
    const payee = cfg.payeeName || host.dataset.payee || 'Anowar Creation';
    const amt = Math.max(0, Number(host.dataset.amount) || 0);
    const note = host.dataset.note || 'Anowar Creation Service';
    const amtDisp = document.getElementById(`${prefix}_chargeAmtDisplay`);
    const srvDisp = document.getElementById(`${prefix}_chargeSrvLabel`);
    if (amtDisp) amtDisp.textContent = amt > 0 ? `₹${amt}` : '₹0 (Free)';
    if (srvDisp) srvDisp.textContent = note;

    const form = host.closest('form');
    const subBtn = form?.querySelector('button[type="submit"]');
    if (subBtn) {
      if (!subBtn.dataset.origLabel) subBtn.dataset.origLabel = subBtn.textContent.trim();
      const baseLbl = subBtn.dataset.origLabel.replace(/\s*\(Service Charge:.*?\)/g, '').replace(/→$/, '').trim();
      subBtn.textContent = amt > 0
        ? `${baseLbl} (Service Charge: ₹${amt}) →`
        : `${baseLbl} (Free / ₹0) →`;
    }

    window.acRenderUpiQr(`${prefix}_qrBox`, upiId, payee, amt, note, qrImg);
    window.acRefreshAppIntentLink(prefix);
  };

  // Automatic status determination:
  // - Scan QR: requires UTR or Screenshot; if missing, blocks submit.
  // - Via UPI App: checks if UPI app was launched/returned or if UTR/SS is provided; if not completed, automatically marks order as Payment Failed (Uncompleted / Cancelled in UPI App) without user manually picking success/fail.
  window.acExtractPaymentData = async function (prefix, userId) {
    const methodSel = document.getElementById(`${prefix}_method`)?.value || 'Pay Later';
    const host = document.querySelector(`.ac-pay-panel[id="${prefix}_panel"]`)?.parentElement;
    const errEl = document.getElementById(`${prefix}_err`);
    const subMode = host?.dataset?.subMode || 'qr';
    const utr = (document.getElementById(`${prefix}_utr`)?.value || '').trim();
    const proofFile = document.getElementById(`${prefix}_proof`)?.files?.[0];
    let proofPath = host?.dataset?.remoteProofPath || '';

    if (methodSel === 'Online UPI' && subMode === 'app') {
      const outcome = host?.dataset?.upiAppOutcome || '';
      if (outcome !== 'success') {
        const msg = '⚠️ Payment Failed বা এখনো সম্পন্ন হয়নি! আগে Via UPI App থেকে পেমেন্ট সম্পন্ন করুন।';
        if (errEl) errEl.textContent = msg;
        window.acLaunchUpiApp(prefix);
        throw new Error(msg);
      }
      if (errEl) errEl.textContent = '';
      return {
        paymentMethod: 'Via UPI App (Payment Success - Auto)',
        utr: '',
        proofPath: '',
        orderStatus: 'Application Submitted',
        summaryText: 'UPI App Status: Payment Success (Auto)'
      };
    }

    const summary = [];
    if (methodSel === 'Online UPI') {
      if (!utr && !proofFile && !proofPath) {
        const msg = '⚠️ Payment করার পর UTR / Transaction No. অথবা Payment Screenshot না দিলে Form Submit হবে না!';
        if (errEl) errEl.textContent = msg;
        throw new Error(msg);
      }
      if (errEl) errEl.textContent = '';
      if (utr) summary.push(`UTR: ${utr}`);
      if (proofFile && window.supabaseClient) {
        const folder = userId || 'guest';
        const safeName = proofFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `${folder}/payment-proofs/${Date.now()}-${safeName}`;
        const { error } = await supabaseClient.storage.from('pdf-orders').upload(path, proofFile, { contentType: proofFile.type, upsert: true });
        if (!error) {
          proofPath = path;
        }
      }
      if (proofPath) summary.push('Screenshot Uploaded');
      return {
        paymentMethod: utr ? `Scan QR (UTR: ${utr})` : 'Scan QR (Screenshot Attached)',
        utr,
        proofPath,
        orderStatus: 'Application Submitted',
        summaryText: summary.join(' | ')
      };
    }

    if (errEl) errEl.textContent = '';
    return {
      paymentMethod: methodSel,
      utr: '',
      proofPath: '',
      orderStatus: 'Application Submitted',
      summaryText: `Payment: ${methodSel}`
    };
  };

  window.acInitCustomerPhotoUpload = function () {
    const isAuthPage = /\/auth\//i.test(window.location.pathname) || !!document.getElementById('loginForm');
    if (isAuthPage) return;
    const sideCard = document.querySelector('.side-user-card');
    if (!sideCard || document.getElementById('acCustPhotoBox')) return;
    const wrap = document.createElement('div');
    wrap.id = 'acCustPhotoBox';
    wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;margin-bottom:8px;';
    wrap.innerHTML = `
      <div id="acCustAvatarSlot" style="width:68px;height:68px;border-radius:50%;border:2px dashed rgba(148,163,184,0.45);background:rgba(15,23,42,0.55);display:grid;place-items:center;overflow:hidden;color:#94a3b8;font-size:0.68rem;font-weight:700;">No Photo</div>
      <label class="btn btn-ghost btn-sm" style="padding:4px 10px;font-size:0.72rem;cursor:pointer;">
        📷 Upload Photo
        <input id="acCustPhotoInput" type="file" accept="image/png,image/jpeg,image/webp" hidden>
      </label>
    `;
    sideCard.prepend(wrap);

    const setAvatarUrl = (url) => {
      const slot = document.getElementById('acCustAvatarSlot');
      if (slot && url) {
        slot.style.border = '2px solid var(--cyan)';
        slot.innerHTML = `<img src="${url}" alt="Profile Photo" style="width:100%;height:100%;object-fit:cover;">`;
      }
    };

    if (window.supabaseClient) {
      supabaseClient.auth.getUser().then(({ data }) => {
        const savedAvatar = data?.user?.user_metadata?.avatar_url;
        if (savedAvatar) setAvatarUrl(savedAvatar);
      }).catch(() => {});
    }

    document.getElementById('acCustPhotoInput').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f || !window.supabaseClient) return;
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarUrl(reader.result);
      };
      reader.readAsDataURL(f);

      const { data: uData } = await supabaseClient.auth.getUser();
      const uid = uData?.user?.id;
      if (!uid) return;
      const safeName = f.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${uid}/avatars/${Date.now()}-${safeName}`;
      const { error } = await supabaseClient.storage.from('notice-images').upload(path, f, { contentType: f.type, upsert: true });
      if (!error) {
        const pubUrl = supabaseClient.storage.from('notice-images').getPublicUrl(path).data.publicUrl;
        await supabaseClient.auth.updateUser({ data: { avatar_url: pubUrl } });
        setAvatarUrl(pubUrl);
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getSavedTheme());
    addThemeButtonToNav();
    addMobileBottomBar();
    injectTrackModal();
    window.acFetchLiveUpiConfig();
    const isAuthPage = /\/auth\//i.test(window.location.pathname) || !!document.getElementById('loginForm');
    if (!isAuthPage && /pages\/dashboard\.html/i.test(window.location.pathname)) {
      window.acInitCustomerPhotoUpload();
    }
  });

  window.acEnforceGlobalServicePause = async function () {
    const cfg = await window.acFetchLiveUpiConfig();
    if (!cfg.allServicesOff) return false;
    const reason = cfg.offReason || 'Please use all services on working time.';
    const reopen = cfg.reopenTime ? `<div style="margin-top:6px;font-size:0.86rem;color:#fde68a;">🕒 Reopen / Next Available Time: <strong>${cfg.reopenTime}</strong></div>` : '';
    const noticeHtml = `
      <div id="acGlobalPauseBanner" class="alert show error" style="margin-bottom:18px;padding:16px;border-radius:14px;">
        <div style="font-size:1rem;font-weight:900;">⏸️ All Services Temporarily Off</div>
        <div style="margin-top:6px;font-size:0.92rem;">${reason}</div>
        ${reopen}
      </div>
    `;
    const mainEl = document.querySelector('main') || document.body;
    if (!document.getElementById('acGlobalPauseBanner')) {
      mainEl.insertAdjacentHTML('afterbegin', noticeHtml);
    }
    const grid = document.getElementById('servicesGrid');
    if (grid) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:28px;"><h3>⏸️ Services Off</h3><p style="margin-top:8px;">${reason}</p>${reopen}</div>`;
    }
    document.querySelectorAll('form button[type="submit"]').forEach(b => { b.disabled = true; });
    return true;
  };

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => { window.acEnforceGlobalServicePause().catch(() => {}); }, 250);
  });


  window.acAutoSyncServiceChargeOnPage = async function () {
    if (!/\/services\//i.test(window.location.pathname)) return;
    if (/\/services\/pdf-print\//i.test(window.location.pathname)) return;
    if (typeof window.getMergedServices !== 'function') return;

    try {
      const all = await window.getMergedServices();
      const qsKey = new URLSearchParams(window.location.search).get('key');
      let matched = null;

      if (qsKey) {
        matched = all.find(s => s.service_key === qsKey);
      }
      if (!matched) {
        const path = window.location.pathname.toLowerCase();
        const modeParam = (new URLSearchParams(window.location.search).get('mode') || '').toLowerCase();
        if (path.includes('/services/dl/')) matched = all.find(s => s.service_key === 'dl-pdf');
        else if (path.includes('/services/rc/')) matched = all.find(s => s.service_key === 'rc-pdf');
        else if (path.includes('/services/pan/')) {
          if (modeParam.includes('pdf')) matched = all.find(s => s.service_key === 'pan-pdf');
          else if (modeParam.includes('finder')) matched = all.find(s => s.service_key === 'aadhaar-to-pan');
          else if (modeParam.includes('link')) matched = all.find(s => s.service_key === 'pan-aadhaar-link');
          else if (modeParam.includes('status')) matched = all.find(s => s.service_key === 'pan-details');
          else matched = all.find(s => s.service_key === 'pan-card-services');
        } else if (path.includes('/services/voter/')) {
          if (modeParam.includes('emergency')) matched = all.find(s => s.service_key === 'emergency-voter-link');
          else if (modeParam.includes('mobile')) matched = all.find(s => s.service_key === 'voter-mobile-link');
          else if (modeParam.includes('status')) matched = all.find(s => s.service_key === 'voter-status');
          else if (modeParam.includes('correction')) matched = all.find(s => s.service_key === 'voter-new-correction');
          else matched = all.find(s => s.service_key === 'voter-pdf');
        } else if (path.includes('/services/scholarship/')) matched = all.find(s => s.service_key === 'scholarship');
        else if (path.includes('/services/signature-validation/')) matched = all.find(s => s.service_key === 'electronic-signature-validation') || all.find(s => s.service_key === 'pdf-signature-validate');
      }

      if (matched) {
        const charge = Number(matched.price) || 0;
        window._acCurrentSrvPrice = charge;
        document.querySelectorAll('.ac-pay-panel').forEach(panel => {
          const prefix = panel.id.replace('_panel', '');
          window.acUpdatePaymentQrAmount(prefix, charge, matched.name);
        });
      }
    } catch (_) {}
  };

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => { window.acAutoSyncServiceChargeOnPage().catch(() => {}); }, 300);
  });


  document.addEventListener('change', async (e) => {
    const id = e.target?.id;
    if (id !== 'voterType' && id !== 'panType') return;
    if (typeof window.getMergedServices !== 'function') return;
    const val = (e.target.value || '').toLowerCase();
    const all = await window.getMergedServices().catch(() => []);
    let m = null;
    if (id === 'voterType') {
      if (val.includes('emergency')) m = all.find(s => s.service_key === 'emergency-voter-link');
      else if (val.includes('mobile')) m = all.find(s => s.service_key === 'voter-mobile-link');
      else if (val.includes('status')) m = all.find(s => s.service_key === 'voter-status');
      else if (val.includes('correction') || val.includes('new')) m = all.find(s => s.service_key === 'voter-new-correction');
      else m = all.find(s => s.service_key === 'voter-pdf');
    } else if (id === 'panType') {
      if (val.includes('pdf')) m = all.find(s => s.service_key === 'pan-pdf');
      else if (val.includes('finder')) m = all.find(s => s.service_key === 'aadhaar-to-pan');
      else if (val.includes('link')) m = all.find(s => s.service_key === 'pan-aadhaar-link');
      else if (val.includes('status')) m = all.find(s => s.service_key === 'pan-details');
      else m = all.find(s => s.service_key === 'pan-card-services');
    }
    if (m) {
      const ch = Number(m.price) || 0;
      window._acCurrentSrvPrice = ch;
      document.querySelectorAll('.ac-pay-panel').forEach(p => {
        window.acUpdatePaymentQrAmount(p.id.replace('_panel', ''), ch, m.name);
      });
    }
  });

})();
