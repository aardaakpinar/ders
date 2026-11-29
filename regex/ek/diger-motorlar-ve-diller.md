# Diğer Motorlar ve Diller

Java ve JavaScript/TypeScript dışında kalan yaygın motorların farkları aşağıda özetlenir. Desenin taşınabilirliği, hedef motorun desteklediği yapılara bağlıdır; aynı ifade bir motorunda derlenip diğerinde reddedilebilir.

{% hint style="info" %}
Ortak çekirdek örnekleri JavaScript motoruna, Java bölümü `java.util.regex` motoruna göre yazılmıştır. Burada bu iki motor tekrar edilmez; farklı davranışlar ve motorlara özgü çıkış yolları gösterilir. Motor tablosu [Araçlar ve motor farkları](./araclar-ve-motor-farklari.md) sayfasındadır.
{% endhint %}

#### 1. Python `re`

Desenler genellikle raw string ile yazılır; böylece `\d` veya `\b` gibi kaçışlar Python String katmanında yutulmaz.

| Yapı | Python karşılığı |
| ---- | ---------------- |
| Tam eşleşme | `re.fullmatch(desen, metin)` |
| Metin içinde arama | `re.search(desen, metin)` |
| Tüm eşleşmeler | `re.findall()` / `re.finditer()` |
| İsimli grup | `(?P<ad>...)` |
| İsimli gruba geri başvuru | `(?P=ad)` |
| Okunabilir desen | `re.VERBOSE` |

```python
import re

pattern = re.compile(r"(?P<yil>\d{4})-(?P<ay>\d{2})")
m = pattern.fullmatch("2026-11")
print(m.group("yil"), m.group("ay"))  # 2026 11
```

{% hint style="info" %}
Python `re` içinde lookbehind sabit genişlikli olmalıdır; `(?<=ab)` kabul edilir, `(?<=a+)` reddedilir. Atomik grup `(?>...)` ve possessive quantifier `*+`, `++`, `?+`, `{m,n}+` Python 3.11 ile eklenmiştir. `\d`, `\w` ve `\s` varsayılan olarak Unicode kapsar; `re.ASCII` ile ASCII'ye indirgenir. `\p{...}` yerleşik `re`'de bulunmaz, üçüncü taraf `regex` paketinde bulunur.
{% endhint %}

#### 2. .NET

.NET motoru isimli grupları `(?<ad>...)` veya `(?'ad'...)` yazımıyla kurar; geri başvuru `\k<ad>` şeklindedir. Ayırt edici özelliği **balancing group** ve koşullu ifadelerdir.

```csharp
var desen = @"^[^<>]*(((?'Ac'<)[^<>]*)+((?'Kapat-Ac'>)[^<>]*)+)*(?(Ac)(?!))$";
var sonuc = Regex.Match("<abc><mno<xyz>>", desen);
Console.WriteLine(sonuc.Success);  // True
```

| Seçenek | Etkisi |
| ------- | ------ |
| `RegexOptions.RightToLeft` | Eşleşmeyi sağdan sola arar |
| `RegexOptions.IgnorePatternWhitespace` | Desendeki boşlukları yok sayar, yorum yazılmasını sağlar |
| `RegexOptions.NonBacktracking` | .NET 7+; geri izleme yerine doğrusal zamanlı eşleşme |
| `new Regex(desen, seçenek, TimeSpan)` | Uzun girdilerde çalışma süresini sınırlar |

Balancing group, bir açılış karakterini sayıp kapanışta bu sayıyı azaltır; `(?(Ac)(?!))` ise eşleşme sonunda açık grup kaldıysa başarısızlık üretir. Bu yapı iç içe ayraç veya etiket kontrolünde kullanılır.

#### 3. RE2 ve Go `regexp`

RE2 geri izleme yapmaz; karşılığında backreference ve lookaround desteklemez. Bu sınırlama öngörülebilir çalışma süresi sağlar. Go'nun standart `regexp` paketi RE2 sözdizimini kullanır.

```go
re := regexp.MustCompile(`\p{L}+`)
fmt.Println(re.FindString("abc 123")) // abc
```

- `(?<=@)\w+` veya `\1` gibi yapılar derlenmez; koşulu eşleşme sonrası kodla kontrol etmek gerekir.
- Varsayılan eşleşme **leftmost-first**'tir; `regexp.CompilePOSIX` en uzun eşleşmeyi (leftmost-longest) seçer.
- Unicode sınıfları `\p{L}` biçiminde desteklenir.
- Go'da isimli grup `(?P<ad>...)` yazılır.

#### 4. PCRE2

PCRE2, Perl uyumlu geri izlemeli bir motordur; PHP `preg_*` fonksiyonları, R, nginx ve birçok editör bu motoru kullanır. Java ve JavaScript'te olmayan bazı kaçış kapıları sunar.

| Yapı | Anlamı |
| ---- | ------ |
| `(?R)`, `(?1)` | Tüm desenin veya 1. grubun tekrar çağrısı |
| `(?>...)` | Atomik grup; geri izlemeyi engeller |
| `a++` | Possessive quantifier; tükettiği karakteri geri bırakmaz |
| `(*SKIP)(*F)` | Eşleşen parçayı dışlayıp aramaya devam eder |
| `\K` | Eşleşme başlangıcını sıfırlar; öncesi sonuçta görünmez |
| `\p{L}`, `(*UTF)` | Unicode özellik sınıfları ve UTF modu |

Geri izleme riski burada da vardır; `pcre2_set_match_limit`, `pcre2_set_depth_limit` ve JIT yığın sınırı ile sınırlandırma yapılır. Ayrıntı [ReDoS](../ileri/redos.md) sayfasındadır.

#### 5. Rust `regex`

Rust'ın `regex` crate'i hız ve doğrusal çalışma süresi için lookaround ve backreference'ları bilinçli olarak desteklemez. Unicode özellik sınıfları varsayılan olarak açıktır.

```rust
let re = regex::Regex::new(r"^\d{4}-\d{2}$").unwrap();
assert!(re.is_match("2026-11"));
```

Lookaround veya backreference gerekiyorsa `fancy-regex` gibi bir krate geçilebilir; bu durumda doğrusal zaman garantisi kaybolur.

#### 6. Kısa karşılaştırma

| Motor | Geri izleme | Backreference | Lookaround | Ayırt edici özellik |
| ----- | ----------- | ------------- | ---------- | ------------------- |
| Python `re` | Var | Var | Sabit genişlik lookbehind | 3.11+ atomik grup ve possessive quantifier |
| .NET | Var | Var | Var | Balancing group, `RightToLeft`, `NonBacktracking` |
| RE2 / Go | Yok | Yok | Yok | Doğrusal zaman, POSIX modunda en uzun eşleşme |
| PCRE2 | Var | Var | Var | Recursion, backtracking kontrolü, JIT |
| Rust `regex` | Yok | Yok | Yok | Doğrusal zaman, Unicode varsayılan |

{% hint style="warning" %}
Tablo motorların varsayılan davranışını özetler; sürüm ve derleme seçenekleri sonucu değiştirebilir. Bir desenin taşınabilir olduğunu söylemek için hedef motor üzerinde test yapılmalı, regex101 gibi araçlarda doğru flavor seçilmelidir.
{% endhint %}

#### Alıştırmalar
##### 1. Soru

Go `regexp` içinde `(?<=@)\w+` neden derlenmez?

<details>
<summary>Cevap</summary>

RE2 tabanlı motor lookaround desteklemez. `@` karakterini bir gruba alıp eşleşme sonrası kodla kontrol etmek gerekir.

</details>

##### 2. Soru

`a++` Python 3.10'da neden hata verir?

<details>
<summary>Cevap</summary>

Possessive quantifier desteği Python 3.11'de eklendi. 3.10'da bu yazım geçersizdir; eşdeğer davranış için motorun desteklediği başka bir yapı veya kod tarafı kontrol kullanılır.

</details>

##### 3. Soru

.NET balancing group hangi problemi çözer?

<details>
<summary>Cevap</summary>

İç içe açılış/kapanış karakterlerinin dengeli olup olmadığını kontrol eder. Açılışta grup sayacı artar, kapanışta azalır; sonda açık grup kalırsa koşullu ifade eşleşmeyi başarısız kılar.

</details>

##### 4. Soru

Aynı desen regex101'in JavaScript flavor'ında çalışıp PCRE2'de farklı sonuç verebilir mi?

<details>
<summary>Cevap</summary>

Evet. Lookbehind genişliği, `\p{...}` kapsamı, geri izleme ve eşleşme seçimi motorlara göre değişir. Sonuç yalnızca hedef motor üzerinde doğrulanabilir.

</details>
