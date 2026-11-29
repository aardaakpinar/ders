---
description: >-
    Regex'in dilden bağımsız temellerini, Java ve JavaScript/TypeScript
    API'lerini örneklerle anlatan bir ders. Temel kurallardan ReDoS
    ve gerçek doğrulama örneklerine kadar kademeli ilerler.
---

# Regex

### Bu ders kimler için?

- Metin içinde arama, doğrulama veya veri çıkarma yapanlar
- Java ya da JavaScript/TypeScript ile regex kullanmaya başlayanlar
- Aynı desenin farklı motorlarda neden farklı sonuç verdiğini merak edenler
- Form doğrulaması, log ayrıştırma ve metin dönüştürme işleriyle uğraşanlar

Programlamaya dair temel kavramları (değişken, döngü, fonksiyon) bilmen yeterli. Regex'in kendisi sıfırdan anlatılır.

### Gereksinimler

- Tarayıcı veya Node.js konsolu — JS örneklerini çalıştırmak için
- [regex101](https://regex101.com/?flavor=javascript) — desenleri görsel olarak denemek için; Java bölümünde flavor'ı **Java 8+** yap
- Java örnekleri için JDK 17+ (opsiyonel; kod örnekleri sadeleştirilmiştir)

### Nasıl ilerlemeli?

1. Bölümleri sırayla oku. Başlangıç ve orta bölümleri sonraki her konunun temelidir.
2. Simülatör tablolarındaki hazır girdileri değiştirerek deseni elle dene.
3. Kodları kopyalama, **elle yaz**. Hata yapmak motorun nasıl çalıştığını öğretir.
4. Her bölümün sonundaki alıştırmaları cevapları açmadan çöz.
5. Dil tarafına geçerken önce ortak çekirdeği bitir; Java ve JavaScript farkları ancak o zaman anlam kazanır.

**Ders akışı:** Önce karakter sınıfları, quantifier'lar ve anchor'larla tek bir eşleşmeyi tarif edersin. Ardından gruplama, alternasyon, greedy/lazy ve lookaround ile kuralları birleştirirsin. Son olarak ReDoS ve email örneğiyle güvenli sınırı görürsün. Java ve JavaScript/TypeScript bölümleri aynı kuralların hangi API ve motor kısıtlarıyla karşılaştığını gösterir.

{% hint style="info" %}
Ortak çekirdekteki simülatörler ve örnekler **JavaScript motorunu** kullanır. Karakter sınıfları, tekrar sayıları, gruplama ve backtracking kuralları Java ve JavaScript'te aynı temel mantığa dayandığı için bu araçlar dilden bağımsız konuları denemek için uygundur. Motor spesifik farklar ilgili bölümlerde ayrıca anlatılır.
{% endhint %}

## İçindekiler

<table data-search="false"><thead><tr><th>Klasör</th><th>İçerik</th></tr></thead><tbody><tr><td><a href="baslangic/literal-ve-character-classes.md">Başlangıç</a></td><td>Literal karakterler, character class, escaping, quantifier, anchor</td></tr><tr><td><a href="orta/grouping-ve-alternation.md">Orta</a></td><td>Gruplama, alternasyon, greedy/lazy, lookaround, backreference</td></tr><tr><td><a href="ileri/redos.md">İleri</a></td><td>ReDoS, email doğrulama örneği</td></tr><tr><td><a href="java/java-pattern-ve-matcher.md">Java</a></td><td>Pattern/Matcher, Java escaping, \A/\z, possessive quantifier, Value Object</td></tr><tr><td><a href="javascript-typescript/js-flagler.md">JavaScript / TypeScript</a></td><td>Bayraklar, metotlar, isimli gruplar, lookbehind, dinamik RegExp</td></tr><tr><td><a href="ek/cheat-sheet.md">Ek</a></td><td>Cheat sheet, tarif defteri, alıştırmalar, araçlar ve motor farkları</td></tr><tr><td><a href="diger-motorlar-ve-diller/genel-bakis.md">Diğer motorlar ve diller</a></td><td>Python, .NET, RE2/Go, PCRE2 ve Rust karşılaştırması</td></tr></tbody></table>
