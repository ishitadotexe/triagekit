from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
s=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True)
 for w in (1280,375):
  page=b.new_page(viewport={'width':w,'height':920})
  page.goto(f'http://127.0.0.1:{s.server_port}/docs/')
  assert page.inner_text('#result h2')=='Bug'
  assert page.evaluate('document.documentElement.scrollWidth')<=w
  page.click('#clear')
  assert page.is_disabled('#run')
  page.fill('#issue','frobnicate')
  page.click('#run')
  page.select_option('select','Feature')
  page.click('.save')
  assert page.inner_text('#result h2')=='Feature'
  page.reload()
  assert page.inner_text('#saved')=='1'
  page.on('dialog',lambda d:d.accept())
  page.click('#reset')
  assert page.inner_text('#saved')=='0'
  print(w,'OK')
 b.close()
