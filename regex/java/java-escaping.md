# Java'da escaping

Java kaynak kodundaki bir regex, String katmanı ve regex katmanı olmak üzere iki kez yorumlanır. Regex sözdiziminin kendisi [Escaping](../baslangic/escaping.md) sayfasındadır.

{% hint style="warning" %}
Java'da bir regex ifadesi iki yorumlayıcıdan geçer: önce Java String parser, sonra regex parser. Bu yüzden kaynak kodda gördüğün backslash sayısı ile regex motoruna ulaşan backslash sayısı aynı değildir.
{% endhint %}

#### 1. İki aşamalı kaçış

Bir Java String literal'i içerisinde regex tanımladığımızda yazdığımız ifade doğrudan regex motoruna ulaşmaz. Önce Java derleyicisi String literal'ini yorumlar.

```mermaid
flowchart TD
    A["Java kaynak kodundaki String literal<br/>&quot;\\.&quot;<br/>(iki backslash)"] --> B["Java String Parser"]
    B --> C["Bellekteki gerçek String<br/>\.<br/>(bir backslash ve bir nokta)"]
    C --> D["Regex Parser"]
    D --> E["Eşleşmesi gereken karakter<br/>.<br/>(literal nokta)"]
```

Burada iki ayrı escaping işlemi gerçekleşiyor.

- **Birinci aşama:** Java, iki backslash karakterini tek bir backslash olarak belleğe aktarır.
- **İkinci aşama:** Regex motoru, backslash ile noktayı birlikte yorumlayarak gerçek nokta karakterini eşleştirir.

{% hint style="warning" %}
Java kaynak kodunda yalnızca `"\."` yazarsan derleme hatası alırsın. Çünkü `\.` Java'nın geçerli String escape ifadelerinden biri değildir.
{% endhint %}

##### 1.1. Üç farklı temsil

| Java String literal | Regex motoruna ulaşan | Anlamı                |
| ------------------- | --------------------- | --------------------- |
| `"."`               | `.`                   | Herhangi bir karakter |
| `"\\."`             | `\.`                  | Gerçek nokta          |
| `"\\+"`             | `\+`                  | Gerçek artı           |
| `"\\d"`             | `\d`                  | Rakam                 |
| `"\\s"`             | `\s`                  | Whitespace            |
| `"\\\\"`            | `\\`                  | Gerçek backslash      |

{% hint style="warning" %}
Son satıra özellikle dikkat et. Bir adet backslash karakterini regex ile eşleştirmek için Java kaynak kodunda dört tane backslash yazıyoruz.
{% endhint %}

#### 2. Neden dört backslash?

```mermaid
flowchart LR
    A["Java String Literal<br/>4 backslash"] -->|Java String Parser| B["2 backslash"]
    B -->|Regex Parser| C["1 eşleşen backslash"]
```

4 kaynak karakteri → 2 regex karakteri → 1 eşleşen karakter

```java
String digitPattern = "\\d+";   // regex motoruna \d+ ulaşır
String backslashPattern = "\\\\"; // regex motoruna \\ ulaşır; literal backslash eşleşir
```

{% hint style="info" %}
Bu durumun sebebi regex'in karmaşık olması değil, **iki farklı sözdiziminin iç içe kullanılmasıdır.** JavaScript'te regex literal kullandığında yalnızca regex katmanı bulunur, bu yüzden `/\d+/` ifadesinde tek backslash yeterli olur.
{% endhint %}

#### 3. Pattern.quote() — Java yardımcı metodu

Java'da bir String'in regex içerisinde tamamen literal olarak yorumlanmasını sağlayan hazır bir yardımcı metot bulunur: `Pattern.quote()`.

Örneğin dışarıdan gelen bir alan adı düşünelim: `example.com`

Bu değer doğrudan regex olarak kullanılırsa nokta özel anlam taşıyacaktır. `Pattern.quote()` ise verilen değerin regex operatörleri olarak yorumlanmasını engelleyen bir ifade üretir.

```java
import java.util.regex.Pattern;

String domain = "example.com";
String quoted = Pattern.quote(domain);   // \Qexample.com\E

System.out.println("example.com".matches(quoted)); // true
System.out.println("exampleXcom".matches(quoted)); // false
```

Bunun arkasında regex motorunun şu yapısı bulunur:

| İfade | Anlamı                     |
| ----- | -------------------------- |
| `\Q`  | Literal yorumlamayı başlat |
| `\E`  | Literal yorumlamayı bitir  |

Aynı yapıyı doğrudan bir desen içinde de yazabilirsin:

```text
\Qexample.com\E
```

Bu özellik dinamik regex oluştururken kullanıcı girdisinin regex davranışını değiştirmesini önlemek için de faydalıdır.

{% hint style="info" %}
Basit bir allowlist kontrolünde normalize edilmiş değeri izin verilen küme içinde doğrudan aramak çoğu zaman daha sade olacaktır.
{% endhint %}

#### Alıştırmalar

**1. Java String literal'inde regex motoruna bir adet backslash göndermek için kaç backslash gerekir?**

Seçenekler: 1 / 2 / 4

<details>
<summary>Cevap</summary>

**Doğru: 2**

Java String parser iki backslash karakterini tek backslash olarak yorumlar.

</details>

**2. Regex ile gerçek bir backslash eşleştirmek için Java String literal'inde kaç backslash gerekir?**

Seçenekler: 1 / 2 / 4 / 8

<details>
<summary>Cevap</summary>

**Doğru: 4**

Java parser dört karakteri ikiye, regex parser iki karakteri bir literal backslash'a dönüştürür.

</details>

**3. Java kaynak kodundaki `"\\d"` ifadesi regex motoruna ne olarak ulaşır?**

Seçenekler: `d` / `\d` / `\\d`

<details>
<summary>Cevap</summary>

**Doğru: `\d`**

String katmanı iki backslash'ı tek backslash'a indirger; regex motoru `\d` ifadesini rakam olarak yorumlar.

</details>

**4. `Pattern.quote()` metodunun amacı nedir?**

Seçenekler: String'i lowercase yapmak / Regex metacharacter'larının özel anlamını kaldırmak / Whitespace temizlemek

<details>
<summary>Cevap</summary>

**Doğru: Regex metacharacter'larının özel anlamını kaldırmak**

Verilen String'in literal olarak eşleşmesini sağlayan bir regex üretir.

</details>
