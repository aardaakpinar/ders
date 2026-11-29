# Regex Cheat Sheet

Bu sayfa, kurs boyunca geçen temel regex ve JavaScript API bilgisini tek ekranda hatırlamak için hazırlanmış hızlı başvuru sayfasıdır. Ortak çekirdekteki desenler JS regex literal'leriyle yazılır; ayrıntı, örnek ve sınır durumları için ilgili konu sayfalarına dönülmelidir.

#### 1. Karakter Sınıfları ve Kısayollar

<table data-search="false"><thead><tr><th>Desen</th><th>Anlamı</th><th>Örnek</th></tr></thead><tbody><tr><td><code>.</code></td><td>Satır sonu dışında herhangi bir karakter</td><td><code>a.c</code> -&gt; <code>abc</code></td></tr><tr><td><code>[abc]</code></td><td><code>a</code>, <code>b</code> veya <code>c</code></td><td><code>[aeiou]</code></td></tr><tr><td><code>[^abc]</code></td><td><code>a</code>, <code>b</code>, <code>c</code> dışı</td><td><code>[^0-9]</code></td></tr><tr><td><code>[a-z]</code></td><td>Aralık</td><td><code>[A-Z]</code>, <code>[0-9]</code></td></tr><tr><td><code>\d</code></td><td>Rakam</td><td><code>\d+</code></td></tr><tr><td><code>\D</code></td><td>Rakam olmayan</td><td><code>\D+</code></td></tr><tr><td><code>\w</code></td><td>Kelime karakteri</td><td><code>[A-Za-z0-9_]</code></td></tr><tr><td><code>\W</code></td><td>Kelime karakteri olmayan</td><td><code>\W+</code></td></tr><tr><td><code>\s</code></td><td>Boşluk karakteri</td><td>boşluk, tab, satır sonu</td></tr><tr><td><code>\S</code></td><td>Boşluk olmayan</td><td><code>\S+</code></td></tr><tr><td><code>\p{L}</code></td><td>Unicode harfi (<code>u</code> bayrağıyla)</td><td><code>/^\p{L}+$/u</code></td></tr></tbody></table>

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

<table data-search="false"><thead><tr><th>Desen</th><th>Tür</th><th>Anlamı</th></tr></thead><tbody><tr><td><code>^</code></td><td>Anchor</td><td>Girdi/satır başı</td></tr><tr><td><code>$</code></td><td>Anchor</td><td>Girdi/satır sonu</td></tr><tr><td><code>\b</code></td><td>Anchor</td><td>Kelime sınırı</td></tr><tr><td><code>\B</code></td><td>Anchor</td><td>Kelime sınırı olmayan yer</td></tr><tr><td><code>(abc)</code></td><td>Yakalama grubu</td><td>Eşleşmeyi yakalar</td></tr><tr><td><code>(?:abc)</code></td><td>Yakalanmayan grup</td><td>Gruplar, saklamaz</td></tr><tr><td><code>(?&lt;name&gt;abc)</code></td><td>İsimli grup</td><td><code>sonuc.groups.name</code> ile okunur</td></tr><tr><td><code>a|b</code></td><td>Alternation</td><td><code>a</code> veya <code>b</code></td></tr><tr><td><code>(?=...)</code></td><td>Positive lookahead</td><td>İleride olmalı</td></tr><tr><td><code>(?!...)</code></td><td>Negative lookahead</td><td>İleride olmamalı</td></tr><tr><td><code>(?&lt;=...)</code></td><td>Positive lookbehind</td><td>Geride olmalı</td></tr><tr><td><code>(?&lt;!...)</code></td><td>Negative lookbehind</td><td>Geride olmamalı</td></tr></tbody></table>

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

<table data-search="false"><thead><tr><th>API</th><th>Ne yapar?</th><th>Dikkat</th></tr></thead><tbody><tr><td><code>regex.test(str)</code></td><td>Eşleşme var mı?</td><td>Alt dizi arar; tam kontrol için <code>^...$</code></td></tr><tr><td><code>str.match(regex)</code></td><td>İlk eşleşme veya <code>g</code> ile dizi</td><td><code>g</code> yoksa grup bilgisi de döner</td></tr><tr><td><code>str.matchAll(regex)</code></td><td>Tüm eşleşmeler için iterator</td><td><code>g</code> bayrağı zorunludur</td></tr><tr><td><code>regex.exec(str)</code></td><td>Bir sonraki eşleşme</td><td><code>g</code> ile <code>lastIndex</code> değişir; döngüde dikkat</td></tr><tr><td><code>str.search(regex)</code></td><td>İlk eşleşmenin indeksi</td><td>Yalnızca sayı döner; <code>g</code> bayrağını yok sayar</td></tr><tr><td><code>str.replace(regex, yeni)</code></td><td>İlk eşleşmeyi değiştir</td><td><code>g</code> ile tümünü değiştirir</td></tr><tr><td><code>str.replaceAll(regex, yeni)</code></td><td>Tüm eşleşmeleri değiştir</td><td>Desende <code>g</code> bayrağı zorunludur</td></tr><tr><td><code>str.split(regex)</code></td><td>Desene göre böl</td><td>Yakalama grupları sonuca dahil olur</td></tr></tbody></table>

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

<table data-search="false"><thead><tr><th>Konu</th><th>JavaScript</th><th>Java bölümü</th></tr></thead><tbody><tr><td>Desen oluşturma</td><td><code>/^\d+$/</code> veya <code>new RegExp("^\\d+$")</code></td><td><code>Pattern.compile("^\\d+$")</code></td></tr><tr><td>Tam eşleşme</td><td><code>^...$</code> + <code>.test()</code></td><td><code>.matches()</code></td></tr><tr><td>Tüm eşleşmeler</td><td><code>.matchAll()</code> veya <code>.exec()</code> döngüsü</td><td><code>.find()</code> döngüsü / <code>.results()</code></td></tr><tr><td>Gruplar</td><td><code>m[1]</code>, <code>m.groups.ad</code></td><td><code>m.group(1)</code>, <code>m.group("ad")</code></td></tr><tr><td>Değiştirme</td><td><code>$1</code>, <code>$&lt;ad&gt;</code></td><td><code>$1</code>, <code>${ad}</code></td></tr><tr><td>Literal kaçış</td><td><code>String.raw</code> / elle kaçırma</td><td><code>\Q...\E</code>, <code>Pattern.quote</code></td></tr><tr><td>Possessive / atomik</td><td>Yok</td><td>Var</td></tr><tr><td>Unicode</td><td><code>u</code> bayrağı + <code>\p{L}</code></td><td><code>UNICODE_CHARACTER_CLASS</code></td></tr></tbody></table>

Ayrıntılar için [js-metodlar.md](../javascript-typescript/js-metodlar.md), [js-flagler.md](../javascript-typescript/js-flagler.md), [java-pattern-ve-matcher.md](../java/java-pattern-ve-matcher.md), [java-escaping.md](../java/java-escaping.md) ve [java-ozel-yapilar.md](../java/java-ozel-yapilar.md) sayfalarına bakılabilir.

#### 8. Yaygın Tuzaklar

<table data-search="false"><thead><tr><th>Tuzak</th><th>Neden sorun?</th><th>Daha güvenli yaklaşım</th></tr></thead><tbody><tr><td><code>test()</code> ile tam doğrulama sanmak</td><td>Girdinin ortasındaki parçayı kabul eder</td><td><code>^...$</code> ekle</td></tr><tr><td><code>matchAll()</code> içinde <code>g</code> bayrağını unutmak</td><td>Hata verir</td><td>Desene <code>g</code> ekle</td></tr><tr><td><code>exec()</code> döngüsünde <code>lastIndex</code>'i sıfırlamamak</td><td>Aynı desen yeniden kullanıldığında eşleşme atlar</td><td>Yeni döngüde <code>regex.lastIndex = 0</code></td></tr><tr><td><code>replace()</code> içinde ham kullanıcı girdisi</td><td><code>$</code> ve <code>\</code> özel anlam taşır</td><td>İşlevsel replacement veya kaçış</td></tr><tr><td><code>.</code> ile her şeyi sanmak</td><td>Varsayılan olarak satır sonunu kapsamaz</td><td><code>s</code> bayrağı veya açık karakter sınıfı</td></tr><tr><td><code>\w</code> ile Türkçe harfleri aramak</td><td>JS'te <code>\w</code> ASCII'dir</td><td><code>u</code> bayrağıyla <code>\p{L}</code></td></tr><tr><td>Regex ile her şeyi doğrulamak</td><td>Email teslimi/IDN/iş kuralı gibi sınırlar var</td><td>Regex'i ön kontrol olarak kullan</td></tr><tr><td>Dize içinde kaçışı unutmak</td><td><code>"\d"</code> beklenen deseni vermez</td><td>Regex literal'i veya <code>new RegExp("\\d")</code></td></tr></tbody></table>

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
