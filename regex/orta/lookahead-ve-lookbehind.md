# Lookahead ve Lookbehind

Lookahead ileriye, lookbehind geriye bakar; ikisi de karakter tüketmeden koşul kontrol eder. Böylece "şu karakteri de yakala" demeden "şu koşul sağlanıyorsa burada eşleş" diyebiliriz. Bu ayrım şifre kurallarında ve email doğrulamasında büyük kolaylık sağlar. Örüntüler JavaScript regex literalleriyle çalışır; aynı sonuçları JavaScript flavor seçili bir regex aracında deneyebilirsin.

#### 1. Sıfır genişlikli kontrol

Anchor'lar gibi lookaround yapıları da **Zero Width Assertion** (sıfır genişlikli iddia) sınıfındandır. Metnin içeriğini değiştirmez, yalnızca mevcut konumda bir test yaparlar.

| Yapı        | Adı                  | Kontrol ettiği yön |
| ----------- | -------------------- | ------------------ |
| `(?=...)`   | Pozitif lookahead    | İleri (gelecek)    |
| `(?!...)`   | Negatif lookahead    | İleri (gelecek)    |
| `(?<=...)`  | Pozitif lookbehind   | Geri (geçmiş)      |
| `(?<!...)`  | Negatif lookbehind   | Geri (geçmiş)      |

Kavramsal olarak:

$$
\text{Assertion doğruysa eşleşme devam eder ve pozisyon değişmez } \Rightarrow \Delta \text{pozisyon} = 0
$$

```mermaid
flowchart LR
    A["Mevcut konum"] --> B{"(?=...) koşulu sağlanıyor mu?"}
    B -->|Evet| C["Sonraki öğeye geç<br/>konum aynı"]
    B -->|Hayır| D["Bu konumda eşleşme yok"]
```

{% hint style="info" %}
Anchor'lar konumun kendisini, lookaround'lar ise konumun çevresindeki metni kontrol eder. İkisi de karakter tüketmez.
{% endhint %}

#### 2. Pozitif lookahead — `(?=...)`

İfade, bulunulan konumdan itibaren ileride belirtilen örüntünün bulunmasını ister; ancak onu eşleşmeye dahil etmez.

```text
Regex : \d+(?=€)
Input : Toplam 42€ tutar.
Eşleşme: 42
```

Tabloda fark net görülür:

| Regex     | Input    | Eşleşen metin |
| --------- | -------- | ------------- |
| `\d+`     | `42€`    | `42`          |
| `\d+(?=€)`| `42€`    | `42`          |
| `\d+€`    | `42€`    | `42€`         |

İlk iki satırda eşleşen metin aynıdır. Üçüncüsünde `€` tüketildiği için eşleşme metninin bir parçası olur. Aradaki farkı `match()` sonucunda görebiliriz:

```javascript
console.log("42€".match(/\d+(?=€)/)[0]); // 42
console.log("42€".match(/\d+€/)[0]);     // 42€
```

{% hint style="info" %}
Eşleşme sonuçlarını okuma yöntemleri için [JS metodları](../javascript-typescript/js-metodlar.md) sayfasına bakılabilir.
{% endhint %}

{% hint style="warning" %}
Lookahead içindeki örüntü tekrar tekrar değerlendirilebilir. Uzun metinlerde ard arda eklenen `(?=.*...)` koşulları maliyetli olabilir; bunu 9. bölümde ele alacağız.
{% endhint %}

#### 3. Negatif lookahead — `(?!...)`

İleriye dönük olarak verilen örüntünün **bulunmamasını** ister.

```text
Regex : \b(?!foo)\w+\b
Input : food foobar bar
Eşleşme: bar
```

`foo` ile başlayan kelimeler dışlanır. Negatif lookahead genellikle "yasaklı durum" eklemek için kullanılır:

| Regex             | Input        | Sonuç          |
| ----------------- | ------------ | -------------- |
| `(?!.*admin)`     | `admin123`   | Eşleşmez       |
| `(?!.*admin)`     | `kullanici1` | Eşleşir        |
| `\d{3}(?!\d)`     | `1234`       | `234` eşleşir (başlangıç sınırı yok) |
| `\d{3}(?!\d)`     | `123x`       | `123` eşleşir  |

Son satırdaki `(?!\d)`, üç rakamdan sonra bir rakam daha gelmediğini garanti eder; tüketim yapmadığı için `x` serbest kalır. İlk satırdaki sonuç önemli bir ayrıntıyı gösterir: ifade bir anchor ile sabitlenmezse motor `1234` içinde `234` konumunda yeniden dener. Tam olarak üç rakam istiyorsak `^\d{3}(?!\d)` yazırız.

```javascript
const ucRakam = /^\d{3}(?!\d)/;
console.log("1234".match(ucRakam)); // null
console.log("123x".match(ucRakam)[0]); // 123
```

#### 4. Şifre doğrulaması: koşulları zincirlemek

Klasik bir şifre kuralını düşünelim: en az 8 karakter, en az bir büyük harf, en az bir küçük harf, en az bir rakam ve boşluk yok.

```text
^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?!.*\s).{8,}$
```

| Parça            | Görevi                              |
| ---------------- | ----------------------------------- |
| `^`              | Metin başlangıcı                    |
| `(?=.*[A-Z])`    | İleride bir büyük harf var mı?      |
| `(?=.*[a-z])`    | İleride bir küçük harf var mı?      |
| `(?=.*[0-9])`    | İleride bir rakam var mı?           |
| `(?!.*\s)`       | Hiçbir yerde boşluk yok mu?         |
| `.{8,}`          | Gerçek karakterleri tüketir         |
| `$`              | Metin bitişi                        |

```javascript
const sifrePattern = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?!.*\s).{8,}$/;

console.log(sifrePattern.test("Guclu123"));  // true
console.log(sifrePattern.test("guclu123"));  // false — büyük harf yok
console.log(sifrePattern.test("Guclu 123")); // false — boşluk var
```

`^` ve `$` eşleşmeyi metnin tamamına sabitler; bu yüzden `test()` yeterlidir. Regex literali bir kez tanımlanıp tekrar kullanılır, her çağrıda yeniden oluşturulmaz.

{% hint style="info" %}
Pratik deneme: [regex101 — JavaScript flavor, şifre örüntüsü](https://regex101.com/?flavor=javascript&flags=g&regex=%5E%28%3F%3D.%2A%5BA-Z%5D%29%28%3F%3D.%2A%5Ba-z%5D%29%28%3F%3D.%2A%5B0-9%5D%29%28%3F%21.%2A%5Cs%29.%7B8%2C%7D%24)
{% endhint %}

#### 5. Pozitif lookbehind — `(?<=...)`

Lookbehind geriye doğru bakar: mevcut konumdan önceki metnin verilen örüntüyle eşleşmesini ister.

```text
Regex : (?<=\$)\d+
Input : Ürün $19 ve $25 tutarında.
Eşleşme: 19, 25
```

```javascript
console.log("Ürün $19 ve $25 tutarında.".match(/(?<=\$)\d+/g)); // ["19", "25"]
```

Dolar işareti kontrol edilir ama eşleşmeye dahil edilmez. Eğer `\$\d+` yazsaydık eşleşme metni `$19` olurdu.

| Regex             | Input    | Eşleşen metin |
| ----------------- | -------- | ------------- |
| `(?<=\$)\d+`      | `$19`    | `19`          |
| `\$\d+`           | `$19`    | `$19`         |
| `(?<=ID: )\d{3}`  | `ID: 42` | Eşleşmez      |
| `(?<=ID: )\d{3}`  | `ID: 421`| `421`         |

#### 6. Negatif lookbehind — `(?<!...)`

Geriye doğru bakıp yasaklı bir örüntünün bulunmamasını ister.

```text
Regex : (?<![\d$])\d+(?!\d)
Input : fiyat: $19, adet: 25
Eşleşme: 25
```

`19` sayısının ilk rakamının solunda `$`, sonraki rakamlarının solunda ise bir rakam bulunduğu için hiçbir konum kabul edilmez. `25` ise boşluktan sonra başlayıp tamamen rakamlardan oluştuğu için eşleşir.

{% hint style="danger" %}
Negatif lookbehind yalnızca eşleşmenin **başladığı konumun soluna** bakar, sayının sonunu kontrol etmez. `(?<!\$)\d+` ifadesi `$100` girdisinde `1` konumunda başarısız olur; ancak motor `0` konumunda yeniden dener ve `00` eşleşmesini bulabilir. Kısmi eşleşmeyi önlemek için sol ve sağ sınırlar birlikte kullanılmalıdır.
{% endhint %}

"Dolar işaretiyle çevrelenmemiş tam sayı" istiyorsak sınırları açıkça yazırız:

```text
(?<![\d$])\d+(?![\d$])
```

```javascript
const tamSayi = /(?<![\d$])\d+(?![\d$])/;
console.log("$100".match(tamSayi)); // null
console.log("100 TL".match(tamSayi)[0]); // 100
```

#### 7. JavaScript'te lookbehind desteği

Lookbehind'de motor geriye kaç karakter gideceğini bilmek zorundadır. Bu yüzden bazı motorlar ve sürümler, geriye bakılacak örüntünün **sabit uzunlukta** olmasını ister. Bu kural lookahead'den daha katıdır; çünkü ileriye bakarken motor daha esnek davranabilir.

JavaScript lookbehind'i ES2018 ile birlikte destekler. V8 (Chrome, Node.js) ve modern SpiderMonkey (Firefox) değişken uzunluklu lookbehind'i çalıştırabilir. Buna karşılık eski Safari gibi motorlarda yalnızca sabit uzunluklu ifadeler kabul edilir.

```javascript
const sabitUzunluk = /(?<=\d{3})TL/;
console.log(sabitUzunluk.test("123TL")); // true

// `(?<=\d+)TL` değişken uzunluktadır; eski motorlarda SyntaxError fırlatabilir.
```

{% hint style="warning" %}
ES2018 öncesi JavaScript sürümleri lookbehind'i hiç desteklemez; bu durumda farklı bir yaklaşım gerekir. Destek tablosu ve örnekler için [JS lookbehind desteği](../javascript-typescript/js-lookbehind-destegi.md) sayfasına bakılabilir.
{% endhint %}

{% hint style="info" %}
Java tarafındaki uzunluk kuralı ve sürüm farkları ayrı bir konudur; bkz. [Java'ya özel yapılar](../java/java-ozel-yapilar.md) ve [Araçlar ve motor farkları](../ek/araclar-ve-motor-farklari.md).
{% endhint %}

#### 8. "Ardışık nokta" email problemi

Gruplama bölümünde email local part'ı segmentlere ayırarak ardışık noktayı engellemiştik. Lookahead ile aynı üç kuralı, karakterleri tekrar tekrar yazmadan ifade edebiliriz:

```text
^(?!\.)(?!.*\.\.)(?!.*\.$)[A-Za-z0-9_+-]+$
```

| Parça           | Engellediği durum       |
| --------------- | ----------------------- |
| `(?!\.)`        | Nokta ile başlama       |
| `(?!.*\.\.)`    | Ardışık iki nokta       |
| `(?!.*\.$)`     | Nokta ile bitme         |
| `[A-Za-z0-9_+-]+` | İzin verilen karakterler |

```javascript
const localPart = /^(?!\.)(?!.*\.\.)(?!.*\.$)[A-Za-z0-9_+-]+$/;

console.log(localPart.test("john.doe"));   // true
console.log(localPart.test(".john"));      // false
console.log(localPart.test("john..doe"));  // false
console.log(localPart.test("john."));      // false
```

Segment yaklaşımı ile lookahead yaklaşımı aynı sonucu verir; fark, lookahead'de kuralların metin tüketmeden ayrı ayrı yazılabilmesidir.

#### 9. Performans ve güvenlik notu

Lookahead, motorun aynı bölgeyi birden fazla kez okumasına yol açabilir. Özellikle `^(?=.*A)(?=.*B)(?=.*C)...` gibi zincirlerde her koşul metnin başından itibaren yeniden taranır.

| Öneri | Sebep |
| ----- | ----- |
| Regex'i bir kez tanımlayıp yeniden kullan | Her çağrıda yeniden oluşturma maliyetini önler |
| `.*` yerine gerektiğinde sınırlı sınıf kullan | Gereksiz taramayı azaltır |
| Lookbehind'de mümkün olduğunda sınırlı uzunluk kullan | Geriye doğru denen uzunlukları sınırlar, eski motorlarla uyumu artırır |
| İç içe quantifier + assertion kombinasyonundan kaçın | Backtracking patlaması riski |

Kötü yazılmış bir assertion zinciri, uzun girdilerde çalışma süresini doğrusal olmayan biçimde artırabilir. Bu konunun ayrıntısı [ReDoS](../ileri/redos.md) sayfasında ele alınır.

#### Alıştırmalar
**1. `(?=...)` kaç karakter tüketir?**

Seçenekler: 0 / 1 / 2

<details>
<summary>Cevap</summary>

**0.** Lookahead bir koşul kontrol eder; eşleşme konumunu ilerletmez.

</details>

**2. `\d+(?=€)` ifadesi `Toplam 42€` metninde hangi eşleşmeyi verir?**

Seçenekler: `42` / `42€` / `€`

<details>
<summary>Cevap</summary>

**`42`.** `€` kontrol edilir ancak tüketilmediği için eşleşme metnine girmez.

</details>

**3. `(?<![\d$])100(?!\d)` ifadesi hangi girdide eşleşir?**

Seçenekler: `$100` / `100 TL` / `$100 TL`

<details>
<summary>Cevap</summary>

**`100 TL`.** `$100` girdisinde `1`'in solunda `$`, diğer rakamların solunda bir rakam bulunduğu için hiçbir başlangıç konumu kabul edilmez. `100 TL` ise sınırları sağlar.

</details>

**4. Eski Safari gibi motorlarda `(?<=\d+)x` ifadesi neden sorunludur?**

Seçenekler: `+` karakteri kaçış gerektirir / Geriye bakılacak uzunluk sabit değildir / Lookahead yerine kullanılmalıdır

<details>
<summary>Cevap</summary>

**Geriye bakılacak uzunluk sabit değildir.** Bu tür motorlar sabit uzunluk ister; `(?<=\d{3})x` güvenli bir alternatiftir. Ayrıntı: [JS lookbehind desteği](../javascript-typescript/js-lookbehind-destegi.md).

</details>

**5. `^(?!\.)(?!.*\.\.)(?!.*\.$)[A-Za-z0-9_+-]+$` hangi local part'ı reddeder?**

Seçenekler: `john.doe` / `john..doe` / `john`

<details>
<summary>Cevap</summary>

**`john..doe`.** `(?!.*\.\.)` koşulu ardışık noktayı yakalar ve eşleşmeyi engeller.

</details>

**6. "Ardından bir büyük harf geliyor mu?" sorusunu hangi yapı sorar?**

Seçenekler: `(?<=[A-Z])` / `(?=[A-Z])` / `(?<!\d)`

<details>
<summary>Cevap</summary>

**`(?=[A-Z])`.** İleriye dönük kontrol lookahead ile yapılır; lookbehind yalnızca geriye bakar.

</details>
