(function () {
  'use strict';
  const EXAM_URL = 'https://anowarcreation.github.io/anowarcreation-online-exam/exam/';
  window.EXAM_URL = EXAM_URL;

  window.escHtml = function (v) {
    return String(v ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  };

  window.closeMobileNav = function () {
    const nav = document.getElementById('mainNav');
    if (nav) nav.classList.remove('open');
    document.querySelectorAll('.mobile-toggle').forEach(btn => {
      btn.textContent = '☰';
      btn.setAttribute('aria-expanded', 'false');
    });
  };

  window.toggleMobileNav = function (forceState) {
    const nav = document.getElementById('mainNav');
    if (!nav) return;
    const willOpen = typeof forceState === 'boolean' ? forceState : !nav.classList.contains('open');
    nav.classList.toggle('open', willOpen);
    document.querySelectorAll('.mobile-toggle').forEach(btn => {
      btn.textContent = willOpen ? '✕' : '☰';
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('mainNav');
    if (nav && !nav.querySelector('.mobile-nav-close-row')) {
      const topRow = document.createElement('div');
      topRow.className = 'mobile-nav-close-row';
      topRow.innerHTML = `<span style="font-size:0.75rem;font-weight:800;letter-spacing:0.8px;color:var(--cyan);text-transform:uppercase;">Menu</span><button type="button" class="mobile-nav-close-btn" onclick="closeMobileNav()" aria-label="Close Menu">✕ Close</button>`;
      nav.prepend(topRow);
    }
    document.addEventListener('click', (e) => {
      const navEl = document.getElementById('mainNav');
      if (navEl && navEl.classList.contains('open')) {
        if (!navEl.contains(e.target) && !e.target.closest('.mobile-toggle')) {
          closeMobileNav();
        }
      }
      const pSide = document.getElementById('portalSidebar');
      if (pSide && pSide.classList.contains('open')) {
        if (!pSide.contains(e.target) && !e.target.closest('[data-side-toggle]')) {
          pSide.classList.remove('open');
        }
      }
      const aSide = document.getElementById('admSidebar');
      if (aSide && aSide.classList.contains('open')) {
        if (!aSide.contains(e.target) && !e.target.closest('[data-adm-toggle]')) {
          aSide.classList.remove('open');
        }
      }
    });
  });

  window.openModal = function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeModal = function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    document.body.style.overflow = '';
  };

  window.sanitizeNoticeHtml = function (html) {
    const raw = String(html || '');
    const box = document.createElement('div');
    box.innerHTML = raw;
    box.querySelectorAll('script,style,iframe,object,embed,form').forEach(el => el.remove());
    box.querySelectorAll('*').forEach(el => {
      [...el.attributes].forEach(attr => {
        const n = attr.name.toLowerCase();
        const v = String(attr.value || '').trim().toLowerCase();
        if (n.startsWith('on') || v.startsWith('javascript:')) el.removeAttribute(attr.name);
      });
    });
    const cleaned = box.innerHTML.trim();
    if (!cleaned && raw.trim() && !/<[a-z!/][^>]*>/i.test(raw)) {
      return '<p>' + escHtml(raw).replace(/\r?\n/g, '<br>') + '</p>';
    }
    return cleaned;
  };

  window.buildNoticeHtml = function (row) {
    if (!row) return '';
    let content = [row.content, row.message, row.body, row.description].map(v => String(v || '').trim()).find(Boolean) || '';
    const img = String(row.image_url || row.image || '').trim();
    if (img && !/<img\b/i.test(content)) {
      content += `<p><img src="${escHtml(img)}" alt="Notice Image"></p>`;
    }
    return sanitizeNoticeHtml(content);
  };

  let activeNoticeToken = '';
  let cachedActiveNotice = null;

  window.openNoticePopup = function () {
    if (!cachedActiveNotice) return;
    const titleEl = document.getElementById('noticeTitle');
    const bodyEl = document.getElementById('noticeBody');
    const dateEl = document.getElementById('noticeDate');
    if (titleEl) titleEl.textContent = cachedActiveNotice.title || 'Important Notice';
    if (bodyEl) bodyEl.innerHTML = buildNoticeHtml(cachedActiveNotice);
    if (dateEl) dateEl.textContent = cachedActiveNotice.updated_at ? 'Updated: ' + new Date(cachedActiveNotice.updated_at).toLocaleString('en-IN') : '';
    openModal('noticeModal');
  };

  window.dismissNoticePopup = function () {
    if (activeNoticeToken) {
      try { sessionStorage.setItem('ac_dismissed_notice', activeNoticeToken); } catch (_) {}
    }
    closeModal('noticeModal');
  };

  window.loadLiveTickerAndNotice = async function (autoOpenNotice = true) {
    const c = window.supabaseClient;
    if (!c) return;

    // 1. Running Marquee Ticker from Admin settings
    try {
      const { data: ticker } = await c.from('site_home_banner_settings').select('*').eq('id', 1).maybeSingle();
      const tickerEl = document.getElementById('liveTicker');
      const trackEl = document.getElementById('liveTickerTrack');
      if (tickerEl && trackEl && ticker?.ticker_enabled && String(ticker.ticker_text || '').trim()) {
        tickerEl.style.setProperty('--ac-ticker-color', ticker.ticker_color || '#fde047');
        const safe = escHtml(ticker.ticker_text.trim());
        trackEl.innerHTML = `<span>✦ ${safe}</span><span>✦ ${safe}</span><span>✦ ${safe}</span><span>✦ ${safe}</span>`;
        tickerEl.hidden = false;
      }
    } catch (_) {}

    // 2. Pop-Up Notice with Image
    try {
      const { data: notice } = await c.from('site_notices').select('*').eq('is_active', true).order('updated_at', { ascending: false }).limit(1).maybeSingle();
      if (notice) {
        cachedActiveNotice = notice;
        activeNoticeToken = `${notice.id}:${notice.updated_at || ''}`;
        document.querySelectorAll('[data-notice-trigger]').forEach(btn => {
          btn.style.display = 'inline-flex';
        });
        let dismissed = '';
        try { dismissed = sessionStorage.getItem('ac_dismissed_notice') || ''; } catch (_) {}
        if (autoOpenNotice && dismissed !== activeNoticeToken) {
          openNoticePopup();
        }
      }
    } catch (_) {}
  };

  window.requireAuth = async function (redirectToLoginPath = '../../auth/login.html') {
    const c = window.supabaseClient;
    if (!c) return null;
    const { data, error } = await c.auth.getUser();
    if (error || !data?.user) {
      const target = encodeURIComponent(window.location.href);
      window.location.href = redirectToLoginPath + '?redirect=' + target;
      return null;
    }
    return data.user;
  };

  window.submitServiceOrder = async function ({ service, customerName, phone, requirement, amount = 0, paymentMethod = 'Confirm Later', status = 'Application Submitted', filePath = null }) {
    const c = window.supabaseClient;
    if (!c) throw new Error('Supabase client not initialized.');
    const { data: authData, error: authErr } = await c.auth.getUser();
    if (authErr || !authData?.user) throw new Error('Please log in first.');

    const orderId = 'AC-' + Math.floor(100000 + Math.random() * 900000);
    const payload = {
      user_id: authData.user.id,
      order_id: orderId,
      service,
      amount: Number(amount) || 0,
      payment_method: paymentMethod,
      customer_name: customerName,
      phone,
      requirement,
      status,
      created_at: new Date().toISOString(),
      file_path: filePath || null
    };

    const { error } = await c.from('orders').insert(payload);
    if (error) throw error;

    // Trigger Gmail / Email Plugin notification to Admin automatically
    try {
      c.functions.invoke('send-portal-mail', {
        body: {
          action: 'order_alert',
          order_id: orderId,
          service,
          customer_name: customerName,
          phone,
          amount: Number(amount) || 0,
          payment_method: paymentMethod,
          requirement
        }
      }).catch(() => {});
    } catch (_) {}

    return orderId;
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-year]').forEach(el => {
      el.textContent = new Date().getFullYear();
    });
  });
})();
