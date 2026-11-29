# JavaScript'te Lookbehind Desteği

Lookbehind, mevcut konumun **soluna** bakar ve karakter tüketmeden koşul kontrol eder. Dört lookaround yapısı [Lookahead ve Lookbehind](../orta/lookahead-ve-lookbehind.md) sayfasındadır; burada JavaScript motorunun destek sınırları ele alınır.

{% hint style="info" %}
Lookbehind ECMAScript 2018 (ES2018) ile dile girdi. MDN'e göre özellik tarayıcılar genelinde **Mart 2023'ten beri** yaygın olarak kullanılabilir. Node.js 10+ ve modern Chrome/Edge/Firefox/Safari sürümleri destekler.
{% endhint %}

#### 1. Dört yapının JS karşılığı

| Yazım | Adı | Kontrol yönü |
| ----- | --- | ------------ |
| `(?=...)` | Pozitif lookahead | İleri |
| `(?!...)` | Negatif lookahead | İleri |
| `(?<=...)` | Pozitif lookbehind | Geri |
| `(?<!...)` | Negatif lookbehind | Geri |

```javascript
const fiyat = /(?<=\$)\d+(?:\.\d{2})?/;
console.log(fiyat.exec("$19.99")?.[0]); // "19.99"
console.log(fiyat.exec("19.99"));       // null
```

Dolar işareti kontrol edilir ama eşleşmeye dahil edilmez; döndürülen metin yalnızca tutardır.

#### 2. Özellik algılama (feature detection)

Hedef ortam bilinmiyorsa destek çalışma zamanında kontrol edilebilir:

```javascript
function lookbehindDestekliyorMu() {
  try {
    new RegExp("(?<=a)b");
    return true;
  } catch {
    return false;
  }
}

console.log(lookbehindDestekliyorMu());
```

Derleme sırasında hata fırlatıldığı için `try/catch` yeterlidir; bu kontrolü uygulama başında bir kez yapmak yeterli olur.

#### 3. Değişken uzunluklu lookbehind

ECMAScript spesifikasyonu lookbehind içinde değişken uzunluklu ifadelere izin verir. Motor, eşleşmeyi mevcut konumdan **geriye doğru** çalıştırır; bu yüzden başlangıç konumunu bilmesi gerekmez.

```javascript
console.log(/(?<=ID-\d+)\d+/.exec("ID-42"));       // ["42"]
console.log(/(?<=a|bc)d/.test("abcd"));            // true
console.log(/(?<=([ab]+)([bc]+))$/.exec("abc"));
// ["", "a", "bc"]  — geriye doğru eşleşme nedeniyle grup dağılımı soldan değildir
```

{% hint style="warning" %}
Eski V8 sürümleri ve bazı eski JavaScriptCore sürümleri yalnızca sabit uzunluklu lookbehind'i desteklerdi. `(?<=ID-\d+)` gibi değişken uzunluklu ifadeler bu ortamlarda `SyntaxError` verebilir. Geniş uyumluluk isteniyorsa sabit uzunluk (`\d{3}`) veya alternatif yakalama çözümü kullanılmalıdır.
{% endhint %}

Java tarafında durum farklıdır: `java.util.regex` yalnızca **sınırlı uzunluklu** lookbehind'e izin verir ve `\d+` gibi sınırsız tekrarları reddeder. Bu ayrıntı [Java'ya özgü yapılar](../java/java-ozel-yapilar.md) sayfasındadır.

#### 4. Lookbehind olmadan aynı sonuç

Destek yoksa istenen parçayı yakalayıp geri kalanını göz ardı edebiliriz:

```javascript
const metin = "Toplam: $19.99";
const eslesme = /\$\s?(\d+(?:\.\d{2})?)/.exec(metin);
console.log(eslesme?.[1]); // "19.99"
```

`\$(...)` doları tüketir, ancak yakalama grubu yalnızca tutarı içerir. Eşleşmenin tamamı yerine `eslesme[1]` kullanılır. Başlangıç sınırı gerekiyorsa `(?:^|\s)` eklenebilir:

```javascript
const re = /(?:^|\s)\$(\d+(?:\.\d{2})?)/g;
console.log([..."Toplam: $19 ve $25".matchAll(re)].map((e) => e[1]));
// ["19", "25"]
```

#### 5. Negatif lookbehind ve sınır tuzakları

Negatif lookbehind yalnızca eşleşmenin **başladığı konumun soluna** bakar; sayının sonunu kontrol etmez.

```javascript
console.log(/(?<!\$)\d+/.exec("$100")); // ["00"] — istenmeyen kısmi eşleşme
console.log(/(?<![\d$])\d+(?![\d$])/.exec("$100")); // null
```

Doğru çözüm, sol ve sağ sınırları birlikte kullanmaktır: `(?<![\d$])\d+(?![\d$])`. Aynı tuzak ortak çekirdekteki lookaround örneklerinde de geçerlidir.

#### 6. Performans notu

Lookbehind, lookahead gibi sıfır genişlikli bir iddiadır; karakter tüketmez. Ancak motor her aday konumda geriye doğru bir test yapar. Uzun ve belirsiz bir lookbehind, özellikle `.*` veya iç içe quantifier'larla birlikte kullanıldığında maliyetli olabilir. Güvenlik tarafı için [ReDoS](../ileri/redos.md) sayfasına bakılabilir.

#### Alıştırmalar
**1. `/(?<=\$)\d+/` ifadesi `"$19"` metninde ne döndürür?**

Seçenekler: `"$19"` / `"19"` / `null`

<details>
<summary>Cevap</summary>

**`"19"`.** Lookbehind `$` karakterini sınar ama tüketmez; eşleşen metin yalnızca rakamlardır.

</details>

**2. Lookbehind hangi sürümde JavaScript'e girdi?**

Seçenekler: ES2015 / ES2018 / ES2022

<details>
<summary>Cevap</summary>

**ES2018.** Tarayıcı desteği Mart 2023 itibarıyla yaygın hâle gelmiştir; eski ortamlarda `try/catch` ile algılama yapılabilir.

</details>

**3. `/(?<!\$)\d+/.exec("$100")` neden `"00"` verir?**

Seçenekler: Negatif lookbehind desteklenmediği için / Motor `0` konumunda yeniden denediği için / `\d+` greedy olduğu için

<details>
<summary>Cevap</summary>

**Motor `0` konumunda yeniden denediği için.** İlk rakamın solunda `$` vardır ve başlangıç reddedilir; ikinci rakamın solunda `$` olmadığı için `00` eşleşir. Sınırları `(?<![\d$])...(?![\d$])` ile açıkça yazmak gerekir.

</details>
