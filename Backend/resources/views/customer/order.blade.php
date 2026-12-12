<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#6B3A22">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <title>NAD Order</title>
  <link rel="manifest" href="/customer-manifest.webmanifest">
  <style>
    :root { --brand: #6B3A22; --ink: #1a1210; --bg: #F7F5F2; }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100dvh; font-family: "Segoe UI", system-ui, sans-serif;
      background: var(--bg); color: var(--ink);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 24px 20px 40px;
    }
    body.rtl { direction: rtl; }
    .card {
      width: min(420px, 100%); background: #fff; border-radius: 28px;
      padding: 28px 24px; box-shadow: 0 12px 40px rgba(0,0,0,.06);
      text-align: center;
    }
    .brand { font-size: 14px; font-weight: 600; color: #888; letter-spacing: .04em; text-transform: uppercase; }
    .number { font-size: clamp(64px, 18vw, 96px); font-weight: 800; line-height: 1; margin: 16px 0 8px; color: var(--brand); }
    .status {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 8px 16px; border-radius: 999px; font-weight: 700; font-size: 15px;
      background: #F3E6E0; color: var(--brand);
    }
    .status.called { background: #FFF3E0; color: #C45C12; animation: pulse 1.2s ease infinite; }
    .status.completed { background: #E8F7EF; color: #0E7A4B; }
    .status.cancelled { background: #eee; color: #666; }
    @keyframes pulse { 50% { transform: scale(1.04); } }
    .hint { margin-top: 18px; color: #777; font-size: 14px; line-height: 1.45; }
    button {
      margin-top: 22px; width: 100%; border: 0; border-radius: 16px; padding: 14px 18px;
      font-size: 16px; font-weight: 700; color: #fff; background: var(--brand); cursor: pointer;
    }
    button:disabled { opacity: .5; cursor: default; }
    .err { color: #E31B23; font-size: 14px; margin-top: 12px; }
    .powered { margin-top: 20px; font-size: 12px; color: #aaa; }
  </style>
</head>
<body>
  <div class="card" id="app">
    <p class="brand" id="brandName">NAD</p>
    <div class="number" id="orderNumber">—</div>
    <div class="status" id="statusPill">Loading…</div>
    <p class="hint" id="hint"></p>
    <button type="button" id="linkBtn" hidden>Link this phone</button>
    <p class="err" id="error" hidden></p>
    <p class="powered" id="powered" hidden>Powered by NAD</p>
  </div>
  <script>
    const TOKEN = @json($token);
    const API = @json(url('/api/v1'));
    const KEY_STORAGE = 'nad_customer_key';
    let lastStatus = null;
    let lastCalls = 0;
    let linked = false;

    const $ = (id) => document.getElementById(id);

    function beep() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.value = 880; g.gain.value = 0.08;
        o.start(); o.stop(ctx.currentTime + 0.35);
      } catch (_) {}
    }

    function labels(locale) {
      const ar = locale === 'ar';
      document.body.classList.toggle('rtl', ar);
      return {
        waiting: ar ? 'جاري التحضير' : 'Preparing',
        called: ar ? 'جاهز للاستلام!' : 'Ready for pickup!',
        completed: ar ? 'تم الاستلام' : 'Collected — thank you',
        cancelled: ar ? 'ملغي' : 'Cancelled',
        hintWait: ar ? 'سننبّهك عند جاهزية طلبك.' : 'We will alert you when your order is ready.',
        hintCalled: ar ? 'توجه إلى الكاونتر الآن.' : 'Please come to the counter now.',
        link: ar ? 'اربط هذا الهاتف' : 'Link this phone',
        linked: ar ? 'تم ربط الهاتف' : 'Phone linked',
      };
    }

    async function load() {
      const key = localStorage.getItem(KEY_STORAGE);
      const headers = { Accept: 'application/json' };
      if (key) headers['X-Customer-Key'] = key;
      const res = await fetch(`${API}/c/orders/${TOKEN}`, { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        $('error').hidden = false;
        $('error').textContent = data.message || 'Order unavailable';
        $('statusPill').textContent = '—';
        return;
      }
      render(data);
    }

    function render(order) {
      const L = labels(order.locale);
      const color = order.branding?.color || '#6B3A22';
      document.documentElement.style.setProperty('--brand', color);
      document.querySelector('meta[name="theme-color"]').content = color;
      $('brandName').textContent = order.branding?.name || 'NAD';
      $('orderNumber').textContent = '#' + order.number;
      const st = order.status;
      $('statusPill').className = 'status ' + st;
      $('statusPill').textContent = L[st] || st;
      $('hint').textContent = st === 'called' ? L.hintCalled : st === 'waiting' ? L.hintWait : '';
      $('powered').hidden = !order.branding?.show_powered_by;
      $('linkBtn').textContent = linked ? L.linked : L.link;
      $('linkBtn').hidden = st === 'completed' || st === 'cancelled';
      $('linkBtn').disabled = linked;

      if (st === 'called' && (lastStatus !== 'called' || order.call_count > lastCalls)) {
        beep();
      }
      lastStatus = st;
      lastCalls = order.call_count || 0;
    }

    $('linkBtn').addEventListener('click', async () => {
      $('error').hidden = true;
      const key = localStorage.getItem(KEY_STORAGE);
      const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };
      if (key) headers['X-Customer-Key'] = key;
      const res = await fetch(`${API}/c/orders/${TOKEN}/link`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ platform: 'web', locale: navigator.language?.startsWith('ar') ? 'ar' : 'en' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        $('error').hidden = false;
        $('error').textContent = data.message || 'Could not link';
        return;
      }
      if (data.customer_key) localStorage.setItem(KEY_STORAGE, data.customer_key);
      linked = true;
      if (data.order) render(data.order);
    });

    load();
    setInterval(load, 3000);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw-customer.js').catch(() => {});
    }
  </script>
</body>
</html>
