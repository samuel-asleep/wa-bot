import { createServer, type Server } from 'node:http'

const PORT = parseInt(process.env.PORT ?? '3000', 10)

let currentQr: string | null = null
let server: Server | null = null

const HTML = (qr: string | null) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>WA Bot — QR</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0a0a;font-family:Arial,sans-serif;color:#fff}
  .card{background:#111;border:1px solid #222;border-radius:16px;padding:32px;text-align:center;max-width:360px;width:100%}
  h1{font-size:18px;margin-bottom:6px}
  p{font-size:12px;color:#666;margin-bottom:24px}
  #qr{display:flex;align-items:center;justify-content:center;min-height:200px}
  canvas{border-radius:8px}
  .waiting{color:#444;font-size:14px}
  .connected{color:#22c55e;font-size:16px;font-weight:700}
</style>
</head>
<body>
<div class="card">
  <h1>WhatsApp Bot</h1>
  <p>Scan with WhatsApp → Linked Devices</p>
  <div id="qr">
    ${qr
      ? `<canvas id="c"></canvas><script>
          (function(){
            var data = ${JSON.stringify(qr)};
            var img = document.getElementById('c');
            if(window.QRCode){new QRCode(img,{text:data,width:256,height:256})}
          })()
        </script>`
      : '<span class="waiting">Waiting for QR...</span>'
    }
  </div>
  ${qr ? '' : '<meta http-equiv="refresh" content="3">'}
</div>
<script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script>
${qr ? `<script>
  (function(){
    var el = document.getElementById('c');
    el.innerHTML = '';
    new QRCode(el, { text: ${JSON.stringify(qr)}, width: 256, height: 256, colorDark: '#000', colorLight: '#fff' });
  })()
</script>` : ''}
</body>
</html>`

export function startQrServer() {
  server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(HTML(currentQr))
  })

  server.listen(PORT, () => {
    console.log(`QR server running at http://localhost:${PORT}`)
  })
}

export function setQr(qr: string) {
  currentQr = qr
}

export function clearQr() {
  currentQr = null
}
