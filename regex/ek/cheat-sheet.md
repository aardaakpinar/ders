# Regex Cheat Sheet

Bu sayfa, kurs boyunca geçen temel regex ve JavaScript API bilgisini tek ekranda hatırlamak için hazırlanmış hızlı başvuru sayfasıdır. Ortak çekirdekteki desenler JS regex literal'leriyle yazılır; ayrıntı, örnek ve sınır durumları için ilgili konu sayfalarına dönülmelidir.

#### 1. Karakter Sınıfları ve Kısayollar

| Desen | Anlamı | Örnek |
| --- | --- | --- |
| `.` | Satır sonu dışında herhangi bir karakter | `a.c` -> `abc` |
| `[abc]` | `a`, `b` veya `c` | `[aeiou]` |
| `[^abc]` | `a`, `b`, `c` dışı | `[^0-9]` |
| `[a-z]` | Aralık | `[A-Z]`, `[0-9]` |
| `\d` | Rakam | `\d+` |
| `\D` | Rakam olmayan | `\D+` |
| `\w` | Kelime karakteri | `[A-Za-z0-9_]` |
| `\W` | Kelime karakteri olmayan | `\W+` |
| `\s` | Boşluk karakteri | boşluk, tab, satır sonu |
| `\S` | Boşluk olmayan | `\S+` |
| `\p{L}` | Unicode harfi (`u` bayrağıyla) | `/^\p{L}+$/u` |

{% hint style="info" %}
JavaScript'te `\w` ve `\d` varsayılan olarak ASCII kapsar; `u` bayrağı `\w`'nin kapsamını değiştirmez. Türkçe veya diğer Unicode harfleri için `u` bayrağıyla `\p{L}` kullanılmalıdır. `\s` ise JS'te Unicode boşluklarını da kapsar. Bayrak ayrıntıları [js-flagler.md](../javascript-typescript/js-flagler.md) sayfasındadır.
{% endhint %}

#### 2. Quantifier'lar

| Desen | Anlamı | Greedy | Lazy |
| --- | --- | --- | --- |
| `?` | 0 veya 1 | `a?` | `a??` |
| `*` | 0 veya daha fazla | `a*` | `a*?` |
| `+` | 1 veya daha fazla | `a+` | `a+?` |
| `{n}` | Tam `n` | `a{3}` | - |
| `{n,}` | En az `n` | `a{2,}` | `a{2,}?` |
| `{n,m}` | `n` ile `m` arası | `a{2,4}` | `a{2,4}?` |

{% hint style="warning" %}
Greedy quantifier mümkün olan en çok karakteri alır, gerekirse geri verir. Lazy en azından başlar ve gerektiğinde tüketimi artırır. Possessive quantifier ve atomik grup JavaScript'te yoktur; bu yapılar [java-ozel-yapilar.md](../java/java-ozel-yapilar.md) bölümünde ele alınır. Geri izleme davranışı için [greedy-ve-lazy.md](../orta/greedy-ve-lazy.md) sayfasına bakılmalıdır.
{% endhint %}

#### 3. Anchor'lar, Gruplar ve Lookaround

| Desen | Tür | Anlamı |
| --- | --- | --- |
| `^` | Anchor | Girdi/satır başı |
| `$` | Anchor | Girdi/satır sonu |
| `\b` | Anchor | Kelime sınırı |
| `\B` | Anchor | Kelime sınırı olmayan yer |
| `(abc)` | Yakalama grubu | Eşleşmeyi yakalar |
| `(?:abc)` | Yakalanmayan grup | Gruplar, saklamaz |
| `(?<name>abc)` | İsimli grup | `sonuc.groups.name` ile okunur |
| `a|b` | Alternation | `a` veya `b` |
| `(?=...)` | Positive lookahead | İleride olmalı |
| `(?!...)` | Negative lookahead | İleride olmamalı |
| `(?<=...)` | Positive lookbehind | Geride olmalı |
| `(?<!...)` | Negative lookbehind | Geride olmamalı |

JavaScript'te `\A` ve `\z` bulunmaz; tam eşleşme için `^...$` kullanılır. Lookbehind ES2018+ motorlarda desteklenir; ayrıntı [js-lookbehind-destegi.md](../javascript-typescript/js-lookbehind-destegi.md) ve [lookahead-ve-lookbehind.md](../orta/lookahead-ve-lookbehind.md) sayfalarındadır.

#### 4. Backreference ve Escape

| Desen | Anlamı | Not |
| --- | --- | --- |
| `\1`, `\2` | Numaralı geri referans | Yakalanan grubu tekrar ister |
| `\k<name>` | İsimli geri referans | İsimli grupla kullanılır |
| `\.` `\*` `\+` `\?` | Literal özel karakter | Regex operatörünü etkisizleştirir |
| `\\` | Literal ters eğik çizgi | Dize içinde `\\\\` olarak yazılır |

```text
Regex:  (\w+)\s+\1
Girdi:  test test
Sonuç:  tekrar eden kelime yakalanır
```

{% hint style="info" %}
Regex literal'inde `\d` yazılır; `new RegExp("\\d")` içinde ters eğik çizgi iki kez yazılır. Kullanıcı girdisini literal aramak için JS'te `\Q...\E` yoktur; karakterleri kaçırmak veya `String.raw` kullanmak gerekir. Ayrıntı [js-dinamik-pattern.md](../javascript-typescript/js-dinamik-pattern.md) ve [escaping.md](../baslangic/escaping.md) sayfalarındadır.
{% endhint %}

#### 5. JavaScript Bayrakları

| Bayrak | Kısa anlamı | Tipik kullanım |
| --- | --- | --- |
| `g` | Global | Tüm eşleşmeleri bul; `matchAll`/`replaceAll` için gerekli |
| `i` | Case-insensitive | Büyük/küçük harf duyarsızlık |
| `m` | Multiline | `^` ve `$` satır başı/sonuna bağlanır |
| `s` | Dotall | `.` satır sonu karakterlerini de kapsar |
| `u` | Unicode | `\p{...}` sınıflarını ve Unicode case folding'i açar |
| `y` | Sticky | Eşleşme yalnızca `lastIndex` konumunda aranır |

```javascript
const metin = "ALI ali ALI";
metin.match(/ali/gi);   // ["ALI", "ali", "ALI"]
metin.replace(/ali/gi, "ayşe"); // "ayşe ayşe ayşe"
```

Ayrıntılar ve sınır durumları [js-flagler.md](../javascript-typescript/js-flagler.md) sayfasındadır.

#### 6. JavaScript Metotları ve Değiştirme Sözdizimi

| API | Ne yapar? | Dikkat |
| --- | --- | --- |
| `regex.test(str)` | Eşleşme var mı? | Alt dizi arar; tam kontrol için `^...$` |
| `str.match(regex)` | İlk eşleşme veya `g` ile dizi | `g` yoksa grup bilgisi de döner |
| `str.matchAll(regex)` | Tüm eşleşmeler için iterator | `g` bayrağı zorunludur |
| `regex.exec(str)` | Bir sonraki eşleşme | `g` ile `lastIndex` değişir; döngüde dikkat |
| `str.search(regex)` | İlk eşleşmenin indeksi | Yalnızca sayı döner; `g` bayrağını yok sayar |
| `str.replace(regex, yeni)` | İlk eşleşmeyi değiştir | `g` ile tümünü değiştirir |
| `str.replaceAll(regex, yeni)` | Tüm eşleşmeleri değiştir | Desende `g` bayrağı zorunludur |
| `str.split(regex)` | Desene göre böl | Yakalama grupları sonuca dahil olur |

Değiştirme dizesinde `$1` ilk yakalanan grubu, `$<ad>` isimli grubu, `$&` tüm eşleşmeyi, `$$` ise literal `$` karakterini verir. Ham kullanıcı girdisi replacement olarak kullanılacaksa `$` özel anlam taşıdığı için işlevsel replacement (`(m) => m[0]`) veya kaçış tercih edilmelidir.

```typescript
const desen = /^(?<yil>\d{4})-(?<ay>\d{2})$/;
const sonuc = desen.exec("2026-11");

const yil: string | undefined = sonuc?.groups?.yil;
const ay: string | undefined = sonuc?.groups?.ay;
```

Metotların tam listesi [js-metodlar.md](../javascript-typescript/js-metodlar.md), isimli gruplar [js-named-gruplar.md](../javascript-typescript/js-named-gruplar.md) sayfasındadır.

#### 7. Kısa Java / JavaScript Karşılaştırması

Ortak çekirdek JS sözdizimini kullanır; Java'ya özgü API ayrı bölümlerde anlatılır. Aşağıdaki tablo yalnızca hızlı yön bulmak içindir.

| Konu | JavaScript | Java bölümü |
| --- | --- | --- |
| Desen oluşturma | `/^\d+$/` veya `new RegExp("^\\d+$")` | `Pattern.compile("^\\d+$")` |
| Tam eşleşme | `^...$` + `.test()` | `.matches()` |
| Tüm eşleşmeler | `.matchAll()` veya `.exec()` döngüsü | `.find()` döngüsü / `.results()` |
| Gruplar | `m[1]`, `m.groups.ad` | `m.group(1)`, `m.group("ad")` |
| Değiştirme | `$1`, `$<ad>` | `$1`, `${ad}` |
| Literal kaçış | `String.raw` / elle kaçırma | `\Q...\E`, `Pattern.quote` |
| Possessive / atomik | Yok | Var |
| Unicode | `u` bayrağı + `\p{L}` | `UNICODE_CHARACTER_CLASS` |

Ayrıntılar için [js-metodlar.md](../javascript-typescript/js-metodlar.md), [js-flagler.md](../javascript-typescript/js-flagler.md), [java-pattern-ve-matcher.md](../java/java-pattern-ve-matcher.md), [java-escaping.md](../java/java-escaping.md) ve [java-ozel-yapilar.md](../java/java-ozel-yapilar.md) sayfalarına bakılabilir.

#### 8. Yaygın Tuzaklar

| Tuzak | Neden sorun? | Daha güvenli yaklaşım |
| --- | --- | --- |
| `test()` ile tam doğrulama sanmak | Girdinin ortasındaki parçayı kabul eder | `^...$` ekle |
| `matchAll()` içinde `g` bayrağını unutmak | Hata verir | Desene `g` ekle |
| `exec()` döngüsünde `lastIndex`'i sıfırlamamak | Aynı desen yeniden kullanıldığında eşleşme atlar | Yeni döngüde `regex.lastIndex = 0` |
| `replace()` içinde ham kullanıcı girdisi | `$` ve `\` özel anlam taşır | İşlevsel replacement veya kaçış |
| `.` ile her şeyi sanmak | Varsayılan olarak satır sonunu kapsamaz | `s` bayrağı veya açık karakter sınıfı |
| `\w` ile Türkçe harfleri aramak | JS'te `\w` ASCII'dir | `u` bayrağıyla `\p{L}` |
| Regex ile her şeyi doğrulamak | Email teslimi/IDN/iş kuralı gibi sınırlar var | Regex'i ön kontrol olarak kullan |
| Dize içinde kaçışı unutmak | `"\d"` beklenen deseni vermez | Regex literal'i veya `new RegExp("\\d")` |

#### 9. ReDoS Kırmızı Bayrakları

{% hint style="danger" %}
Kullanıcı girdisi üzerinde çalışan regex'lerde aşağıdaki desenler özellikle dikkatle incelenmelidir.
{% endhint %}

| Kırmızı bayrak | Örnek | Risk |
| --- | --- | --- |
| İç içe quantifier | `(a+)+` | Catastrophic backtracking |
| Örtüşen alternatifler | `(a|aa)+` | Aynı girdiyi birçok yoldan deneme |
| Belirsiz tekrarlar | `(.*a){10}` | Uzun girdide pahalı geri izleme |
| Geniş `.*` ve sonrasında zorunlu desen | `.*foo` | Gereksiz geri izleme |
| Uzunluk kontrolü yok | çok uzun input | CPU tüketimi |

Güvenli pratikler:

- Regex'ten önce uzunluk ve basit yapısal kontroller uygula.
- Mümkünse daha belirgin kalıplar yaz; gereksiz `.*` kullanma.
- Karmaşık kalıpları gerçekçi kötü girdilerle test et.
- Ayrıntılar için [ReDoS](../ileri/redos.md) sayfasına bak.

#### 10. Hangi Motor?

{% hint style="warning" %}
Regex "tek bir dil" değildir. Aynı desen farklı motorlarda farklı çalışabilir. Ortak çekirdek örnekleri JavaScript motoruna göre yazılmıştır; Java bölümü kendi motorunu, JS/TS bölümü kendi çalışma ortamını esas alır.
{% endhint %}

regex101 gibi araçlarda varsayılan lehçe JavaScript'tir; yalnızca Java bölümündeki örnekleri çalıştırırken `Java 8+` lehçesini seçmek gerekir. Motorlar arası farkların özeti [Araçlar ve Motor Farkları](./araclar-ve-motor-farklari.md) sayfasındadır.

#### Alıştırmalar
##### 1. Soru

JavaScript'te tam metin doğrulaması için neden `.test()` yanında `^...$` yazılır?

<details>
<summary>Cevap</summary>

`.test()` varsayılan olarak girdinin herhangi bir yerinde arama yapar. Anchor'lar olmadan `12A4` girdisi `^\d+$` yerine `\d+` ile eşleşir; `^...$` tüm metnin kalıba uymasını zorunlu kılar.

</details>

##### 2. Soru

`matchAll()` neden `g` bayrağı ister?

<details>
<summary>Cevap</summary>

`matchAll()` tüm eşleşmeleri iterator olarak döndürür ve bunun için global arama gerekir. `g` olmayan bir desenle çağrıldığında hata verir. `exec()` ile döngü kurulacaksa `lastIndex` davranışı da izlenmelidir.

</details>

##### 3. Soru

Kullanıcıdan gelen bir replacement dizesini `replace()` içine doğrudan yazmak neden risklidir?

<details>
<summary>Cevap</summary>

`$1`, `$&` ve benzeri belirteçler değiştirme dizesinde özel anlam taşır. Kullanıcı girdisi işlevsel replacement (`(m) => m[0]`) ile veya özel karakterler kaçırılarak aktarılmalıdır.

</details>

##### 4. Soru

`(?<=...)` ne tür bir yapıdır?

<details>
<summary>Cevap</summary>

Positive lookbehind'dir. Bir eşleşmenin hemen öncesinde belirli bir desenin bulunmasını ister, ama o bölümü tüketmez. JS'te ES2018+ motorlarda desteklenir.

</details>

##### 5. Soru

`\w` neden Türkçe harfli kelimeleri kapsamaz, çözüm nedir?

<details>
<summary>Cevap</summary>

JavaScript'te `\w` varsayılan olarak ASCII harf, rakam ve alt çizgiden oluşur; `u` bayrağı bu tanımı değiştirmez. Unicode harfleri için `u` bayrağıyla `\p{L}` kullanılmalı, kelime sınırlarında lookaround tercih edilmelidir.

</details>
