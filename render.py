from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, base64, shutil, sys
root=Path(__file__).resolve().parent
with sync_playwright() as p:
    exe=shutil.which('chromium') or shutil.which('google-chrome')
    b=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':540,'height':960});page.on('pageerror',lambda e:print(e,flush=True));html=(root/'index.html').read_text();
    for font in (root/'fonts').glob('*.otf'):
        html=html.replace('fonts/'+font.name, 'data:font/otf;base64,'+base64.b64encode(font.read_bytes()).decode());
    page.set_content(html); print(page.evaluate('brandReady()'),flush=True);page.evaluate('setExport()')
    for t in [0,.7,.95,1.2,1.5,1.85,2.3,3.5,4.4,5.0,7.17]:
        img=page.evaluate('(t)=>{renderAt(t);return stage.toDataURL("image/png").split(",")[1]}',t);(root/f'check-{t}.png').write_bytes(base64.b64decode(img))
    if '--preview' not in sys.argv:
        page.evaluate('setExport()')
        proc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','60','-i','-','-c:v','libx264','-threads','4','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'tide-branded-reel.mp4')],stdin=subprocess.PIPE)
        for i in range(432):
            img=page.evaluate('(t)=>{renderAt(t);return stage.toDataURL("image/jpeg",0.94).split(",")[1]}',i/60);proc.stdin.write(base64.b64decode(img))
        proc.stdin.close();assert proc.wait()==0
    b.close()
