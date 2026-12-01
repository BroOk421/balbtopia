#!/usr/bin/env python3
# Prints the `insert into public.world_name_items` rows for supabase/schema.sql (RARE WORLD NAMES): every item's name
# and id, upper-case letters / digits only, 1-16 long (a world called that costs 200,000 gold to make).
# Opens the game in headless Chrome to read ITEMS. Needs: pip install playwright (and Chrome / Chromium).
#   python3 scripts/make-world-names.py > /tmp/names.sql
import json, re, subprocess, sys, time, os
from playwright.sync_api import sync_playwright
www = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'www')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '-d', www], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        exe = next((x for x in ['/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(x)), None)
        b = p.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else p.chromium.launch()
        pg = b.new_page()
        pg.goto('http://localhost:8765/index.html')
        pg.wait_for_timeout(4000)
        items = pg.evaluate("() => { const o = {}; for (const k in ITEMS) o[k] = ITEMS[k].name || ''; return o; }")
        b.close()
finally:
    srv.kill()
names = set()
for k, v in items.items():
    for t in (k, v):
        n = re.sub(r'[^A-Z0-9]', '', str(t).upper())
        if 1 <= len(n) <= 16:
            names.add(n)
names = sorted(names)
rows = ',\n  '.join(', '.join("('%s')" % n for n in names[i:i + 10]) for i in range(0, len(names), 10))
print('insert into public.world_name_items (name) values\n  ' + rows + '\non conflict (name) do nothing;')
