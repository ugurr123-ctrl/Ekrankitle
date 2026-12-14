"""Play through the daily brain recharge against the local Vite entry point."""
import os
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('ODAK_URL', 'http://127.0.0.1:4190/')
KEY = 'odakkasa_playful_v3'
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.environ.get('ODAK_CHROMIUM'), args=['--no-sandbox', '--disable-dev-shm-usage'])
    p = browser.new_page(viewport={'width': 360, 'height': 740}, timezone_id='Europe/Istanbul')
    p.clock.install(time=datetime(2026, 12, 13, 9, tzinfo=timezone.utc))
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(BASE, wait_until='domcontentloaded')
    expect(p.get_by_role('heading', name='Zamanın sende kalsın.')).to_be_visible()
    btn = lambda name: p.get_by_role('button', name=name, exact=True).filter(visible=True)
    btn('Planımı kur').click()
    p.get_by_role('button', name='Dersime veya işime odaklanmak').click()
    btn('Devam et').click()
    p.get_by_role('button', name='Akşam ve yatmadan önce').click()
    btn('Devam et').click()
    btn('30 dakika').click()
    btn('Devam et').click()
    btn('Planımı aç').click()
    btn('Şarj et').click()
    state = lambda: p.evaluate('(key) => JSON.parse(localStorage.getItem(key))', KEY)
    before = state()
    answers = p.evaluate("async () => (await import('/src/data/puzzle.ts')).dailyPuzzle('2026-12-13').map(q => q.answer)")
    btn('Bulmacayı başlat').click()
    expect(p.get_by_text('Soru 1 / 3', exact=True)).to_be_visible()
    expect(btn('Yanıtı kontrol et')).to_be_disabled()
    wrong = p.get_by_role('group', name='Yanıt seçenekleri').get_by_role('button').filter(has_not_text=answers[0]).first
    wrong.click()
    btn('Yanıtı kontrol et').click()
    expect(p.get_by_text('Bir daha dene.', exact=False)).to_be_visible()
    assert state()['balanceSeconds'] == before['balanceSeconds']
    btn('Turu bırak').click()
    expect(p.get_by_role('heading', name='Günün bulmacası')).to_be_visible()
    btn('Bulmacayı başlat').click()
    for i, answer in enumerate(answers):
        expect(p.get_by_text(f'Soru {i+1} / 3', exact=True)).to_be_visible()
        assert p.evaluate('document.documentElement.scrollWidth===window.innerWidth')
        btn(answer).click()
        btn('Yanıtı kontrol et').click()
    expect(p.get_by_role('heading', name='Bugünkü şarj tamam')).to_be_visible()
    p.wait_for_function('(key) => JSON.parse(localStorage.getItem(key)).lastPuzzleDate === "2026-12-13"', arg=KEY)
    assert state()['balanceSeconds'] == before['balanceSeconds'] + 180
    p.reload()
    btn('Şarj et').click()
    expect(p.get_by_role('heading', name='Bugünkü şarj tamam')).to_be_visible()
    expect(btn('Bulmacayı başlat')).to_have_count(0)
    p.clock.set_fixed_time(datetime(2026, 12, 14, 9, tzinfo=timezone.utc))
    p.evaluate("window.dispatchEvent(new Event('focus'))")
    expect(btn('Bulmacayı başlat')).to_be_visible()
    assert not errors, errors
    browser.close()
print('OdakKasa mobile puzzle play-through passed')
