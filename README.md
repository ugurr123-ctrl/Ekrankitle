# OdakKasa

Odak görevleriyle süre kazandıran ve günlük molaları planlayan bir React/Vite web prototipi. Sunucu veya hesap gerekmez; veriler aynı tarayıcıda saklanır.

**Sınır:** Bu sürüm, işletim sistemi genelinde başka uygulamaları veya bildirimleri engellemez. Gece kilidi ve mola sınırı yalnızca OdakKasa içindeki akışı etkiler.

## Çalıştırma

Node.js 24 ile `npm install`, sonra `npm run dev`.
Kontroller: `npm run lint`, `npm test`, `npm run build`.

Mola başladığında süre ayrılır. Erken kapatılırsa kullanılmayan saniyeler iade edilir. Gece aralığını, günün bitişini veya günlük limiti aşan mola açılamaz. Bir odak görevi günde bir kez pil kazandırır.
