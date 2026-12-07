"""Makes the card screenshot for one or more projects.      python3 tools/shots.py kutyas filmkereso
Opens the project's url (from data/projects.json) at 1280x800 and saves a 640x400 JPG to the "img" path.
With no arguments it makes every screenshot that is missing."""
import asyncio, functools, http.server, json, os, sys, threading
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORT = 8798


async def main(ids):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    projects = json.load(open(os.path.join(ROOT, 'data', 'projects.json'), encoding='utf-8'))
    if not ids:
        ids = [k for k, p in projects.items() if p.get('img') and not os.path.exists(os.path.join(ROOT, p['img']))]
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 800})
        for pid in ids:
            pr = projects.get(pid)
            if not pr or not pr.get('img'):
                print('skip', pid, '(unknown project or no "img" path)')
                continue
            url = pr['url'] if pr['url'].startswith('http') else f'http://127.0.0.1:{PORT}/{pr["url"]}'
            await pg.goto(url)
            await pg.wait_for_timeout(int(pr.get('shotDelayMs', 900)))
            tmp = '/tmp/_shot.png'
            await pg.screenshot(path=tmp)
            out = os.path.join(ROOT, pr['img'])
            os.makedirs(os.path.dirname(out), exist_ok=True)
            Image.open(tmp).convert('RGB').resize((640, 400), Image.LANCZOS).save(out, quality=82)
            print('saved', pr['img'])
        await b.close()
    srv.shutdown()


asyncio.run(main(sys.argv[1:]))
