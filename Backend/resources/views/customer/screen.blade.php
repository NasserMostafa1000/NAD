<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>NAD Customer Screen</title>
  <style>
    :root { --brand: #6B3A22; --ink: #1a1210; }
    * { box-sizing: border-box; }
    html, body { margin: 0; height: 100%; }
    body {
      font-family: "Segoe UI", system-ui, sans-serif;
      background: linear-gradient(160deg, #FBF8F6 0%, #F0E6DF 100%);
      color: var(--ink);
      display: grid; place-items: center;
      overflow: hidden;
    }
    .wrap { text-align: center; padding: 32px; width: min(1100px, 100%); }
    .brand { font-size: clamp(22px, 3vw, 36px); font-weight: 700; opacity: .7; margin-bottom: 12px; }
    .idle-title { font-size: clamp(40px, 7vw, 72px); font-weight: 800; margin: 0; }
    .idle-sub { margin-top: 16px; font-size: clamp(18px, 2.4vw, 28px); color: #666; }
    .number {
      font-size: clamp(96px, 22vw, 220px); font-weight: 900; line-height: 1;
      color: var(--brand); margin: 8px 0 24px;
    }
    .badge {
      display: inline-block; padding: 10px 22px; border-radius: 999px;
      background: #fff; font-weight: 700; font-size: 20px; color: var(--brand);
      box-shadow: 0 8px 24px rgba(0,0,0,.06);
    }
    .qr {
      margin: 28px auto 0; width: min(320px, 42vw); aspect-ratio: 1;
      background: #fff; border-radius: 24px; padding: 16px;
      box-shadow: 0 16px 40px rgba(0,0,0,.08);
    }
    .qr img { width: 100%; height: 100%; object-fit: contain; }
    .scan { margin-top: 18px; font-size: clamp(16px, 2vw, 22px); color: #555; }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="wrap">
    <div id="idle">
      <p class="brand" id="idleBrand">NAD</p>
      <h1 class="idle-title">Welcome</h1>
      <p class="idle-sub" id="idleSub">Scan the QR when your order appears</p>
    </div>
    <div id="showing" class="hidden">
      <p class="brand" id="showBrand">NAD</p>
      <div class="badge" id="statusBadge">Your order</div>
      <div class="number" id="orderNumber">—</div>
      <div class="qr"><img id="qrImg" alt="Order QR"></div>
      <p class="scan">Scan with your phone for alerts</p>
    </div>
  </div>
  <script>
    const BRANCH = @json($branch);
    const API = @json(url('/api/v1'));
    let lastId = null;

    async function tick() {
      try {
        const res = await fetch(`${API}/display/${BRANCH}/live`, { headers: { Accept: 'application/json' } });
        const data = await res.json();
        if (!res.ok) return;
        const color = data.branding?.color || '#6B3A22';
        document.documentElement.style.setProperty('--brand', color);
        const name = data.branding?.name || 'NAD';
        document.getElementById('idleBrand').textContent = name;
        document.getElementById('showBrand').textContent = name;
        document.getElementById('idleSub').textContent = data.branch_name
          ? `${data.branch_name} · Scan when your number appears`
          : 'Scan the QR when your order appears';

        if (data.state === 'showing' && data.order) {
          document.getElementById('idle').classList.add('hidden');
          document.getElementById('showing').classList.remove('hidden');
          document.getElementById('orderNumber').textContent = '#' + data.order.number;
          document.getElementById('statusBadge').textContent =
            data.order.status === 'called' ? 'Ready — scan for alerts' : 'Scan to get alerts';
          const url = data.order.qr?.url || '';
          if (url) {
            document.getElementById('qrImg').src =
              'https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=' + encodeURIComponent(url);
          }
          lastId = data.order.id;
        } else {
          document.getElementById('showing').classList.add('hidden');
          document.getElementById('idle').classList.remove('hidden');
          lastId = null;
        }
      } catch (_) {}
    }
    tick();
    setInterval(tick, 2000);
  </script>
</body>
</html>
