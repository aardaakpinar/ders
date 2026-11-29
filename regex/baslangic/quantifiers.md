# Quantifiers

Quantifier'lar, bir karakterin veya grubun kaç kez tekrar edeceğini belirler. Character class hangi karakterlere izin verileceğini söyler; tekrar sayısını quantifier ekler.

Örneğin `[a-z]` yalnızca bir küçük harfi eşleştirir. Peki 3 karakter, 10 karakter veya sınırsız sayıda karakter kabul etmek istiyorsak ne yapacağız?

#### 1. Quantifiers nedir?

Quantifier, kendisinden hemen önce gelen regex öğesinin kaç defa tekrar edebileceğini belirler.

| Parça    | Soru            |
| -------- | --------------- |
| `[a-z]`  | Hangi karakter? |
| `{3}`    | Kaç defa?       |

Örnek eşleşme: `a` `b` `c`

{% hint style="info" %}
Tam olarak üç küçük ASCII harfi eşleştirilir.
{% endhint %}

Temel quantifier operatörleri:

| Operatör | Minimum tekrar | Maksimum tekrar |
| -------- | -------------- | --------------- |
| `?`      | 0              | 1               |
| `*`      | 0              | Sınırsız        |
| `+`      | 1              | Sınırsız        |
| `{n}`    | n              | n               |
| `{n,}`   | n              | Sınırsız        |
| `{n,m}`  | n              | m               |

#### 2. Question Mark — `?`

Kendisinden önce gelen öğenin **opsiyonel** olduğunu belirtir.

Matematiksel olarak tekrar sayısı:

$$
k\in\{0,1\}
$$

Örneğin `colou?r` ifadesini ele alalım.

Burada yalnızca `u` karakteri opsiyoneldir.

| `c` | `o` | `l` | `o` | `u?` | `r` |
| --- | --- | --- | --- | ---- | --- |
| zorunlu | zorunlu | zorunlu | zorunlu | opsiyonel | zorunlu |

| Input     | Tam eşleşme |
| --------- | ----------- |
| `color`   | Evet        |
| `colour`  | Evet        |
| `colouur` | Hayır       |
| `colr`    | Hayır       |

Email doğrulamasında da opsiyonel bölümler tanımlarken bu operatörden yararlanabiliriz.

#### 3. Asterisk — `*`

Kendisinden önce gelen öğenin sıfır veya daha fazla defa tekrar etmesine izin verir.

$$
k\in\{0,1,2,3,\ldots\}
$$

Örnek: `ab*c`

Burada `b` karakteri hiç bulunmayabilir veya istediğimiz kadar tekrar edebilir.

| Tekrar   | Eşleşen String |
| -------- | -------------- |
| 0 tekrar | `ac`           |
| 1 tekrar | `abc`          |
| 2 tekrar | `abbc`         |
| 3 tekrar | `abbbc`        |
| 4 tekrar | `abbbbc`       |

{% hint style="warning" %}
Burada önemli nokta, `*` operatörünün **sıfır tekrara da izin vermesidir.** Dolayısıyla `[a-z]*` boş String ile de tam olarak eşleşebilir.
{% endhint %}

#### 4. Plus — `+`

`*` operatörüne çok benzer. Ancak en az bir tekrar zorunludur.

$$
k\in\{1,2,3,4,\ldots\}
$$

Örnek: `ab+c`

| Input   | `ab*c` | `ab+c` |
| ------- | ------ | ------ |
| `ac`    | Evet   | Hayır  |
| `abc`   | Evet   | Evet   |
| `abbc`  | Evet   | Evet   |
| `abbbc` | Evet   | Evet   |

##### Üç operatörün karşılaştırılması

| Tekrar sayısı | `?`   | `*`  | `+`   |
| ------------- | ----- | ---- | ----- |
| 0             | Evet  | Evet | Hayır |
| 1             | Evet  | Evet | Evet  |
| 2 ve üzeri    | Hayır | Evet | Evet  |

{% hint style="info" %}
Email local part'ının boş olmasını istemediğimiz için bir karakter kümesinden en az bir karakter kabul etmemiz gerektiğinde `+`, `*` operatöründen daha uygun olacaktır.
{% endhint %}

#### 5. Belirli sayıda tekrar — `{n}`

Tekrar sayısını doğrudan belirleyebiliriz.

Örneğin `[0-9]{4}` ifadesi tam olarak dört rakam kabul eder.

```text
[0-9]{4}  =  [0-9] [0-9] [0-9] [0-9]
                2     0     2     6
```

| Input   | Tam eşleşme |
| ------- | ----------- |
| `123`   | Hayır       |
| `1234`  | Evet        |
| `12345` | Hayır       |
| `2026`  | Evet        |
| `12A4`  | Hayır       |

##### 5.1. Minimum tekrar — `{n,}`

En az n defa tekrar edilmesini sağlar.

`[a-z]{3,}` ifadesi en az üç küçük ASCII harfi kabul eder.

##### 5.2. Minimum ve maksimum tekrar — `{n,m}`

Tekrar sayısını belirli bir aralıkla sınırlandırır.

Örneğin `[a-z]{3,6}` için:

$$
3\leq k\leq6
$$

#### Quantifier Simulator

| Alan         | Değer         |
| ------------ | ------------- |
| Minimum      | 0             |
| Maksimum     | 5             |
| Regex Pattern | `[a-z]{0,5}` |
| Input        | `abcd`        |
| Input Length | 4             |

$$
0\leq 4\leq 5
$$

{% hint style="success" %}
Match
{% endhint %}

{% hint style="info" %}
Simülatör JavaScript regex motorunu kullanır; temel quantifier kuralları ortaktır.
{% endhint %}

#### 6. Quantifier hangi öğeyi etkiler?

Burası regex yazarken en çok dikkat etmen gereken noktalardan biri.

{% hint style="warning" %}
Quantifier bütün regex'i değil, **hemen önceki öğeyi** etkiler.
{% endhint %}

| Regex     | Tekrar edilen öğe | Örnek eşleşme |
| --------- | ----------------- | ------------- |
| `abc+`    | c                 | abccc         |
| `abc*`    | c                 | ab            |
| `[abc]+`  | Karakter kümesi   | acbbca        |
| `(abc)+`  | abc grubu         | abcabcabc     |
| `ab{3}`   | b                 | abbb          |
| `(ab){3}` | ab grubu          | ababab        |

| Regex    | Tekrar eden kısım                    | Örnek eşleşme |
| -------- | ------------------------------------ | ------------- |
| `abc+`   | Sadece `c` tekrar eder.              | `abccc`       |
| `(abc)+` | Grubun tamamı (`abc`) tekrar eder.   | `abcabcabc`   |

Gruplama konusunu ilerleyen bölümde ayrıntılı inceleyeceğiz.

#### 7. Matematiksel temeli

Bir önceki bölümde Character Class'ın bir küme olduğunu öğrenmiştik.

$$
S=\{a,b,c\}
$$

`[abc]` ifadesi bu kümeden bir karakter seçiyordu.

Peki `[abc]{2}` kullanırsak kaç farklı String oluşturabiliriz?

Birinci konumda üç farklı karakter, ikinci konumda da üç farklı karakter kullanılabilir.

$$
3\times3=3^2=9
$$

Genel formülümüz:

$$
N=|S|^k
$$

Burada $|S|$ karakter kümesinin eleman sayısı, $k$ ise tekrar sayısıdır.

##### Kombinasyon hesaplayıcı

| Alan                       | Değer |
| -------------------------- | ----- |
| Küme büyüklüğü             | 3     |
| Tekrar sayısı              | 2     |
| Hesap                      | $3^{2}$ |
| Farklı String kombinasyonu | 9     |

{% hint style="info" %}
Daha önce UUID'nin bit kapasitesini hesaplarken kullandığımız kombinatorik mantığının aynısı burada da karşımıza çıkıyor.
{% endhint %}

#### 8. Email doğrulamasına uygulayalım

Email local part için bazı karakterlere izin veren basitleştirilmiş bir uygulama kuralı düşünelim.

`[a-zA-Z0-9._+-]`

Bu karakter kümesi şunları kabul ediyor:

| Karakter   | İzin |
| ---------- | ---- |
| Küçük harf | Evet |
| Büyük harf | Evet |
| Rakam      | Evet |
| Nokta      | Evet |
| Alt çizgi  | Evet |
| Artı       | Evet |
| Tire       | Evet |

Ancak henüz sadece tek bir karakteri eşleştiriyor.

Local part uzunluğunun minimum 1, maksimum 64 olmasını istiyorsak öğrendiğimiz quantifier bilgisini kullanabiliriz.

Bu noktada hangi quantifier'ın kullanılacağı, önceki bölümlerde öğrenilen kurallarla belirlenebilir.

{% hint style="warning" %}
**Dikkat**

Sadece karakter kümesi ve uzunluk kontrolü yeterli değildir. Noktanın başta, sonda veya ardışık bulunması gibi kuralları henüz çözmedik. Ayrıca bu küme bütün RFC karakterlerini kapsamıyor; öğrenme amaçlı basitleştirilmiş bir örnek.
{% endhint %}

#### 9. Alıştırma

##### Quantifier Playground

Bu ifadeleri JavaScript flavor seçili [regex101](https://regex101.com/?flavor=javascript) üzerinde de deneyebilirsin.

Deneyebileceğin ifadeler:

<table data-search="false"><thead><tr><th>İfade</th></tr></thead><tbody><tr><td><code>[a-z]?</code></td></tr><tr><td><code>[a-z]*</code></td></tr><tr><td><code>[a-z]+</code></td></tr><tr><td><code>[a-z]{3}</code></td></tr><tr><td><code>[a-z]{3,}</code></td></tr><tr><td><code>[a-z]{3,6}</code></td></tr><tr><td><code>ab*c</code></td></tr><tr><td><code>ab+c</code></td></tr><tr><td><code>(ab){3}</code></td></tr></tbody></table>

{% hint style="info" %}
Simülatör JavaScript regex motorunu kullanır ve tam metin eşleşmesi yapar; temel quantifier kuralları diller arasında ortaktır.
{% endhint %}

#### Alıştırmalar

**1. `[a-z]*` boş String ile eşleşir mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Evet**

`*` sıfır veya daha fazla tekrara izin verir.

</details>

**2. `[0-9]+` en az kaç karakter gerektirir?**

Seçenekler: 0 / 1 / 2

<details>
<summary>Cevap</summary>

**Doğru: 1**

`+` operatöründe en az bir tekrar zorunludur.

</details>

**3. `ab{3}` ifadesi hangisiyle tam eşleşir?**

Seçenekler: `ababab` / `abbb` / `aaabbb`

<details>
<summary>Cevap</summary>

**Doğru: `abbb`**

Quantifier yalnızca kendisinden önce gelen `b` karakterini etkiler.

</details>

**4. `[abc]{3}` ile kaç farklı String oluşturulabilir?**

Seçenekler: 9 / 27 / 81

<details>
<summary>Cevap</summary>

**Doğru: 27**

$3^3 = 27$ farklı kombinasyon.

</details>

**5. Bir karakter kümesinin 1 ile 64 defa tekrar etmesini hangi quantifier sağlar?**

Seçenekler: `*` / `+` / `{64}` / `{1,64}`

<details>
<summary>Cevap</summary>

**Doğru: `{1,64}`**

Minimum ve maksimum tekrar sayıları birlikte sınırlandırılır.

</details>
