# JavaScript'te Regex Flag'leri

JavaScript'te bir regex ya literal (`/desen/bayraklar`) ya da `RegExp` yapıcısı (`new RegExp("desen", "bayraklar")`) ile oluşturulur. Bayraklar, desenin neyi eşleştireceğini değil **motorun nasıl davranacağını** belirler. Aynı desen farklı bayraklarla farklı sonuç verir.

{% hint style="info" %}
Dilden bağımsız regex kuralları [ortak çekirdekte](../README.md), Java'nın bayrak sabitleri [Java Pattern ve Matcher](../java/java-pattern-ve-matcher.md) sayfasındadır.
{% endhint %}

#### 1. Bayrakların listesi

| Bayrak | Adı | Etkisi |
| ------ | --- | ------ |
| `g` | global | Eşleşmeyi tüm metinde arar; `lastIndex` ile ilerler |
| `i` | ignoreCase | Büyük/küçük harf duyarsız karşılaştırma |
| `m` | multiline | `^` ve `$` her satıra bağlanır |
| `s` | dotAll | `.` satır sonu karakterlerini de eşleştirir |
| `u` | unicode | Unicode modu: `\p{...}`, kod noktası kaçışları ve doğru case folding |
| `y` | sticky | Eşleşme yalnızca `lastIndex` konumunda aranır |

Yeni sürümlerde `d` (eşleşme indekslerini `indices` alanında verir) ve `v` (`u` modunun genişletilmiş hâli, karakter sınıfı küme işlemleri) de bulunur. Bu kursun temel örnekleri altı bayrağı kullanır.

Bayraklar sıra fark etmeksizin birleştirilebilir:

```javascript
const re = /kelime/gimu;
console.log(re.flags); // "gimu" (sıralı, tekrarsız)
```

#### 2. `g` — global arama ve `lastIndex`

`g` olmadan `test()` ve `exec()` her zaman metnin başından arar. `g` ile birlikte arama kaldığı yerden devam eder.

```javascript
const re = /\d+/g;
console.log(re.test("abc123")); // true  (lastIndex = 6)
console.log(re.test("abc123")); // false (6 konumundan sonra rakam yok)
console.log(re.lastIndex);      // 6
```

Bu durum aynı regex nesnesini farklı girdilerde tekrar kullandığında sürpriz yaratır. Çözüm ya yeni bir regex oluşturmak ya da `lastIndex`'i sıfırlamaktır:

```javascript
const re = /\d+/g;
console.log(re.test("abc123")); // true
re.lastIndex = 0;
console.log(re.test("xyz789")); // true
```

`String.prototype.match()` global bayrakla tüm eşleşmeleri döndürür; bayrak yoksa ilk eşleşmeyi ve yakalama gruplarını döndürür. Ayrıntı için [RegExp ve String metotları](./js-metodlar.md) sayfasına bakılabilir.

{% hint style="warning" %}
`lastIndex` yalnızca `g` ve `y` bayraklarıyla değişir. Bir regex'i modül seviyesinde sabit olarak saklayıp `test()` ile doğrulama yapıyorsan `g` bayrağı ekleme.
{% endhint %}

#### 3. `i` — büyük/küçük harf duyarsızlık

```javascript
console.log(/istanbul/i.test("İSTANBUL")); // true
console.log(/istanbul/.test("İSTANBUL"));  // false
```

`i` bayrağı Unicode varsayılan case folding kurallarını kullanır; **yerel dil (locale) kurallarını kullanmaz**. Türkçe `i / İ / ı / I` dörtlüsü bu yüzden dikkat ister:

```javascript
console.log(/i/iu.test("İ")); // false
console.log(/i/iu.test("ı")); // false
console.log(/İ/iu.test("i")); // false
```

`u` bayrağı eklense bile bu sonuçlar değişmez. Türkçe duyarlı karşılaştırma gerekiyorsa metni `.toLocaleLowerCase("tr-TR")` ile normalize etmek veya karakterleri açıkça listelemek gerekir:

```javascript
const harf = /[iİıI]/u;
console.log(harf.test("ı")); // true
```

#### 4. `m` — çok satırlık mod

`m` olmadan `^` metnin başına, `$` metnin sonuna bağlıdır. `m` ile her satırın başı ve sonu geçerli konum hâline gelir.

```javascript
const metin = "Warn: disk\nError: db\nInfo: ok";

console.log(/^Error/.test(metin));    // false
console.log(/^Error/m.test(metin));   // true
console.log(metin.match(/^\w+/gm));   // ["Warn", "Error", "Info"]
```

{% hint style="info" %}
`m` yalnızca `^` ve `$` davranışını değiştirir. `.` karakterinin satır sonunu geçmesi için `s` bayrağı gerekir; ikisi birlikte kullanılabilir.
{% endhint %}

#### 5. `s` — dotAll

Varsayılan olarak `.` satır sonu karakterlerini (`\n`, `\r`, `\u2028`, `\u2029`) eşleştirmez. `s` bayrağı bu sınırı kaldırır.

```javascript
console.log(/a.b/.test("a\nb"));  // false
console.log(/a.b/s.test("a\nb")); // true
```

Bir etiketin içini satır sonlarıyla birlikte almak:

```javascript
const html = "<p>birinci\nsatır</p>";
console.log(html.match(/<p>(.*?)<\/p>/s)[1]); // "birinci\nsatır"
```

`s` + lazy (`.*?`) sık kullanılan bir birleşimdir; greedy `.*` ile karşılaştırması [Greedy ve Lazy Quantifier'lar](../orta/greedy-ve-lazy.md) sayfasındadır.

#### 6. `u` — Unicode modu

`u` bayrağı üç şeyi birden değiştirir:

1. `\p{L}`, `\p{N}`, `\p{Script=Greek}` gibi Unicode özellik sınıflarını açar.
2. `\u{1F600}` gibi kod noktası kaçışlarına izin verir.
3. `.`, `^`, `$` ve case folding işlemlerini UTF-16 birimleri yerine kod noktaları temelinde çalıştırır.

```javascript
console.log(/\p{L}+/u.test("İstanbul")); // true
console.log(/\p{L}+/.test("İstanbul"));  // false (\p literal 'p' gibi davranır)
console.log("😀".match(/./g).length);    // 2 (iki surrogate)
console.log("😀".match(/./gu).length);   // 1 (tek kod noktası)
```

Emoji, aksanlı harf veya Arapça/Çince metinle çalışırken `u` bayrağı varsayılan kabul edilmelidir. `\w` hâlâ ASCII odaklıdır; "herhangi bir dilin harfi" için `\p{L}` kullanılır.

#### 7. `y` — sticky eşleşme

`y` bayrağı, eşleşmeyi yalnızca `lastIndex` konumunda dener; `g` gibi ileriye doğru arama yapmaz.

```javascript
const re = /\d+/y;
console.log(re.exec("abc123")); // null (0 konumunda rakam yok)
re.lastIndex = 3;
console.log(re.exec("abc123")); // ["123"]
```

Token ayırıcı yazarken `y` kullanışlıdır: bir token başarısız olursa motor metnin ilerilerinde arama yapıp yanlış eşleşme üretmez. `y` yerine `g` kullanmak istenirse `^` ile birleştirmek gerekir.

{% hint style="danger" %}
`g` ve `y` ile kullanılan regex nesneleri stateful'dur. Aynı nesneyi paralel veya iç içe çağrılarda paylaşmak, `lastIndex` yarışına yol açar. Her çağrıda yeni bir `RegExp` oluşturmak en güvenlisidir; bkz. [Dinamik pattern ve RegExp](./js-dinamik-pattern.md).
{% endhint %}

#### 8. Küçük bir karşılaştırma

| İstek | Bayrak |
| ----- | ------ |
| Tüm eşleşmeleri bul | `g` |
| Harf durumunu yok say | `i` |
| Satır başı/sonu anchors | `m` |
| `.` ile satır sonu geç | `s` |
| Unicode harfleri / emoji | `u` |
| Yalnızca belirli konumda eşleş | `y` |

#### Alıştırmalar
**1. `/\d+/g` nesnesiyle üst üste iki kez `test("abc123")` çağrılırsa ikinci sonuç ne olur?**

Seçenekler: `true` / `false` / `SyntaxError`

<details>
<summary>Cevap</summary>

**`false`.** İlk çağrı `lastIndex`'i 6'ya taşır; ikinci çağrı 6 konumundan sonra rakam arar ve bulamaz. `lastIndex = 0` yaparak sıfırlanabilir.

</details>

**2. `"a\nb"` metninde `a.b` ifadesinin eşleşmesi için hangi bayrak gerekir?**

Seçenekler: `m` / `s` / `u`

<details>
<summary>Cevap</summary>

**`s`.** `m` yalnızca `^` ve `$`'ı etkiler; `.` hâlâ satır sonunda durur. `s` (dotAll) noktanın kapsamını genişletir.

</details>

**3. Türkçe `ı` karakterini `i` ile eşleştirmek için `/i/iu` yeterli mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Hayır.** JavaScript'in `i` bayrağı locale-awareness değil, Unicode varsayılan case folding kullanır. Karakterleri açıkça listelemek (`/[iİıI]/u`) veya `.toLocaleLowerCase("tr-TR")` ile normalize etmek gerekir.

</details>
