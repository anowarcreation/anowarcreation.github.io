(function initAnowarUpgrades() {
  const THEME_KEY = 'ac_theme_mode';
  const isSubDir = /\/(pages|services|auth)(\/|$)/.test(window.location.pathname);
  const rootPrefix = isSubDir ? '../' : '';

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
    const cur = getSavedTheme();
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  };

  // Inject Light/Dark theme CSS cleanly without breaking glassmorphism dark default
  const styleEl = document.createElement('style');
  styleEl.id = 'ac-upgrades-style';
  styleEl.textContent = `
    html[data-ac-theme="light"] body {
      background: #f4f7fb !important;
      color: #0f172a !important;
    }
    html[data-ac-theme="light"] .navbar {
      background: rgba(255, 255, 255, 0.92) !important;
      border-bottom-color: rgba(15, 23, 42, 0.1) !important;
    }
    html[data-ac-theme="light"] .brand-title,
    html[data-ac-theme="light"] h1,
    html[data-ac-theme="light"] h2,
    html[data-ac-theme="light"] h3,
    html[data-ac-theme="light"] strong {
      color: #0f172a !important;
    }
    html[data-ac-theme="light"] .card,
    html[data-ac-theme="light"] .form-panel,
    html[data-ac-theme="light"] .modal-card,
    html[data-ac-theme="light"] .kpi-card {
      background: #ffffff !important;
      color: #0f172a !important;
      border-color: rgba(15, 23, 42, 0.12) !important;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06) !important;
    }
    html[data-ac-theme="light"] .neon-tile {
      background: #ffffff !important;
      color: #0f172a !important;
      border-color: rgba(15, 23, 42, 0.14) !important;
    }
    html[data-ac-theme="light"] .btn-ghost {
      background: rgba(15, 23, 42, 0.05) !important;
      color: #0f172a !important;
      border-color: rgba(15, 23, 42, 0.16) !important;
    }
    html[data-ac-theme="light"] input,
    html[data-ac-theme="light"] select,
    html[data-ac-theme="light"] textarea {
      background: #f8fafc !important;
      color: #0f172a !important;
      border-color: rgba(15, 23, 42, 0.2) !important;
    }
    .ac-mobile-bottom-nav {
      display: none;
    }
    @media (max-width: 820px) {
      body.ac-has-bottom-nav {
        padding-bottom: 74px !important;
      }
      .ac-mobile-bottom-nav {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        position: fixed;
        left: 0; right: 0; bottom: 0;
        background: rgba(5, 10, 22, 0.96);
        backdrop-filter: blur(14px);
        border-top: 1px solid rgba(0, 229, 255, 0.25);
        z-index: 950;
        padding: 6px 4px env(safe-area-inset-bottom, 6px);
      }
      html[data-ac-theme="light"] .ac-mobile-bottom-nav {
        background: rgba(255, 255, 255, 0.97);
        border-top-color: rgba(15, 23, 42, 0.12);
      }
      .ac-mobile-bottom-nav a,
      .ac-mobile-bottom-nav button {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        background: transparent;
        border: 0;
        color: #cbd5e1;
        font-size: 0.7rem;
        font-weight: 700;
        padding: 5px 2px;
        text-decoration: none;
      }
      html[data-ac-theme="light"] .ac-mobile-bottom-nav a,
      html[data-ac-theme="light"] .ac-mobile-bottom-nav button {
        color: #334155;
      }
      .ac-mobile-bottom-nav span.ico {
        font-size: 1.05rem;
        line-height: 1;
      }
    }
    .ac-qr-box {
      margin-top: 10px;
      padding: 14px;
      border-radius: 14px;
      background: rgba(5, 11, 24, 0.92);
      border: 1px solid rgba(0, 229, 255, 0.35);
      text-align: center;
    }
    html[data-ac-theme="light"] .ac-qr-box {
      background: #f8fafc;
      border-color: rgba(2, 132, 199, 0.35);
    }
    .ac-qr-box img {
      width: 176px;
      height: 176px;
      border-radius: 12px;
      background: #ffffff;
      padding: 8px;
      margin: 8px auto;
      display: block;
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
    const isAdmin = /pages\/admin\.html/i.test(window.location.pathname);
    if (isAdmin) return;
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

  // Dynamic UPI QR helper for service request & PDF print forms
  window.acRenderUpiQr = function (containerId, upiId, payeeName, amount, orderNote) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const cleanUpi = (upiId || '').trim();
    const amt = Math.max(0, Number(amount) || 0);
    if (!cleanUpi) {
      box.innerHTML = '<div style="font-size:0.82rem;color:#fcd34d;">⚠️ Admin / Config-e UPI ID set korun, tahole automatic QR code toiri hobe (e.g. <code>anowar@upi</code>).</div>';
      return;
    }
    const upiUri = `upi://pay?pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(payeeName || 'Anowar Creation')}&am=${amt > 0 ? amt.toFixed(2) : ''}&cu=INR&tn=${encodeURIComponent(orderNote || 'Anowar Creation Order')}`;
    const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUri)}`;
    box.innerHTML = `
      <div class="ac-qr-box">
        <div style="font-size:0.84rem;font-weight:800;color:#00e5ff;">📱 Scan &amp; Pay ₹${amt} via Any UPI App</div>
        <img src="${qrImgUrl}" alt="UPI QR Code">
        <div style="font-size:0.8rem;">UPI ID: <code>${cleanUpi}</code></div>
        <div style="margin-top:8px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <a class="btn btn-primary btn-sm" href="${upiUri}">⚡ Pay via UPI App</a>
        </div>
      </div>
    `;
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getSavedTheme());
    addThemeButtonToNav();
    addMobileBottomBar();
    injectTrackModal();
  });
})();
