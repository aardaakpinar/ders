# ReDoS

ReDoS (Regular Expression Denial of Service), kötü yazılmış bir regex'in girdiye bağlı olarak üstel zaman tüketmesi ve uygulamayı yavaşlatmasıdır. Sözdizimi doğru ve beklenen sonucu üreten bir desen bile güvenlik zafiyeti olabilir. Örüntüler JavaScript regex literalleriyle gösterilir; risk değerlendirmesi motor bağımsız ilkeleri içerir.

{% hint style="warning" %}
Buradaki problem regex'in yanlış sonuç üretmesi değil, **sonucu üretmek için harcadığı işlemci zamanı ve kaynak miktarıdır.**
{% endhint %}

```mermaid
flowchart TD
    A["HTTP Request<br/>Kullanıcı girdisi"] --> B["Web uygulaması<br/>Email doğrulaması"]
    B --> C["Regex Engine<br/>Aşırı miktarda backtracking"]
    C --> D["Yüksek CPU kullanımı"]
    C --> E["Artan response time"]
    C --> F["İstek işleme kapasitesinin azalması"]
```

Özellikle kullanıcı girdilerinin regex ile doğrulandığı web uygulamalarında bu risk ortaya çıkabilir.

#### 1. ReDoS nedir?

ReDoS, regex motorunun belirli girdiler karşısında aşırı miktarda işlem gerçekleştirmesi sonucunda sistem kaynaklarının tüketilmesine neden olan bir hizmet engelleme zafiyetidir.

#### 2. ReDoS'un temel sebebi

Daha önce öğrendiğimiz Backtracking mekanizmasını hatırlayalım.

Regex motoru bir eşleşme gerçekleştiremediğinde önceki kararlarına dönerek alternatif yolları deneyebiliyordu.

Ancak bazı regex ifadelerinde bu alternatiflerin sayısı kontrolsüz biçimde büyüyebilir.

Örneğin: `(a+)+b`

| Parça  | Anlamı        |
| ------ | ------------- |
| `(a+)` | İç tekrar     |
| `+`    | Dış tekrar    |
| `b`    | Zorunlu karakter |

Burada iki ayrı tekrar operatörü aynı karakterler üzerinde çalışıyor.

Regex motoru için şu soru ortaya çıkıyor: `a` karakterleri kaç farklı gruba ayrılabilir?

Elimizde `aaa` girdisi olduğunu düşünelim.

| Alternatif   | Gruplandırma   |
| ------------ | -------------- |
| Alternatif 1 | `aaa`          |
| Alternatif 2 | `aa` `a`       |
| Alternatif 3 | `a` `aa`       |
| Alternatif 4 | `a` `a` `a`    |

Dört farklı gruplandırma da regex'in `(a+)+` bölümüne uyuyor. Ancak sonunda beklenen `b` karakteri bulunmuyor.

Backtracking yapan bir motor, eşleşmeye ulaşmak için bu alternatifleri tekrar tekrar değerlendirebilir.

```javascript
const risky = /(a+)+b/;
console.log(risky.test("aaab"));  // true — eşleşme var
console.log(risky.test("aaaa!")); // false — eşleşme yok, tüm yollar denenir
```

#### 3. Catastrophic Backtracking

Şimdi bu alternatiflerin nasıl büyüdüğünü inceleyelim.

Elimizde dört adet `a` karakteri varsa karakterlerin arasında üç adet sınır bulunur.

##### Gruplandırma simülatörü

Karakterler arasındaki sınır düğmelerine basarak yeni gruplar oluşturulur; motor `(a+)+` ifadesinde aynı olasılıkları değerlendirir.

| Alan                      | Değer              |
| ------------------------- | ------------------ |
| Karakterler               | `a` `a` `a` `a`    |
| Sınır sayısı              | 3                  |
| Oluşturulan grup sayısı   | 4                  |
| Tüm olası gruplandırmalar | 8                  |

{% hint style="info" %}
Simülatör JavaScript motorunu kullanır; gruplandırma sayıları bu motorun backtracking davranışını görselleştirir.
{% endhint %}

Her sınır için iki farklı karar verebiliyoruz:

- Burada yeni bir grup oluştur.
- Mevcut grupla devam et.

Dolayısıyla $n$ karakter için olası gruplandırma sayısı:

$$
2^{n-1}
$$

{% hint style="warning" %}
Bu büyüme lineer değil, üsteldir (exponential).
{% endhint %}

#### 4. Algoritmik karmaşıklık

Üç farklı algoritmik büyüme türünü karşılaştıralım.

| Input uzunluğu | Lineer O(n) | Karesel O(n²) | Üstel O(2ⁿ)   |
| -------------- | ----------- | ------------- | ------------- |
| 5              | 5           | 25            | 32            |
| 10             | 10          | 100           | 1.024         |
| 15             | 15          | 225           | 32.768        |
| 20             | 20          | 400           | 1.048.576     |
| 25             | 25          | 625           | 33.554.432    |
| 30             | 30          | 900           | 1.073.741.824 |

```javascript
const risky = /(a+)+b/;

for (let n = 5; n <= 20; n += 5) {
  const girdi = "a".repeat(n) + "!"; // eşleşme yok
  const baslangic = performance.now();
  risky.test(girdi);
  console.log(`${n} karakter: ${(performance.now() - baslangic).toFixed(2)} ms`);
}
```

{% hint style="info" %}
Değerler teorik büyümeyi temsil eder, gerçek motor işlem sayısı veya performans ölçümü değildir.
{% endhint %}

Burada dikkat etmen gereken şey, input uzunluğunun birkaç karakter artmasının bile üstel karmaşıklığa sahip bir algoritmada çok büyük fark oluşturabilmesidir.

{% hint style="warning" %}
Ölçümü sınırlı girdilerle yapın: `n` değerini çok büyütmek tarayıcı sekmesini veya Node.js sürecini dondurabilir.
{% endhint %}

{% hint style="warning" %}
Her ReDoS problemi üstel büyümek zorunda değildir. Karesel ve diğer süperlineer karmaşıklıklar da hizmet engelleme problemine dönüşebilir. Ayrıca kullanılan motorun sürümü ve optimizasyonları gerçek davranışı değiştirebilir.
{% endhint %}

#### 5. Sistem seviyesinde ne oluyor?

Bir web uygulamasının email doğrulaması gerçekleştirdiğini düşünelim.

##### Normal çalışma

```mermaid
flowchart LR
    T1["Thread 1"] --> OK["Doğrulamalar tamamlanır;<br/>thread'ler yeni istekleri işleyebilir"]
    T2["Thread 2"] --> OK
    T3["Thread 3"] --> OK
    T4["Thread 4"] --> OK
```

##### ReDoS durumunda

```mermaid
flowchart LR
    Q["Request Queue<br/>İşlenmeyi bekleyen istekler"] -.-> T1["Thread 1<br/>Regex ile meşgul"]
    Q -.-> T2["Thread 2<br/>Regex ile meşgul"]
    Q -.-> T3["Thread 3<br/>Regex ile meşgul"]
    Q -.-> T4["Thread 4<br/>Regex ile meşgul"]
```

{% hint style="info" %}
Thread pool kullanan bir sunucunun temsili kaynak tüketimi.
{% endhint %}

Regex motoru uzun süre CPU üzerinde çalıştığında istekleri işleyen thread'ler meşgul kalabilir. Yeni istekler kuyrukta birikir, response time artar ve sistem normal kullanıcılara hizmet veremeyebilir.

Burada veritabanında, authentication mekanizmasında veya authorization mekanizmasında herhangi bir hata bulunması gerekmiyor.

{% hint style="warning" %}
Tek başına hatalı tasarlanmış bir validation mekanizması buna sebep olabilir.
{% endhint %}

#### 6. Riskli regex tasarımları nasıl anlaşılır?

| Regex                    | Potansiyel problem                      |
| ------------------------ | --------------------------------------- |
| `(a+)+`                  | Nested Quantifiers                      |
| `(a*)*`                  | İç içe tekrar ve boş eşleşmeler         |
| <code>(a&#124;aa)+</code> | Birbiriyle örtüşen alternatifler        |
| `.*.*`                   | Aynı karakterleri tüketebilen tekrarlar |
| `([a-z]+)*`              | Belirsiz grup sınırları                 |

```javascript
const cakisma = /(a|aa)+b/;
console.log(cakisma.test("aaaa!")); // false — aynı metin birden fazla yolla tüketilebilir
```

Burada ortak bir özellik var: **Aynı metin birden fazla şekilde eşleştirilebiliyor.**

{% hint style="warning" %}
Ancak bu yapıların görülmesi tek başına kesin bir ReDoS tespiti değildir. Regex'in geri kalanı, kullanılan eşleşme metodu, girdi sınırları ve motorun davranışı da değerlendirilmelidir.
{% endhint %}

#### 7. ReDoS nasıl önlenir?

##### 7.1. Gereksiz tekrarları kaldırmak

Örneğin:

| Yapı                | Regex   | Not                |
| ------------------- | ------- | ------------------ |
| Belirsiz yapı       | `(a+)+` | Nested Quantifiers |
| Sadeleştirilmiş yapı | `a+`   | Tek Quantifier     |

```javascript
const risky = /(a+)+b/;
const sade = /a+b/;
console.log(risky.test("aaab"), sade.test("aaab")); // true true
```

Her iki ifade de tam eşleşme açısından bir veya daha fazla `a` karakterini kabul eder. Ancak ikinci ifadede karakterleri farklı gruplara ayırmaya gerek kalmaz.

{% hint style="warning" %}
Capturing Group sonuçlarına ihtiyaç duyuluyorsa bu değişikliğin onları da etkileyebileceği unutulmamalıdır.
{% endhint %}

##### 7.2. Input uzunluğunu sınırlandırmak

Regex'i çalıştırmadan önce gelen verinin maksimum uzunluğunu kontrol etmeliyiz.

ASCII tabanlı bir doğrulamada aşağıdaki sınırlar kullanılabilir:

| Bölüm                  | Maksimum uzunluk |
| ---------------------- | ---------------- |
| Local Part             | 64 karakter      |
| Domain Label           | 63 karakter      |
| Email adresinin tamamı | 254 karakter     |

```mermaid
flowchart LR
    A[Input] --> B{"Length Validation"}
    B -->|Uzunluk geçerli| C["Regex Validation"]
    B -->|Uzunluk geçersiz| D["Reject Input"]
```

```javascript
function emailFormatiniKontrolEt(value) {
  if (typeof value !== "string" || value.length === 0 || value.length > 254) {
    return false; // regex çalıştırılmadan reddet
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
```

{% hint style="info" %}
Uzunluk kontrolünün regex'den önce uygulandığını gösteren basitleştirilmiş bir örnektir; email kurallarının tamamı için [Email doğrulaması](./email-validation.md) sayfasına bakılabilir.
{% endhint %}

Bu yaklaşım gereksiz regex işlemlerini engeller.

{% hint style="warning" %}
Ancak tek başına ReDoS'a karşı kesin koruma sağlamaz; üstel karmaşıklığa sahip bir regex için 254 karakter de oldukça büyük olabilir.
{% endhint %}

##### 7.3. Geri bırakmayı engelleyen yapılar

Bazı motorlar possessive quantifier (`a++`) veya atomic group (`(?>...)`) ile tükettikleri karakterleri geri bırakmaz.

| İfade | Backtracking                               | JavaScript desteği |
| ----- | ------------------------------------------ | ------------------ |
| `a+`  | Yapabilir                                  | Var                |
| `a+?` | Yapabilir                                  | Var                |
| `a++` | Kendi tükettiği karakterleri geri bırakmaz | Yok                |

{% hint style="warning" %}
JavaScript possessive quantifier ve atomic group desteklemez. Bu nedenle her dilde aynı çözüm uygulanamaz; motorun sunduğu alternatifler değerlendirilmelidir. Java tarafındaki yapılar için [Java'ya özel yapılar](../java/java-ozel-yapilar.md) ve [Araçlar ve motor farkları](../ek/araclar-ve-motor-farklari.md) sayfalarına bakılabilir.
{% endhint %}

{% hint style="warning" %}
Geri bırakmayı engelleyen yapılar regex'in kabul ettiği girdileri değiştirebilir. Bu nedenle her quantifier'ı bu şekilde değiştirmek doğru değildir.
{% endhint %}

##### 7.4. Farklı regex motoru kullanmak

Bütün regex motorları aynı algoritmayla çalışmaz.

| Motor             | Ekosistem | Yaklaşım                                                                  |
| ----------------- | --------- | ------------------------------------------------------------------------- |
| `java.util.regex` | Java      | Backtracking                                                              |
| JavaScript motorları (V8, SpiderMonkey, JavaScriptCore) | Tarayıcı / Node.js | Backtracking                              |
| `re`              | Python    | Backtracking                                                              |
| `RE2/J`           | Java      | Lineer zaman garantili eşleşme                                            |
| `regex` crate     | Rust      | En kötü durumda girdi uzunluğuna göre lineer eşleşme (sabit pattern için) |
| `regexp`          | Go        | Lineer zaman garantili eşleşme                                            |

{% hint style="info" %}
Lineer zaman garantisi sağlayan motorlar backreference veya lookaround gibi bazı özellikleri desteklemeyebilir.
{% endhint %}

OWASP da güvenilmeyen girdilerin işlendiği durumlarda bu tür motorların değerlendirilmesini öneriyor.

#### 8. Hangi yaklaşım tercih edilmeli?

Pratik bir çözüm için dilin yerleşik regex motoru çoğu durumda yeterlidir. Yeni bir kütüphane eklemeden şu prensipleri uygulayabiliriz; Java tarafındaki sınıflar için [Java Pattern ve Matcher](../java/java-pattern-ve-matcher.md) sayfasına bakılabilir.

```mermaid
flowchart TD
    S1["1. Null Validation<br/>Değer mevcut mu?"] --> S2["2. Blank Validation<br/>Değer boş mu?"]
    S2 --> S3["3. Length Validation<br/>Girdi güvenli uzunluk sınırları içerisinde mi?"]
    S3 --> S4["4. Structural Validation<br/>Local part ve domain bölümleri doğru mu?"]
    S4 --> S5["5. Regex Validation<br/>Karakterler ve segmentler geçerli mi?"]
    S5 --> S6["6. Normalization<br/>Değer standartlaştırılır."]
    S6 --> S7["7. Sonuç<br/>Doğrulanmış değer saklanır."]
```

{% hint style="info" %}
Önerilen doğrulama sırası şöyledir. Normalizasyonun ayrıntıları ve regex tasarımı ayrı konulardır.
{% endhint %}

{% hint style="warning" %}
Domain whitelist kontrolü, teknik format doğrulamasından ayrı tutulmalıdır.
{% endhint %}

#### Alıştırmalar
##### Regex — ReDoS Testi

**1. ReDoS, bilgi güvenliğinin CIA üçlüsündeki hangi özelliğini doğrudan etkiler?**

Seçenekler: Confidentiality / Integrity / Availability

<details>
<summary>Cevap</summary>

**Doğru: Availability**

Sistemin hizmet verebilirliğini etkiler.

</details>

**2. ReDoS oluşması için regex'in sözdiziminin hatalı olması gerekir mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Hayır**

Geçerli bir regex de aşırı işlem maliyetine sahip olabilir.

</details>

**3. Hangisi potansiyel olarak daha riskli bir yapıdır?**

Seçenekler: `a+` / `(a+)+`

<details>
<summary>Cevap</summary>

**Doğru: `(a+)+`**

İç içe quantifier'lar belirsiz gruplandırmalar oluşturabilir.

</details>

**4. Input uzunluğu kontrolü hangi aşamada yapılmalıdır?**

Seçenekler: Regex öncesinde / Regex sonrasında

<details>
<summary>Cevap</summary>

**Doğru: Regex öncesinde**

Gereksiz ve maliyetli eşleşme işlemlerinden kaçınmalıyız.

</details>

**5. Regex'i bir kez tanımlamak ReDoS problemini tek başına çözer mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Hayır**

Bir kez tanımlamak yeniden oluşturma maliyetini azaltır; eşleştirme maliyeti ayrıdır.

</details>

**6. Possessive quantifier her durumda kullanılabilir mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Hayır**

Bazı geçerli eşleşmeleri engelleyebilir; ayrıca JavaScript'te desteklenmez.

</details>

Ek kaynaklar: [OWASP ReDoS](https://community.owasp.org/attacks/Regular_expression_Denial_of_Service_-_ReDoS) ve [OWASP Web Security Testing Guide](https://wstg.owasp.org/latest/4-Web_Application_Security_Testing/07-Injection/27-Regular_Expression_Denial_of_Service/).
