# Python `re`

Python'un standart `re` modülü geri izlemeli bir motordur. Desenler genellikle raw string ile yazılır; böylece `\d` veya `\b` gibi kaçışlar Python String katmanında yutulmaz.

#### 1. Temel metotlar

| Metot | Kullanımı |
| ----- | --------- |
| `re.fullmatch()` | Girdinin tamamının kalıba uymasını ister |
| `re.search()` | Metnin herhangi bir yerinde arar |
| `re.match()` | Yalnızca baştan arar |
| `re.findall()` / `re.finditer()` | Tüm eşleşmeleri döndürür |

```python
import re

pattern = re.compile(r"\d{4}-\d{2}-\d{2}")
print(pattern.fullmatch("2026-11-29") is not None)  # True
print(pattern.search("tarih: 2026-11-29") is not None)  # True
```

`match()` ile `fullmatch()` karışıştırılabilir: `match()` yalnızca başlangıcı kontrol eder, girdinin geri kalanını doğrulamaz.

#### 2. İsimli gruplar ve geri başvuru

İsimli grup yazımı `(?P<ad>...)`, aynı gruba geri başvuru `(?P=ad)` şeklindedir.

```python
m = re.fullmatch(r"(?P<yil>\d{4})-(?P<ay>\d{2})", "2026-11")
print(m.group("yil"), m.group("ay"))  # 2026 11

tek = re.fullmatch(r"(?P<harf>[a-z])-(?P=harf)", "a-a")
```

{% hint style="warning" %}
Python `re` içinde isimli geri başvuru `(?P=ad)` yazılır; `\k<ad>` yazımı `.NET` ve PCRE2 sözdizimidir, standart `re` ile çalışmaz.
{% endhint %}

#### 3. Lookbehind sınırı ve Python 3.11

Lookbehind sabit genişlikli olmalıdır: `(?<=ab)` kabul edilir, `(?<=a+)` reddedilir. Değişken uzunluklu lookbehind için üçüncü taraf `regex` paketi kullanılabilir.

Python 3.11 ile atomik grup `(?>...)` ve possessive quantifier `*+`, `++`, `?+`, `{m,n}+` desteği eklendi. Önceki sürümlerde bu yapılar yoktur.

```python
print(re.fullmatch(r"(?>a+)a", "aaaa") is None)  # True — atomik grup geri bırakmaz
```

#### 4. Unicode ve okunabilir desenler

- `\d`, `\w` ve `\s` varsayılan olarak Unicode karakterleri kapsar; `re.ASCII` ile ASCII'ye indirgenir.
- `\p{...}` özellik sınıfları yerleşik `re`'de yoktur; `regex` paketinde vardır.
- `re.VERBOSE` ile desen satırlara bölünüp yorum eklenebilir.

```python
desen = re.compile(r"""
    ^\d{4} - \d{2} - \d{2} $   # tarih
""", re.VERBOSE)
```

#### Alıştırmalar
##### 1. Soru

Python 3.10'da `a++` neden hata verir?

<details>
<summary>Cevap</summary>

Possessive quantifier desteği Python 3.11'de eklendi. 3.10'da bu yazım geçersizdir; aynı davranış için motorun desteklediği başka bir yapı veya kod tarafı kontrol kullanılır.

</details>

##### 2. Soru

`re.match(r"\d+", "12A4")` ile `re.fullmatch(r"\d+", "12A4")` sonuçları neden farklıdır?

<details>
<summary>Cevap</summary>

`match()` yalnızca baştan `12` eşleşmesini bulur ve kalan `A4`'ü doğrulamaz. `fullmatch()` tüm girdinin `\d+` olmasını ister; `A4` nedeniyle eşleşme olmaz.

</details>

##### 3. Soru

`(?<=a+)` neden reddedilir?

<details>
<summary>Cevap</summary>

Standart `re` motorunda lookbehind sabit genişlikli olmalıdır. `a+` değişken uzunlukta olduğu için derleme hatası verir; çözüm için `regex` paketi veya grupla kod tarafı kontrol kullanılır.

</details>
