# Email Doğrulama: Pratik Bir Kapanış

Email doğrulama, regex kurslarının klasik kapanış konusudur: çalışıyor gibi görünen bir kalıp yazmak kolay, güvenilir bir sınır tasarlamak zordur. Burada amaç RFC 5322'nin tamamını tek regex ile taklit etmek değil, JavaScript tarafında format kontrolünü doğru yere koymaktır. Java karşılığı [java-pratik-kullanim.md](../java/java-pratik-kullanim.md) sayfasındadır.

{% hint style="danger" %}
Regex bir email adresinin **formatını** kontrol edebilir; adresin gerçekten var olduğunu, posta kutusunun teslim alabildiğini veya kullanıcının o adrese erişebildiğini kanıtlayamaz. Gerçek kanıt, doğrulama e-postası ve onay akışıdır.
{% endhint %}

#### 1. Önce Sınırı Doğru Çizmek

| Kontrol | Regex ile? | Doğru yer |
| --- | --- | --- |
| `@` var mı, boşluk var mı? | Evet | Format doğrulaması |
| Local part/domain uzunluğu makul mü? | Kısmen | Kod + basit kontrol |
| Adres gerçekten teslim alıyor mu? | Hayır | SMTP/teslimat katmanı |
| Adres bu kullanıcıya mı ait? | Hayır | Onay e-postası / token |
| Domain şirket politikasına uygun mu? | Kısmen | Ayrı iş kuralı / whitelist |

{% hint style="info" %}
Format kontrolü tek başına bir doğrulama katmanıdır. "Sadece şirket domain'i kabul et" gibi kurallar ayrı bir iş kuralıdır; aynı regex'in içine gömülmesi sorumlulukları karıştırır.
{% endhint %}

#### 2. Pratik Format Kuralları

Bu kursta kullanılacak pratik sınırlar şunlardır:

| Kural | Değer / Açıklama |
| --- | --- |
| Tam eşleşme | `^...$` + `.test()` ile tüm adres doğrulanır |
| Uzunluk | Local part en fazla 64, tüm adres en fazla 254 karakter |
| Boşluk | Baştaki/sondaki boşluklar `trim()` ile kırpılır; adresin içinde boşluk kabul edilmez |
| Nokta | Local part veya domain label başında/sonunda nokta olamaz; ardışık nokta (`..`) olamaz |
| Domain label | `[A-Za-z0-9-]` gibi karakterler, label başı/sonu harf veya rakam olmalı |
| TLD | En az 2 harf |
| Unicode/IDN | Bu basit ASCII regex kapsamı dışındadır; IDN için punycode/IDNA akışı ayrı tasarlanmalıdır |

{% hint style="warning" %}
Aşağıdaki kalıp **RFC 5322'nin tamamını kapsadığını iddia etmez**. Yaygın ASCII email formatları için pragmatik bir filtredir. Tırnaklı local part, yorumlar, eski sözdizimi köşeleri ve tam IDN desteği bu kalıbın kapsamı dışındadır.
{% endhint %}

#### 3. Pragmatik JS Deseni

```text
^(?!.*\.\.)[A-Za-z0-9._%+-]{1,64}@(?:(?!-)[A-Za-z0-9-]{1,63}(?<!-)\.)+[A-Za-z]{2,63}$
```

Kalıbın okunabilir parçaları:

| Parça | Anlamı |
| --- | --- |
| `^...$` | Tüm girdiyi kapsa |
| `(?!.*\.\.)` | Herhangi bir yerde ardışık iki nokta olmasın |
| `[A-Za-z0-9._%+-]{1,64}` | Yaygın local part karakterleri, en fazla 64 |
| `@` | Local part ve domain ayrımı |
| `(?: ... \.)+` | Bir veya daha fazla domain label ve ardından nokta |
| `(?!-)[A-Za-z0-9-]{1,63}(?<!-)` | Label başında/sonunda tire olmasın, uzunluk 1-63 |
| `[A-Za-z]{2,63}` | Son label (TLD benzeri) en az iki harf |

```javascript
const EMAIL = /^(?!.*\.\.)[A-Za-z0-9._%+-]{1,64}@(?:(?!-)[A-Za-z0-9-]{1,63}(?<!-)\.)+[A-Za-z]{2,63}$/;

function formatGecerli(raw) {
  if (typeof raw !== "string") return false;
  const adres = raw.trim();
  if (adres.length > 254) return false;

  return EMAIL.test(adres);
}

formatGecerli("user@example.com"); // true
formatGecerli("user@-example.com"); // false

const adres = "user@example.com";
adres.match(EMAIL); // ["user@example.com"] — eşleşme yoksa null
```

{% hint style="info" %}
Domain label kuralı için lookaround kullanımı, kalıbı okunabilir tutar. Lookaround sözdizimini hatırlamak için [Lookahead ve Lookbehind](../orta/lookahead-ve-lookbehind.md) sayfasına bakılabilir. Metotların davranışı [js-metodlar.md](../javascript-typescript/js-metodlar.md) sayfasındadır.
{% endhint %}

{% hint style="warning" %}
Bu desen tamamen ASCII'dir; `u` bayrağı eklemek sonucu değiştirmez. Unicode harf veya IDN desteği gerekiyorsa `u` bayrağıyla `\p{L}` gibi sınıflar ve ayrı bir punycode/IDNA akışı tasarlanmalıdır; bkz. [js-flagler.md](../javascript-typescript/js-flagler.md).
{% endhint %}

#### 4. Normalizasyon ve Güvenli Kontrol Sırası

Doğrulama sırası, hem okunabilirlik hem güvenlik açısından önemlidir. Regex'ten önce ucuz kontroller yapılmalıdır.

```mermaid
flowchart TD
    A["Ham girdi"] --> B["Tip / boş kontrolü"]
    B --> C["trim() ile kırpma"]
    C --> D["Uzunluk kontrolü"]
    D --> E["Regex / yapısal format kontrolü"]
    E --> F["Domain'i toLowerCase() ile normalize et"]
    F --> G["Onay e-postası gönder"]
    G --> H["Token ile erişim kanıtlanır"]
```

{% hint style="warning" %}
Domain kısmı genellikle case-insensitive kabul edilir; bu nedenle `toLowerCase()` ile normalize edilebilir. Local part teknik olarak case-sensitive olabilir; bu sayfadaki pragmatik örnekte saklanan değer olduğu gibi korunur, yalnızca format kontrolü yapılır.
{% endhint %}

#### 5. Java Sürümü

Java tarafındaki immutable Value Object tasarımı, `static final Pattern`, `matches()` ve `Pattern.quote` kullanımı [java-pratik-kullanim.md](../java/java-pratik-kullanim.md) sayfasında anlatılır; bu sayfa JS yaklaşımına odaklanır.

#### 6. Neden Regex Tek Başına Yeterli Değildir?

Regex doğru yerde çok faydalıdır; yanlış yerde ise yanlış güven duygusu üretir.

```javascript
const BASIT_EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const girdi = "user@example.com";
const formatOk = BASIT_EMAIL.test(girdi);

console.log(formatOk); // true: format uygun görünüyor
// Ama bu adresin var olduğu, mailbox aldığı veya kullanıcıya ait olduğu kanıtlanmaz.
```

Gerçek doğrulama akışı genellikle şöyledir:

1. Formatı regex ve basit kontrollerle doğrula.
2. Domain'i normalize ederek adresi sakla.
3. Kullanıcıya onay e-postası gönder.
4. Token veya bağlantı ile erişimi kanıtla.
5. Ancak bundan sonra adresi "doğrulanmış" kabul et.

{% hint style="success" %}
İyi bir email doğrulama tasarımı, regex'i tek otorite olarak değil; hızlı ve ucuz bir ön kontrol olarak kullanır.
{% endhint %}

#### 7. ReDoS ve Güvenlik Notu

Email regex'leri sık sık gereksiz karmaşık hale getirilir. İç içe tekrarlar, belirsiz alternatifler ve çok uzun geri izleme zincirleri format kazancı sağlamadan performans riski oluşturabilir.

{% hint style="warning" %}
Regex'i karmaşıklaştırmadan önce uzunluk sınırı koymak, basit ve ölçülü bir kalıp seçmek daha güvenlidir. Güvenlik tarafı için [ReDoS](./redos.md) sayfası okunmalıdır.
{% endhint %}

#### Alıştırmalar
##### 1. Soru

Bir regex `user@example.com` değerini kabul ediyorsa bu adresin teslim edilebilir olduğu kanıtlanmış mıdır?

<details>
<summary>Cevap</summary>

Hayır. Regex yalnızca formatı kontrol eder. Teslim edilebilirlik ve sahiplik, onay e-postası gibi ayrı adımlarla doğrulanmalıdır.

</details>

##### 2. Soru

Desenin bozuk olması ile kullanıcıdan gelen geçersiz bir adres birbirinden nasıl ayırt edilir?

<details>
<summary>Cevap</summary>

Desen sözdizimi hatalıysa `RegExp` oluşturulurken `SyntaxError` fırlatılır; bu bir geliştirme hatasıdır. Kullanıcı verisi uymuyorsa `test()` yalnızca `false` döner. İki durum karıştırılmamalıdır.

</details>

##### 3. Soru

Email domain'i normalize ederken `toLowerCase()` kullanılması ne işe yarar? Local part neden olduğu gibi korunur?

<details>
<summary>Cevap</summary>

Domain genellikle büyük/küçük harf duyarsız olduğu için küçük harfe çevirmek tutarlı saklama sağlar. Local part teknik olarak case-sensitive olabileceğinden olduğu gibi bırakılır; bu örnekte yalnızca format kontrolü yapılır.

</details>

##### 4. Soru

Bu sayfadaki pragmatik regex neden "RFC 5322'yi tamamen doğruluyor" şeklinde sunulmamalıdır?

<details>
<summary>Cevap</summary>

RFC 5322 çok daha geniş ve karmaşık durumlar içerir. Buradaki kalıp yaygın ASCII formatlar için pragmatik bir filtredir; IDN, quoted local part ve eski sözdizimi köşeleri kapsam dışıdır.

</details>

##### 5. Soru

Uzunluk kontrolünün regex'ten önce yapılmasının iki faydası nedir?

<details>
<summary>Cevap</summary>

Önce ucuz kontrollerle geçersiz girdiler elenir ve gereksiz regex çalıştırması azalır. Bu hem okunabilirliği artırır hem de kötü niyetli uzun girdilere karşı savunma katmanı sağlar.

</details>
