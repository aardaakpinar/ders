# RE2 ve Go `regexp`

RE2 geri izleme yapmaz; karşılığında backreference ve lookaround desteklemez. Bu sınırlama öngörülebilir çalışma süresi sağlar. Go'nun standart `regexp` paketi RE2 sözdizimini kullanır.

#### 1. Neden geri izleme yok?

Geri izlemeli motorlar bir olasılık başarısız olunca önceki karara döner. Kötü yazılmış bir desen bu yolları üstel sayıda deneyebilir; [ReDoS](../ileri/redos.md) tam olarak bu riski anlatır. RE2 bu yolları hiç oluşturmadığı için doğrusal zamanlı çalışır.

#### 2. Go'da temel kullanım

```go
re := regexp.MustCompile(`\p{L}+`)
fmt.Println(re.FindString("abc 123")) // abc
fmt.Println(re.MatchString("123"))    // false
```

`MustCompile()` geçersiz desen için panic verir; kullanıcı girdisinden desen kuruluyorsa `Compile()` ile hata kontrolü yapılmalıdır.

#### 3. Eşleşme seçimi

Varsayılan eşleşme **leftmost-first**'tir; yani soldaki ilk başarılı yol seçilir. `regexp.CompilePOSIX` en uzun eşleşmeyi (leftmost-longest) seçer.

```go
re := regexp.MustCompile(`a|ab`)
fmt.Println(re.FindString("ab")) // a
```

POSIX derlemesinde aynı desen `ab` sonucunu verir.

#### 4. Desteklenmeyen yapılar

- `(?<=@)\w+` veya `(?=...)` gibi lookaround yapıları derlenmez.
- `\1` gibi backreference'lar derlenmez.
- Atomik grup ve possessive quantifier yoktur.
- Unicode sınıfları `\p{L}` biçiminde desteklenir.
- Go'da isimli grup `(?P<ad>...)` yazılır.

Koşul kontrolü eşleşme sonrası kodla yapılır: önce geniş bir desenle eşleş alınır, sonra grup değeri veya çevresindeki karakterler kod tarafında incelenir.

#### Alıştırmalar
##### 1. Soru

Go `regexp` içinde `(?<=@)\w+` neden derlenmez?

<details>
<summary>Cevap</summary>

RE2 tabanlı motor lookaround desteklemez. `@` karakterini bir gruba alıp eşleşme sonrası kodla kontrol etmek gerekir.

</details>

##### 2. Soru

`a|ab` deseni `"ab"` girdisinde varsayılan olarak hangi sonucu verir?

<details>
<summary>Cevap</summary>

`a`. Varsayılan leftmost-first davranışı soldaki ilk başarılı alternatifi seçer. `CompilePOSIX` kullanılırsa en uzun eşleşme olan `ab` döner.

</details>
