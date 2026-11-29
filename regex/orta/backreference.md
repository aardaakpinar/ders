# Backreference

Yakalanan bir grup, aynı regex içinde `\1` veya `\k<ad>` ile yeniden kullanılabilir; değiştirme tarafında `$1` / `$<ad>` ile çıktıya kopyalanır. İki yazım birbirine benzer görünse de çalışma biçimleri farklıdır. Örnekler JavaScript regex literalleri ve `String.replace()` ile gösterilir.

#### 1. Yakalama grubunu hatırlamak

```text
Regex : (\w+)
Input : kelime
Group 1: kelime
```

Grup numaraları, açılış parantezlerinin soldan sağa sırasına göre verilir. Grup 0 her zaman eşleşmenin tamamıdır.

| Regex             | Group 1       | Açıklama                        |
| ----------------- | ------------- | ------------------------------- |
| `(\w+)`           | kelime        | Bir yakalama grubu              |
| `(?:\w+)`         | —             | Non-capturing, grup yok         |
| `(?<soz>\w+)`     | kelime        | İsimli grup, yine Group 1       |

Kavramsal olarak geri referans şu anlama gelir:

$$
\text{Grup}_1 = \text{"kelime"} \;\Rightarrow\; \backslash 1 \equiv \text{"kelime"}
$$

Yani `\1` örüntüsü değil, **o örüntünün o an yakaladığı somut metin** ile eşleşir.

```mermaid
flowchart LR
    A["(\\w+) ile 'kelime' yakalanır"] --> B["Grup 1 = kelime"]
    B --> C["\\1 aynı metni yeniden eşleştirir"]
    C --> D["'kelime kelime' eşleşir"]
```

#### 2. Numerik backreference — `\1`, `\2`

En yaygın kullanım, ardışık tekrar eden kelimeleri bulmaktır.

```text
Regex : \b(\w+)\s+\1\b
Input : kelime kelime ve tekrar tekrar
Eşleşme: kelime kelime, tekrar tekrar
```

```javascript
const metin = "kelime kelime ve tekrar tekrar";
console.log(metin.match(/\b(\w+)\s+\1\b/g)); // ["kelime kelime", "tekrar tekrar"]
```

| Parça      | Görevi                                   |
| ---------- | ---------------------------------------- |
| `\b`       | Kelime sınırı                            |
| `(\w+)`    | Kelimeyi yakalar                         |
| `\s+`      | Aradaki boşlukları tüketir               |
| `\1`       | Birinci grubun yakaladığı metni ister    |
| `\b`       | Kelimenin bittiğini doğrular             |

{% hint style="info" %}
JavaScript regex literallerinde ters eğik çizgi bir kez yazılır: `/\b(\w+)\s+\1\b/`. Pattern'i bir dizeden oluşturduğunda kaçış kuralları farklıdır; bkz. [Dinamik pattern](../javascript-typescript/js-dinamik-pattern.md).
{% endhint %}

Bir grup eşleşmeye katılmadıysa geri referans başarısız olur:

```text
Regex : (a)|(b)\1
Input : b
Sonuç : Eşleşme yok
```

Burada ikinci alternatifte `(b)` dolu, `(a)` boştur; `\1` dolmamış bir grubu işaret ettiği için eşleşme gerçekleşmez.

#### 3. İsimlendirilmiş grup ve `\k<ad>`

Grup numaralarını takip etmek uzun ifadelerde zorlaşır. JavaScript, isimlendirilmiş grupları `(?<ad>...)` biçiminde destekler.

```text
Regex : \b(?<sozcuk>\w+)\s+\k<sozcuk>\b
Input : kelime kelime tekrar tekrar
```

| İşlem             | Yazım                  |
| ----------------- | ---------------------- |
| Grup tanımlama    | `(?<sozcuk>\w+)`       |
| Regex içinde geri referans | `\k<sozcuk>`   |
| Eşleşmeden okuma  | `eslesme.groups.sozcuk` |

```javascript
const pattern = /\b(?<sozcuk>\w+)\s+\k<sozcuk>\b/g;
for (const eslesme of "kelime kelime tekrar tekrar".matchAll(pattern)) {
  console.log(eslesme.groups.sozcuk); // kelime, tekrar
}
```

{% hint style="info" %}
İsimlendirilmiş gruplar da numaralandırılır. `(?<sozcuk>\w+)` hem Group 1'dir hem de `sozcuk` adına sahiptir; `\1` ve `\k<sozcuk>` aynı yakalanan metni işaret eder. Ayrıntı: [JS isimli gruplar](../javascript-typescript/js-named-gruplar.md).
{% endhint %}

#### 4. Etiket eşleştirme örneği

Açılış etiketini yakalayıp kapanışta aynı adı istemek, geri referansın klasik kullanımlarından biridir.

```javascript
const metin = "<b>kalın</b><i>italik</i>";
const pattern = /<(?<etiket>[a-z]+)>(?<icerik>.*?)<\/\k<etiket>>/gs;

for (const eslesme of metin.matchAll(pattern)) {
  console.log(`${eslesme.groups.etiket}: ${eslesme.groups.icerik}`);
}
```

| Öğe                   | Açıklama                                 |
| --------------------- | ---------------------------------------- |
| `(?<etiket>[a-z]+)`   | Açılış etiketinin adı                    |
| `(?<icerik>.*?)`      | Etiket gövdesi, lazy olarak tüketilir    |
| `<\/\k<etiket>>`      | Yalnızca aynı adla kapanan etiket         |
| `s` bayrağı           | `.` karakterinin satır sonlarını da kapsaması |

{% hint style="info" %}
Değiştirme tarafındaki isimli grup yazımı JavaScript ve Java arasında farklıdır; bkz. 5. bölüm. Bayrakların tam listesi için [JS bayrakları](../javascript-typescript/js-flagler.md) sayfasına bakılabilir.
{% endhint %}

{% hint style="danger" %}
Bu örnek bir HTML parser değildir. İç içe aynı etiketler, büyük/küçük harf farkı, attribute'lar ve bozuk HTML doğru şekilde işlenmez. Gerçek HTML için bir parser kullanılmalıdır.
{% endhint %}

#### 5. Değiştirme tarafı: `$1` ve `$<ad>`

`String.replace()` sırasında yakalanan gruplara **dolar işaretiyle** referans verilir. Bu, regex içindeki `\1` ile karıştırılmamalıdır.

| Bağlam          | Yazım            | Anlamı                                  |
| --------------- | ---------------- | --------------------------------------- |
| Regex içi       | `\1`, `\2`       | Yakalanan metni tekrar eşleştir         |
| Regex içi       | `\k<ad>`         | İsimli grubu tekrar eşleştir            |
| `.replace()`    | `$1`, `$2`       | Yakalanan metni sonuca kopyala          |
| `.replace()`    | `$<ad>`, `$&`, `$$` | İsimli grup / tüm eşleşme / sabit `$` |

```javascript
const tarih = "2026-11-28";

const a = tarih.replace(/([0-9]{4})-([0-9]{2})-([0-9]{2})/, "$3/$2/$1");
const b = tarih.replace(/(?<yil>[0-9]{4})-(?<ay>[0-9]{2})-(?<gun>[0-9]{2})/, "$<gun>/$<ay>/$<yil>");

console.log(a); // 28/11/2026
console.log(b); // 28/11/2026
```

{% hint style="warning" %}
JavaScript'te isimli grup referansı yalnızca `$<ad>` biçimindedir; `$ad` yazılırsa sabit metin olarak kalır. Java'da aynı iş için `${ad}` kullanılır; bu fark [Java'ya özel yapılar](../java/java-ozel-yapilar.md) sayfasında anlatılır.
{% endhint %}

Sabit `$` karakterini kopyalamak için `$$` yazılır; `$&` ise eşleşmenin tamamını verir:

```javascript
console.log("ABC".replace(/([A-Z]+)/, "$$1 sabit metin")); // "$1 sabit metin"
console.log("ABC".replace(/[A-Z]+/, "$&!")); // "ABC!"
```

#### 6. Sözdizimi incelikleri

| Durum                              | Doğru yazım                  |
| ---------------------------------- | ---------------------------- |
| Regex literali içinde `\1`         | `/\b(\w+)\s+\1\b/`           |
| Regex literali içinde `\k<ad>`     | `/\k<ad>/`                   |
| `.replace()` içinde numaralı grup  | `"$1"`                       |
| `.replace()` içinde isimli grup    | `"$<ad>"`                    |
| `.replace()` içinde sabit `$`      | `"$$"`                       |

Eşleşme nesnesinden grup değerlerini okumak için [JS metodları](../javascript-typescript/js-metodlar.md) ve [JS isimli gruplar](../javascript-typescript/js-named-gruplar.md) sayfalarına bakılabilir.

#### 7. Performans notu

Geri referans, motorun daha önce yakaladığı metni her adımda karşılaştırmasını gerektirir. Bu durum bazı optimizasyonların devre dışı kalmasına yol açabilir.

- `(\w+)\s+\1` gibi basit geri referanslar genellikle ucuzdur.
- `(a+)+\1` gibi iç içe tekrarlar backtracking maliyetini hızla artırır.
- Çok sayıda grup ve uzun metin birlikte geldiğinde `.test()` / `.match()` çağrıları dikkatle ölçülmelidir.

Detaylı risk değerlendirmesi [ReDoS](../ileri/redos.md) sayfasında bulunabilir.

{% hint style="success" %}
Kural: eşleşmeyi doğrulamak için geri referans, çıktıyı yeniden düzenlemek için `$1` / `$<ad>` kullanılır. Bu iki sözdizimini ayrı yönler olarak düşünmek çoğu hatayı önler.
{% endhint %}

#### Alıştırmalar
**1. `\b(\w+)\s+\1\b` ifadesi hangi girdiyle eşleşir?**

Seçenekler: `kelime farklı` / `kelime kelime` / `kelime`

<details>
<summary>Cevap</summary>

**`kelime kelime`.** `\1`, birinci grubun yakaladığı metnin aynısını yeniden eşleştirir.

</details>

**2. JavaScript'te isimlendirilmiş grup hangi yazımla tanımlanır?**

Seçenekler: `(?<ad>...)` / `(?P<ad>...)` / `(ad)`

<details>
<summary>Cevap</summary>

**`(?<ad>...)`.** JavaScript `(?P<ad>...)` sözdizimini desteklemez.

</details>

**3. `\k<sozcuk>` hangi bağlamda kullanılır?**

Seçenekler: Regex ifadesinin içinde / Yalnızca `.replace()` içinde / Yalnızca `.groups` içinde

<details>
<summary>Cevap</summary>

**Regex ifadesinin içinde.** Değiştirme tarafında bunun yerine `$<sozcuk>` yazılır.

</details>

**4. `/(?<yil>\d{4})-(?<ay>\d{2})/` ile `2026-11` eşleşirse `.replace("$<ay>/$<yil>")` sonucu nedir?**

Seçenekler: `2026/11` / `11/2026` / `$<ay>/$<yil>`

<details>
<summary>Cevap</summary>

**`11/2026`.** Değiştirme metnindeki grup adları yakalanan değerlerle değiştirilir.

</details>

**5. `\k<yil>` ile `$<yil>` arasındaki fark nedir?**

Seçenekler: İkisi aynıdır / `\k<yil>` regex içinde eşleştirir, `$<yil>` çıktıya kopyalar / `$<yil>` regex içinde eşleştirir

<details>
<summary>Cevap</summary>

**`\k<yil>` regex içinde eşleştirir, `$<yil>` çıktıya kopyalar.** İsim aynı olsa da bağlam farklıdır.

</details>

**6. `/(?:ab)\1/` ifadesi `abab` ile eşleşir mi?**

Seçenekler: Evet / Hayır, `(?:...)` grup yakalamadığı için `\1` başvuracak grup yok / Her durumda sözdizimi hatası

<details>
<summary>Cevap</summary>

**Hayır, `(?:...)` grup yakalamadığı için `\1` başvuracak grup yoktur.** Unicode (`u`) modunda bu kullanım geçersiz kaçış olarak sözdizimi hatasıdır.

</details>
