"""End-to-end browser test.   pip install playwright && playwright install chromium
                              python3 tools/smoke_test.py            (serves the repo itself)
Visits every villager and spot, opens cards and the journal, checks for JavaScript errors,
and saves screenshots to /tmp/hazateres-*.png. Exit code 1 on failure."""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORT = 8799
SHOTS = os.environ.get('SHOTS', '/tmp')


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


async def main():
    serve()
    people = json.load(open(os.path.join(ROOT, 'data', 'villagers.json'), encoding='utf-8'))['villagers']
    spots = json.load(open(os.path.join(ROOT, 'data', 'spots.json'), encoding='utf-8'))
    projects = json.load(open(os.path.join(ROOT, 'data', 'projects.json'), encoding='utf-8'))
    fails, errors = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 760})
        pg.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
        pg.on('console', lambda m: errors.append(f'console: {m.text}') if m.type == 'error' else None)
        pg.on('requestfailed', lambda r: errors.append(f'request failed: {r.url}'))
        pg.on('response', lambda r: errors.append(f'HTTP {r.status}: {r.url}') if r.status >= 400 else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        await pg.wait_for_selector('#t-start:not([disabled])', timeout=20000)
        await pg.screenshot(path=f'{SHOTS}/hazateres-1-title.png')
        await pg.keyboard.press('Enter')
        await pg.wait_for_timeout(2200)
        await pg.evaluate('game.state.reset()')

        async def layer():
            return await pg.evaluate('game.ui.layer()')

        # every villager: walk up, talk, read the greeting, leave
        for vid, v in people.items():
            ok = await pg.evaluate(f'game.goTo({json.dumps(vid)})')
            await pg.wait_for_timeout(120)
            await pg.keyboard.press('e')
            await pg.wait_for_timeout(250)
            name = await pg.text_content('#d-name')
            if await layer() != 'dialogue' or name != v['name']:
                fails.append(f'villager {vid}: dialogue did not open (layer={await layer()}, name={name!r}, goTo={ok})')
            for _ in range(12):       # click through greet lines until the menu shows
                if await pg.locator('#d-choices button').count():
                    break
                await pg.keyboard.press('e'); await pg.wait_for_timeout(60)
            if not await pg.locator('#d-choices button').count():
                fails.append(f'villager {vid}: no menu after greeting')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)

        # a full "show me the work" flow → card → live viewer
        await pg.evaluate("game.goTo('halasz')"); await pg.wait_for_timeout(200)
        await pg.keyboard.press('e'); await pg.wait_for_timeout(200)
        for _ in range(10):
            if await pg.locator('#d-choices button').count(): break
            await pg.keyboard.press('e'); await pg.wait_for_timeout(60)
        await pg.keyboard.press('1')
        for _ in range(12):
            if await layer() == 'card': break
            await pg.keyboard.press('e'); await pg.wait_for_timeout(80)
        if await layer() != 'card':
            fails.append('card did not open from the fisherman')
        await pg.screenshot(path=f'{SHOTS}/hazateres-2-card.png')
        await pg.click('#c-try'); await pg.wait_for_timeout(800)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)

        # journal lists every project
        await pg.keyboard.press('j'); await pg.wait_for_timeout(500)
        n = await pg.locator('.j-item:not(.future)').count()
        if n != len(projects):
            fails.append(f'journal shows {n} projects, data has {len(projects)}')
        await pg.screenshot(path=f'{SHOTS}/hazateres-3-journal.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)

        # every spot
        for sid, s in spots.items():
            pos = await pg.evaluate(f"(() => {{ const s = game.data.map.spots.find(s => s.id === {json.dumps(sid)}); game.teleport(s.x, s.y + 4); return [s.x, s.y]; }})()")
            await pg.wait_for_timeout(250)
            await pg.keyboard.press('e'); await pg.wait_for_timeout(400)
            want = 'rest' if s.get('rest') else 'dialogue'
            if await layer() != want:
                fails.append(f'spot {sid}: expected {want}, got {await layer()}')
            if want == 'rest':
                await pg.wait_for_timeout(1700); await pg.keyboard.press('e')
            else:
                await pg.keyboard.press('Escape')
            await pg.wait_for_timeout(300)

        # zones switch the HUD
        for z in json.load(open(os.path.join(ROOT, 'assets', 'gen', 'world.json')))['zones']:
            await pg.evaluate(f"game.teleport(32 * 16, {(z['top'] + z['bottom']) // 2})")
            await pg.wait_for_timeout(300)
            got = await pg.evaluate('document.body.dataset.zone')
            if got != z['id']:
                fails.append(f'zone {z["id"]}: body data-zone is {got}')
        await pg.screenshot(path=f'{SHOTS}/hazateres-4-zone.png')
        await b.close()

    errors = [e for e in errors if 'favicon' not in e and 'GL Driver' not in e and 'dog.ceo' not in e]
    for e in errors:
        print('  JS   ', e)
    for f in fails:
        print('  FAIL ', f)
    print(f'{len(fails)} failure(s), {len(errors)} error(s) · {len(people)} villagers · {len(spots)} spots tested · screenshots in {SHOTS}')
    sys.exit(1 if fails or errors else 0)


asyncio.run(main())
