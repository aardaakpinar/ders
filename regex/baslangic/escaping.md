# Escaping

Regex içerisinde bazı karakterler özel bir görev üstlenir. Bu karakterleri kendi anlamlarıyla, yani normal karakter olarak kullanmak istediğimizde escape mekanizmasına başvururuz. JavaScript'te regex'i bir regex literal içinde yazdığımızda kaçış tek backslash ile gösterilir: `/\./`.

{% hint style="info" %}
Java'da regex bir String içinden kurulduğunda ikinci bir kaçış katmanı eklenir; ayrıntı için [Java'da escaping](../java/java-escaping.md) sayfasına bakılabilir.
{% endhint %}

#### 1. Metacharacters — Özel karakterler

Regex içerisinde bazı karakterler doğrudan kendilerini temsil etmez. Bunun yerine özel bir işlem gerçekleştirirler.

Bu karakterlere **Metacharacters** denir.

<table data-search="false"><thead><tr><th>Karakter</th><th>Regex içerisindeki görevi</th></tr></thead><tbody><tr><td><code>.</code></td><td>Herhangi bir karakter (varsayılan olarak satır sonları hariç)</td></tr><tr><td><code>*</code></td><td>Sıfır veya daha fazla tekrar</td></tr><tr><td><code>+</code></td><td>Bir veya daha fazla tekrar</td></tr><tr><td><code>?</code></td><td>Opsiyonel öğe ve diğer özel işlemler</td></tr><tr><td><code>^</code></td><td>Başlangıç</td></tr><tr><td><code>$</code></td><td>Bitiş</td></tr><tr><td><code>()</code></td><td>Gruplama</td></tr><tr><td><code>[]</code></td><td>Karakter kümesi</td></tr><tr><td><code>{}</code></td><td>Tekrar miktarı</td></tr><tr><td><code>|</code></td><td>Alternatif</td></tr><tr><td><code>\</code></td><td>Escape ve özel ifadeler</td></tr></tbody></table>

Peki regex motoruna bu karakterlerin özel anlamlarını kullanmak istemediğimizi nasıl söyleriz?

#### 2. Escape Character — `\`

Backslash, regex motoruna kendisinden sonra gelen karakteri farklı şekilde yorumlamasını sağlar.

Örneğin nokta karakterini ele alalım.

| Regex | Tür               | Davranış                                    |
| ----- | ----------------- | ------------------------------------------- |
| `.`   | Metacharacter     | Herhangi bir karakterle eşleşebilir.        |
| `\.`  | Escaped Character | Yalnızca gerçek nokta karakteriyle eşleşir. |

Örnek karakterler: `a` `B` `5` `@` `.`

Örneğin `a.b` ve `a\.b` ifadelerini karşılaştıralım.

| Input | `a.b` | `a\.b` |
| ----- | ----- | ------ |
| `a.b` | Evet  | Evet   |
| `acb` | Evet  | Hayır  |
| `a5b` | Evet  | Hayır  |
| `a@b` | Evet  | Hayır  |
| `ab`  | Hayır | Hayır  |

Aynı karşılaştırmayı JavaScript'te şöyle yazabilirsin:

```javascript
console.log(/a.b/.test("acb")); // true — nokta herhangi bir karakter
console.log(/a\.b/.test("acb")); // false — yalnızca gerçek nokta
```

##### 2.1. İnteraktif Escape simülatörü

* "Nokta karakterini escape et" seçeneği ile `a.b` ve `a\.b` arasında geçiş yapılır.
* Regex Pattern: `a.b`
* Hazır girdiler: `a.b`, `a5b`, `acb`, `a@b`, `ab`

{% hint style="info" %}
Bu eğitim aracı JavaScript regex motorunu kullanır. Burada görünen temel davranış diğer regex motorlarında da aynı şekilde işler.
{% endhint %}

#### 3. Özel karakterleri normal karakter olarak kullanmak

Aynı escaping mantığını diğer metacharacter'lar üzerinde de uygulayabiliriz.

<table data-search="false"><thead><tr><th>Normal regex</th><th>Escape edilmiş</th><th>Eşleşen karakter</th></tr></thead><tbody><tr><td><code>.</code></td><td><code>\.</code></td><td><code>.</code></td></tr><tr><td><code>+</code></td><td><code>\+</code></td><td><code>+</code></td></tr><tr><td><code>*</code></td><td><code>\*</code></td><td><code>*</code></td></tr><tr><td><code>?</code></td><td><code>\?</code></td><td><code>?</code></td></tr><tr><td><code>$</code></td><td><code>\$</code></td><td><code>$</code></td></tr><tr><td><code>^</code></td><td><code>\^</code></td><td><code>^</code></td></tr><tr><td><code>(</code></td><td><code>\(</code></td><td><code>(</code></td></tr><tr><td><code>)</code></td><td><code>\)</code></td><td><code>)</code></td></tr><tr><td><code>[</code></td><td><code>\[</code></td><td><code>[</code></td></tr><tr><td><code>]</code></td><td><code>\]</code></td><td><code>]</code></td></tr><tr><td><code>|</code></td><td><code>|</code></td><td>Alternasyon karakteri</td></tr><tr><td><code>\</code></td><td><code>\\</code></td><td><code>\</code></td></tr></tbody></table>

Örneğin `a+b` ifadesinde `+`, `a` karakterinin tekrar etmesini sağlar.

Ancak `a\+b` ifadesinde artı işareti artık bir operatör değildir.

#### 4. Character Class içerisinde Escaping

{% hint style="warning" %}
Burada önemli bir istisna bulunuyor. Bazı metacharacter'lar köşeli parantez içerisinde özel anlamlarını kaybeder.
{% endhint %}

Örneğin: `[.+*?]`

Bu karakter kümesi nokta, artı, yıldız veya soru işareti karakterlerinden herhangi birini eşleştirir.

<table data-search="false"><thead><tr><th>Karakter</th><th>Character Class dışında</th><th>Character Class içinde</th></tr></thead><tbody><tr><td><code>.</code></td><td>Herhangi bir karakter</td><td>Normal nokta</td></tr><tr><td><code>+</code></td><td>Quantifier</td><td>Normal artı</td></tr><tr><td><code>*</code></td><td>Quantifier</td><td>Normal yıldız</td></tr><tr><td><code>?</code></td><td>Quantifier</td><td>Normal soru işareti</td></tr><tr><td><code>$</code></td><td>Bitiş anchor</td><td>Normal dolar işareti</td></tr><tr><td><code>-</code></td><td>Normal tire</td><td>Aralık belirtebilir</td></tr><tr><td><code>^</code></td><td>Başlangıç anchor</td><td>Kümenin başında negation</td></tr><tr><td><code>\</code></td><td>Escape</td><td>Escape</td></tr><tr><td><code>]</code></td><td>Genellikle literal</td><td>Küme kapanışı</td></tr></tbody></table>

{% hint style="info" %}
Bazı motorlar karakter kümeleri içinde ek işlemler de tanımlar. Motorlar arası farklar için [Araçlar ve motor farkları](../ek/araclar-ve-motor-farklari.md) sayfasına bakabilirsin.
{% endhint %}

##### 4.1. Tire neden önemli?

Email karakter kümesinde tireye izin vermek istediğimizi düşünelim.

Ancak karakter kümesi içerisinde tire, bir karakter aralığı tanımlamak için kullanılabilir.

| Regex    | Anlamı                         |
| -------- | ------------------------------ |
| `[a-z]`  | a ile z arasındaki karakterler |
| `[az]`   | Yalnızca a veya z              |
| `[az-]`  | a, z veya tire                 |
| `[a\-z]` | a, tire veya z                 |

{% hint style="info" %}
Tireyi kümenin sonuna koyarak veya escape ederek normal karakter olarak kullanabiliriz. Bu bilgi email format doğrulamasında işe yarar.
{% endhint %}

#### 5. Predefined Character Classes

Backslash her zaman özel karakterlerin anlamını kaldırmaz. Bazı normal karakterlere özel anlam da kazandırır.

Örneğin `d` yalnızca `d` harfini eşleştirirken `\d` bir rakamı eşleştirir.

| İfade | Anlamı                          |
| ----- | ------------------------------- |
| `\d`  | Rakam                           |
| `\D`  | Rakam olmayan karakter          |
| `\w`  | Word character                  |
| `\W`  | Word character olmayan karakter |
| `\s`  | Whitespace                      |
| `\S`  | Whitespace olmayan karakter     |

JavaScript'te varsayılan olarak şu karşılıkları düşünebilirsin:

| Kısa ifade | Karşılığı                                    |
| ---------- | -------------------------------------------- |
| `\d`       | `[0-9]`                                      |
| `\D`       | `[^0-9]`                                     |
| `\w`       | `[A-Za-z0-9_]`                               |
| `\W`       | `[^A-Za-z0-9_]`                              |
| `\s`       | Boşluk, tab ve diğer whitespace karakterleri |

```javascript
const input = "User_123+test@gmail.com";
console.log(input.match(/\d/g)); // ["1", "2", "3"]
console.log(input.match(/\w/g)); // harfler, rakamlar ve alt çizgi
```

{% hint style="info" %}
Bu ifadelerin kapsamı motor ve flag ayarlarına göre değişebilir. JavaScript tarafındaki flag'ler için [JavaScript flag'leri](../javascript-typescript/js-flagler.md), genel karşılaştırma için [Araçlar ve motor farkları](../ek/araclar-ve-motor-farklari.md) sayfasına bakabilirsin.
{% endhint %}

##### 5.1. Predefined Character Classes simülasyonu

* Seçilebilen sınıflar: `\d`, `\D`, `\w`, `\W`, `\s`, `\S`
* Input String: `User_123+test@gmail.com`
* Seçilen karakter sınıfı: `\d`

{% hint style="info" %}
Bu eğitim aracı JavaScript regex motorunu kullanır. Diğer motorlarda `\s` ve Unicode sınıflarının kapsamı bazı durumlarda farklılık gösterebilir.
{% endhint %}

#### 6. Email doğrulamasına uygulayalım

Artık email local part için daha önce belirlediğimiz matematiksel modeli regex'e dönüştürmek için gerekli temel bilgilere sahibiz.

$$
LocalPart=Segment\cdot(Nokta\cdot Segment)^{*}
$$

| Model öğesi          | Regex karşılığı              |
| -------------------- | ---------------------------- |
| Segment              | Character Class + Quantifier |
| Nokta                | Escaped Character            |
| Nokta ve Segment     | Non-Capturing Group          |
| Grubun tekrar sayısı | Sıfır veya daha fazla tekrar |

Artık şu kuralları kendin regex ile ifade edebilecek durumdasın:

* İzin verilen karakterler.
* Minimum karakter sayısı.
* Noktanın gerçek karakter olarak eşleşmesi.
* Nokta ile başlamanın engellenmesi.
* Nokta ile bitmenin engellenmesi.
* Ardışık noktanın engellenmesi.

Tam email regex'i gruplama, alternasyon ve motor farklarından sonra yazılır; şimdi escaping'in bu örnekteki etkisini görüyoruz.

#### Alıştırmalar

**1. Regex içerisinde gerçek nokta karakterini hangisi eşleştirir?**

Seçenekler: `.` / `\.` / `\d`

<details>

<summary>Cevap</summary>

**Doğru: `\.`**

Backslash, noktanın özel anlamını kaldırır.

</details>

**2. `[.+]` karakter kümesindeki artı işareti quantifier olarak mı çalışır?**

Seçenekler: Evet / Hayır

<details>

<summary>Cevap</summary>

**Doğru: Hayır**

Artı işareti karakter kümesi içerisinde literal karakterdir.

</details>

**3. JavaScript'te regex literal içinde gerçek nokta karakterini eşleştiren `/\./` ifadesinde kaç backslash yazılır?**

Seçenekler: 1 / 2 / 4

<details>

<summary>Cevap</summary>

**Doğru: 1**

Regex literal doğrudan regex motoruna geçer; string katmanı eklenmediği için tek backslash yeterlidir.

</details>

**4. `\d` regex ifadesi varsayılan olarak hangi karakter kümesine karşılık gelir?**

Seçenekler: `[a-z]` / `[0-9]` / `[a-zA-Z]`

<details>

<summary>Cevap</summary>

**Doğru: `[0-9]`**

Varsayılan ayarlarda ASCII rakamlarını eşleştirir.

</details>
