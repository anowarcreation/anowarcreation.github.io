function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'flex';
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

async function loadLiveTickerAndNotice() {}

async function acIsLoginBypassedForCurrentPage() {
  const p = window.location.pathname.toLowerCase();
  const keyParam = (new URLSearchParams(window.location.search).get('key') || '').toLowerCase();
  let srvKey = keyParam;
  if (!srvKey) {
    if (p.includes('/services/bharsha-eligibility/')) srvKey = 'bharsha-eligibility';
    else if (p.includes('/services/signature-validation/')) srvKey = 'electronic-signature-validation';
    else if (p.includes('/services/dl/')) srvKey = 'dl-pdf';
    else if (p.includes('/services/rc/')) srvKey = 'rc-pdf';
    else if (p.includes('/services/pan/')) srvKey = 'pan-card-services';
    else if (p.includes('/services/voter/')) srvKey = 'voter-pdf';
    else if (p.includes('/services/scholarship/')) srvKey = 'scholarship';
    else if (p.includes('/services/pdf-print/')) srvKey = 'pdf-print';
  }

  try {
    const localMap = JSON.parse(localStorage.getItem('ac_login_req_map') || '{}');
    if (srvKey && localMap[srvKey] === false) return true;
  } catch (_) {}

  if (srvKey && window.supabaseClient) {
    try {
      const { data } = await supabaseClient
        .from('portal_services')
        .select('price_details')
        .eq('service_key', srvKey)
        .maybeSingle();
      if (data && data.price_details && data.price_details.login_required === false) {
        return true;
      }
    } catch (_) {}
  }

  if (srvKey === 'bharsha-eligibility') {
    try {
      const localMap = JSON.parse(localStorage.getItem('ac_login_req_map') || '{}');
      if (localMap['bharsha-eligibility'] !== true) return true;
    } catch (_) {
      return true;
    }
  }

  return false;
}

async function requireAuth(redirectTo = '../auth/login.html') {
  if (await acIsLoginBypassedForCurrentPage()) return null;
  if (!window.supabaseClient) return null;
  const { data } = await supabaseClient.auth.getUser().catch(() => ({}));
  if (!data?.user) {
    window.location.href = redirectTo;
    return null;
  }
  return data.user;
}

async function submitServiceOrder(payload) {
  if (!window.supabaseClient) throw new Error('Supabase client not initialized');
  const { data: uData } = await supabaseClient.auth.getUser().catch(() => ({}));
  const uid = uData?.user?.id || null;
  const orderId = payload.orderId || ('AC-' + Math.floor(100000 + Math.random() * 900000));
  const row = {
    user_id: uid,
    order_id: orderId,
    service: payload.service,
    customer_name: payload.customerName,
    phone: payload.phone,
    amount: Number(payload.amount) || 0,
    payment_method: payload.paymentMethod || 'Pay Later',
    requirement: payload.requirement || '',
    status: payload.status || 'Application Submitted',
    created_at: new Date().toISOString()
  };
  if (payload.filePath) row.file_path = payload.filePath;
  const { error } = await supabaseClient.from('orders').insert(row);
  if (error) throw error;
  return orderId;
}
