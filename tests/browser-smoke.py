"""Run against a local Vite preview; ODAK_CHROMIUM can point to a local Chromium binary."""
import os
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('ODAK_URL', 'http://127.0.0.1:4189/')
KEY = 'odakkasa_playful_v3'

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.environ.get('ODAK_CHROMIUM'), args=['--no-sandbox', '--disable-dev-shm-usage'])
    p = b.new_page(viewport={'width': 360, 'height': 740}, timezone_id='Europe/Istanbul')
    p.clock.install(time=datetime(2026, 12, 13, 9, tzinfo=timezone.utc))
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(BASE)
    expect(p.get_by_role('heading', name='Zamanın sende kalsın.')).to_be_visible()
    btn = lambda name: p.get_by_role('button', name=name, exact=True).filter(visible=True)
    btn('Planımı kur').click()
    expect(btn('Devam et')).to_be_disabled()
    p.get_by_role('button', name='Dersime veya işime odaklanmak').click()
    btn('Devam et').click()
    p.get_by_role('button', name='Akşam ve yatmadan önce').click()
    btn('Devam et').click()
    btn('30 dakika').click()
    btn('Devam et').click()
    btn('Geri').click()
    expect(btn('30 dakika')).to_have_attribute('aria-pressed', 'true')
    btn('Devam et').click()
    if btn('Instagram').get_attribute('aria-pressed') != 'true':
        btn('Instagram').click()
    btn('Planımı aç').click()
    expect(p.get_by_text('Web önizlemesi', exact=False)).to_be_visible()
    p.reload()
    expect(p.get_by_text('Web önizlemesi', exact=False)).to_be_visible()
    state = lambda: p.evaluate('(key) => JSON.parse(localStorage.getItem(key))', KEY)
    assert state()['profile']['dailyLimitMin'] == 30
    assert p.evaluate('document.documentElement.scrollWidth===window.innerWidth')
    expect(p.get_by_label('Bugünkü mola bütçesi')).to_be_visible()
    btn('İlerleme').click()
    expect(p.get_by_text('Son 7 gün')).to_be_visible()
    expect(p.get_by_text('yapılan görev').locator('..').locator('p').first).to_have_text('0')
    btn('Kurallar').click()
    btn('Test et').first.click()
    p.get_by_role('dialog').get_by_role('button', name='5 dk', exact=True).click()
    p.wait_for_function('(key) => JSON.parse(localStorage.getItem(key)).balanceSeconds===600', arg=KEY)
    p.clock.fast_forward(61_000)
    btn('Kilitle').click()
    p.wait_for_function('(key) => JSON.parse(localStorage.getItem(key)).unlockedUntil===null', arg=KEY)
    assert 835 <= state()['balanceSeconds'] <= 840
    assert state()['logs'][0]['type'] == 'spend'
    p.clock.set_fixed_time(datetime(2026, 12, 13, 21, tzinfo=timezone.utc))
    btn('Test et').first.click()
    expect(p.get_by_text('Gece kilidi açık.', exact=False)).to_be_visible()
    p.get_by_role('dialog').get_by_role('button', name='Kapat').first.click()
    btn('2:1 Sıkı 2 dk görev = 1 dk pil').click()
    btn('Şarj et').click()
    p.locator('article').filter(has=p.get_by_role('heading',name='Ders çalış',exact=True)).get_by_role('button').nth(1).click()
    dialog = p.get_by_role('dialog')
    dialog.get_by_role('button', name='5 dk', exact=True).click()
    expect(dialog.get_by_text('+2 dk pil kazanımı')).to_be_visible()
    btn('Şarjı başlat').click()
    p.clock.set_fixed_time(datetime(2026, 12, 13, 21, 6, tzinfo=timezone.utc))
    p.clock.fast_forward(360_000)
    btn('Piline ekle (+2 dk)').click()
    p.wait_for_function('(key) => JSON.parse(localStorage.getItem(key)).completedTasksTotal===1', arg=KEY)
    btn('İlerleme').click()
    expect(p.get_by_text('yapılan görev').locator('..').locator('p').first).to_have_text('1')
    p.reload()
    btn('İlerleme').click()
    expect(p.get_by_text('yapılan görev').locator('..').locator('p').first).to_have_text('1')
    btn('Kurallar').click()
    while btn('Planda').count():
        btn('Planda').first.click()
    p.get_by_role('navigation',name='Alt menü').get_by_role('button').first.click()
    btn('Mola uygulaması seç').click()
    expect(p.get_by_role('heading',name='Kurallar')).to_be_visible()
    assert not errors, errors
    print('Onboarding, refresh persistence, mobile footprint, real break settlement and night rule verified.')
