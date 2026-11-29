# Greedy ve Lazy Quantifier'lar

Aynı desen birden fazla eşleşme üretebildiğinde motor hangisini seçer? Quantifier'lar varsayılan olarak greedy çalışır; sonlarına `?` eklendiğinde lazy olur.

Bu noktada iki temel eşleşme stratejisi bulunuyor.

#### 1. Quantifier türleri

| Greedy  | Lazy (Reluctant) |
| ------- | ---------------- |
| `*`     | `*?`             |
| `+`     | `+?`             |
| `?`     | `??`             |
| `{n,m}` | `{n,m}?`         |

| Strateji | İlk davranış                    | Backtracking |
| -------- | ------------------------------- | ------------ |
| Greedy   | Mümkün olduğunca fazla tüketir. | Var          |
| Lazy     | Mümkün olduğunca az tüketir.    | Var          |

{% hint style="info" %}
Java'da `*+`, `++`, `?+` ve `{n,m}+` gibi possessive quantifier'lar da bulunur. Geri izleme yapmadıkları için [Java'ya özel yapılar](../java/java-ozel-yapilar.md) sayfasında ele alınır.
{% endhint %}

#### 2. Greedy Quantifiers

Greedy kelimesi açgözlü anlamına gelir. Normal quantifier'lar varsayılan olarak greedy çalışır.

Örneğin aşağıdaki metni inceleyelim: `<b>Hello</b><b>World</b>`

Regex ifademiz `/\<.*\>/g` olsun. Buradaki `.*` mümkün olduğunca fazla karakter tüketmeye çalışır.

```javascript
const metin = "<b>Hello</b><b>World</b>";

metin.match(/\<.*\>/g); // ["<b>Hello</b><b>World</b>"]
```

İlk açılış işaretinden son kapanış işaretine kadar bütün metin eşleşir.

Regex motoru ilk `>` karakterini gördüğünde hemen durmaz. Çünkü `.*` daha fazla karakter tüketebildiği sürece ilerlemeye çalışır.

Ancak burada önemli bir soru var: `.*` bütün karakterleri tüketirse regex'in sonundaki `>` nasıl eşleşecek?

Cevabı **Backtracking**.

#### 3. Backtracking nedir?

Backtracking (Geri İzleme), regex motorunun seçtiği eşleşme yolu başarısız olduğunda önceki bir kararına dönerek farklı bir olasılığı denemesidir.

Basit bir örnek kullanalım.

- Regex: `a+a`
- Input: `aaaa`

Regex motorunun çalışma sürecini adım adım inceleyelim.

```mermaid
flowchart TD
    A["a+ (Greedy bölüm)<br/>aaaa karakterlerinin hepsini tüketir"] --> B["a (Zorunlu bölüm)<br/>Kalan karakter yok, eşleşemez"]
    B --> C["Backtracking<br/>a+ tükettiği son karakteri geri bırakır"]
    C --> D["a+ = aaa, a = a<br/>Eşleşme başarılı"]
```

Burada motor ilk denemesinde başarılı olamadı. Ancak tükettiği bir karakteri geri bırakarak başarılı bir eşleşme elde etti.

{% hint style="warning" %}
Backtracking'in temel mantığı budur.
{% endhint %}

#### 4. Lazy Quantifiers

Lazy, yani isteksiz quantifier, greedy yaklaşımının tersidir.

Mümkün olduğunca az karakter tüketerek başlar. Regex'in kalan kısmı eşleşmiyorsa tükettiği karakter sayısını artırır.

Normal quantifier'ın sonuna `?` ekleyerek oluşturulur.

| Greedy   | Lazy      |
| -------- | --------- |
| `.*`     | `.*?`     |
| `.+`     | `.+?`     |
| `[a-z]+` | `[a-z]+?` |

Önceki HTML örneğine dönelim.

- Input: `<b>Hello</b><b>World</b>`

Bu sefer regex ifademiz `/\<.*?\>/g` olsun.

```javascript
const metin = "<b>Hello</b><b>World</b>";

[...metin.matchAll(/\<.*?\>/g)].map((e) => e[0]);
// ["<b>", "</b>", "<b>", "</b>"]
```

| Eşleşme | Metin  |
| ------- | ------ |
| 1       | `<b>`  |
| 2       | `</b>` |
| 3       | `<b>`  |
| 4       | `</b>` |

Eşleşme sayısı (`.matchAll()` ile): **4**. Her etiket ayrı bir eşleşme oluşturur.

Lazy quantifier ilk mümkün olan kapanış işaretinde durabilir.

{% hint style="warning" %}
Ancak bu davranış, regex'in kalan kısmının başarılı olmasına bağlıdır. Lazy her zaman tek karakter tüketir veya her zaman daha hızlıdır diye bir kural yoktur.
{% endhint %}

##### 4.1. Greedy ve Lazy karşılaştırması

#### Greedy vs Lazy

| Regex       | Tür    | Input                      | Eşleşme sayısı | Eşleşme                    |
| ----------- | ------ | -------------------------- | -------------- | -------------------------- |
| `/\<.*\>/g`  | Greedy | `<b>Hello</b><b>World</b>` | 1              | `<b>Hello</b><b>World</b>` |
| `/\<.*?\>/g` | Lazy   | `<b>Hello</b><b>World</b>` | 4              | Her etiket ayrı            |

{% hint style="info" %}
Simülatör JavaScript regex motorunu kullanır. Örnek greedy ve lazy davranışlarıyla uyumludur; tam bir HTML parser değildir.
{% endhint %}

#### 5. Greedy ve Lazy için arama sırası

Bir quantifier'ın tüketebileceği karakter sayısının 1 ile 5 arasında olduğunu varsayalım.

| Strateji | Denenme sırası                 |
| -------- | ------------------------------ |
| Greedy   | Büyükten küçüğe: 5, 4, 3, 2, 1 |
| Lazy     | Küçükten büyüğe: 1, 2, 3, 4, 5 |

{% hint style="info" %}
Basitleştirilmiş model: Tek bir quantifier için mümkün olan tekrar sayılarının denenme sırası.
{% endhint %}

Greedy için:

$$
k=5,4,3,2,1
$$

Lazy için:

$$
k=1,2,3,4,5
$$

Bu örnekte greedy ve lazy aynı tekrar sayılarını farklı sırayla dener.

#### 6. Catastrophic Backtracking

Şimdi işin bilgisayar bilimleri ve algoritma karmaşıklığı tarafına gelelim.

Aşağıdaki regex ifadesini düşün: `(a+)+b`

Burada iç içe iki quantifier bulunuyor.

- İçteki `a+` bir veya daha fazla `a` kabul ediyor.
- Dıştaki `+` bu grubun bir veya daha fazla tekrarını kabul ediyor.
- Sonunda `b` karakteri bulunması gerekiyor.

Input olarak `aaaa` verildiğinde motor `a` karakterlerini farklı şekillerde gruplandırabilir.

Aynı dört karakterin olası gruplandırmaları:

<table data-search="false"><thead><tr><th>#</th><th>Gruplandırma</th></tr></thead><tbody><tr><td>1</td><td><code>aaaa</code></td></tr><tr><td>2</td><td><code>a</code> <code>aaa</code></td></tr><tr><td>3</td><td><code>aa</code> <code>aa</code></td></tr><tr><td>4</td><td><code>aaa</code> <code>a</code></td></tr><tr><td>5</td><td><code>a</code> <code>a</code> <code>aa</code></td></tr><tr><td>6</td><td><code>a</code> <code>aa</code> <code>a</code></td></tr><tr><td>7</td><td><code>aa</code> <code>a</code> <code>a</code></td></tr><tr><td>8</td><td><code>a</code> <code>a</code> <code>a</code> <code>a</code></td></tr></tbody></table>

Olası gruplandırma: **8**

Ancak input içerisinde `b` karakteri yok. Bu nedenle basit bir backtracking motoru eşleşmeye ulaşabilmek için birçok farklı gruplandırmayı deneyebilir.

##### 6.1. Matematiksel olarak neden büyüyor?

`n` tane `a` karakterimiz varsa aralarında `n − 1` adet sınır bulunur.

Her sınır için iki karar verebiliriz:

- Grubu burada böl.
- Grubu burada bölme.

Dolayısıyla olası gruplandırma sayısı:

$$
N=2^{n-1}
$$

| Input içerisindeki `a` sayısı | Hesap   | Olası gruplandırma |
| ----------------------------- | ------- | ------------------ |
| 4 (`aaaa`)                    | $2^{3}$ | 8                  |

{% hint style="info" %}
Bu sayı matematiksel olarak mümkün olan gruplandırmaları gösterir; gerçek regex motorunun kesin işlem sayısı değildir. Motor optimizasyonları sonucu değiştirebilir.
{% endhint %}

Bu tür üstel büyüme, belirli regex motorlarında **Catastrophic Backtracking** problemine neden olabilir.

Algoritmik karmaşıklık açısından potansiyel problem:

$$
O(2^n)
$$

{% hint style="warning" %}
Siber güvenlik açısından bu durum **ReDoS (Regular Expression Denial of Service)** zafiyetine dönüşebilir.
{% endhint %}

#### 7. Email doğrulaması açısından önemi

Email doğrulaması doğrudan kullanıcı girdisi üzerinde çalışır. Dolayısıyla regex tasarlarken yalnızca doğru sonuç üretmesini değil, güvenli ve öngörülebilir bir maliyetle çalışmasını da istemeliyiz.

Önerilebilecek prensipler:

- [ ] Regex çalıştırmadan önce maksimum input uzunluğunu kontrol et.
- [ ] Belirsiz ve iç içe quantifier'lardan kaçın.
- [ ] Mümkün olduğunda açık karakter kümeleri kullan.
- [ ] Tek bir karmaşık regex yerine doğrulamayı küçük kurallara böl.
- [ ] Geçerli girdilerin yanında uzun ve geçersiz girdileri de test et.

{% hint style="info" %}
Örneğin gerçek nokta karakterini aramak için `.*?` gibi geniş bir ifade kullanmak yerine doğrudan ilgili karakteri ve izin verilen karakter kümelerini tanımlamak daha kontrollü bir yaklaşımdır.
{% endhint %}

#### Alıştırmalar

**1. Normal quantifier'ların varsayılan davranışı hangisidir?**

Seçenekler: Greedy / Lazy

<details>
<summary>Cevap</summary>

**Doğru: Greedy**

Normal quantifier'lar varsayılan olarak mümkün olduğunca fazla tüketir.

</details>

**2. `a+?` hangi stratejiyi kullanır?**

Seçenekler: Greedy / Lazy / Possessive

<details>
<summary>Cevap</summary>

**Doğru: Lazy**

Quantifier sonundaki `?` isteksiz eşleşmeyi belirtir. Possessive quantifier JavaScript'te bulunmaz; Java ve PCRE gibi motorlarda kullanılabilir.

</details>

**3. `/\<.*?\>/g` ifadesi ilk mümkün olan `>` karakterinde durur mu?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Evet**

Lazy quantifier mümkün olduğunca az karakter tüketerek başlar ve kalan kısım eşleştiğinde durur.

</details>

**4. 1 ile 5 tekrar arasında seçim yapan greedy bir quantifier hangi sırayla dener?**

Seçenekler: `1, 2, 3, 4, 5` / `5, 4, 3, 2, 1`

<details>
<summary>Cevap</summary>

**Doğru: `5, 4, 3, 2, 1`**

Greedy önce maksimum tekrar sayısını dener.

</details>

**5. 6 adet `a` karakteri kaç farklı şekilde boş olmayan ardışık gruplara ayrılabilir?**

Seçenekler: 16 / 32 / 64

<details>
<summary>Cevap</summary>

**Doğru: 32**

$2^{6-1} = 32$.

</details>

**6. Regex kaynaklı hizmet engelleme zafiyetine ne denir?**

Seçenekler: BOLA / CSRF / ReDoS

<details>
<summary>Cevap</summary>

**Doğru: ReDoS**

Regular Expression Denial of Service.

</details>
