# Anchors

Anchor'lar karakter tüketmez; eşleşmenin metnin neresinde başlayıp biteceğini belirtir. `^` başlangıç, `$` bitiş, `\b` kelime sınırıdır.

{% hint style="info" %}
Bu konu, email format doğrulaması için önemlidir.
{% endhint %}

#### 1. Anchors nedir?

Anchor, regex motoruna bir karakteri değil, **metin içerisindeki bir konumu** kontrol etmesini söyler.

| Anchor | Anlamı                        |
| ------ | ----------------------------- |
| `^`    | Başlangıç                     |
| `$`    | Bitiş sınırı                  |
| `\b`   | Word Boundary — kelime sınırı |
| `\B`   | Kelime sınırı olmayan konum   |

{% hint style="info" %}
Java'nın `\A`, `\Z` ve `\z` mutlak anchor'ları [Java'ya özel yapılar](../java/java-ozel-yapilar.md) sayfasındadır; buradaki örnekler JavaScript regex literal'leriyle yazılmıştır.
{% endhint %}

Öncelikle en sık kullanılan `^` ve `$` ifadelerinden başlayalım.

#### 2. Start Anchor — `^`

Regex motoruna eşleşmenin başlangıç konumunda olması gerektiğini söyler.

Örneğin `abc` ve `^abc` ifadelerini karşılaştıralım.

| Regex  | Input    | Sonuç    |
| ------ | -------- | -------- |
| `abc`  | `xyzabc` | Match    |
| `^abc` | `xyzabc` | No Match |
| `^abc` | `abcxyz` | Match    |

{% hint style="info" %}
`^` kullanıldığında eşleşmenin başlangıçta bulunması gerekir.
{% endhint %}

| Input       | `abc` | `^abc` |
| ----------- | ----- | ------ |
| `abc`       | Evet  | Evet   |
| `abcxyz`    | Evet  | Evet   |
| `xyzabc`    | Evet  | Hayır  |
| `xyzabcxyz` | Evet  | Hayır  |

Bu tablo, JavaScript'te regex literal'i ve `.test()` çağrısının arama davranışını gösteriyor: `^` eklenmediğinde eşleşme metnin içinde herhangi bir konumda aranır.

```javascript
/abc/.test("xyzabc"); // true
/^abc/.test("xyzabc"); // false
/^abc/.test("abcxyz"); // true
```

{% hint style="warning" %}
`^abc` ifadesi metnin yalnızca `abc`'den oluşmasını zorunlu tutmaz. Sadece `abc` ile başlamasını gerektirir.
{% endhint %}

#### 3. End Anchor — `$`

Regex motoruna eşleşmenin bitiş sınırında olması gerektiğini söyler.

Örneğin `abc$` ifadesi, normal tek satırlı bir metnin `abc` ile bitmesini gerektirir.

| Regex  | Input    | Sonuç    |
| ------ | -------- | -------- |
| `abc$` | `abcxyz` | No Match |
| `abc$` | `xyzabc` | Match    |

| Input       | `abc$` |
| ----------- | ------ |
| `abc`       | Evet   |
| `abcxyz`    | Hayır  |
| `xyzabc`    | Evet   |
| `xyzabcxyz` | Hayır  |

#### 4. Başlangıç ve bitiş birlikte kullanılırsa

`^abc$`

Bu ifadeyle normal tek satırlı metnin hem `abc` ile başlamasını hem de `abc` ile bitmesini, arada başka karakter bulunmamasını sağlıyoruz.

| Parça | Anlamı    |
| ----- | --------- |
| `^`   | Başlangıç |
| `abc` | İçerik    |
| `$`   | Bitiş     |

| Input       | `^abc$`  |
| ----------- | -------- |
| `abc`       | Match    |
| `abcxyz`    | No Match |
| `xyzabc`    | No Match |
| `xyzabcxyz` | No Match |

##### Pratik

Bu örnekleri JavaScript flavor seçili [regex101](https://regex101.com/?flavor=javascript) üzerinde çalıştırabilirsin. `/^abc$/` ifadesini `abc`, `abcxyz` ve `xyzabc` girdileriyle dene.

##### İnteraktif Anchor simülatörü

- Start Anchor (`^`) ve End Anchor (`$`) ayrı ayrı açılıp kapatılabiliyor.
- Regex Pattern: `abc`
- Input String: `abcxyz`

Hazır girdiler:

| Hazır girdi |
| ----------- |
| `abc`       |
| `abcxyz`    |
| `xyzabc`    |
| `xyzabcxyz` |
| `ABC`       |

{% hint style="info" %}
Simülatör JavaScript regex motoruyla arama yapar.
{% endhint %}

#### 5. Anchors karakter tüketmez — Zero Width Assertion

{% hint style="warning" %}
Bu önemli bir teknik ayrıntıdır.
{% endhint %}

Şimdiye kadar öğrendiğimiz karakter kümeleri ve literal karakterler metin içerisinden karakter tüketiyordu.

Anchors ise herhangi bir karakter tüketmez. Yalnızca mevcut konumun bir koşulu sağlayıp sağlamadığını kontrol eder.

`abc` metninde 3 karakter bulunmasına rağmen 4 farklı konum vardır.

Regex motorunun `^abc$` ifadesini çalıştırmasını adım adım inceleyelim.

```mermaid
flowchart LR
    A["^<br/>Başlangıç konumu"] --> B[a] --> C[b] --> D[c] --> E["$<br/>Bitiş konumu"] --> F["Eşleşme tamamlandı"]
```

Adım 5/5 — işlenen öğe: `$`. Bitiş konumunda mıyız? Evet. Karakter tüketilmez.

Bu tür karakter tüketmeyen kontrollere **Zero Width Assertion** denir. İleride Lookahead ve Lookbehind konularında da bu kavramla karşılaşacağız.

#### 6. Regex literal'i ve `.test()` ile eşleşme davranışı

JavaScript'te regex genellikle `/.../` literal'iyle yazılır. `.test()` metodu eşleşme olup olmadığını `true` veya `false` olarak döndürür ve metnin içinde arama yapar. Anchor eklenince konum koşulu devreye girer.

```javascript
const pattern = /^abc$/;

pattern.test("abc"); // true
pattern.test("abcxyz"); // false
pattern.test("xyzabc"); // false
```

{% hint style="info" %}
Java'da metin içinde arama ve tam metin doğrulaması ayrı metotlarla yapılır. Bu ayrım için [Java Pattern ve Matcher](../java/java-pattern-ve-matcher.md) sayfasına bakabilirsin.
{% endhint %}

#### 7. Email doğrulamasına uygulayalım

Daha önce öğrendiğimiz konuları birleştirelim.

Basitleştirilmiş bir local part kuralımız olsun:

- Büyük ve küçük ASCII harfleri kabul edilecek.
- Rakamlar kabul edilecek.
- Nokta, alt çizgi, artı ve tire kabul edilecek.
- Minimum 1, maksimum 64 karakter olacak.
- Metnin tamamı bu kurala uyacak.

Artık bu kuralları regex ile ifade etmek için gereken temel bilgilere sahipsin.

{% hint style="warning" %}
Ancak henüz noktanın başlangıçta, sonda ve ardışık şekilde bulunmasını engellemedik. Bunun için Grouping konusuna ihtiyacımız olacak.
{% endhint %}

#### Alıştırmalar

**1. `^abc` ifadesi `abcxyz` metninde eşleşme bulur mu?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Evet**

`^` yalnızca başlangıç konumunu sınırlandırır.

</details>

**2. `abc$` ifadesi `xyzabc` metninde eşleşme bulur mu?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Evet**

Metin `abc` ile bitiyor.

</details>

**3. `^abc$` ifadesi `abcabc` metniyle eşleşir mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Hayır**

İlk `abc` eşleşmesinden sonra metnin bitmesi gerekir.

</details>

**4. Anchor kaç karakter tüketir?**

Seçenekler: 0 / 1 / 2

<details>
<summary>Cevap</summary>

**Doğru: 0**

Anchor bir karakteri değil, konumu kontrol eder.

</details>

**5. JavaScript'te `/abc/.test("xyzabc")` çağrısının sonucu nedir?**

Seçenekler: `true` / `false`

<details>
<summary>Cevap</summary>

**Doğru: `true`**

`.test()` metnin içinde arama yapar. `^` eklenmeseydi eşleşme başlangıç konumuyla sınırlanmazdı.

</details>
