# İsimli Gruplar (JavaScript/TypeScript)

Numaralı gruplar (`$1`, `\1`) kısa ifadelerde yeterlidir; ama bir regex büyüdüğünde "2. grup neydi?" sorusunu hatırlamak zorlaşır. İsimli gruplar, yakalanan parçaya anlamlı bir ad verir ve kodu okunabilir hâle getirir.

{% hint style="info" %}
İsimli grup sözdizimi Java ve JavaScript'te benzerdir: `(?<ad>...)`. Farklar değiştirme tarafındadır: JavaScript `$<ad>`, Java `${ad}` kullanır. Java ayrıntısı için [Java'ya özgü yapılar](../java/java-ozel-yapilar.md) sayfasına bakılabilir.
{% endhint %}

#### 1. Tanımlama ve okuma

```javascript
const re = /(?<yil>\d{4})-(?<ay>\d{2})-(?<gun>\d{2})/;
const eslesme = re.exec("2026-11-29");

console.log(eslesme[0]);            // "2026-11-29"
console.log(eslesme[1]);            // "2026" (numaralı erişim hâlâ çalışır)
console.log(eslesme.groups.yil);    // "2026"
console.log(eslesme.groups.ay);     // "11"
console.log(eslesme.groups.gun);    // "29"
```

`groups` nesnesi eşleşme yoksa `undefined` olur; bu yüzden sonuç kontrol edilmeden `.groups.yil` erişimi hata verebilir.

```javascript
const eslesme = /(?<kod>\d+)/.exec("abc");
console.log(eslesme); // null
// eslesme.groups.kod -> TypeError
```

İsimler JavaScript tanımlayıcı kurallarına uyar: harf veya `_` ile başlar, harf/rakam/`_` içerir. `?<1yil>` geçersizdir.

#### 2. Pattern içinde geri referans: `\k<ad>`

Aynı isimli grubun yakaladığı metni regex'in içinde yeniden eşleştirmek için `\k<ad>` kullanılır.

```javascript
const tekrar = /\b(?<kelime>\w+)\s+\k<kelime>\b/;

console.log(tekrar.test("kelime kelime")); // true
console.log(tekrar.test("kelime farklı")); // false
```

Numaralı karşılığı `\1` idi; ikisi birlikte de kullanılabilir:

```javascript
const re = /(?<iki>\d{2})-\k<iki>/;
console.log(re.test("42-42")); // true
console.log(re.test("42-43")); // false
```

#### 3. Değiştirmede kullanım: `$<ad>`

`String.prototype.replace()` içinde isimli grup `$<ad>` ile yazılır. Bu, Java'daki `${ad}` yazımından farklıdır.

```javascript
const tarih = "2026-11-29".replace(
  /(?<yil>\d{4})-(?<ay>\d{2})-(?<gun>\d{2})/,
  "$<gun>/$<ay>/$<yil>"
);
console.log(tarih); // "29/11/2026"
```

Fonksiyonel değiştirmede gruplar son argüman olarak gelir:

```javascript
const sonuc = "ahmet yılmaz".replace(
  /(?<ad>\w+)\s+(?<soyad>\w+)/,
  (eslesme, ad, soyad, offset, input, groups) =>
    `${groups.soyad.toUpperCase()}, ${groups.ad}`
);
console.log(sonuc); // "YILMAZ, ahmet"
```

{% hint style="warning" %}
Değiştirme dizisindeki `$` karakterleri özel anlam taşır (`$&`, `$1`, `$<ad>`, `$$`). Kullanıcıdan gelen sabit metni değiştirme dizisi olarak vermek yerine `( ) => kullaniciMetni` fonksiyonunu kullanmak daha güvenlidir. Bkz. [RegExp ve String metotları](./js-metodlar.md).
{% endhint %}

#### 4. Log satırını ayrıştırma

```javascript
const satir = "2026-11-29T10:15:00Z ERROR auth - oturum açılamadı";
const re = /^(?<zaman>\S+)\s+(?<seviye>[A-Z]+)\s+(?<kaynak>[\w.$-]+)\s+-\s+(?<mesaj>.*)$/;
const eslesme = re.exec(satir);

console.log(eslesme?.groups);
// {
//   zaman: "2026-11-29T10:15:00Z",
//   seviye: "ERROR",
//   kaynak: "auth",
//   mesaj: "oturum açılamadı"
// }
```

Birden fazla satırı işlemek için `g` bayrağı ve `matchAll()` birlikte kullanılır:

```javascript
const satirlar = ["INFO db - ok", "WARN disk - doluluk %90"];
const re = /^(?<seviye>[A-Z]+)\s+(?<kaynak>\w+)\s+-\s+(?<mesaj>.*)$/gm;

for (const e of satirlar.join("\n").matchAll(re)) {
  console.log(e.groups.seviye, e.groups.mesaj);
}
```

#### 5. TypeScript tarafı

TypeScript, `groups` alanını `Record<string, string> | undefined` olarak tipler. Hangi anahtarların bulunacağını derleyici bilemez; bu yüzden daraltma (type narrowing) gerekir.

```typescript
interface TarihGruplari {
  yil: string;
  ay: string;
  gun: string;
}

function tarihiAyristir(girdi: string): TarihGruplari {
  const eslesme = /^(?<yil>\d{4})-(?<ay>\d{2})-(?<gun>\d{2})$/.exec(girdi);
  const gruplar = eslesme?.groups as TarihGruplari | undefined;

  if (!gruplar) {
    throw new Error("Geçersiz tarih biçimi");
  }
  return gruplar;
}

console.log(tarihiAyristir("2026-11-29").gun); // "29"
```

Regex'i bir değişkende saklıyorsan tip açıkça `RegExp` olarak yazılabilir:

```typescript
const DESEN: RegExp = /(?<kod>[A-Z]{3}-\d{4})/g;
```

#### 6. Karşılaştırma tablosu

| İşlem | JavaScript | Java |
| ----- | ---------- | ---- |
| İsimli grup tanımla | `(?<ad>...)` | `(?<ad>...)` |
| Pattern içinde geri referans | `\k<ad>` | `\k<ad>` |
| Değiştirmede isimli grup | `$<ad>` | `${ad}` |
| Eşleşmeden oku | `eslesme.groups.ad` | `matcher.group("ad")` |

#### Alıştırmalar
**1. `/(?<ad>\w+)/.exec("ahmet").groups.ad` değeri nedir?**

Seçenekler: `"ahmet"` / `undefined` / `TypeError`

<details>
<summary>Cevap</summary>

**`"ahmet"`.** Eşleşme başarılı olduğunda `groups` nesnesi isimli grupları içerir.

</details>

**2. JavaScript'te isimli grubu değiştirme dizisinde nasıl yazırız?**

Seçenekler: `${ad}` / `$<ad>` / `\k<ad>`

<details>
<summary>Cevap</summary>

**`$<ad>`.** `${ad}` Java sözdizimidir; `\k<ad>` ise pattern tarafındaki geri referanstır.

</details>

**3. Eşleşme yoksa `eslesme.groups` ne olur?**

Seçenekler: `{}` / `null` / `eslesme` zaten `null` olduğu için erişim hata verir

<details>
<summary>Cevap</summary>

**`eslesme` zaten `null` olur.** `exec()` eşleşme bulamazsa `null` döndürür; `groups` nesnesine ulaşmak için önce eşleşme kontrolü yapılmalıdır.

</details>
