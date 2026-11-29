# Dinamik Pattern ve RegExp Oluşturma

Regex literal'i (`/desen/bayraklar`) yazım anında bellidir. Kullanıcı girdisi, yapılandırma dosyası veya bir değişken desenin parçası olacaksa `RegExp` yapıcısını kullanırız.

{% hint style="info" %}
Java'da karşılığı `Pattern.compile()`, güvenli literal arama için `Pattern.quote()` ve `Matcher.quoteReplacement()`dır; bkz. [Java'ya özgü yapılar](../java/java-ozel-yapilar.md) ve [Java'da escaping](../java/java-escaping.md).
{% endhint %}

#### 1. Literal vs. yapıcı

```javascript
const sabit = /\d{4}-\d{2}-\d{2}/g;
const aynisi = new RegExp("\\d{4}-\\d{2}-\\d{2}", "g");

console.log(sabit.source === aynisi.source); // true
console.log(sabit.flags);                    // "g"
```

Yapıcıda desen bir **string** olduğu için ters eğik çizgi iki kez yazılır: motorun görmesini istediğimiz `\d` için kaynakta `"\\d"`. Literalde tek yazılır.

Karmaşık desenlerde `String.raw` çift kaçışı azaltır:

```javascript
const desen = String.raw`\d{4}-\d{2}-\d{2}`;
const re = new RegExp(desen, "g");
console.log(re.test("2026-11-29")); // true
```

#### 2. Bayrakları değişken olarak geçirmek

```javascript
function olustur(desen, bayraklar = "") {
  return new RegExp(desen, bayraklar);
}

const re = olustur("kelime", "gi");
console.log(re.test("KELİME")); // true
```

Geçersiz bayrak `SyntaxError` fırlatır. Kullanıcıdan gelen bayrakları doğrudan geçirmek yerine beyaz liste kullanmak güvenlidir:

```javascript
const IZINLI = "gimsuy";

function guvenliRegExp(desen, bayraklar = "") {
  const izinli = [...bayraklar].every((b) => IZINLI.includes(b));
  if (!izinli) throw new Error("Geçersiz regex bayrağı");
  return new RegExp(desen, bayraklar);
}
```

#### 3. Kullanıcı girdisini literal aramak

Kullanıcıdan gelen bir metni desen olarak kullanmak çoğu zaman hatadır: `example.com` içindeki nokta "herhangi bir karakter" anlamına gelir.

```javascript
const girdi = "example.com";
const yanlis = new RegExp(girdi);
console.log(yanlis.test("exampleXcom")); // true — istenmeyen eşleşme
```

Kaçış gerektiren karakterler: `. * + ? ^ $ { } ( ) | [ ] \`.

```javascript
function escapeRegExp(metin) {
  return metin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const sabitParca = escapeRegExp("example.com");
const re = new RegExp(sabitParca);
console.log(re.test("exampleXcom")); // false
console.log(re.test("example.com")); // true
```

{% hint style="danger" %}
`RegExp.escape()` yardımcı fonksiyonu yeni ECMAScript tekliflerindedir ve her ortamda bulunmaz. Yukarıdaki küçük fonksiyon taşınabilir çözümdür. Kullanıcı girdisinden desen üretirken [ReDoS](../ileri/redos.md) riskini de göz önünde bulundurmak gerekir.
{% endhint %}

#### 4. `lastIndex` tuzağı

`g` veya `y` bayraklı bir regex nesnesi `test()`/`exec()` çağrıları arasında durum saklar:

```javascript
const re = new RegExp("\\d+", "g");
console.log(re.test("abc123")); // true
console.log(re.test("abc123")); // false
```

Dinamik regex oluştururken her çağrıda yeni nesne üretmek bu sorunu ortadan kaldırır:

```javascript
function rakamVarMi(metin) {
  return new RegExp("\\d+").test(metin);
}

console.log(rakamVarMi("abc123")); // true
console.log(rakamVarMi("abc123")); // true
```

Aynı nesneyi saklamak istenirse `re.lastIndex = 0` ile sıfırlanabilir; ancak eşzamanlı çağrılarda yeni nesne daha güvenlidir. Ayrıntı için [Flag'ler](./js-flagler.md) sayfasına bakılabilir.

#### 5. Parametreli arama örneği

```javascript
const kayitlar = [
  "2026-11-29 ERROR auth",
  "2026-11-29 INFO db",
  "2026-11-28 WARN disk",
];

function seviyeyeGoreBul(seviye) {
  const re = new RegExp(`^\\d{4}-\\d{2}-\\d{2}\\s+${escapeRegExp(seviye)}\\b`);
  return kayitlar.filter((satir) => re.test(satir));
}

console.log(seviyeyeGoreBul("ERROR"));
// ["2026-11-29 ERROR auth"]
```

Burada yalnızca `seviye` değişkendir; desenin geri kalanı sabittir. Kullanıcı girdisi `escapeRegExp()` ile kaçışlanır.

#### 6. TypeScript tarafı

```typescript
function regexOlustur(desen: string, bayraklar: string = ""): RegExp {
  if (!/^[gimsuy]*$/.test(bayraklar)) {
    throw new Error("Geçersiz bayrak");
  }
  return new RegExp(desen, bayraklar);
}

const bulunan: RegExpExecArray | null = regexOlustur("\\d+", "g").exec("abc123");
console.log(bulunan?.[0]); // "123"
```

`RegExpExecArray`, eşleşme dizisinin `index`, `input` ve `groups` alanlarını da taşır tip olarak. `groups` her zaman mevcut olmadığı için optional chaining (`?.`) kullanılır.

{% hint style="info" %}
`v` bayrağı (unicodeSets) yeni motorlarda `u` modunun yerine geçebilir; karakter sınıflarında küme işlemlerini destekler. Bu kursun örnekleri `u` ile çalışır; `v` desteği hedef ortama göre ayrıca kontrol edilmelidir.
{% endhint %}

#### Alıştırmalar
**1. `new RegExp("\\d+")` ile `/\d+/` aynı deseni mi üretir?**

Seçenekler: Evet / Hayır, yapıcıda `\\\\d+` gerekir / Hayır, yapıcı anchors ekler

<details>
<summary>Cevap</summary>

**Evet.** JavaScript kaynak kodunda `"\\d+"` string'i motorna `\d+` olarak iletilir. Literalde tek ters eğik çizgi yazılır.

</details>

**2. Kullanıcıdan gelen `a+b` metnini literal aramak için ne yapılır?**

Seçenekler: `new RegExp(a+b)` / `new RegExp(escapeRegExp("a+b"))` / `RegExp.escape("a+b")` (her yerde)

<details>
<summary>Cevap</summary>

**`new RegExp(escapeRegExp("a+b"))`.** `+` operatör gibi davranır; kaçışlanmalıdır. `RegExp.escape` her ortamda bulunmadığı için taşınabilir çözüm küçük `escapeRegExp()` fonksiyonudur.

</details>

**3. `g` bayraklı bir regex ile üst üste `test()` çağrıları neden farklı sonuç verir?**

Seçenekler: `lastIndex` ilerler / `g` bayrağı yasaktır / `test()` grupları sıfırlar

<details>
<summary>Cevap</summary>

**`lastIndex` ilerler.** Her çağrı kaldığı konumdan devam eder. Yeni regex oluşturmak veya `lastIndex = 0` atamak çözümdür.

</details>
