# Grouping ve Alternation

Gruplama `()` birden fazla regex öğesini tek bir birimde toplar; alternasyon `|` seçenekler arasında OR kurar. İkisi birlikte kullanıldığında kurallar daha küçük parçalara bölünür.

#### 1. Grouping — Gruplama `()`

Parantezler, birden fazla regex öğesini tek bir grup haline getirir.

Örneğin `abc+` ile `(abc)+` arasındaki farkı inceleyelim.

| Regex    | Parçalar         | Tekrar edilen | Örnek eşleşme |
| -------- | ---------------- | ------------- | ------------- |
| `abc+`   | `a` `b` `c` `+`  | `c`           | `abccc`       |
| `(abc)+` | `(abc)` `+`      | `abc`         | `abcabcabc`   |

{% hint style="info" %}
Parantez kullanarak quantifier'ın etki alanını değiştirmiş olduk.
{% endhint %}

| Input       | `abc+` | `(abc)+` |
| ----------- | ------ | -------- |
| `abc`       | Evet   | Evet     |
| `abcc`      | Evet   | Hayır    |
| `abccc`     | Evet   | Hayır    |
| `abcabc`    | Hayır  | Evet     |
| `abcabcabc` | Hayır  | Evet     |

Tablo tam metin eşleşmesini esas alıyor.

##### 1.1. İnteraktif grup tekrarı

Karakter tekrarı / Grup tekrarı karşılaştırması:

| Alan               | Değer       |
| ------------------ | ----------- |
| Regex Pattern      | `(abc){3}`  |
| Tekrar sayısı      | 3           |
| Oluşturulan String | `abcabcabc` |
| String uzunluğu    | 9           |

#### 2. Alternation — Alternatifler `|`

Alternation, regex içerisinde mantıksal **OR (VEYA)** işlemi yapmamızı sağlar.

Örneğin: `cat|dog`

Bu ifade `cat` veya `dog` kelimelerinden herhangi biriyle eşleşir.

Matematiksel olarak:

$$
P(x)=(x=cat)\lor(x=dog)
$$

| Input    | Tam eşleşme |
| -------- | ----------- |
| `cat`    | Evet        |
| `dog`    | Evet        |
| `bird`   | Hayır       |
| `catdog` | Hayır       |
| `ca`     | Hayır       |

##### 2.1. Character Class ile Alternation farkı

| Regex       | Anlamı                                  |
| ----------- | --------------------------------------- |
| `[abc]`     | a, b veya c karakteri                   |
| `a\|b\|c`   | a, b veya c karakteri                   |
| `[catdog]`  | Küme içerisindeki herhangi bir karakter |
| `cat\|dog`  | cat veya dog kelimesi                   |

{% hint style="warning" %}
Character Class tek karakter üzerinde çalışırken Alternation birden fazla karakterden oluşan ifadeler arasında da seçim yapabilir.
{% endhint %}

#### 3. Grouping ve Alternation birlikte

Örneğin hem `I like cats` hem de `I like dogs` ifadelerini kabul etmek istiyoruz.

Regex içerisindeki ortak bölümleri tekrar yazmak yerine alternatifleri gruplandırabiliriz.

`I like (cats|dogs)`

Gruplama sayesinde alternatif işleminin hangi bölgeyi etkileyeceğini belirlemiş olduk.

##### 3.1. Operator Precedence — Operatör önceliği

Matematikte olduğu gibi Regex'te de operatörlerin öncelik sırası vardır.

Örneğin `ab|cd` ifadesi:

- `ab`
- veya `cd`

anlamına gelir.

Ancak `a(b|c)d` ifadesi:

- `abd`
- veya `acd`

anlamına gelir.

| Alan           | Değer                   |
| -------------- | ----------------------- |
| Regex Pattern  | `ab\|cd` / `a(b\|c)d`   |
| Hazır girdiler | `abcd`, `abd`, `acd`    |

{% hint style="info" %}
Bu eğitim aracı JavaScript regex motorunu kullanır. `ab|cd` ve `a(b|c)d` ifadelerini hazır girdilerle deneyerek alternasyonun hangi bölgeyi kapsadığını görebilirsin.
{% endhint %}

#### 4. Capturing Group — Yakalama grubu

Parantezlerin yalnızca gruplama yapmadığını bilmelisin. Normal parantezler aynı zamanda eşleşen verinin daha sonra kullanılmak üzere yakalanmasını sağlar.

Buna **Capturing Group** denir.

Örneğin bir tarihi ele alalım: `2026-11-28`

Regex ifademiz:

```text
([0-9]{4})-([0-9]{2})-([0-9]{2})
```

JavaScript'te `match()` sonucu bir dizi döner. `match[0]` tüm eşleşmeyi, `match[1]` ve sonrası yakalanan grupları verir.

```javascript
const input = "2026-11-28";
const match = input.match(/([0-9]{4})-([0-9]{2})-([0-9]{2})/);

console.log(match[0]); // 2026-11-28 — tüm eşleşme
console.log(match[1]); // 2026
console.log(match[2]); // 11
console.log(match[3]); // 28
```

| Erişim    | Değer        | Açıklama               |
| --------- | ------------ | ---------------------- |
| `match[0]` | `2026-11-28` | Tüm eşleşme            |
| `match[1]` | `2026`       | Birinci yakalama grubu |
| `match[2]` | `11`         | İkinci yakalama grubu  |
| `match[3]` | `28`         | Üçüncü yakalama grubu  |

{% hint style="info" %}
Grupların numaraları açılış parantezlerinin soldan sağa sırasına göre belirlenir.
{% endhint %}

Bu özellik özellikle log parsing, email parsing ve veri çıkarma işlemlerinde oldukça kullanışlıdır.

{% hint style="warning" %}
Yukarıdaki regex yalnızca tarih formatını kontrol eder; örneğin şubat ayının kaç gün olduğunu doğrulamaz.
{% endhint %}

#### 5. Non-Capturing Group — `(?:...)`

Bazen gruplama yapmak isteriz ancak eşleşen grubu ayrıca kullanmak istemeyiz.

Bunun için Non-Capturing Group kullanılır.

| Regex     | Gruplama | Veriyi yakalama |
| --------- | -------- | --------------- |
| `(abc)`   | Evet     | Evet            |
| `(?:abc)` | Evet     | Hayır           |

Her ikisi de aynı metni eşleştirebilir. Fark, eşleşen grubun ayrıca kaydedilip kaydedilmemesidir.

##### Capturing vs Non-Capturing

İlk grubun tipi Non-Capturing seçildiğinde:

```text
Regex : (?:[0-9]{4})-([0-9]{2})-([0-9]{2})
Input : 2026-11-28
```

| Grup    | Değer        |
| ------- | ------------ |
| Group 0 | `2026-11-28` |
| Group 1 | `11`         |
| Group 2 | `28`         |

Yakalama grubu sayısı: **2**

{% hint style="warning" %}
İlk grup yakalanmadığında diğer grupların numaralarının değiştiğine dikkat et.
{% endhint %}

{% hint style="info" %}
Sadece validation yapıyorsak ve grup içerisindeki veriye daha sonra ihtiyacımız yoksa Non-Capturing Group tercih edebiliriz.
{% endhint %}

#### 6. Named Capturing Group — İsimlendirilmiş grup

Grup numaraları yerine anlamlı isimler de kullanabiliriz.

JavaScript'te gösterimi: `(?<name>pattern)`

Örneğin yıl bilgisi için: `(?<year>[0-9]{4})`

Bu sayede grup numarasını bilmek yerine `year` ismi üzerinden ilgili veriye erişebiliriz.

```javascript
const match = "2026".match(/(?<year>[0-9]{4})/);
console.log(match.groups.year); // 2026
```

| Özellik       | Normal grup  | Named grup          |
| ------------- | ------------ | ------------------- |
| Tanımlama     | `([0-9]{4})` | `(?<year>[0-9]{4})` |
| Erişim        | `match[1]`   | `match.groups.year` |
| Okunabilirlik | Normal       | Daha açıklayıcı     |
| Veri çıkarma  | Evet         | Evet                |

{% hint style="info" %}
Aynı `(?<name>...)` gösterimi Java'da da kullanılır. Java tarafındaki ayrıntılar için [Java'da özel yapılar](../java/java-ozel-yapilar.md), JavaScript tarafındaki erişim ve destek ayrıntıları için [JavaScript named gruplar](../javascript-typescript/js-named-gruplar.md) sayfasına bakabilirsin.
{% endhint %}

#### 7. Email formatı problemine dönelim

Daha önce email local part içerisinde nokta kullanımının üç kuralını belirlemiştik.

- Nokta ile başlayamaz.
- Nokta ile bitemez.
- Ardışık iki nokta bulunamaz.

Sadece Character Class ve Quantifier kullanarak bütün bu kuralları sağlamak kolay değildi. Şimdi gruplama kullanarak problemi daha küçük parçalara ayırabiliriz.

`john.doe.smith` değerini inceleyelim.

```mermaid
flowchart LR
    A["john<br/>Segment<br/>(zorunlu ilk segment:<br/>en az bir geçerli karakter)"] --> B
    subgraph B["Birlikte gruplandırılır — 0 veya daha fazla tekrar"]
        direction LR
        C["."] --> D["doe<br/>Segment"]
    end
    B --> E["."]
    E --> F["smith<br/>Segment"]
```

Burada oluşturduğumuz algoritmanın mantığı şu:

$$
LocalPart=Segment\cdot(Nokta\cdot Segment)^{*}
$$

{% hint style="info" %}
Bu, henüz bir regex ifadesi değil; oluşturacağımız desenin matematiksel modelidir.
{% endhint %}

| Local Part       | Sonuç    | Sebep                           |
| ---------------- | -------- | ------------------------------- |
| `john`           | Geçerli  | Zorunlu segment var.            |
| `john.doe`       | Geçerli  | Bir ek segment var.             |
| `john.doe.smith` | Geçerli  | İki ek segment var.             |
| `.john`          | Geçersiz | İlk segment eksik.              |
| `john.`          | Geçersiz | Noktadan sonraki segment eksik. |
| `john..doe`      | Geçersiz | İki nokta arasında segment yok. |

##### 7.1. Segment mantığını deneyelim

| Alan                   | Değer                      |
| ---------------------- | -------------------------- |
| Ek segment sayısı      | 4                          |
| Oluşturulan Local Part | `john.doe.smith.work.test` |

$$
Segment\cdot(Nokta\cdot Segment)^{4}
$$

Gördüğün gibi karmaşık bir doğrulama problemini daha küçük kurallara bölerek çözebiliyoruz.

{% hint style="warning" %}
Ancak bu yapıyı kullanabilmek için regex içerisinde noktayı gerçek nokta karakteri olarak nasıl ifade edeceğimizi öğrenmemiz gerekiyor. Çünkü `.` regex içerisinde özel bir anlama sahiptir.
{% endhint %}

#### Alıştırmalar

**1. `(ab){3}` ifadesi hangi String ile tam eşleşir?**

Seçenekler: `abbb` / `ababab` / `aaabbb`

<details>
<summary>Cevap</summary>

**Doğru: `ababab`**

Quantifier grubun tamamını üç defa tekrar eder.

</details>

**2. `a(b|c)d` ifadesi hangisiyle eşleşir?**

Seçenekler: `abcd` / `acd` / `ab`

<details>
<summary>Cevap</summary>

**Doğru: `acd`**

Ortadaki grup `b` veya `c` seçeneklerinden birini kabul eder.

</details>

**3. `(?:abc)` kaç capturing group oluşturur?**

Seçenekler: 0 / 1 / 3

<details>
<summary>Cevap</summary>

**Doğru: 0**

Non-Capturing Group yalnızca gruplama yapar.

</details>

**4. `([0-9]+)-([a-z]+)` ifadesinde `123-abc` girdisinin Group 2 değeri nedir?**

Seçenekler: `123` / `abc` / `123-abc`

<details>
<summary>Cevap</summary>

**Doğru: `abc`**

İkinci yakalama grubu küçük harfleri eşleştirir.

</details>

**5. JavaScript'te bir `match` dizisinin `match[0]` elemanı neyi döndürür?**

Seçenekler: İlk grup / Tüm eşleşme / Son grup

<details>
<summary>Cevap</summary>

**Doğru: Tüm eşleşme**

Yakalama grupları `match[1]` ile başlar; `match[0]` desenin eşleştiği tüm metindir.

</details>

**6. Sadece gruplama yapmak, veri yakalamamak istiyorsak hangisini kullanmalıyız?**

Seçenekler: `(abc)` / `(?:abc)` / `[abc]`

<details>
<summary>Cevap</summary>

**Doğru: `(?:abc)`**

Non-Capturing Group, grubu ayrıca yakalamadan tek bir öğe olarak kullanmamızı sağlar.

</details>
