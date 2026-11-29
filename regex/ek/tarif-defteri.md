# Tarif Defteri

Bu sayfa, sık karşılaşılan doğrulama ve metin çıkarma ihtiyaçları için hazır regex desenleri sunar. Her tarif bir başlangıç noktasıdır; desen, uygulamanın kabul ettiği veri aralığına ve hedef motora göre uyarlanmalıdır. Ortak çekirdekteki örnekler JavaScript regex literal'leri ve `test()`, `match()`, `matchAll()`, `replace()` gibi metotlarla gösterilir.

{% hint style="info" %}
Ham desenler `text` bloklarında, çalıştırılabilir örnekler `javascript` bloklarında verilir. Literal içinde `/^\d+$/` yazılır; `new RegExp("^\\d+$")` aynı desendir, çünkü dize içinde ters eğik çizgi iki kez yazılır. Dinamik desen oluşturma ayrıntıları [js-dinamik-pattern.md](../javascript-typescript/js-dinamik-pattern.md) sayfasındadır; bayraklar için [js-flagler.md](../javascript-typescript/js-flagler.md) bölümüne bakılabilir.
{% endhint %}

#### 1. Telefon numarası

```text
^(\+90|0)?\s?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$
```

**Neden çalışır?**

- `(\+90|0)?` ülke kodu veya `0` önekini isteğe bağlı kılar.
- `5\d{2}` Türkiye cep telefonu numaralarının `5` ile başlayan üç haneli önekini kontrol eder.
- `[\s-]?` gruplar arasında en fazla bir boşluk veya tireye izin verir.
- JavaScript'te `test()` varsayılan olarak alt dizi arar; `^` ve `$` ile metnin tamamı zorunlu hale gelir.

```javascript
const telefon = /^(\+90|0)?\s?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;

telefon.test("0532 123 45 67"); // true
telefon.test("5321234567");     // true
telefon.test("123 45 67");      // false
```

{% hint style="warning" %}
Telefon biçimleri ülkeye ve operatöre göre değişir; yukarıdaki desen yalnızca Türkiye cep telefonu örneğidir. Genel amaçlı karşılaştırma için `^\+[1-9]\d{1,14}$` (E.164 çerçevesi) daha uygun bir başlangıçtır. Önek listelerini regex'e gömmek aşırı doğrulamaya yol açar; numarayı tek bir biçime normalize etmek ve güncel operatör kurallarını ayrı bir veri kaynağında tutmak daha sürdürülebilirdir.
{% endhint %}

#### 2. URL

```text
^https?://(?:[\w-]+\.)+[a-zA-Z]{2,}(?:/\S*)?$
```

**Neden çalışır?**

- `https?` hem `http` hem `https` şemasını kabul eder.
- `(?:[\w-]+\.)+` noktayla ayrılmış bir veya daha fazla alan adı parçasını eşleştirir.
- `[a-zA-Z]{2,}` üst seviye alan adını (en az iki harf) kontrol eder.
- `(?:/\S*)?` isteğe bağlı yolu ve sorgu bölümünü kapsar; boşluk karakteri `\S` ile dışlanır.
- Regex literal'inde `/` sınırlayıcıdır; desenin içindeki her `/` karakteri `\/` ile kaçırılır.

```javascript
const url = /^https?:\/\/(?:[\w-]+\.)+[a-zA-Z]{2,}(?:\/\S*)?$/;

url.test("https://example.com/docs?q=1"); // true
url.test("ftp://example.com");            // false
```

{% hint style="warning" %}
Bu desen kullanıcı bilgisi, port, `fragment`, IPv6 host ve punycode gibi meşru URL parçalarını reddedebilir; buna karşılık bazı geçersiz dizileri kabul edebilir. Tam RFC 3986 doğrulaması regex ile zordur. Uygulamada `new URL(...)` gibi yapılandırılmış bir ayrıştırıcı kullanmak, regex'i yalnızca ön filtre olarak tutmak daha güvenlidir.
{% endhint %}

#### 3. IPv4 adresi

Tek bir oktet deseni şöyledir:

```text
(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)
```

Dört oktet ve aralarındaki üç nokta bir araya getirilir:

```text
^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$
```

**Neden çalışır?** Oktet, dört alternatifle sınırlanır; tekrar grubu bu okteti üç kez nokta ile izler ve son oktet ayrıca eklenir.

| Desen parçası | Kapsadığı aralık |
| ------------- | ---------------- |
| `25[0-5]`     | 250–255          |
| `2[0-4]\d`    | 200–249          |
| `1\d\d`       | 100–199          |
| `[1-9]?\d`    | 0–99             |

```javascript
const ipv4 = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

ipv4.test("192.168.1.24"); // true
ipv4.test("256.1.1.1");    // false
```

{% hint style="danger" %}
Sınır uyarısı: Desen tam eşleşme için tasarlanmıştır. Metin içinde `match()` ile veya `g` bayrağıyla aranırsa `999.1.1.1` girdisinin içindeki `9.1.1.1` alt dizisi yanlış eşleşebilir. JavaScript'te `\w` varsayılan olarak ASCII'ye bağlıdır ve `u` bayrağı bunu değiştirmez; Unicode harfler için `u` ile `\p{L}` kullanılır. Ayrıca JS'te `\A` ve `\z` yoktur; kesin sınır için `^...$` ya da `(?<![\d.])` / `(?![\d.])` kullanılmalıdır. Bayrakların etkisi için [js-flagler.md](../javascript-typescript/js-flagler.md) sayfasına bakılmalıdır.
{% endhint %}

{% hint style="warning" %}
Aşırı doğrulama: Bu desen `010.0.0.1` gibi öndeki sıfırlı gösterimleri reddeder. Bazı sistemler bunu geçerli sayar; gereksinim net değilse oktetleri sayıya çevirip aralığı kod tarafında kontrol etmek daha esnektir.
{% endhint %}

#### 4. ISO tarih — `yyyy-MM-dd`

```text
^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$
```

**Neden çalışır?** Yıl dört rakamla, ay `01`–`12` aralığıyla, gün `01`–`31` aralığıyla sınırlandırılır. Ay ve gün için kullanılan gruplar rakam sayısını da sabitler.

| Girdi        | Desen sonucu | Takvim açısından geçerli mi? |
| ------------ | ------------ | ---------------------------- |
| `2026-11-29` | Geçerli      | Evet                         |
| `2026-13-01` | Geçersiz     | Hayır                        |
| `2026-02-31` | Geçerli      | Hayır                        |

```javascript
const iso = /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/;

function gecerliTarih(girdi) {
  if (!iso.test(girdi)) return false; // yalnızca biçim kontrolü

  const [y, a, g] = girdi.split("-").map(Number);
  const tarih = new Date(Date.UTC(y, a - 1, g));
  return tarih.getUTCFullYear() === y &&
         tarih.getUTCMonth() === a - 1 &&
         tarih.getUTCDate() === g;    // gerçek takvim kontrolü
}

gecerliTarih("2026-11-29"); // true
gecerliTarih("2026-02-31"); // false
```

{% hint style="warning" %}
Desen yalnızca **temel aralık doğrulaması** yapar: artık yılları, ayların farklı uzunluklarını ve saat dilimlerini bilmez. `2026-02-31` desenden geçer. Biçim kontrolünden sonra takvim doğrulaması yapılmalıdır; regex'i daha da karmaşıklaştırmak okunabilirliği azaltır.
{% endhint %}

#### 5. Hex renk kodu

```text
^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$
```

**Neden çalışır?** `#` literal bir karakterdir ve kaçış gerektirmez. Gruptaki iki alternatif, üç haneli kısa biçimi ve altı haneli tam biçimi kabul eder; `^` ve `$` yanlış uzunlukları engeller.

```javascript
const hexRenk = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

hexRenk.test("#1a2b3c"); // true
hexRenk.test("#fff");    // true
hexRenk.test("#12x45y"); // false
```

{% hint style="warning" %}
`match()` ile ve anchors olmadan kullanılırsa `#1234567` girdisinde `#123` gibi kısmi bir eşleşme oluşabilir; alternatiflerin sırasını değiştirmek tek başına çözüm değildir. Ayrıca `#RGBA` ve `#RRGGBBAA` gibi alfa kanallı biçimler bu tarife dahil değildir; tasarım bunları kabul ediyorsa desen genişletilmelidir. Renk değerini kabul edip etmeme kararını regex'e yüklemek, ürün gereksinimi değiştiğinde bakım yükü oluşturur.
{% endhint %}

#### 6. Slug

```text
^[a-z0-9]+(?:-[a-z0-9]+)*$
```

**Neden çalışır?** Metin, küçük harf ve rakamlardan oluşan parçalardan kurulur. Her parçadan sonra gelen `(?:-[a-z0-9]+)` grubu, tireyle ayrılmış yeni bir parça zorunlu kılar. Böylece baştaki/sondaki tire ve ardışık tireler dışlanır.

```javascript
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

slug.test("js-regex-tarifleri"); // true
slug.test("-js--regex");        // false
```

{% hint style="warning" %}
Bu tarif yalnızca ASCII slug üretir. Türkçe veya başka dillerdeki başlıklarda `ö`, `ş`, `ğ` gibi harflerin normalize edilmeden korunması gerekiyorsa karakter kümesi genişletilmelidir. Uzunluk sınırı, ayrılmış kelimeler (`admin`, `api`) ve Unicode normalizasyonu ayrı kurallar olarak ele alınmalı; hepsini tek desene sıkıştırmak aşırı doğrulamaya yol açar.
{% endhint %}

#### 7. UUID

```text
^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$
```

**Neden çalışır?** `8-4-4-4-12` uzunlukları sabittir. Üçüncü grubun ilk hanesi sürümü (`1`–`5`), dördüncü grubun ilk hanesi varyantı (`8`, `9`, `a`, `b`) belirtir.

```javascript
const uuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;

uuid.test("550e8400-e29b-41d4-a716-446655440000"); // true

crypto.randomUUID(); // yeni bir v4 UUID üretir
```

{% hint style="warning" %}
Sürüm ve varyant kısıtları, boş UUID (`00000000-0000-0000-0000-000000000000`) ve gelecekteki sürümleri reddeder. Yalnızca metin biçiminin doğruluğu önemliyse `i` bayrağıyla daha gevşek bir desen yeterli olabilir; sürüm bilgisinin iş anlamı varsa kısıtı korumak gerekir. Anlamı yoksa gereksiz sıkılaştırma aşırı doğrulamadır. Java tarafındaki UUID ayrıştırma ve doğrulama yaklaşımı [java-pratik-kullanim.md](../java/java-pratik-kullanim.md) sayfasındadır.
{% endhint %}

#### 8. Boşlukları kırpma

```text
^\s+|\s+$
```

**Neden çalışır?** İki alternatiften ilki metnin başındaki, ikincisi sonundaki boşluk dizisini bulur. `g` bayrağı olmadan `replace()` yalnızca ilk eşleşmeyi değiştirdiği için bayrak gereklidir. `^` ve `$`, `m` bayrağı açılmadığı sürece tüm metne bağlıdır.

```javascript
const girdi = "  merhaba  ";

girdi.replace(/^\s+|\s+$/g, ""); // "merhaba"
girdi.trim();                    // aynı sonuç, yerleşik yöntem
```

{% hint style="warning" %}
JavaScript'te `\s` varsayılan olarak Unicode boşluklarını da kapsar (örneğin `\u00A0`); `trim()` benzer biçimde çalışır. `m` bayrağı açılırsa `^` ve `$` her satıra bağlanır ve desen metnin tamamı yerine satırları kırpar; istenen davranış buysa açıkça belirtilmelidir. Metotların ayrıntıları [js-metodlar.md](../javascript-typescript/js-metodlar.md) sayfasındadır.
{% endhint %}

#### 9. Tam kelime eşleştirme

```text
\b(?:kelime)\b
```

**Neden çalışır?** `\b`, bir kelime karakteri (`\w`) ile kelime olmayan karakter arasındaki konumu sınar. Karakter tüketmediği için eşleşen metin yalnızca `kelime` olur; `kelimebilgi` veya `önkelime` gibi parçalar dışlanır.

```javascript
const kelime = /\b(?:kelime)\b/g;

"bir kelime ve kelimebilgi".match(kelime); // ["kelime"]
```

{% hint style="danger" %}
Unicode uyarısı: JavaScript'te varsayılan `\w` ASCII harf, rakam ve alt çizgiden oluşur; `u` bayrağı bu tanımı genişletmez. Bu yüzden `kelimeş` içindeki `ş` kelime karakteri sayılmaz ve `\b` orada bir sınır görür; desen istenmeyen eşleşme üretebilir. Unicode harfler için `u` bayrağıyla `\p{L}` kullanan lookaround sınırları daha güvenlidir:

```javascript
const unicodeSinir = /(?<![\p{L}\p{N}_])kelime(?![\p{L}\p{N}_])/gu;

"bir kelime ve kelimeş".match(unicodeSinir); // ["kelime"]
```

`C++` gibi kelime dışı karakter içeren terimlerde de `\b` yerine lookaround sınırları kullanılır. Ayrıntı için [js-flagler.md](../javascript-typescript/js-flagler.md) ve [js-lookbehind-destegi.md](../javascript-typescript/js-lookbehind-destegi.md) sayfalarına bakılmalıdır.
{% endhint %}

{% hint style="warning" %}
Aşırı doğrulama: Kelime sınırı, aranan terimin kabul edilebilir olup olmadığını söylemez. Örn. `kelime` yerine `kelimeler` de aranacaksa tek bir `\b` deseni her iki durumu karşılamaz; varyantlar ayrıca modellenmelidir.
{% endhint %}

#### 10. Çok satırlı log satırı

```text
^(?<zaman>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)\s+(?<seviye>[A-Z]+)\s+(?<kaynak>[\w.$-]+)\s+-\s+(?<mesaj>.*)$
```

**Neden çalışır?** `m` bayrağıyla `^` ve `$` her satıra bağlanır. İsimli gruplar zaman damgası, seviye, kaynak ve mesajı ayrı ayrı okumayı sağlar. `.` varsayılan olarak satır sonu karakterini geçmediği için mesaj tek satırda kalır; `s` bayrağı açılmadığı sürece bu böyledir.

```javascript
const satir = /^(?<zaman>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)\s+(?<seviye>[A-Z]+)\s+(?<kaynak>[\w.$-]+)\s+-\s+(?<mesaj>.*)$/gm;

const metin = `2026-11-29T10:15:30.123Z INFO Servis - Başlatıldı
2026-11-29T10:15:31.000Z ERROR Servis - Hata`;

for (const eslesme of metin.matchAll(satir)) {
  console.log(eslesme.groups.seviye, eslesme.groups.mesaj);
}
```

{% hint style="warning" %}
Log biçimi uygulamadan uygulamaya değişir; yeni bir alan eklenmesi deseni geçersiz kılabilir. Çok satırlı yığın izleri (stack trace) bu tarifle yakalanmaz. Seviye veya kaynak alanını fazla dar tutmak aşırı doğrulamadır; mümkün olduğunda yapılandırılmış (JSON) log üretmek ve regex'i yalnızca metin logları için ön ayrıştırıcı olarak kullanmak daha güvenlidir. İsimli grupların okunması [js-named-gruplar.md](../javascript-typescript/js-named-gruplar.md) sayfasında anlatılır.
{% endhint %}
