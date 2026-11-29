# .NET Regex

.NET motoru isimli grupları `(?<ad>...)` veya `(?'ad'...)` yazımıyla kurar; geri başvuru `\k<ad>` şeklindedir. Ayırt edici özelliği **balancing group** ve koşullu ifadelerdir.

#### 1. Temel kullanım

```csharp
var desen = @"(?<yil>\d{4})-(?<ay>\d{2})";
var m = Regex.Match("2026-11", desen);
Console.WriteLine(m.Groups["yil"].Value);  // 2026
```

`Regex.Match()` metin içinde arar; tam eşleşme için desen `^...$` ile çevrelenir veya `RegexOptions` ile başka bir davranış seçilir.

#### 2. Balancing group ve koşullar

Balancing group bir açılış karakterini sayar, kapanışta bu sayıyı azaltır. `(?'Kapat-Ac'>)` yazımı `Ac` grubunun son yakalamasını siler.

```csharp
var desen = @"^[^<>]*(((?'Ac'<)[^<>]*)+((?'Kapat-Ac'>)[^<>]*)+)*(?(Ac)(?!))$";
Console.WriteLine(Regex.Match("<abc><mno<xyz>>", desen).Success);  // True
Console.WriteLine(Regex.Match("<abc<mno>", desen).Success);      // False
```

`(?(Ac)(?!))` koşulu, sonda açık `Ac` grubu kaldıysa eşleşmeyi başarısız kılar. Bu yapı iç içe ayraç veya etiket kontrolünde kullanılır.

#### 3. Seçenekler

| Seçenek | Etkisi |
| ------- | ------ |
| `RegexOptions.RightToLeft` | Eşleşmeyi sağdan sola arar |
| `RegexOptions.IgnorePatternWhitespace` | Desendeki boşlukları yok sayar, yorum yazılmasını sağlar |
| `RegexOptions.NonBacktracking` | .NET 7+; geri izleme yerine doğrusal zamanlı eşleşme |
| `new Regex(desen, seçenek, TimeSpan)` | Uzun girdilerde çalışma süresini sınırlar |

{% hint style="info" %}
`NonBacktracking` seçeneği backreference ve lookaround gibi yapıları desteklemez. Bu seçenek açıkken derlenmeyen desenler, geri izlemeli modda çalışır.
{% endhint %}

#### 4. Unicode ve diğer yapılar

`\p{L}` gibi Unicode özellik sınıfları desteklenir. İsimli grup ve geri başvuru yazımları PCRE2 ile benzerdir; balancing group ve `RightToLeft` ise .NET'e özgüdür.

#### Alıştırmalar
##### 1. Soru

`(?'Kapat-Ac'>)` ne yapar?

<details>
<summary>Cevap</summary>

`>` karakterini eşleştirir ve `Ac` grubunun en son yakalamasını siler. Böylece açılan her `<` için bir kapanış `>` sayılır.

</details>

##### 2. Soru

`(?(Ac)(?!))` neden eklendi?

<details>
<summary>Cevap</summary>

Koşullu ifadedir. Eşleşme sonunda hâlâ açık `Ac` grubu varsa `(?!)` ile başarısızlık üretir; dengesiz girdiyi reddeder.

</details>

##### 3. Soru

`RegexOptions.NonBacktracking` hangi durumda tercih edilir?

<details>
<summary>Cevap</summary>

Kötü yazılmış bir desenin üstel zaman tüketme riski varsa ve backreference/lookaround gibi yapılara ihtiyaç yoksa tercih edilir. Çalışma süresi öngörülebilir hâle gelir.

</details>
