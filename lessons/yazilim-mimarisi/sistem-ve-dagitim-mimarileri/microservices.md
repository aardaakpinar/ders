# Microservices

> Uygulama, bağımsız dağıtılabilen ve tek bir iş yeteneğine odaklanan küçük servislerden oluşur. Her servis kendi verisine sahiptir.

## Problem

Büyük bir monolitte her değişiklik tüm uygulamanın yeniden dağıtılmasını gerektirir. Ekipler birbirini bekler ve parçalar ayrı ayrı ölçeklenemez.

## Çözüm ve çalışma mantığı

Her servis bir iş yeteneğine odaklanır ve kendi veritabanını yönetir. Servisler ağ üzerinden HTTP/gRPC ile veya olaylarla haberleşir.

### 1. Sınırları belirleyin

Sınırlar iş alanına göre belirlenir (bounded context).

### 2. Servisleri bağımsız yönetin

Her servis bağımsız geliştirilir, test edilir ve dağıtılır.

### 3. Sözleşmeler kullanın

Servisler sözleşmeler (API şeması) ile konuşur.

### 4. Ortak kaygıları çözün

Ortak kaygılar (giriş noktası, gözlemlenebilirlik, direnç) altyapı desenleriyle çözülür.

Başlamadan önce kendinize şunları sorun: Birden fazla bağımsız ekip var mı? Parçalar farklı hızda ölçekleniyor mu? CI/CD, izleme ve loglama olgun mu?

## Yapı

```mermaid
flowchart LR
    C["Client"] --> GW["API Gateway"]
    GW --> S["Sipariş Servisi"] --> D1["DB-1"]
    GW --> ST["Stok Servisi"] --> D2["DB-2"]
    GW --> P["Ödeme Servisi"] --> D3["DB-3"]
```

## Kod örneği

Kod örnekleri varsayılan olarak gizlidir. Görmek için başlığa tıklayın.

<details>

<summary>Kodu göster: JavaScript</summary>

```js
// stock-service
app.get("/stock/:id", (req, res) => res.json({ id: req.params.id, qty: 12 }));

// order-service
app.post("/orders", async (req, res) => {
  const r = await fetch(`http://stock-service/stock/${req.body.productId}`);
  const stock = await r.json();
  if (stock.qty < req.body.qty) return res.status(409).json({ error: "Stok yetersiz" });
  res.status(201).json({ id: crypto.randomUUID() });
});
```

</details>

## Ne zaman kullanılır

* Birden fazla ekip, bağımsız dağıtım ihtiyacı
* Parçaların farklı ölçeklenme gereksinimleri
* Olgun DevOps kültürü

## Ne zaman kullanılmamalı

* Küçük ekip, belirsiz ürün alanı
* Operasyon kapasitesi sınırlıysa

## Artılar

* Bağımsız dağıtım ve ölçekleme
* Ekip özerkliği
* Hata izolasyonu
* Teknoloji çeşitliliği

## Eksiler

* Dağıtık sistem karmaşıklığı (ağ, gecikme, kısmi hata)
* Dağıtık tutarlılık zorluğu
* Operasyon ve gözlemlenebilirlik yükü
* Test etmek zorlaşır

## Sık yapılan hatalar

* Dağıtık monolit: servisler birbirine sıkı bağlı ve birlikte dağıtılıyor
* Paylaşılan veritabanı kullanmak
* Servisleri çok küçük bölmek (nano servis)

## Gerçek hayattan örnekler

Netflix, Amazon, Uber gibi büyük platformların mimarileri.

## İlişkili desenler

* [Modular Monolith](modular-monolith.md): Daha hafif alternatif
* [API Gateway](../mikroservis-ve-dagitik-sistem-desenleri/api-gateway.md): Giriş noktası
* [Saga Pattern](../mikroservis-ve-dagitik-sistem-desenleri/saga.md): Dağıtık iş akışı
* [Circuit Breaker](../mikroservis-ve-dagitik-sistem-desenleri/circuit-breaker.md): Hata dayanıklılığı

