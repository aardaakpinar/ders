# Alıştırmalar

Bu sayfadaki on iki alıştırma, temel karakter kümelerinden güvenli quantifier kullanımına kadar kademeli olarak ilerler. Her soruda girdi ve beklenen sonuç açıkça verilir; çözümler gizli bloklardadır. Desenleri önce kâğıt üzerinde kurmak, ardından çözüm bloğuyla karşılaştırmak önerilir.

{% hint style="info" %}
Bütün örnekler JavaScript motoru içindir. Ham desenler `text`, çalıştırılabilir örnekler `javascript` bloklarında gösterilir. Regex literal'inde `/^\d+$/` yazılır; aynı desen `new RegExp("^\\d+$")` ile de kurulabilir. Kullanılan metotlar ve bayraklar [js-metodlar.md](../javascript-typescript/js-metodlar.md) ve [js-flagler.md](../javascript-typescript/js-flagler.md) sayfalarında ayrıntılıdır.
{% endhint %}

#### 1. Yalnızca rakamlar

**Problem:** Bir metnin tamamının rakamlardan oluşup oluşmadığını kontrol eden desen yazın. Boş metin kabul edilmemelidir.

| Girdi    | Beklenen sonuç |
| -------- | -------------- |
| `2026`   | Doğru          |
| `007`    | Doğru          |
| `12A4`   | Yanlış         |
| `` (boş) | Yanlış         |

<details><summary>Çözüm</summary>

```text
^\d+$
```

**Neden çalışır?** `\d` bir rakamı, `+` en az bir tekrarı zorunlu kılar. JavaScript'te `test()` varsayılan olarak alt dizi aradığından `^` ve `$` açıkça yazılmalıdır; aksi hâlde `12A4` içindeki `12` eşleşir.

```javascript
const desen = /^\d+$/;

desen.test("2026"); // true
desen.test("12A4"); // false
desen.test("");     // false
```

</details>

#### 2. Opsiyonel bölüm

**Problem:** `color` ve `colour` yazımlarının ikisini de kabul eden, metnin tamamını eşleştiren desen yazın.

| Girdi     | Beklenen sonuç |
| --------- | -------------- |
| `color`   | Doğru          |
| `colour`  | Doğru          |
| `colouur` | Yanlış         |
| `colr`    | Yanlış         |

<details><summary>Çözüm</summary>

```text
^colou?r$
```

**Neden çalışır?** `?` yalnızca kendisinden önceki `u` karakterini isteğe bağlı kılar; diğer harfler sabittir. `colouur` iki `u` içerdiği için reddedilir.

```javascript
const desen = /^colou?r$/;

desen.test("colour");  // true
desen.test("colouur"); // false
```

</details>

#### 3. Anchor'lar ve arama farkı

**Problem:** Aynı `abc` deseniyle `test()` (veya `match()`) araması ile tam eşleşme kontrolünü karşılaştırın. Ardından tam eşleşme davranışını taklit eden bir desen yazın.

| Girdi    | `abc` ile arama | `^abc$` ile kontrol |
| -------- | --------------- | ------------------- |
| `xyzabc` | Doğru           | Yanlış              |
| `abc`    | Doğru           | Doğru               |
| `abcxyz` | Doğru           | Yanlış              |

<details><summary>Çözüm</summary>

```text
abc
```

`test()` ve `match()` girdinin herhangi bir yerinde arama yapar. Tam eşleşme için anchor'lar eklenir:

```text
^abc$
```

```javascript
/abc/.test("xyzabc");   // true  — alt dizi bulundu
/^abc$/.test("xyzabc"); // false — metnin tamamı `abc` değil
/^abc$/.test("abc");    // true

"xyzabc".match(/abc/);  // ["abc"] — yine alt dizi araması
```

</details>

#### 4. Gruplanmış alternasyon

**Problem:** Yalnızca `cat` veya `dog` kelimelerini kabul eden desen yazın. Alternatiflerin tamamı anchor'lara dahil olmalıdır.

| Girdi      | Beklenen sonuç |
| ---------- | -------------- |
| `cat`      | Doğru          |
| `dog`      | Doğru          |
| `catalog`  | Yanlış         |
| `dogmatic` | Yanlış         |

<details><summary>Çözüm</summary>

```text
^(?:cat|dog)$
```

**Neden çalışır?** `(?:cat|dog)` alternatifleri tek bir öğede toplar; `^` ve `$` ise bu öğenin tüm metni kapsamasını şart koşar. Gruplama unutulup `^cat|dog$` yazılırsa `dogmatic` girdisi yanlış kabul edilir, çünkü anchor'lar yalnızca ilgili alternatife bağlanır.

```javascript
const desen = /^(?:cat|dog)$/;

desen.test("dog");     // true
desen.test("dogmatic"); // false
```

</details>

#### 5. Noktayı kaçırmak

**Problem:** `rapor.v1.txt` dosya adındaki noktaları gerçek nokta karakteri olarak eşleştiren desen yazın.

| Girdi          | Beklenen sonuç |
| -------------- | -------------- |
| `rapor.v1.txt` | Eşleşme var    |
| `raporXv1Ytxt` | Eşleşme yok    |
| `rapor-v1-txt` | Eşleşme yok    |

<details><summary>Çözüm</summary>

```text
rapor\.v1\.txt
```

**Neden çalışır?** Regex'te çıplak `.` herhangi bir karakteri temsil eder. `\.` ise yalnızca gerçek noktayı eşleştirir. Köşeli küme içinde `[.]` de aynı işi görür.

```javascript
const desen = /rapor\.v1\.txt/;

desen.test("rapor.v1.txt"); // true
desen.test("raporXv1Ytxt"); // false
```

</details>

#### 6. Yakalanmayan grup

**Problem:** `abc` veya `xyz` bloklarından bir veya daha fazlasının art arda geldiği metni kabul eden deseni yazın. Desen hiçbir grup yakalamamalıdır.

| Girdi        | Beklenen sonuç                       |
| ------------ | ------------------------------------ |
| `abc`        | Doğru                                |
| `abcxyzabc`  | Doğru                                |
| `abcxy`      | Yanlış                               |
| grup kontrolü| `exec(...)[1] === undefined`         |

<details><summary>Çözüm</summary>

```text
^(?:abc|xyz)+$
```

**Neden çalışır?** `(?: ... )` grupları kurar ama saklamaz; `+` grubun tekrarını sağlar. `(abc|xyz)` yazılsaydı eşleşme aynı olsa bile `exec()` sonucunda bir yakalama görünürdü.

```javascript
const desen = /^(?:abc|xyz)+$/;

desen.test("abcxyzabc"); // true

const sonuc = /^(?:abc|xyz)+$/.exec("abc");
sonuc[1]; // undefined — yakalanan grup yok
```

</details>

#### 7. Lookahead ile şifre kuralı

**Problem:** En az 8 karakterli, en az bir büyük harf ve en az bir rakam içeren şifreleri kabul eden desen yazın. Koşullar karakter tüketilmeden kontrol edilmelidir.

| Girdi      | Beklenen sonuç |
| ---------- | -------------- |
| `abcD1efg` | Doğru          |
| `Abcdefg1` | Doğru          |
| `abcdefgh` | Yanlış         |
| `ABC123`   | Yanlış         |

<details><summary>Çözüm</summary>

```text
^(?=.*[A-Z])(?=.*\d).{8,}$
```

**Neden çalışır?** İki positive lookahead aynı konumda büyük harf ve rakam arar; karakter tüketmedikleri için ana desen `.{8,}` girdinin tamamını ölçebilir. Nokta `s` bayrağı olmadan satır sonu karakteriyle eşleşmediğinden çok satırlı girdiler kabul edilmez.

```javascript
const desen = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

desen.test("abcD1efg"); // true
desen.test("ABC123");   // false
```

Bu desen boşluk karakterlerini yasaklamaz; gereksinim buna izin vermiyorsa ek bir koşul eklenmelidir. Yıkıcı geri izleme riski için [redos.md](../ileri/redos.md) ve [greedy-ve-lazy.md](../orta/greedy-ve-lazy.md) sayfalarındaki önerilere bakılmalıdır.

</details>

#### 8. Lookbehind ile tutar çıkarma

**Problem:** `TL` veya `₺` işaretinden hemen sonra gelen tutarı, para birimi işareti olmadan çıkaran desen yazın. Tutar `49,99` veya `120` biçiminde olabilir.

| Girdi               | Beklenen sonuç |
| ------------------- | -------------- |
| `Toplam: TL 49,99`  | `49,99`        |
| `Tutar ₺120`        | `120`          |
| `Toplam: EUR 49,99` | Eşleşme yok    |

<details><summary>Çözüm</summary>

```text
(?<=TL\s|₺)\d+(?:[.,]\d{2})?
```

**Neden çalışır?** Positive lookbehind, eşleşmenin başladığı konumun hemen öncesinde `TL ` veya `₺` olmasını şart koşar. Lookbehind karakter tüketmediği için döndürülen metin yalnızca tutarı içerir. `\d+` ana kısmı, isteğe bağlı grup ise iki haneli küsüratı karşılar.

```javascript
const desen = /(?<=TL\s|₺)\d+(?:[.,]\d{2})?/g;

[...("Toplam: TL 49,99".matchAll(desen))].map(m => m[0]); // ["49,99"]
[...("Tutar ₺120".matchAll(desen))].map(m => m[0]);       // ["120"]
```

JavaScript'te lookbehind ES2018+ ile desteklenir; alternatiflerde farklı uzunluklar modern motorlarda çalışır. Sürüm ve motor farkları [js-lookbehind-destegi.md](../javascript-typescript/js-lookbehind-destegi.md) ve [araclar-ve-motor-farklari.md](./araclar-ve-motor-farklari.md) sayfalarında özetlenir.

</details>

#### 9. Backreference ile tekrarlanan kelime

**Problem:** Aynı kelimenin bir veya daha fazla boşlukla iki kez yazıldığı durumları bulan desen yazın (örneğin `the the`).

| Girdi         | Beklenen sonuç |
| ------------- | -------------- |
| `the the cat` | `the the`      |
| `the cat`     | Eşleşme yok    |
| `cat cat cat` | `cat cat`      |

<details><summary>Çözüm</summary>

```text
\b(\w+)\s+\1\b
```

**Neden çalışır?** `(\w+)` ilk kelimeyi bir grup olarak saklar. `\1` aynı grubun yakaladığı metni yeniden eşleştirir; böylece yalnızca özdeş tekrarlar bulunur. `\b` sınırları, `the theatre` gibi kısmi eşleşmeleri dışlar.

```javascript
const desen = /\b(\w+)\s+\1\b/g;
const eslesme = desen.exec("the the cat");

eslesme[0]; // "the the"
eslesme[1]; // "the"
```

Varsayılan `\w` ASCII'e bağlı olduğu için Türkçe harfli kelimelerde `u` bayrağıyla `\p{L}` kullanan lookaround sınırları gerekir; ayrıntı [js-flagler.md](../javascript-typescript/js-flagler.md) sayfasındadır.

</details>

#### 10. İsimli gruplar

**Problem:** `yyyy-MM-dd` biçimindeki bir tarihin yıl, ay ve gün bölümlerini isimli gruplarla çıkaran desen yazın.

| Girdi        | Beklenen sonuç                |
| ------------ | ----------------------------- |
| `2026-11-29` | `yil=2026`, `ay=11`, `gun=29` |
| `2026-1-29`  | Eşleşme yok                   |
| `26-11-29`   | Eşleşme yok                   |

<details><summary>Çözüm</summary>

```text
^(?<yil>\d{4})-(?<ay>\d{2})-(?<gun>\d{2})$
```

**Neden çalışır?** Her parça `(?<ad> ... )` sözdizimiyle adlandırılır. Sabit genişlikler sayesinde ay ve gün için iki rakam zorunludur; `exec()` sonucundaki `groups` nesnesinden doğrudan okunur.

```javascript
const desen = /^(?<yil>\d{4})-(?<ay>\d{2})-(?<gun>\d{2})$/;
const sonuc = desen.exec("2026-11-29");

sonuc.groups.yil; // "2026"
sonuc.groups.ay;  // "11"
sonuc.groups.gun; // "29"
```

Bu desen takvim geçerliliğini kontrol etmez; gerçek tarih doğrulaması için [tarif-defteri.md](./tarif-defteri.md) sayfasındaki `Date.UTC` örneği kullanılabilir. İsimli grupların ayrıntısı [js-named-gruplar.md](../javascript-typescript/js-named-gruplar.md) sayfasındadır.

</details>

#### 11. Bayraklar ve Türkçe harfler

**Problem:** Yalnızca harflerden oluşan Türkçe kelimeleri, büyük/küçük harf duyarsız biçimde kabul eden deseni uygun JS bayraklarıyla yazın.

| Girdi    | Beklenen sonuç |
| -------- | -------------- |
| `çiçek`  | Doğru          |
| `Çiçek`  | Doğru          |
| `Yağmur` | Doğru          |
| `123`    | Yanlış         |

<details><summary>Çözüm</summary>

```text
^\p{L}+$
```

```javascript
const desen = /^\p{L}+$/u;

desen.test("Çiçek"); // true
desen.test("123");   // false
```

**Neden çalışır?** `\p{L}` herhangi bir Unicode harfini temsil eder; bu sınıfın kullanılabilmesi için `u` bayrağı gerekir. `\w` ise JS'te varsayılan olarak ASCII'dir ve `u` bayrağı onu genişletmez. Büyük/küçük harf duyarsız karşılaştırma istenirse `iu` bayrakları eklenir; `i` tek başına `\w` ile çalışırken Unicode katlaması için `u` gereklidir.

{% hint style="warning" %}
`İ` ve `ı` harflerinin durum dönüşümü Unicode'da özel kurallara tabidir; bayraklarla her iki eşleşme de her zaman beklenen sonucu vermeyebilir. Bu harfler açıkça hedefleniyorsa `[iİıI]` gibi bir karakter kümesi kullanılmalıdır. Bayrakların tam listesi [js-flagler.md](../javascript-typescript/js-flagler.md) sayfasındadır.
{% endhint %}

</details>

#### 12. Güvenli quantifier'a dönüştürme

**Problem:** `(a+)+b` deseni aynı `a` karakterini birçok farklı gruplamayla deneyebilir. Aynı dili tanımlayan, tek katmanlı ve geri izleme açısından güvenli bir desen yazın.

| Girdi                       | Beklenen sonuç  |
| --------------------------- | --------------- |
| `aaaaab`                    | Doğru           |
| `ab`                        | Doğru           |
| `aaaaa`                     | Yanlış          |
| `aaaa...a` (uzun, `b` yok)  | Yanlış, hızlıca |

<details><summary>Çözüm</summary>

```text
^a+b$
```

**Neden çalışır?** `(a+)+` ile `a+` aynı dili tanımlar: bir veya daha fazla `a` ve ardından `b`. Grubu kaldırmak iç içe quantifier'ları ortadan kaldırır ve gereksiz gruplama denemelerini önler. JavaScript'te Java'daki gibi possessive quantifier (`a++`) veya atomik grup sözdizimi bulunmaz; güvenli yaklaşım tek katmanlı bir desen yazmaktır.

```javascript
const guvenli = /^a+b$/;

guvenli.test("aaaaab"); // true
guvenli.test("aaaaa");  // false
```

Kural genelleştirilemez: sonraki öğe aynı karakter kümesinden olsaydı greedy eşleşme geri izlemeyle doğru sonucu bulurdu, fakat gereksiz geri izleme yine pahalı olabilirdi. Possessive ve atomik yapılar yalnızca [java-ozel-yapilar.md](../java/java-ozel-yapilar.md) bölümünde ele alınır; geri izleme riski için [greedy-ve-lazy.md](../orta/greedy-ve-lazy.md) ve [redos.md](../ileri/redos.md) sayfalarına bakılmalıdır.

</details>
