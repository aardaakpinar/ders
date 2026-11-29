# RegExp ve String Metotları

JavaScript'te regex'i iki nesne üzerinden kullanabiliriz: `RegExp` nesnesinin kendi metotları ve `String` nesnesinin regex kabul eden metotları. Hangisini seçeceğimiz, sonucun türünü (boolean, dizi, iterator, yeni metin) belirler.

{% hint style="info" %}
Ortak regex sözdizimi [ortak çekirdekte](../README.md), Java API'si [Java'da pratik kullanım](../java/java-pratik-kullanim.md) sayfasındadır.
{% endhint %}

#### 1. Metotların haritası

<table data-search="false"><thead><tr><th>Metot</th><th>Nerede?</th><th>Dönüş</th><th>Ne için?</th></tr></thead><tbody><tr><td><code>test()</code></td><td><code>RegExp</code></td><td><code>boolean</code></td><td>Format doğrulama</td></tr><tr><td><code>exec()</code></td><td><code>RegExp</code></td><td>dizi veya <code>null</code></td><td>Ayrıntılı eşleşme, gruplar, indeksler</td></tr><tr><td><code>match()</code></td><td><code>String</code></td><td>dizi veya <code>null</code></td><td>İlk eşleşme veya tüm eşleşmeler</td></tr><tr><td><code>matchAll()</code></td><td><code>String</code></td><td>iterator</td><td>Tüm eşleşmeler + gruplar + indeksler</td></tr><tr><td><code>replace()</code></td><td><code>String</code></td><td>yeni metin</td><td>İlk eşleşmeyi değiştirme</td></tr><tr><td><code>replaceAll()</code></td><td><code>String</code></td><td>yeni metin</td><td>Tüm eşleşmeleri değiştirme</td></tr><tr><td><code>search()</code></td><td><code>String</code></td><td>index veya <code>-1</code></td><td>İlk eşleşmenin konumu</td></tr><tr><td><code>split()</code></td><td><code>String</code></td><td>dizi</td><td>Metni desenle bölme</td></tr></tbody></table>

#### 2. `test()` — hızlı doğrulama

```javascript
const format = /^\d{4}-\d{2}-\d{2}$/;
console.log(format.test("2026-11-29")); // true
console.log(format.test("29/11/2026")); // false
```

`test()` yalnızca `true`/`false` verir; eşleşen metni veya grupları döndürmez. Bu yüzden "geçerli mi?" sorusunun en sade cevabıdır.

{% hint style="warning" %}
Desende `g` veya `y` bayrağı varsa `test()` stateful hâle gelir ve `lastIndex`'i değiştirir. Doğrulama regex'lerinde `g`/`y` kullanmayın; bkz. [Flag'ler](./js-flagler.md).
{% endhint %}

#### 3. `exec()` — eşleşmenin ayrıntısı

```javascript
const re = /(\w+)@(\w+)\.com/;
const sonuc = re.exec("iletisim@ornek.com");

console.log(sonuc[0]); // "iletisim@ornek.com" (tam eşleşme)
console.log(sonuc[1]); // "iletisim"          (1. grup)
console.log(sonuc[2]); // "ornek"             (2. grup)
console.log(sonuc.index); // 0
console.log(sonuc.input); // "iletisim@ornek.com"
```

`g` bayrağıyla `exec()` bir döngüde kullanılabilir:

```javascript
const re = /(\d+)/g;
const metin = "abc123def456";
let eslesme;

while ((eslesme = re.exec(metin)) !== null) {
  console.log(eslesme[1], eslesme.index);
}
// 123 3
// 456 9
```

#### 4. `match()` — bayrağa göre iki farklı davranış

```javascript
const metin = "2026-11-28 ve 2026-11-29";

console.log(metin.match(/\d{4}-\d{2}-\d{2}/));
// ["2026-11-28", index: 0, input: ..., groups: undefined]

console.log(metin.match(/\d{4}-\d{2}-\d{2}/g));
// ["2026-11-28", "2026-11-29"]
```

`g` yoksa dizi, `exec()` sonucuna benzer ek özellikler taşır. `g` varsa yalnızca eşleşen metinlerin dizisi döner; yakalama grupları kaybolur.

#### 5. `matchAll()` — tüm eşleşmeler ve gruplar

`matchAll()` bir iterator döndürür. **Desende `g` bayrağı zorunludur**; aksi hâlde `TypeError` fırlatır.

```javascript
const log = "INFO db | WARN disk | ERROR auth";
const re = /(?<seviye>[A-Z]+)\s+(?<kaynak>\w+)/g;

for (const eslesme of log.matchAll(re)) {
  console.log(eslesme.groups.seviye, eslesme.groups.kaynak);
}
// INFO db
// WARN disk
// ERROR auth
```

`matchAll()`, `exec()` döngüsünün daha okunabilir hâlidir; `lastIndex` ile manuel uğraşmak gerekmez. İsimli grupların ayrıntısı [İsimli gruplar](./js-named-gruplar.md) sayfasındadır.

#### 6. `replace()` ve `replaceAll()`

##### 6.1. Desenle değiştirme

```javascript
const metin = "2026-11-28";
console.log(metin.replace(/-/g, "/")); // "2026/11/28"
```

`replace()` ilk eşleşmeyi, `replaceAll()` tüm eşleşmeleri değiştirir. `replaceAll()` ile regex kullanılırsa `g` bayrağı zorunludur:

```javascript
const metin = "a-b-c";
console.log(metin.replace(/-/g, "_"));      // "a_b_c"
console.log(metin.replaceAll("-", "_"));    // "a_b_c"
// metin.replaceAll(/-/, "_") -> TypeError: g gerekli
```

##### 6.2. Özel değiştirme kalıpları

| Yazım | Anlamı |
| ----- | ------ |
| `$1`, `$2` | Numaralı gruplar |
| `$<ad>` | İsimli grup |
| `$&` | Eşleşmenin tamamı |
| `` $` `` | Eşleşmeden önceki metin |
| `$'` | Eşleşmeden sonraki metin |
| `$$` | Sabit dolar işareti |

```javascript
console.log("2026-11-28".replace(/(\d{4})-(\d{2})-(\d{2})/, "$3/$2/$1"));
// "28/11/2026"

console.log("ahmet".replace(/ahmet/, "$& Yılmaz"));
// "ahmet Yılmaz"
```

##### 6.3. Fonksiyonla değiştirme

Değiştirme değeri hesaplanacaksa fonksiyon kullanılır:

```javascript
const sonuc = "fiyat 12 ve 7".replace(/\d+/g, (eslesme) => Number(eslesme) * 2);
console.log(sonuc); // "fiyat 24 ve 14"
```

Fonksiyon argümanları sırayla: eşleşme, gruplar, offset, tüm metin (ve isimli gruplar için son argüman `groups` nesnesi).

{% hint style="danger" %}
Kullanıcıdan gelen metni değiştirme dizisi olarak doğrudan vermek `$&` gibi kalıpların yanlış yorumlanmasına yol açabilir. Sabit metin yerine fonksiyon kullanmak güvenlidir: `.replace(desen, () => kullaniciMetni)`.
{% endhint %}

#### 7. `search()` ve `split()`

```javascript
console.log("abc123".search(/\d+/)); // 3
console.log("abc".search(/\d+/));    // -1
```

`search()` yalnızca ilk konumu verir; `g` bayrağını ve `lastIndex`'i yok sayar. Yakalama grupları döndürülmez.

```javascript
console.log("a,b;c".split(/[,;]/));       // ["a", "b", "c"]
console.log("a1b2c".split(/(\d)/));       // ["a", "1", "b", "2", "c"]
```

Desende yakalama grubu varsa, yakalanan parçalar da sonuç dizisine eklenir. Bu bazen istenir, bazen sürpriz olur; gerekiyorsa `(?:...)` kullanılır.

#### 8. Hangi metot ne zaman?

| İstek | Önerilen metot |
| ----- | -------------- |
| "Geçerli mi?" | `test()` |
| "İlk eşleşme ve gruplar ne?" | `exec()` veya `match()` |
| "Tüm eşleşmeler, gruplar ve indeksler" | `matchAll()` |
| "Birtakımını değiştir" | `replace()` / `replaceAll()` |
| "Nerede başlıyor?" | `search()` veya `exec().index` |
| "Parçalara ayır" | `split()` |

#### Alıştırmalar
**1. `"a1b2".match(/\d/g)` sonucu nedir?**

Seçenekler: `["1"]` / `["1", "2"]` / `null`

<details>
<summary>Cevap</summary>

**`["1", "2"]`.** `g` bayrağı tüm eşleşmeleri döndürür. Bayrak olmasaydı yalnızca `["1"]` gelirdi.

</details>

**2. `"a-b-c".replaceAll(/-/, "_")` neden hata verir?**

Seçenekler: Regex geçersiz / `replaceAll` regex ile `g` bayrağı ister / `-` kaçışlanmalı

<details>
<summary>Cevap</summary>

**`replaceAll` regex ile `g` bayrağı ister.** `-` kaçış gerekmez; `/-/g` veya `/-/g` yerine düz `replaceAll("-", "_")` kullanılabilir.

</details>

**3. `matchAll()` için `g` bayrağı zorunlu mu?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Evet.** `matchAll()` tüm eşleşmeleri iterator ile verdiği için global arama modu zorunludur; değilse `TypeError` fırlatır.

</details>
