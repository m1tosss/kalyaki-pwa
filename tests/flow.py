"""Integration checks with Chromium. Run with npm test (requires Python Playwright)."""
import os
import re
import shutil
import socket
import struct
import subprocess
import time
from urllib.request import urlopen
from contextlib import contextmanager
from playwright.sync_api import sync_playwright


@contextmanager
def serve():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    url = f'http://127.0.0.1:{port}/'
    proc = subprocess.Popen(['node', 'server.js'], env={**os.environ, 'PORT': str(port)})
    try:
        for _ in range(60):
            try:
                if urlopen(url, timeout=1).status == 200:
                    break
            except OSError:
                time.sleep(.1)
        yield url
    finally:
        proc.terminate()
        proc.wait()


def stroke(page, *pts):
    page.mouse.move(*pts[0])
    page.mouse.down()
    for pt in pts[1:]:
        page.mouse.move(*pt, steps=4)
    page.mouse.up()


def session(page):
    return page.evaluate("JSON.parse(localStorage['kalyaki.work'])")


def run():
    with serve() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        context = browser.new_context(viewport=dict(width=1280, height=800), has_touch=True)
        page = context.new_page()
        page.set_default_timeout(12000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('dialog', lambda d: d.accept())
        page.goto(url)
        # Chromium resolves a manifest id relative to the origin, not the
        # manifest directory. Two GitHub Pages apps must not share the root id.
        cdp = context.new_cdp_session(page)
        expected_id = url + 'kalyaki-pwa/'
        assert cdp.send('Page.getAppId')['appId'] == expected_id
        page.evaluate('navigator.serviceWorker.ready')
        page.wait_for_function('!!navigator.serviceWorker.controller')
        assert page.evaluate('caches.keys().then(keys=>keys.length)') == 1
        context.set_offline(True)
        page.reload()
        page.wait_for_selector('#pencils button')
        assert cdp.send('Page.getAppId')['appId'] == expected_id
        assert page.evaluate("fetch('./manifest.webmanifest').then(r=>r.json()).then(m=>m.id)") == '/kalyaki-pwa/'
        page.click('#magic')
        assert page.is_visible('#toast')
        page.click('#audio')
        page.click('#size')
        page.click('.sizes button:nth-child(2)')
        stroke(page, (494,334),(494,523),(762,525),(762,334),(494,334))
        stroke(page, (601,510),(603,440),(655,440),(654,518))
        page.click('[data-color="0"]')
        stroke(page, (456,338),(628,202),(799,348),(456,338))
        page.click('#undo')
        assert len(session(page)['strokes']) == 2
        page.click('#redo')
        assert len(session(page)['strokes']) == 3
        page.click('#magic')
        page.wait_for_selector('#result img')
        page.wait_for_selector('#magic-fx', state='hidden')
        picture = session(page)['scene']
        print('Two-tone house', picture,flush=True)
        assert picture['name']=='house' and picture['certain']
        assert sorted(picture['inks'])==[0,4] and picture['top']==0 and picture['bottom']==4
        page.emulate_media(reduced_motion='reduce')
        assert not page.locator('#again').count()
        def verify_download(orientation):
            page.wait_for_selector('#download:enabled')
            with page.expect_download() as downloaded:
                page.tap('#download')
            png=downloaded.value.path().read_bytes()
            assert png[:8]==b'\x89PNG\r\n\x1a\n'
            w,h=struct.unpack('>II',png[16:24])
            assert max(w,h)==1920 and (w > h)==(orientation=='landscape')
            assert page.is_visible('#result img')
        verify_download('landscape')
        page.click('#edit')
        page.reload()
        page.click('#magic')
        page.wait_for_selector('#result img')
        assert session(page)['scene']==picture
        assert page.evaluate("JSON.parse(localStorage['kalyaki.pictures']).length") == 1
        print('One stable result per drawing, direct PNG download OK', flush=True)
        page.reload()
        page.wait_for_selector('#result img')
        page.click('#gallery')
        assert page.locator('.grid button').count()==1
        page.locator('.grid button').first.click()
        with page.expect_download() as downloaded:
            page.click('dialog .primary')
        assert downloaded.value.path().read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
        page.click('#delete')
        page.click('dialog .primary')
        assert page.is_visible('dialog .empty')
        page.click('#close')
        page.click('#fresh')
        assert len(session(page)['strokes'])==0
        print('Offline gallery, undo, redo, export, fresh sheet OK',flush=True)

        page.set_viewport_size(dict(width=390,height=844))
        page.tap('[data-color="3"]')
        page.touchscreen.tap(130,320)
        page.tap('#eraser')
        page.touchscreen.tap(130,320)
        assert page.is_visible('#placeholder')
        page.tap('#undo')
        page.tap('#magic')
        page.wait_for_selector('#result img')
        assert session(page)['scene']['inks']==[3]
        verify_download('portrait')
        page.tap('#edit')
        page.tap('#clear')
        page.tap('dialog .primary')
        assert page.is_visible('#placeholder')
        page.tap('#lock')
        page.tap('#enable')
        page.wait_for_function("document.body.classList.contains('locked')")
        assert not any(page.is_visible(sel) for sel in ('#undo','#redo','#clear','#eraser','#gallery'))
        page.tap('#lock')
        assert not page.is_visible('dialog')
        page.tap('[data-color="2"]')
        def fingers(event, positions):
            cdp.send('Input.dispatchTouchEvent', dict(type=event,
                touchPoints=[dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(positions)]))
        fingers('touchStart',[(90,260),(100,390)])
        fingers('touchMove',[(100,270),(110,390)])
        fingers('touchMove',[(280,275),(290,395)])
        fingers('touchEnd',[])
        page.wait_for_function("JSON.parse(localStorage['kalyaki.work']).strokes.length===2")
        assert all(len(s['points'])>=4 for s in session(page)['strokes'])
        page.tap('#magic')
        page.wait_for_selector('#result img')
        assert session(page)['scene']['inks']==[2]
        assert not page.is_visible('#fresh') and not page.is_visible('#download')
        page.tap('#edit')
        page.set_viewport_size(dict(width=844,height=390))
        page.reload()
        page.wait_for_selector('body.locked')
        assert len(session(page)['strokes'])==2
        assert not page.is_visible('#placeholder')
        page.evaluate('history.back()')
        page.wait_for_selector('dialog[open]')
        assert page.inner_text('#modal-heading')=='Защита включена'
        page.tap('dialog button.primary')
        rect=page.locator('#lock').bounding_box()
        center=(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        fingers('touchStart',[center])
        fingers('touchMove',[(center[0]-80,center[1]+50)])
        fingers('touchEnd',[])
        assert not page.is_visible('#answer')
        fingers('touchStart',[center])
        page.wait_for_selector('#answer')
        fingers('touchEnd',[])
        page.wait_for_selector('#answer')
        text=page.inner_text('label[for=answer]')
        value=sum(map(int,re.findall('[0-9]+',text)))
        page.fill('#answer','0')
        page.click('dialog .primary')
        assert page.is_visible('.error') and page.is_visible('body.locked')
        page.fill('#answer',str(value))
        page.click('dialog .primary')
        page.wait_for_selector('#gallery')
        assert not page.is_visible('body.locked')
        assert session(page)['strokes']
        page.reload()
        page.wait_for_selector('#gallery')
        assert not page.is_visible('body.locked')
        print('One tap, eraser, multitouch, lock, accidental back, rotation, restore, parent gate OK',flush=True)
        assert not errors, errors
        browser.close()


if __name__ == '__main__':
    run()
