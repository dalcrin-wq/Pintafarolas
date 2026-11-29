# Crea las páginas con el Firebase falso: demo-host.html y demo-play.html (para demo.html y las pruebas) y harness.html.
import re, pathlib
d = pathlib.Path(__file__).resolve().parent.parent
im = '<script type="importmap">{"imports":{"./js/firebase.js":"./test/fakedb.js"}}</script>\n'
for src, dst in [("index.html", "demo-host.html"), ("play.html", "demo-play.html")]:
    s = (d / src).read_text()
    s = s.replace('<link rel="stylesheet"', im + '  <link rel="stylesheet"', 1)
    (d / dst).write_text(s)
(d / "harness.html").write_text("""<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#222;width:1920px;height:1080px;overflow:hidden;font-family:sans-serif}
#host{position:absolute;left:0;top:0;width:1400px;height:788px;border:0}
.ph{position:absolute;width:390px;height:844px;border:0;transform-origin:0 0;transform:scale(.6);border-radius:20px;background:#fff}
.lab{position:absolute;color:#ccc;font-size:14px}
</style></head><body>
<iframe id="host" src="demo-host.html?uid=HOST"></iframe>
<div id="phones"></div>
<script>
const P = new URLSearchParams(location.search);
window.addPhones = (n, room) => {
  const box = document.getElementById('phones');
  box.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const f = document.createElement('iframe');
    f.className = 'ph'; f.id = 'p' + i;
    const col = i % 2, row = Math.floor(i / 2);
    f.style.left = (1420 + col * 245) + 'px'; f.style.top = (row * 520 + 20) + 'px';
    f.src = 'demo-play.html?uid=P' + i + '&room=' + room;
    box.appendChild(f);
  }
};
</script></body></html>""")
print("ok")
