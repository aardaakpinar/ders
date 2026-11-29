# Java'ya Özel Yapılar

Java regex motorunda mutlak anchor'lar (`\A`, `\Z`, `\z`) ve possessive quantifier'lar (`*+`, `++`, `?+`, `{n,m}+`) bulunur. Ortak kurallar [Anchors](../baslangic/anchors.md) ve [Greedy ve Lazy Quantifier'lar](../orta/greedy-ve-lazy.md) sayfalarındadır.

{% hint style="info" %}
Buradaki örnekler doğrudan Java API'sini kullanır; `Pattern`, `Matcher`, `find()` ve `matches()` yalnızca bu tür Java sayfalarında görünür.
{% endhint %}

#### 1. Mutlak anchor'lar: `\A`, `\Z` ve `\z`

`^` ve `$` konum kontrolleridir. `Pattern.MULTILINE` kullanıldığında satır başlarına ve satır sonlarına da eşleşebilirler. Metnin tamamına bağlı kalmak için Java'da üç mutlak anchor bulunur.

| Anchor | Anlamı                                                  |
| ------ | ------------------------------------------------------- |
| `\A`   | Metnin mutlak başlangıcı                                |
| `\Z`   | Metnin sonu; varsa son satır sonu karakterinden önce    |
| `\z`   | Metnin mutlak bitişi                                    |

```java
import java.util.regex.Pattern;

String metin = "abc" + System.lineSeparator();

System.out.println(Pattern.compile("^abc$").matcher(metin).find());     // true
System.out.println(Pattern.compile("\\Aabc\\Z").matcher(metin).find()); // true
System.out.println(Pattern.compile("\\Aabc\\z").matcher(metin).find()); // false
```

`\Z` sondaki satır sonu karakterinden önce eşleşir. `\z` ise karakterden sonra, gerçek bitiş konumunda eşleşir. Bu yüzden `\Aabc\z` yukarıdaki metni eşleştirmez.

`^` ve `$` çok satırlı modda her satır için çalışır; mutlak anchor'lar moddan etkilenmez.

```java
String metin = "ilk" + System.lineSeparator()
        + "satır" + System.lineSeparator();

System.out.println(Pattern.compile("^satır$", Pattern.MULTILINE)
        .matcher(metin).find());                        // true
System.out.println(Pattern.compile("\\Asatır\\z", Pattern.MULTILINE)
        .matcher(metin).find());                        // false
```

{% hint style="warning" %}
Son satır sonu karakterini kabul edip etmemek önemliyse `$` yerine `\Z` veya `\z` kullanılmalıdır.
{% endhint %}

#### 2. Possessive quantifier'lar

Possessive quantifier greedy gibi mümkün olduğunca fazla karakter tüketir. Farkı şudur: tükettiği karakterleri **geri bırakmaz**. Bu nedenle quantifier içinde backtracking olmaz.

| Greedy  | Possessive |
| ------- | ---------- |
| `*`     | `*+`       |
| `+`     | `++`       |
| `?`     | `?+`       |
| `{n,m}` | `{n,m}+`   |

```java
System.out.println("aaaa".matches("a+a"));      // true
System.out.println("aaaa".matches("a++a"));     // false
System.out.println("aa".matches("a?+a"));       // true
System.out.println("a".matches("a?+a"));        // false
System.out.println("aaaa".matches("a{2,4}a"));  // true
System.out.println("aaaa".matches("a{2,4}+a")); // false
```

`a+` dört `a` karakterini tüketip son `a` için birini geri bırakır. `a++` geri bırakmadığı için sonda `a` kalmaz ve eşleşme başarısız olur. `{2,4}+` aynı şekilde maksimum tekrarla devam eder.

{% hint style="info" %}
Possessive quantifier gereksiz geri izlemeyi azaltabilir. Ancak eşleşme davranışını değiştirdiği için yalnızca sonucun doğruluğundan emin olunduğunda kullanılmalıdır.
{% endhint %}

#### 3. Adlandırılmış grup ve backreference

Java'da bir grup `(?<ad>...)` sözdizimiyle adlandırılır. Regex içinde aynı grubu `\k<ad>` ile yeniden eşleştirebilirsin.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

Pattern pattern = Pattern.compile("(?<kullanici>[a-z]+)@(?<alan>[a-z]+)");
Matcher matcher = pattern.matcher("ali@example");

if (matcher.find()) {
    System.out.println(matcher.group("kullanici")); // ali
    System.out.println(matcher.group("alan"));      // example
}

System.out.println(Pattern.compile("(?<kelime>[a-z]+)\\s+\\k<kelime>")
        .matcher("java java").find());              // true
```

Değiştirme (replacement) tarafında `$1` birinci grubu, `${ad}` ise adlandırılmış grubu temsil eder:

```java
String sonuc = pattern.matcher("ali@example")
        .replaceAll("${kullanici} [$1]");

System.out.println(sonuc); // ali [ali]
```

Replacement metni kullanıcıdan veya bir değişkenden geliyorsa `$` ve `\` karakterleri grup referansı olarak yorumlanabilir. `Matcher.quoteReplacement()` bu karakterleri literal metin olarak korur:

```java
String sabit = "$1";

System.out.println(pattern.matcher("ali@example")
        .replaceAll(Matcher.quoteReplacement(sabit))); // $1
```

{% hint style="warning" %}
`quoteReplacement()` kullanılmazsa yukarıdaki `$1` birinci grubun değeriyle değiştirilir.
{% endhint %}
