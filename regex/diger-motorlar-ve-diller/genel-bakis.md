# Diğer motorlar ve diller

Java ve JavaScript/TypeScript dışında kalan yaygın motorlar aşağıdaki sayfalarda ayrı ayrı anlatılır. Desenin taşınabilirliği, hedef motorun desteklediği yapılara bağlıdır; aynı ifade bir motorunda derlenip diğerinde reddedilebilir.

{% hint style="info" %}
Ortak çekirdek örnekleri JavaScript motoruna, Java bölümü `java.util.regex` motoruna göre yazılmıştır. Burada bu iki motor tekrar edilmez; farklı davranışlar ve motorlara özgü çıkış yolları gösterilir. Motor tablosu [Araçlar ve motor farkları](../ek/araclar-ve-motor-farklari.md) sayfasındadır.
{% endhint %}

#### 1. Sayfalar

- [Python `re`](python-re.md) — raw string, `(?P<ad>...)` ve `(?P=ad)`, sabit genişlikli lookbehind
- [.NET Regex](dotnet-regex.md) — balancing group, koşullu ifadeler, `NonBacktracking`
- [RE2 ve Go `regexp`](re2-ve-go.md) — geri izlemesiz, doğrusal zaman, POSIX modu
- [PCRE2](pcre2.md) — recursion, atomik grup, backtracking kontrolü
- [Rust `regex`](rust-regex.md) — doğrusal zaman garantisi, Unicode sınıfları varsayılan açık

#### 2. Kısa karşılaştırma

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

Aynı desen regex101'in JavaScript flavor'ında çalışıp PCRE2'de farklı sonuç verebilir mi?

<details>
<summary>Cevap</summary>

Evet. Lookbehind genişliği, `\p{...}` kapsamı, geri izleme ve eşleşme seçimi motorlara göre değişir. Sonuç yalnızca hedef motor üzerinde doğrulanabilir.

</details>
