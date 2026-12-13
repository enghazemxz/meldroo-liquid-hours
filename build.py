from pathlib import Path
import base64
root=Path(__file__).resolve().parent
s=(root/'template.html').read_text().replace('/* INSERT_FLUID_JS */',(root/'tide.js').read_text())
for marker,name,typ in [('__BG__','background.jpg','jpeg'),('__MARK__','wordmark.png','png')]:
 s=s.replace(marker,'data:image/'+typ+';base64,'+base64.b64encode((root/name).read_bytes()).decode())
(root/'index.html').write_text(s)
