# Java Pattern ve Matcher

Java'da regex `Pattern` ile derlenir ve `Matcher` ile bir metin üzerinde çalıştırılır. `Pattern` immutable ve thread-safe'dir; `Matcher` eşleşme konumunu tutan stateful bir nesnedir.

{% hint style="info" %}
Dilden bağımsız regex kuralları [ortak çekirdekte](../README.md), Java'ya özgü diğer yapılar [Java'ya özgü yapılar](./java-ozel-yapilar.md) ve [Java'da escaping](./java-escaping.md) sayfalarındadır.
{% endhint %}

#### 1. Java Regex Architecture

Java'nın regex mekanizması `java.util.regex` paketi içerisinde bulunur.

Temel olarak üç bileşenden oluşur.

| Bileşen                  | Sorumluluğu                                                   |
| ------------------------ | ------------------------------------------------------------- |
| `Pattern`                | Regex ifadesinin derlenmiş temsili                            |
| `Matcher`                | Derlenmiş regex'i belirli bir metin üzerinde çalıştıran motor |
| `PatternSyntaxException` | Geçersiz regex sözdiziminde fırlatılan exception              |

```mermaid
flowchart TD
    A["Regex String<br/>[a-z]+<br/>Henüz sıradan bir String"] -->|"Pattern.compile()"| B["Pattern Object<br/>Derlenmiş regex kuralları"]
    B -->|"matcher(input)"| C["Matcher Object<br/>Pattern + Input + Eşleşme durumu"]
    C -->|"matches() / find()"| D["Matching Result<br/>true / false veya yakalanan veriler"]
```

Burada Pattern ve Matcher'ın neden iki ayrı sınıf olarak tasarlandığını anlamamız gerekiyor.

#### 2. Pattern nedir?

Pattern, regex ifadesinin Java tarafından işlenmiş ve tekrar kullanılmaya hazır hale getirilmiş temsilidir.

Örneğin `[a-z]{3,6}` ifadesini düşünelim.

Bir insan olarak bu ifadeyi okuyabiliyoruz. Ancak regex motorunun bunu çalıştırabilmesi için şu bilgileri ayrıştırması gerekiyor:

- Character Class: `a-z`
- Minimum tekrar: 3
- Maksimum tekrar: 6

Bu ayrıştırma işlemi `Pattern.compile()` çağrıldığında gerçekleştirilir.

```mermaid
flowchart TD
    A["Raw Regex String<br/>[a-z]{3,6}"] -->|Compilation| B
    subgraph B["Compiled Pattern"]
        direction LR
        B1["Character Range<br/>a-z"]
        B2["Minimum Repetition<br/>3"]
        B3["Maximum Repetition<br/>6"]
    end
```

{% hint style="info" %}
Regex'in derlenmiş iç yapısının basitleştirilmiş temsili.
{% endhint %}

{% hint style="warning" %}
Buradaki compilation işlemini Java kaynak kodunun bytecode'a derlenmesiyle karıştırmamalısın. Regex compilation, regex ifadesinin motor tarafından çalıştırılabilecek bir iç yapıya dönüştürülmesidir.
{% endhint %}

#### 3. Regex motorunun iç yapısı

OpenJDK'nin regex motoru, regex ifadesini birbirine bağlı düğümlerden (node) oluşan bir iç yapıya dönüştürür.

Örneğin `ab+c` ifadesini kavramsal olarak inceleyelim.

```mermaid
flowchart LR
    S([Başlangıç]) --> A["a"]
    A --> B["b (en az bir)"]
    B -->|"tekrar"| B
    B --> C["c"]
    C --> E([Eşleşme])
```

{% hint style="info" %}
Temsili regex yürütme grafiği; OpenJDK'nin gerçek Node sınıflarının birebir gösterimi değildir.
{% endhint %}

Motor önce `a` karakterini, ardından en az bir `b` karakterini, son olarak da `c` karakterini eşleştirmeye çalışır.

Bu yapı Automata Theory (Otomat Teorisi) ile ilişkilidir. Java regex motoru backtracking ve backreference gibi özellikler içerdiği için onu yalnızca basit bir DFA olarak düşünmek doğru değildir.

#### 4. Matcher nedir?

Pattern bize **hangi kuralların uygulanacağını**, Matcher ise bu kuralların **hangi veri üzerinde ve hangi eşleşme durumuyla çalıştırılacağını** temsil eder.

Bir Matcher içerisinde kavramsal olarak şu bilgiler bulunur:

| Bilgi             | Sorumluluk                          |
| ----------------- | ----------------------------------- |
| Pattern referansı | Hangi regex kullanılacak?           |
| Input             | Hangi metin incelenecek?            |
| Matching Region   | Metnin hangi bölgesi incelenecek?   |
| Match Start       | Eşleşme nerede başladı?             |
| Match End         | Eşleşme nerede bitti?               |
| Capturing Groups  | Hangi veriler yakalandı?            |
| Search Position   | Sonraki arama nereden devam edecek? |

Dolayısıyla Matcher yalnızca boolean değer üreten bir validator değildir. Eşleşmenin durumunu da tutan bir nesnedir.

#### 5. Pattern ve Matcher arasındaki bellek ilişkisi

Aynı Pattern nesnesi birden fazla Matcher tarafından kullanılabilir.

Her Matcher farklı bir String üzerinde çalışmasına rağmen regex kuralları ortaktır.

Böylece aynı regex'i tekrar tekrar derlemek zorunda kalmayız.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class PatternReuseExample {
    private static final Pattern DIGITS = Pattern.compile("[0-9]+");

    public static void main(String[] args) {
        Matcher first = DIGITS.matcher("abc123");
        Matcher second = DIGITS.matcher("xyz789");

        System.out.println(first.find());   // true
        System.out.println(first.group());  // 123
        System.out.println(second.find());  // true
        System.out.println(second.group()); // 789
    }
}
```

#### 6. Immutability ve Thread Safety

Immutability, yani nesnenin oluşturulduktan sonra değiştirilememesi, Value Object tasarımının temel özelliklerinden biridir. Aynı kavram regex motorunda da karşımıza çıkar.

| Özellik               | Pattern | Matcher                 |
| --------------------- | ------- | ----------------------- |
| Immutable             | Evet    | Hayır                   |
| Thread Safe           | Evet    | Hayır                   |
| Tekrar kullanılabilir | Evet    | Evet, kontrollü biçimde |
| Input bilgisi tutar   | Hayır   | Evet                    |
| Eşleşme durumu tutar  | Hayır   | Evet                    |
| `final` class         | Evet    | Evet                    |

{% hint style="warning" %}
Java dokümantasyonu Pattern nesnelerinin immutable olduğunu ve farklı thread'ler tarafından güvenle paylaşılabileceğini açıkça belirtir. Matcher için ise aynı garanti verilmez.
{% endhint %}

##### Neden Matcher thread safe değil?

Bir uygulamaya aynı anda üç farklı kullanıcının kayıt isteği gönderdiğini düşün.

**Doğru kullanım** — Her thread kendi Matcher nesnesine sahip.

```mermaid
flowchart LR
    P["Shared Pattern"] --> M1["Matcher 1<br/>Bağımsız state"]
    P --> M2["Matcher 2<br/>Bağımsız state"]
    P --> M3["Matcher 3<br/>Bağımsız state"]
    M1 --- T1["Thread 1"]
    M2 --- T2["Thread 2"]
    M3 --- T3["Thread 3"]
```

**Riskli kullanım** — Race Condition oluşabilir.

```mermaid
flowchart LR
    T1["Thread 1"] --> M["Shared Matcher<br/>Değiştirilebilir ortak state"]
    T2["Thread 2"] --> M
    T3["Thread 3"] --> M
```

{% hint style="warning" %}
Bir thread eşleşme yaparken başka bir thread Matcher'ın input veya eşleşme durumunu değiştirirse hatalı sonuçlar oluşabilir. Bu nedenle doğrulama sınıfında Pattern'i paylaşabiliriz ancak her doğrulama işlemi için bağımsız Matcher kullanmalıyız.
{% endhint %}

#### 7. Pattern.compile() neden her seferinde çağrılmamalı?

84.000 format doğrulaması gerçekleştirdiğimizi varsayalım.

Her doğrulama işleminde regex'i yeniden derlemek ile önceden derlenmiş bir Pattern kullanmak arasındaki farkı inceleyelim.

Doğrulama sayısı (örnek): **84.000**

| Yaklaşım                  | Pattern compilation | Matching işlemi |
| ------------------------- | ------------------- | --------------- |
| Her seferinde derleme     | 84.000              | 84.000          |
| Shared Pattern            | 1                   | 84.000          |

Önlenen regex derleme işlemi: **83.999**

{% hint style="info" %}
Tek sınıf yüklemesi ve sabit regex varsayımıyla işlem sayısı karşılaştırmasıdır. Performans benchmark sonucu değildir.
{% endhint %}

Bu yaklaşım **Reusability ve Resource Optimization** sağlar.

Regex derlemesi sırasında gerçekleştirilen ayrıştırma ve iç yapı oluşturma işlemlerini her doğrulama için tekrarlamamış oluruz.

#### 8. Static ve Final neden kullanılır?

Bir doğrulama sınıfında Pattern `private static final` bir field olarak tutmak yaygın bir tercihtir.

Her keyword'ün burada ayrı bir amacı var.

| Keyword   | Sorumluluk                                                       |
| --------- | ---------------------------------------------------------------- |
| `private` | Sınıf dışından doğrudan erişimi engeller.                        |
| `static`  | Field'ın sınıf örneklerine değil sınıfın kendisine ait olmasını sağlar. |
| `final`   | Pattern referansının yeniden atanmasını engeller.                |

```mermaid
flowchart TD
    subgraph E["Email Class"]
        P["Static Field<br/>FORMAT_PATTERN<br/>Tek ortak Pattern referansı"]
    end
    P --- A["Email A<br/>a@ex.com"]
    P --- B["Email B<br/>b@ex.com"]
    P --- C["Email C<br/>c@ex.com"]
```

{% hint style="info" %}
Static field her Email nesnesinde ayrı ayrı saklanmaz.
{% endhint %}

{% hint style="warning" %}
Burada `final` keyword'ünün tek başına Pattern'i immutable yapmadığını hatırlamak gerekir. Pattern zaten Java tarafından immutable olarak tasarlanmış bir sınıftır. `final` field ise referansın değiştirilmesini engeller.
{% endhint %}

#### 9. Matcher metotları

Matcher içerisinde üç temel eşleşme metodu bulunur.

| Metot         | Davranış                                |
| ------------- | --------------------------------------- |
| `matches()`   | İncelenen bölgenin tamamını eşleştirir. |
| `find()`      | Bir sonraki eşleşmeyi arar.             |
| `lookingAt()` | Başlangıçtan itibaren eşleşme arar.     |

Regex ifademiz `[0-9]+` olsun.

##### Matcher Method Simulator

Örnek durum (`find()` seçili, Input String: `abc123xyz`):

| Alan                  | Değer  |
| --------------------- | ------ |
| Return Value          | `true` |
| Matched Text          | `123`  |
| Start Index           | 3      |
| End Index (exclusive) | 6      |

{% hint style="info" %}
Bu eğitim aracı Java Matcher metotlarının temel davranışlarını simüle eder; araç JavaScript motoruyla çalışır. Kesin Java davranışı için örnekleri JShell veya bir Java projesinde çalıştırmak gerekir.
{% endhint %}

{% hint style="info" %}
Adresin tamamını doğrulamak için `matches()` kullanılır.
{% endhint %}

#### 10. Matcher neden stateful bir nesnedir?

Bir metnin içerisinde birden fazla eşleşme bulunduğunu düşünelim.

- Regex: `[0-9]+`
- Input: `abc123def456ghi789`

Her `find()` çağrısından sonra Matcher bir sonraki eşleşmeye ilerleyebilir.

##### Matcher Lifecycle

| Çağrı     | Sonuç  |
| --------- | ------ |
| `find()`  | `true` |
| `group()` | `789`  |
| `start()` | 15     |
| `end()`   | 18     |

Sonrasında `reset()` ve tekrar `find()` çağrısı ile arama başa döner.

Gördüğün gibi her `find()` çağrısında Matcher'ın iç durumu değişiyor. Pattern immutable iken Matcher'ın mutable olmasının temel nedenlerinden biri budur.

#### 11. String.matches() ile Pattern kullanımı arasındaki fark

Java'nın String sınıfında da `matches()` isimli bir metot bulunur.

| Özellik                   | `String.matches()` | Önceden derlenmiş Pattern |
| ------------------------- | ------------------ | ------------------------- |
| Kullanım kolaylığı        | Yüksek             | Normal                    |
| Regex compilation         | Her çağrıda        | Bir kez yapılabilir       |
| Tek kullanımlık doğrulama | Uygun              | Uygun                     |
| Tekrarlanan doğrulama     | Daha maliyetli     | Daha uygun                |
| Capturing Groups erişimi  | Hayır              | Matcher üzerinden         |
| Regex flags               | Inline olarak      | API üzerinden de          |

{% hint style="info" %}
Doğrulama uygulama boyunca tekrarlandığı için önceden derlenmiş Pattern yaklaşımı daha uygundur.
{% endhint %}

#### 12. PatternSyntaxException nedir?

Regex'in kendisi hatalıysa Java, Pattern compilation sırasında `PatternSyntaxException` fırlatabilir.

| Regex    | Durum                          |
| -------- | ------------------------------ |
| `[a-z]+` | Geçerli                        |
| `[a-z`   | Kapanmayan karakter kümesi     |
| `(abc`   | Kapanmayan grup                |
| `*abc`   | Tekrar edilecek öğe bulunmuyor |
| `a{5,2}` | Geçersiz tekrar aralığı        |

Hata sınıflandırması açısından önemli bir ayrım var.

| Hata                     | Hatanın kaynağı                                                  |
| ------------------------ | ---------------------------------------------------------------- |
| `InvalidEmailException`  | Kullanıcı geçersiz email gönderdi.                               |
| `PatternSyntaxException` | Geliştirici veya dinamik pattern kaynağı hatalı regex tanımladı. |

{% hint style="warning" %}
Sabit bir regex kullanıyorsak `PatternSyntaxException` bir programlama hatasıdır. Kullanıcıya ait bir validation hatası olarak ele almamalıyız.
{% endhint %}

#### 13. Value Object doğrulama akışı

```mermaid
flowchart TD
    A["Class Initialization<br/>Sabit regex derlenir ve Pattern oluşturulur."] --> B["Email Factory Method<br/>Email oluşturma isteği gelir."]
    B --> C["Null & Blank Validation<br/>Daha önce belirlediğimiz iki kontrol."]
    C --> D["Length Validation<br/>Uzunluk sınırları kontrol edilir."]
    D --> E["Matcher Creation<br/>Ortak Pattern üzerinden yeni Matcher oluşturulur."]
    E --> F["Full Match Validation<br/>matches() ile format doğrulanır."]
    F --> G["Email Instance<br/>Geçerli ve normalize edilmiş değer saklanır."]
```

{% hint style="info" %}
Bu işlem sırası kavramsal bir taslaktır. Local part ve domain kısmının ayrı mı yoksa tek Pattern ile mi doğrulanacağı regex tasarımı sırasında belirlenir.
{% endhint %}

#### Alıştırmalar

**1. Pattern nesnesi immutable mıdır?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Evet**

Derlenmiş regex nesnesi dışarıdan değiştirilemez.

</details>

**2. Aynı Pattern birden fazla thread tarafından paylaşılabilir mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Evet**

Pattern thread safe olarak tasarlanmıştır.

</details>

**3. Aynı Matcher farklı thread'ler tarafından eşzamanlı güvenle kullanılabilir mi?**

Seçenekler: Evet / Hayır

<details>
<summary>Cevap</summary>

**Doğru: Hayır**

Matcher değiştirilebilir eşleşme durumu tutar.

</details>

**4. Email format doğrulaması için hangi metodu kullanmalıyız?**

Seçenekler: `find()` / `matches()` / `lookingAt()`

<details>
<summary>Cevap</summary>

**Doğru: `matches()`**

Email adresinin tamamının kurala uymasını istiyoruz.

</details>

**5. Pattern field'ının `static` olması ne sağlar?**

Seçenekler: Nesneyi immutable yapar / Sınıf seviyesinde paylaşım sağlar / Regex'i otomatik doğrular

<details>
<summary>Cevap</summary>

**Doğru: Sınıf seviyesinde paylaşım sağlar**

Her Email instance'ı için ayrı bir Pattern field'ı oluşturulmaz.

</details>

**6. Hatalı regex tanımlandığında hangi exception oluşabilir?**

Seçenekler: `InvalidEmailException` / `NullPointerException` / `PatternSyntaxException`

<details>
<summary>Cevap</summary>

**Doğru: `PatternSyntaxException`**

Regex compilation aşamasındaki sözdizimi hatalarını temsil eder.

</details>
