# Araçlar ve Motor Farkları

Regex yazarken desenin doğruluğu kadar hangi motorun onu çalıştıracağı da önemlidir. Aynı ifade farklı motorlarda farklı sonuç verebilir veya hiç derlenmeyebilir. Pratikte kullanılan araçların ve başlıca motorların yeteneklerinin karşılaştırması aşağıdadır.

{% hint style="warning" %}
Ortak çekirdekteki örnekler ve etkileşimli alıştırma araçları JavaScript motorunu kullanır; desenler regex literal'leri ve `test()`, `match()`, `matchAll()` gibi metotlarla yazılmıştır. Java'ya özgü API ve sözdizimi ayrı Java bölümünde, JS/TS'ye özgü ayrıntılar ayrı JS/TS bölümünde ele alınır. Aşağıdaki motor tablosu bu ayrımı göstermek içindir.
{% endhint %}

#### 1. Doğru motoru seçerek çalışmak

Bir deseni test etmeden önce aracın lehçe (flavor) ayarının bilinmesi gerekir. regex101'in varsayılan lehçesi JavaScript'tir; bu, ortak çekirdekteki örneklerle doğrudan çalışmayı sağlar. `Java 8+` lehçesi yalnızca Java bölümündeki örnekleri incelerken seçilmelidir.

```mermaid
flowchart LR
    A["regex101<br/>JavaScript flavor (varsayılan)"] --> B["Regexper<br/>diyagram"]
    B --> C["Tarayıcı / Node konsolu<br/>gerçek JS doğrulaması"]
    C --> D["Java bölümü<br/>Java 8+ flavor / JShell"]
```

#### 2. regex101 — JavaScript flavor

regex101, deseni test string üzerinde canlı çalıştırır; eşleşmeleri, grupları ve adım sayısını gösterir.

| Adım | Yapılacak işlem |
| ---- | --------------- |
| 1    | **Flavor** alanında `JavaScript` seçilir (varsayılan ayar budur). |
| 2    | Test string kutusuna örnek ve karşı örnek girdiler yazılır. |
| 3    | `Regular Expression` alanına ham desen girilir. |
| 4    | `Match Information` panelinden grup değerleri okunur. |
| 5    | Gerekirse `Code Generator` bölümünden JS iskeleti alınır. |

{% hint style="info" %}
regex101 ham deseni gösterir; bu, JS regex literal'inde yazılan desenle aynıdır: `/^\d+$/`. Aynı desen dize içinde `new RegExp("^\\d+$")` olarak kurulur. Bayraklar literal'de `g`, `i`, `m`, `s`, `u`, `y` harfleriyle eklenir; dize içinde ikinci argüman olarak verilir. Ayrıntı [js-dinamik-pattern.md](../javascript-typescript/js-dinamik-pattern.md) ve [js-flagler.md](../javascript-typescript/js-flagler.md) sayfalarındadır. Java bölümünde çalışırken lehçeyi `Java 8+` yapmak ve bayrakları Java sabitleriyle okumak gerekir.
{% endhint %}

#### 3. Regexper

Regexper, deseni demiryolu (railroad) diyagramına dönüştürür. Grupların iç içe dizilimi, alternasyon ve quantifier'ların hangi öğeye bağlandığı görsel olarak incelenebilir. Bu, özellikle `(a|b)+` ile `a|b+` arasındaki farkı kavramak için yararlıdır.

| Araç | Güçlü yönü | Dikkat edilmesi gereken nokta |
| ---- | ---------- | ----------------------------- |
| regex101 | Canlı eşleşme, grup değerleri, adım sayısı | Varsayılan flavor JavaScript; Java bölümünde değiştirilir |
| Regexper | Görsel akış ve gruplama | JS ile Java arasında desteklenmeyen yapılar farklı çizilebilir |
| IDE debugger | Motorun adım adım ilerleyişi | IDE'nin kullandığı lehçe kontrol edilmelidir |
| Tarayıcı / Node konsolu | Gerçek JavaScript sonucu | Motor sürümü, ES2018+ lookbehind gibi özellikleri etkiler |

#### 4. IDE içindeki regex hata ayıklayıcıları

IntelliJ IDEA gibi ortamların regex denetleyicisi, desenin her adımda hangi karakteri tükettiğini ve geri izleme yapılıp yapılmadığını gösterir. Uzun girdilerde adım sayısının aniden artması, yıkıcı geri izleme sinyali olabilir.

{% hint style="info" %}
IDE içindeki arama alanları çoğu zaman dosya araması için farklı bir motor kullanır. Desenin uygulama kodundaki davranışı ile editör aramasındaki davranışı aynı olmak zorunda değildir; son söz her zaman hedef motorundur. Ortak çekirdekte hedef JS motoru, Java bölümünde `java.util.regex` motorudur.
{% endhint %}

#### 5. Tarayıcı veya Node konsolu ile hızlı JS testi

Kısa bir desenin gerçek JavaScript davranışını görmek için tarayıcı konsolu veya Node yeterlidir.

```javascript
const p = /^\d{4}-\d{2}-\d{2}$/;

console.log(p.test("2026-11-29"));  // true
console.log(p.test("2026-11-29 ")); // false — sondaki boşluk
console.log(p.test("girdi 2026-11-29")); // false — anchor'lar tam eşleşme ister
```

`test()` metnin tamamını zorunlu kılmaz; `^` ve `$` bunu sağlar. Metin içinde arama yapmak için `match()` veya `search()` kullanılır. Bu metotların farkı [anchors](../baslangic/anchors.md) ve [js-metodlar](../javascript-typescript/js-metodlar.md) sayfalarında ayrıntılı işlenir. Java tarafındaki `matches()` / `find()` karşılaştırması için [java-pattern-ve-matcher.md](../java/java-pattern-ve-matcher.md) bölümüne bakılabilir.

#### 6. Motor karşılaştırma tablosu

| Özellik | Java | JavaScript | Python `re` | RE2 | PCRE2 |
| ------- | ---- | ---------- | ----------- | --- | ----- |
| Lookbehind | Var; alternatiflerde sınırlı uzunluk | ES2018+; motor sürümüne göre değişken uzunluk desteklenir | Var; sabit veya sınırlı uzunluk | Yok | Var; sınırlı uzunluk |
| Backreference | Var (`\1`) | Var | Var | Yok | Var |
| Possessive quantifier | Var (`a++`) | Yok | Python 3.11+ var | Yok | Var |
| Atomik grup | Var (`(?>...)`) | Klasik ECMAScript'te yok; sürüme bakılmalı | Python 3.11+ var | Yok | Var |
| Unicode özellikleri (`\p{...}`) | Var; `UNICODE_CHARACTER_CLASS` ile genişler | `u` bayrağıyla var | Yerleşik `re`'de yok; `regex` paketinde var | Var | Var |
| Eşleşme seçimi | En soldaki ilk başarılı (leftmost-first) | Leftmost-first | Leftmost-first | Leftmost-longest (POSIX) | Leftmost-first |
| Yıkıcı geri izleme riski | Var | Var | Var | Yok; doğrusal zaman garantisi | Var; sınır ve JIT seçenekleriyle azaltılır |

{% hint style="info" %}
RE2 backtracking yapmadığı için hızlı ve öngörülebilirdir; karşılığında backreference ve lookaround gibi yapıları desteklemez. Java ve PCRE2 ifade gücü bakımından zengindir, fakat kötü yazılmış bir desen üstel zaman tüketebilir. JavaScript motoru da backtracking kullandığı için aynı risk taşır; bu [redos](../ileri/redos.md) sayfasında ele alınır.
{% endhint %}

Tablodaki sütunlar genel davranışı özetler. Bayraklar, motor sürümü ve derleme seçenekleri sonuçları değiştirebilir; bu nedenle taşınabilirlik iddiası için hedef motor üzerinde test yapılmalıdır. JS'ye özgü sınırlar [js-lookbehind-destegi.md](../javascript-typescript/js-lookbehind-destegi.md) ve [js-flagler.md](../javascript-typescript/js-flagler.md) sayfalarında, Java'ya özgü yapılar [java-ozel-yapilar.md](../java/java-ozel-yapilar.md) sayfasındadır. Python, .NET, RE2/Go, PCRE2 ve Rust için [diğer motorlar ve diller](../diger-motorlar-ve-diller/genel-bakis.md) bölümündeki ayrı sayfalara bakılabilir.

#### 7. Kısa terim sözlüğü

<table data-search="false"><thead><tr><th>Terim</th><th>Kısa anlamı</th></tr></thead><tbody><tr><td>Anchor</td><td>Metin içindeki bir konumu kontrol eden öğe (<code>^</code>, <code>$</code>, <code>\b</code>).</td></tr><tr><td>Assertion (iddia)</td><td>Bir konumda koşul sınayan yapı; anchor'lar ve lookaround'lar bu sınıfa girer.</td></tr><tr><td>Capture group</td><td>Eşleşen parçayı <code>m[1]</code> veya <code>m.groups.ad</code> ile sonradan okumak için saklayan <code>(...)</code> yapısı.</td></tr><tr><td>Backtracking</td><td>Seçilen yol başarısız olunca önceki karara dönüp başka bir olasılığı denemek.</td></tr><tr><td>Catastrophic backtracking</td><td>Belirsiz ve iç içe quantifier'ların üstel sayıda olasılık denemesi.</td></tr><tr><td>Flag</td><td>Motorun eşleşme kurallarını değiştiren seçenek (<code>g</code>, <code>i</code>, <code>m</code>, <code>s</code>, <code>u</code>, <code>y</code>).</td></tr><tr><td>Greedy</td><td>Mümkün olduğunca fazla karakter tüketmeye çalışan quantifier.</td></tr><tr><td>Lazy</td><td>Mümkün olduğunca az karakter tüketip gerektiğinde tüketimi artıran quantifier.</td></tr><tr><td>Possessive</td><td>Mümkün olduğunca fazla tüketip tüketilenleri geri bırakmayan quantifier; JS'te yoktur.</td></tr><tr><td>Zero-width</td><td>Hiç karakter tüketmeyen; yalnızca konum veya koşul kontrol eden yapı.</td></tr></tbody></table>
