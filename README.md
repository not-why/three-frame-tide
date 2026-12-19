# Frame Tide

Three.js WebGLRenderer için bağımlılıksız dinamik çözünürlük denetleyicisi.
Kare süreleri uzadığında çizilen piksel sayısını azaltır. Özellikle yüksek
çözünürlükte GPU yükü fazlaysa yardımcı olabilir. CPU veya ekran yenileme
hızı sınırlıysa FPS artışı sağlamayabilir.

## Kullanım

`frame-tide.mjs` dosyasını projenize kopyalayın. Mevcut çizim döngünüze
aşağıdaki gibi ekleyin. Canvas boyutunu CSS ile ayarlayın.

```js
import { frameTide } from './frame-tide.mjs';

const max = Math.min(window.devicePixelRatio, 1.6);
const quality = frameTide(renderer, { target: 60, max, min: max * 0.55 });

function draw(time) {
  const ratio = quality.tick(time);
  renderer.render(scene, camera);
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
```

- `tick(time)` milisaniye cinsinden kare zaman damgasını alır ve geçerli piksel oranını döndürür.
- `reset()` duraklama sonrası ölçümleri sıfırlar ve çözünürlüğü korur.
- `restore()` üst sınıra döner. Sabit çözünürlük için ardından `tick` çağrılarını durdurun.
- Varsayılan hedef 60 FPS, üst sınır başlangıçtaki piksel oranı, alt sınır bunun %55’idir. Oranlar mutlak değerlerdir.
- Harici render hedefleri kullanıyorsanız boyutlarını ayrıca eşitleyin.

## Karar yöntemi

En az 600 ms ve beş örnek içeren her pencerede kare süresinin 80. yüzdelik
değeri hesaplanır. Bu değer hedef sürenin %115'ini geçerse oran karekök
kuralıyla bir seferde en fazla %20 düşer. Dört ardışık pencerede hedef
sürenin %104'ü aşılmazsa üst sınırın %5'i kadar artar. Değişikliklerden
sonra 700 ms beklenir. 500 ms üzerindeki kesintiler ölçümü sıfırlar.

Örneğin piksel oranı 1'den 0,8'e düşerse aynı CSS boyutunda yaklaşık %36
daha az piksel çizilir. Görüntü keskinliği azalabilir. Performansı ölçmek
için aynı sahneyi sabit ve otomatik oranlarda karşılaştırın.

## Test

Node.js 18 ve üzeri ile `node --test test.mjs` çalıştırın.
