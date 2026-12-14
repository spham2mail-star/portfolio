# Drive _studio.html to render stills (and frames for the loop) as transparent PNGs.
import asyncio, base64, json, sys
from playwright.async_api import async_playwright
async def run(jobs):
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome", args=["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist","--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width":1300,"height":1600})
        pg.on("pageerror", lambda e: print("ERR", e))
        await pg.goto("http://localhost:8765/tools/hifi-renders/studio.html")
        await pg.evaluate("window.go")
        for out, opts in jobs:
            url = await pg.evaluate("o => shot(o)", opts)
            open(out, "wb").write(base64.b64decode(url.split(",")[1]))
            print("wrote", out, flush=True)
        await b.close()
jobs = json.load(open(sys.argv[1]))
asyncio.run(run(jobs))
