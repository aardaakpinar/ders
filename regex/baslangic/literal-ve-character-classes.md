# Literal Characters ve Character Classes

Literal karakterler olduğu gibi eşleşir; character class `[...]` tek bir karakter için izin verilen seçenekleri tanımlar.

{% hint style="warning" %}
Amacımız regex ifadelerini ezberlemek değil, gördüğümüzde okuyabilmek ve ihtiyacımıza göre kendimiz oluşturabilmek.
{% endhint %}

#### 1. Literal Characters

Literal Character, regex motorunun bir karakteri doğrudan aramasıdır.

Örneğin `abc` şeklinde bir regex tanımladığımızda motor sırasıyla `a`, `b` ve `c` karakterlerini arar.

```text
Regex Pattern :  a  b  c
Input String  :  x  y  z  a  b  c  d  e
                          └──┴──┘
                    abc eşleşmesi bulundu.
```

Regex motoru normal arama işleminde metnin tamamının eşleşmesini zorunlu tutmaz. Metnin herhangi bir bölümünde örüntüyü bulabilir.

| Regex | Input      | Eşleşen bölüm |
| ----- | ---------- | ------------- |
| `abc` | `abc`      | abc           |
| `abc` | `xyzabcde` | abc           |
| `abc` | `ab`       | Eşleşme yok   |
| `abc` | `ABC`      | Eşleşme yok   |
| `abc` | `aabbcc`   | Eşleşme yok   |

{% hint style="warning" %}
Regex varsayılan olarak büyük-küçük harfe duyarlıdır.
{% endhint %}

##### 1.1. Regex motoru nasıl arama yapıyor?

Aranan pattern: `abc`

```mermaid
flowchart LR
    A["Index 0<br/>Eşleşme başarısız"] --> B["Başa dön /<br/>Sonraki adım"]
    B --> C["Index 1<br/>Aramaya devam"]
```

{% hint style="info" %}
Basitleştirilmiş arama modeli. Regex motoru ilk konumda eşleşme bulamadığında bir sonraki konumdan aramaya devam eder.
{% endhint %}

#### 2. Character Classes

Character Class, belirli bir konumda hangi karakterlerden herhangi birinin bulunabileceğini tanımlamamızı sağlar.

Köşeli parantezler ile gösterilir.

Örneğin: `[abc]`

Bu ifade `abc` kelimesini aramaz. Yalnızca `a`, `b` veya `c` karakterlerinden **birini** arar.

| Regex   | Tür                | Anlamı           | Eşleşme            |
| ------- | ------------------ | ---------------- | ------------------ |
| `abc`   | Literal Characters | `a`, `b`, `c`    | Üç karakter eşleşir |
| `[abc]` | Character Class    | a veya b veya c  | Tek karakter eşleşir |

| Input | `abc` | `[abc]`                       |
| ----- | ----- | ----------------------------- |
| `a`   | Hayır | Evet                          |
| `b`   | Hayır | Evet                          |
| `c`   | Hayır | Evet                          |
| `abc` | Evet  | Evet, ayrı karakterler olarak |
| `d`   | Hayır | Hayır                         |

{% hint style="info" %}
Bu tablo metin içerisinde arama davranışını gösteriyor, tam metin eşleşmesini değil.
{% endhint %}

##### 2.1. Matematiksel mantığı

Character Class aslında bir küme olarak düşünülebilir.

$$
S=\{a,b,c\}
$$

Gelen karakterin bu kümeye ait olup olmadığını kontrol ediyoruz.

$$
a\in S\Rightarrow true
$$

$$
d\notin S\Rightarrow false
$$

Örnek: kontrol edilecek karakter `b` olsun (girdi: `abcde`).

$$
b\in S
$$

{% hint style="success" %}
Match — Karakter kümeye ait.
{% endhint %}

#### 3. Character Ranges — Karakter aralıkları

26 küçük İngilizce harfin tamamını tek tek yazmak yerine bir aralık tanımlayabiliriz.

`[abcdefghijklmnopqrstuvwxyz]`

Bu ifade ile `[a-z]` aynı karakter kümesini temsil eder.

Buradaki tire, iki karakter arasındaki aralığı belirtir.

| Regex   | Anlamı                      | Karakter sayısı |
| ------- | --------------------------- | --------------- |
| `[a-z]` | Küçük ASCII harfleri        | 26              |
| `[A-Z]` | Büyük ASCII harfleri        | 26              |
| `[0-9]` | Rakamlar                    | 10              |
| `[a-f]` | a ile f arasındaki harfler  | 6               |
| `[2-7]` | 2 ile 7 arasındaki rakamlar | 6               |

##### 3.1. Aralıklar teknik olarak nasıl çalışıyor?

Bilgisayar karakterleri sayısal kodlarla temsil eder. Regex motoru karakter aralıklarını bu kod değerleri üzerinden değerlendirebilir.

Örneğin ASCII tablosunda:

| Karakter | Decimal | Hexadecimal |
| -------- | ------- | ----------- |
| A        | 65      | `0x41`      |
| Z        | 90      | `0x5A`      |
| a        | 97      | `0x61`      |
| z        | 122     | `0x7A`      |
| 0        | 48      | `0x30`      |
| 9        | 57      | `0x39`      |

Dolayısıyla `[a-z]` ifadesi için matematiksel olarak şu kontrolü düşünebilirsin:

$$
97\leq code(x)\leq122
$$

| Karakter | Karakter kodu (Decimal) | Hexadecimal | Pattern  | Sonuç |
| -------- | ----------------------- | ----------- | -------- | ----- |
| `b`      | 98                      | `0x62`      | `[a-z]`  | Match |

{% hint style="warning" %}
Bu nedenle `[a-z]` bütün dillerdeki küçük harfler anlamına gelmez. Örneğin `ç`, `ş`, `ğ`, `ü` bu aralığa dahil değildir.
{% endhint %}

#### 4. Combining Character Classes

Aynı karakter kümesi içerisinde birden fazla aralık tanımlayabiliriz.

`[a-zA-Z0-9]`

| Parça  | İçerik        | Karakter sayısı |
| ------ | ------------- | --------------- |
| `a-z`  | Küçük harfler | 26              |
| `A-Z`  | Büyük harfler | 26              |
| `0-9`  | Rakamlar      | 10              |
|        | **Toplam**    | **62**          |

Toplam izin verilen farklı karakter: **62**

Küme teorisi açısından burada **Union (Birleşim)** işlemi yapıyoruz.

$$
S=A\cup B\cup C
$$

{% hint style="warning" %}
Dikkat: 62 karaktere izin veriyor olmamız, 62 karakter uzunluğunda bir String'i eşleştirdiğimiz anlamına gelmiyor. Bu regex hâlâ yalnızca **tek bir karakteri** eşleştirir.
{% endhint %}

Birden fazla karakteri eşleştirmek için bir sonraki konumuz olan Quantifiers'a ihtiyacımız olacak.

#### 5. Negated Character Classes

Bir karakter kümesinin tam tersini de tanımlayabiliriz.

Köşeli parantezin başında `^` kullanılırsa küme tersine çevrilir.

| Regex       | Anlamı                                    |
| ----------- | ----------------------------------------- |
| `[abc]`     | a, b veya c                               |
| `[^abc]`    | a, b ve c dışındaki herhangi bir karakter |
| `[0-9]`     | ASCII rakamları                           |
| `[^0-9]`    | ASCII rakamları dışındaki karakterler     |
| `[^a-zA-Z]` | ASCII harfleri dışındaki karakterler      |

$$
S'=U\setminus S
$$

`[^abc]` — Kümenin tümleyeni. Yeşil bölgedeki karakterler kabul edilir.

Burada küme teorisindeki **Complement (Tümleyen)** kavramını kullanmış oluyoruz.

#### 6. Pratik yapalım

Aşağıdaki araçta öğrendiğimiz ifadeleri deneyebilirsin. Eşleşen karakterler yeşil renkle gösterilecektir.

##### Character Class Playground

- **Input String:** `User123+test@gmail.com`
- **Eşleşme sayısı:** Seçilen ifadeye göre güncellenir (`[a-zA-Z0-9]` için 19)

Hazır ifadeler:

<table data-search="false"><thead><tr><th>Hazır ifade</th></tr></thead><tbody><tr><td><code>[a-z]</code></td></tr><tr><td><code>[A-Z]</code></td></tr><tr><td><code>[0-9]</code></td></tr><tr><td><code>[a-zA-Z0-9]</code></td></tr><tr><td><code>[^a-zA-Z]</code></td></tr><tr><td><code>[abc]</code></td></tr><tr><td><code>gmail</code></td></tr><tr><td><code>[@.]</code></td></tr></tbody></table>

Aynı denemeyi JavaScript'te bir regex literal ile doğrudan yapabilirsin:

```javascript
const input = "User123+test@gmail.com";
const lettersAndDigits = input.match(/[a-zA-Z0-9]/g);
console.log(lettersAndDigits.length); // 19
```

{% hint style="info" %}
Bu eğitim aracı JavaScript regex motorunu kullanır. Buradaki karakter kümeleri motor bağımsız aynı mantığa sahiptir; Java'da String literal içinden regex yazmanın ek kuralları için [Java'da escaping](../java/java-escaping.md) sayfasına bakabilirsin.
{% endhint %}

#### Alıştırmalar

**1. `[abc]` ifadesi bir eşleşmede kaç karakter tüketir?**

Seçenekler: 1 / 2 / 3

<details>
<summary>Cevap</summary>

**Doğru: 1**

Character Class bir kümeden tek karakter seçer.

</details>

**2. `[a-z]` ifadesi `B` karakterini kabul eder mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Hayır**

`B` büyük harftir ve küçük ASCII harfleri aralığında değildir.

</details>

**3. `[a-zA-Z0-9]` kümesinde kaç farklı karakter vardır?**

Seçenekler: 26 / 52 / 62

<details>
<summary>Cevap</summary>

**Doğru: 62**

26 küçük harf + 26 büyük harf + 10 rakam.

</details>

**4. `[^0-9]` ifadesi hangisiyle eşleşmez?**

Seçenekler: `A` / `7` / `@`

<details>
<summary>Cevap</summary>

**Doğru: `7`**

Negated Character Class rakamları dışarıda bırakır.

</details>

**5. Email local part için harf, rakam, nokta ve alt çizgiye izin veren karakter kümesi hangisidir?**

Seçenekler: `[a-zA-Z0-9._]` / `[a-zA-Z0-9]` / `[^a-zA-Z0-9._]`

<details>
<summary>Cevap</summary>

**Doğru: `[a-zA-Z0-9._]`**

Bütün istenen karakterler aynı kümede tanımlanmıştır. Nokta, karakter kümesi içinde literal anlam taşır.

</details>
