# Shorts üretici

Senaryo dosyasından 1080x1920 dikey futbol videosu üretir. Görüntü ve müzik özgündür; maç görüntüsü kullanılmaz.

```
node shorts/uret.js shorts/senaryolar/messi-yuruyor.json --kareler          # önizleme kareleri
node shorts/uret.js shorts/senaryolar/messi-yuruyor.json                    # müzikli video
node shorts/uret.js shorts/senaryolar/messi-yuruyor.json --ses model.onnx   # Türkçe seslendirmeli
```

Gerekenler: Node + Playwright (Chromium), ffmpeg, Python + numpy; seslendirme için `piper-tts` ve bir Türkçe Piper modeli.
`tr_TR-dfki` modeli CC BY-NC-SA lisanslıdır (ticari kullanım yok); okul tanıtımı yapan bir kanalda kullanmayın.

Yeni video: `senaryolar/` altındaki dosyayı kopyalayıp metinleri değiştirin.
Sahne tipleri: `yuruyus`, `tarama`, `bosluk`, `duvar1`, `duvar2`, `duvar3`, `arkadas`, `yuruyusSon`. Yeni hareketler `sahne.html` içine eklenir.
Video çıktısı `cikti/` klasörüne yazılır ve depoya eklenmez.
