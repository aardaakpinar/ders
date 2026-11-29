# Java'da Pratik Regex Kullanımı

`Pattern.compile()` ile derlenen bir regex `matcher()` ile girdiye uygulanır; `find()`, `group()` ve `replaceAll()` günlük kullanımın temel metotlarıdır. Örnekler derlenebilir tutulmuştur.

{% hint style="info" %}
Bu sayfa API kullanımına odaklanır. `Pattern` ve `Matcher` nesnelerinin bellek modeli, immutability ve thread safety ayrıntıları için [Java Pattern ve Matcher](./java-pattern-ve-matcher.md) sayfasına bakılabilir.
{% endhint %}

#### 1. Temel Akış: `Pattern.compile` ve `matcher`

Java'da regex kullanımı genellikle iki adımdan oluşur: ifade derlenir, sonra bir girdi üzerinde çalıştırılır.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class TemelAkis {
    public static void main(String[] args) {
        Pattern pattern = Pattern.compile("[a-z]+");
        Matcher matcher = pattern.matcher("abc123");

        System.out.println(matcher.find());   // true
        System.out.println(matcher.group());  // abc
    }
}
```

`Pattern.compile(...)` pahalı bir derleme adımıdır; aynı ifade tekrar kullanılacaksa sonucu saklamak doğru yaklaşımdır.

#### 2. `matches()`, `find()` ve `lookingAt()`

Bu üç metot sık karıştırılır; çünkü hepsi eşleşme arar ama farklı sorular sorar.

| Metot | Soru | Örnek regex | Girdi | Sonuç |
| --- | --- | --- | --- | --- |
| `matches()` | Tüm girdi bu kalıba uyuyor mu? | `\d+` | `123` | `true` |
| `matches()` | Tüm girdi bu kalıba uyuyor mu? | `\d+` | `abc123` | `false` |
| `find()` | Girdinin herhangi bir yerinde eşleşme var mı? | `\d+` | `abc123xyz` | `true` (`123`) |
| `lookingAt()` | Girdi bu kalıpla başlıyor mu? | `\d+` | `123abc` | `true` |
| `lookingAt()` | Girdi bu kalıpla başlıyor mu? | `\d+` | `abc123` | `false` |

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class EslesmeMetotlari {
    public static void main(String[] args) {
        Pattern digits = Pattern.compile("\\d+");

        Matcher m1 = digits.matcher("123");
        System.out.println(m1.matches());    // true

        Matcher m2 = digits.matcher("abc123xyz");
        System.out.println(m2.find());       // true
        System.out.println(m2.group());      // 123

        Matcher m3 = digits.matcher("123abc");
        System.out.println(m3.lookingAt());  // true

        Matcher m4 = digits.matcher("abc123");
        System.out.println(m4.lookingAt());  // false
    }
}
```

{% hint style="warning" %}
Tüm formatı doğrularken `find()` kullanmak yaygın bir hatadır. `find()` girdinin içinde bir parçayı bulması yeterli sayar; tam doğrulama için `matches()` veya açıkça `^...$` sınırları kullanılmalıdır.
{% endhint %}

#### 3. Gruplar: `group()`, `group(1)` ve İsimli Gruplar

Yakalama grupları, eşleşmenin belirli parçalarını ayrı ayrı okumayı sağlar.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class GrupOrnekleri {
    public static void main(String[] args) {
        Pattern datePattern = Pattern.compile("(\\d{4})-(\\d{2})-(\\d{2})");
        Matcher matcher = datePattern.matcher("Tarih: 2026-11-29");

        if (matcher.find()) {
            System.out.println(matcher.group());   // 2026-11-29
            System.out.println(matcher.group(1));  // 2026
            System.out.println(matcher.group(2));  // 11
            System.out.println(matcher.group(3));  // 29
        }

        Pattern named = Pattern.compile("(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})");
        Matcher namedMatcher = named.matcher("2026-11-29");

        if (namedMatcher.matches()) {
            System.out.println(namedMatcher.group("year"));   // 2026
            System.out.println(namedMatcher.group("month"));  // 11
            System.out.println(namedMatcher.group("day"));    // 29
        }
    }
}
```

| Çağrı | Anlamı |
| --- | --- |
| `group()` veya `group(0)` | Tüm eşleşme |
| `group(1)` | 1 numaralı yakalama grubu |
| `group("name")` | İsimli yakalama grubu |

{% hint style="info" %}
`group(...)` çağrısı, başarılı bir `matches()`, `find()` veya `lookingAt()` sonrasında yapılmalıdır. Başarılı eşleşme yokken grup okumaya çalışmak `IllegalStateException` üretir.
{% endhint %}

#### 4. `start()`, `end()` ve `find()` Döngüsü

`find()` her çağrıldığında bir sonraki eşleşmeye ilerler. `start()` eşleşmenin başladığı indeksi, `end()` ise bitişin bir sonrasını (exclusive) verir.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class FindDongusu {
    public static void main(String[] args) {
        Pattern pattern = Pattern.compile("\\d+");
        Matcher matcher = pattern.matcher("abc123def456ghi789");

        while (matcher.find()) {
            System.out.printf("%s [%d,%d)%n",
                    matcher.group(),
                    matcher.start(),
                    matcher.end());
        }
    }
}
```

Beklenen çıktı:

```text
123 [3,6)
456 [9,12)
789 [15,18)
```

Bu davranış, `Matcher` nesnesinin neden durum tutan (stateful) bir nesne olduğunu da açıklar: her `find()` çağrısı arama konumunu ileri taşır.

#### 5. Java 9+ `results()` ile Stream Kullanımı

Java 9 ile gelen `results()`, `find()` döngüsünü `Stream<MatchResult>` olarak yazmayı sağlar.

```java
import java.util.List;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public class ResultsOrnegi {
    public static void main(String[] args) {
        Pattern pattern = Pattern.compile("\\d+");
        String input = "abc123def456ghi789";

        List<String> numbers = pattern.matcher(input)
                .results()
                .map(MatchResult::group)
                .collect(Collectors.toList());

        System.out.println(numbers); // [123, 456, 789]
    }
}
```

{% hint style="info" %}
`results()` Java 9 ve sonrasında bulunur. Daha eski bir Java sürümü hedefleniyorsa klasik `while (matcher.find())` döngüsü tercih edilmelidir.
{% endhint %}

#### 6. Değiştirme: `replaceAll`, `$1`, `${name}` ve `quoteReplacement`

`Matcher.replaceAll` bulunan eşleşmeleri yeni metinle değiştirir. Değiştirme metninde yakalama gruplarına `$1` veya `${name}` ile başvurulabilir.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class ReplaceOrnegi {
    public static void main(String[] args) {
        Pattern date = Pattern.compile("(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})");
        Matcher matcher = date.matcher("Tarih: 2026-11-29");

        String isoToTr = matcher.replaceAll("${day}.${month}.${year}");
        System.out.println(isoToTr); // Tarih: 29.11.2026

        Pattern word = Pattern.compile("(\\w+)");
        String numbered = word.matcher("elma armut").replaceAll("[$1]");
        System.out.println(numbered); // [elma] [armut]
    }
}
```

Değiştirme metni kullanıcıdan geliyorsa veya içinde `$` ve `\` karakterleri bulunabiliyorsa `Matcher.quoteReplacement` kullanılmalıdır.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class QuoteReplacementOrnegi {
    public static void main(String[] args) {
        String input = "Fiyat: 100";
        String replacement = "$1.00";

        String safe = Pattern.compile("\\d+")
                .matcher(input)
                .replaceAll(Matcher.quoteReplacement(replacement));

        System.out.println(safe); // Fiyat: $1.00
    }
}
```

{% hint style="warning" %}
`replaceAll` içindeki ikinci parametre düz metin gibi görünse de `$` ve `\` karakterleri özel anlam taşır. Dışarıdan gelen değerler doğrudan yazılmamalı; önce `Matcher.quoteReplacement` ile güvenli hale getirilmelidir.
{% endhint %}

#### 7. `Pattern.quote` ve `split`

`Pattern.quote`, bir metni regex operatörleriyle değil, olduğu gibi eşleşecek literal bir kalıba dönüştürür.

```java
import java.util.regex.Pattern;

public class QuoteVeSplit {
    public static void main(String[] args) {
        String literal = "1+1";
        boolean found = Pattern.compile(Pattern.quote(literal))
                .matcher("ifade: 1+1=2")
                .find();
        System.out.println(found); // true

        Pattern comma = Pattern.compile(",");
        String[] parts = comma.split("a,b,c,d", 3);
        for (String part : parts) {
            System.out.println(part);
        }
    }
}
```

`split` için iki yaygın API vardır:

| API | Kullanım | `limit` Davranışı |
| --- | --- | --- |
| `Pattern.split(input, limit)` | Derlenmiş pattern üzerinden | `limit > 0` en fazla `limit` parça üretir; son parça kalan metni içerir |
| `String.split(regex, limit)` | Doğrudan `String` üzerinden | Aynı limit kuralları geçerlidir; regex her çağrıda derlenir |
| `String.split(regex)` | Limit verilmez | Sondaki boş elemanlar kaldırılır |

```java
import java.util.regex.Pattern;

public class SplitLimit {
    public static void main(String[] args) {
        String input = "a,b,c,d";

        String[] byPattern = Pattern.compile(",").split(input, 2);
        System.out.println(byPattern.length);  // 2
        System.out.println(byPattern[0]);      // a
        System.out.println(byPattern[1]);      // b,c,d

        String[] byString = input.split(",", 2);
        System.out.println(byString[1]);       // b,c,d
    }
}
```

#### 8. Flag'ler ve `static final` Önbellek

Flag'ler, regex motorunun eşleşme davranışını değiştirir. Java'da en yaygın yol `Pattern.compile(regex, flag)` çağrısıdır.

```java
import java.util.regex.Pattern;

public class FlagOrnegi {
    public static void main(String[] args) {
        Pattern insensitive = Pattern.compile("java", Pattern.CASE_INSENSITIVE);
        System.out.println(insensitive.matcher("JAVA").matches()); // true

        Pattern multi = Pattern.compile("^hata", Pattern.MULTILINE);
        System.out.println(multi.matcher("ok\nhata: dosya").find()); // true
    }
}
```

Tekrar kullanılan ifadeler `static final` bir `Pattern` alanında tutulmalıdır.

```java
import java.util.regex.Pattern;

public class EmailFormat {
    private static final Pattern SIMPLE_EMAIL =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    public boolean looksLikeEmail(String value) {
        return value != null && SIMPLE_EMAIL.matcher(value).matches();
    }
}
```

{% hint style="success" %}
`Pattern` immutable ve thread-safe olduğu için sınıf seviyesinde güvenle paylaşılabilir. Her doğrulama çağrısında yeni bir `Matcher` üretilmesi yeterlidir.
{% endhint %}

#### 9. `String.matches()` Her Çağrıda Derleme Yapar

`String.matches(regex)` kullanışlıdır; ancak her çağrıda regex'i yeniden derler ve tam eşleşme kontrolü yapar.

```java
public class StringMatchesOrnegi {
    public static void main(String[] args) {
        System.out.println("123".matches("\\d+")); // true
    }
}
```

Bu çağrı kavramsal olarak aşağıdaki işin kısa yoludur:

```java
import java.util.regex.Pattern;

public class StringMatchesAcik {
    public static void main(String[] args) {
        boolean result = Pattern.compile("\\d+").matcher("123").matches();
        System.out.println(result); // true
    }
}
```

{% hint style="warning" %}
Tek seferlik kontrol için `String.matches()` kabul edilebilir. Ancak bir döngüde, bir doğrulama katmanında veya yüksek trafikli bir uygulamada tekrar tekrar çağrılıyorsa, önceden derlenmiş `static final Pattern` tercih edilmelidir.
{% endhint %}

#### 10. Küçük Tam Örnek: `key=value` ve Tarih Ayrıştırma

Aşağıdaki örnek hem `find()` döngüsünü hem isimli grupları hem de `group(name)` kullanımını bir arada gösterir.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class ConfigParser {
    private static final Pattern KEY_VALUE =
            Pattern.compile("^(?<key>[A-Za-z_][A-Za-z0-9_]*)=(?<value>.*)$");

    private static final Pattern DATE =
            Pattern.compile("(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})");

    public static void main(String[] args) {
        String[] lines = {
                "app=regex-course",
                "release_date=2026-11-29",
                "version=1"
        };

        for (String line : lines) {
            Matcher kv = KEY_VALUE.matcher(line);
            if (!kv.matches()) {
                System.out.println("Gecersiz satir: " + line);
                continue;
            }

            String key = kv.group("key");
            String value = kv.group("value");
            System.out.println(key + " -> " + value);

            Matcher dateMatcher = DATE.matcher(value);
            if (dateMatcher.matches()) {
                System.out.println("  yil=" + dateMatcher.group("year"));
                System.out.println("  ay=" + dateMatcher.group("month"));
                System.out.println("  gun=" + dateMatcher.group("day"));
            }
        }
    }
}
```

Beklenen çıktı:

```text
app -> regex-course
release_date -> 2026-11-29
  yil=2026
  ay=11
  gun=29
version -> 1
```

#### 11. Kapanış örneği: Email Value Object

Ortak çekirdekteki [Email doğrulama](../ileri/email-validation.md) sayfası format kurallarını ve sınırları anlatır. Java tarafında aynı fikir, değeriyle tanımlanan immutable bir Value Object ile kapsülleştirilir: desen bir kez derlenir, her doğrulama bağımsız bir `Matcher` ile yapılır ve tam eşleşme `matches()` istenir.

```java
import java.util.Objects;
import java.util.regex.Pattern;

public final class Email {
    private static final Pattern FORMAT = Pattern.compile(
            "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private final String value;

    private Email(String value) {
        this.value = value;
    }

    public static Email of(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new IllegalArgumentException("Email boş olamaz");
        }
        String normalized = raw.trim().toLowerCase();
        if (!FORMAT.matcher(normalized).matches()) {
            throw new IllegalArgumentException("Geçersiz email formatı");
        }
        return new Email(normalized);
    }

    public String value() {
        return value;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof Email e && Objects.equals(value, e.value);
    }

    @Override
    public int hashCode() {
        return Objects.hash(value);
    }
}
```

{% hint style="danger" %}
Bu kalıp yalnızca formatı kontrol eder; adresin gerçekten var olduğunu veya teslim alabildiğini kanıtlamaz. Gerçek kanıt doğrulama e-postası ve onay akışıdır. Ayrıca örnekteki basitleştirilmiş local part ve domain kuralları ürün gereksinimine göre genişletilmelidir; aşırı sıkılaştırma meşru adresleri reddeder.
{% endhint %}

Kullanıcıdan gelen bir parçayı literal olarak aramak gerekiyorsa `Pattern.quote()` kullanılmalıdır; ayrıntı için [Java'da escaping](./java-escaping.md) sayfasına bakılabilir.

#### Alıştırmalar
##### 1. Soru

`Matcher.find()` ile `Matcher.matches()` arasındaki temel fark nedir?

<details>
<summary>Cevap</summary>

`matches()` tüm girdinin kalıba uymasını bekler. `find()` ise girdinin herhangi bir yerindeki sonraki eşleşmeyi arar.

</details>

##### 2. Soru

Başarılı bir `find()` çağrısından sonra `group(1)` neyi döndürür?

<details>
<summary>Cevap</summary>

Birinci yakalama grubunun eşleşen metnini döndürür. `group()` veya `group(0)` ise tüm eşleşmeyi döndürür.

</details>

##### 3. Soru

`Matcher.quoteReplacement("$1.00")` neden kullanılır?

<details>
<summary>Cevap</summary>

Değiştirme metnindeki `$` ve `\` karakterlerinin özel anlam taşımasını engeller; metnin olduğu gibi yazılmasını sağlar.

</details>

##### 4. Soru

`String.split(regex)` metodunun limit almayan hali sondaki boş elemanlara nasıl davranır?

<details>
<summary>Cevap</summary>

Limit verilmediğinde sondaki boş elemanlar sonuç dizisinden kaldırılır. Bu davranış istenmiyorsa limitli sürüm kullanılmalıdır.

</details>

##### 5. Soru

`String.matches()` neden tekrar eden doğrulamalarda maliyetli olabilir?

<details>
<summary>Cevap</summary>

Her çağrıda regex'i yeniden derler. Aynı kalıp tekrar kullanılacaksa `static final Pattern` ile derleme maliyeti bir kez ödenmelidir.

</details>

##### 6. Soru

`results()` metodu hangi Java sürümünden itibaren kullanılabilir ve ne döndürür?

<details>
<summary>Cevap</summary>

Java 9 ile gelmiştir ve `Stream<MatchResult>` döndürür. Böylece `find()` döngüsü stream işlemleriyle yazılabilir.

</details>
