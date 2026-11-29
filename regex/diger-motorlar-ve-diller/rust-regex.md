# Rust `regex`

Rust'ın `regex` crate'i hız ve doğrusal çalışma süresi için lookaround ve backreference'ları bilinçli olarak desteklemez. Unicode özellik sınıfları varsayılan olarak açıktır.

#### 1. Temel kullanım

```rust
use regex::Regex;

let re = Regex::new(r"^\d{4}-\d{2}-\d{2}$").unwrap();
assert!(re.is_match("2026-11-29"));
assert!(!re.is_match("2026-11-29 "));

for cap in re.captures_iter("2026-11-29\n2026-12-01") {
    println!("{}", &cap[0]);
}
```

`Regex::new()` geçersiz desen için `Result` döndürür. Sabit desenlerde `unwrap()` yaygındır; kullanıcı girdisinden desen kuruluyorsa hata ele alınmalıdır.

#### 2. Sınırlar ve çıkış yolu

- Lookahead ve lookbehind desteklenmez.
- Backreference (`\1`) desteklenmez.
- Atomik grup ve possessive quantifier yoktur.
- `\p{L}` gibi Unicode sınıfları varsayılan olarak kullanılabilir.

{% hint style="info" %}
Bu sınırlamalar hata değil, tasarım kararıdır. Crate, her girdi için doğrusal zamanlı eşleşme garantisi verir; bu da [ReDoS](../ileri/redos.md) riskini ortadan kaldırır.
{% endhint %}

Lookaround veya backreference gerekiyorsa `fancy-regex` gibi bir krate geçilebilir. Bu durumda geri izleme geri gelir ve çalışma süresi girdiye bağlı hâle gelir.

#### 3. Diğer motorlarla karşılaştırma

RE2/Go ile aynı sınırları paylaşır; fark Unicode sınıflarının varsayılan açık olması ve Rust API'sinin `captures()` / `captures_iter()` gibi metotlarıdır. JavaScript ve Java'da bulunan lookaround burada yoktur.

#### Alıştırmalar
##### 1. Soru

Rust `regex` crate'i neden backreference desteklemez?

<details>
<summary>Cevap</summary>

Doğrusal zaman garantisini korumak için. Geri başvuru ve lookaround geri izleme gerektirir; crate bu yapıları destekleyerek çalışma süresini öngörülebilir tutar.

</details>

##### 2. Soru

Lookaround gerekiyorsa ne yapılabilir?

<details>
<summary>Cevap</summary>

`fancy-regex` gibi geri izlemeli bir krate geçilebilir ya da koşul eşleşme sonrası Rust koduyla kontrol edilebilir. İlk seçenek doğrusal zaman garantisini kaldırır.

</details>
