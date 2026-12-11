from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlparse, unquote
from pathlib import Path
import mimetypes, json, sys
ROOT=Path.cwd(); DIST=ROOT/'dist'; OUT=ROOT/'.screenshots'; OUT.mkdir(exist_ok=True)
def serve(route):
    url=urlparse(route.request.url)
    # Deployment adds host-managed telemetry. Keep the fixture offline without
    # introducing a rejected analytics request into the application's error log.
    if route.request.url == 'https://www.designarena.ai/api/agon/page-views':
        return route.fulfill(status=204, headers={'Access-Control-Allow-Origin':'*'}, body='')
    if url.hostname == 'cdn.jsdelivr.net' and '/rrweb@' in url.path:
        return route.fulfill(status=200, content_type='application/javascript', body='/* Host recorder disabled in offline QA. */')
    if url.hostname!='lootvault.test': return route.abort()
    dest=(DIST/unquote(url.path).lstrip('/')).resolve()
    if not dest.is_file(): dest=DIST/'index.html'
    return route.fulfill(status=200, body=dest.read_bytes(),content_type=mimetypes.guess_type(str(dest))[0] or 'application/octet-stream')
def load(page,path):
    page.goto('http://lootvault.test'+path,wait_until='networkidle');page.evaluate('document.fonts.ready');page.wait_for_timeout(100)
def capture(page,name): page.screenshot(path=str(OUT/(name+'.png')),animations='disabled')
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox']);ctx=browser.new_context(viewport={'width':1440,'height':930}, device_scale_factor=1);ctx.route('**/*',serve);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    load(page,'/');capture(page,'home-desktop');print('Home layout:',page.locator('.hero').bounding_box(),page.locator('.stats-bar').bounding_box());
    for path in ['/packs','/deals','/advent','/account/profile','/rewards','/events','/battles','/battles/create','/draw','/dashboard']:
        load(page,path);print(path,'title:',page.title(),'broken images:',page.locator('img').evaluate_all('(els)=>els.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)'));capture(page,path.strip('/').replace('/','-'))
    load(page,'/dashboard?modal=deposit&step=address&currency=ETH');capture(page,'deposit-address');expect(page.get_by_role('dialog')).to_be_visible()
    page.keyboard.press('Escape');load(page,'/advent?modal=cart');capture(page,'cart-empty');page.keyboard.press('Escape')
    page.set_viewport_size({'width':390,'height':844});load(page,'/');capture(page,'home-mobile')
    for path in ['/packs','/deals','/events','/advent','/battles/create','/account/profile','/draw']:
        load(page,path);overflow=page.evaluate('({w:innerWidth,scroll:document.documentElement.scrollWidth})');print('Mobile',path,overflow);capture(page,'mobile-'+path.strip('/').replace('/','-'))
    print('PAGE ERRORS',errors);browser.close();
    if errors: sys.exit(1)
