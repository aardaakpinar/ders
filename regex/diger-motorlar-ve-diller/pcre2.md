# PCRE2

PCRE2, Perl uyumlu geri izlemeli bir motordur. PHP `preg_*` fonksiyonları, R, nginx ve birçok editör bu motoru kullanır. Java ve JavaScript'te bulunmayan bazı kaçış kapıları sunar.

#### 1. Ayırt edici yapılar

| Yapı | Anlamı |
| ---- | ------ |
| `(?R)`, `(?1)` | Tüm desenin veya 1. grubun tekrar çağrısı |
| `(?>...)` | Atomik grup; geri izlemeyi engeller |
| `a++` | Possessive quantifier; tükettiği karakteri geri bırakmaz |
| `(*SKIP)(*F)` | Eşleşen parçayı dışlayıp aramaya devam eder |
| `\K` | Eşleşme başlangıcını sıfırlar; öncesi sonuçta görünmez |
| `\p{L}`, `(*UTF)` | Unicode özellik sınıfları ve UTF modu |

```pcre
~(?R)~        # tüm deseni yine çağırır
~skip(*SKIP)(*F)|bul~  # skip parçasını atlar, bul parçasını eşleştirir
```

Recursion `(?R)` iç içe yapıları tarif etmede kullanılır; fakat kötü sınırlandırıldığında üstel çalışma süresine yol açabilir.

#### 2. Geri izleme ve sınırlar

PCRE2 geri izlemeli olduğu için [ReDoS](../ileri/redos.md) riski taşır. `pcre2_set_match_limit` ve `pcre2_set_depth_limit` ile deneme sayısı ve derinlik sınırlandırılabilir. JIT derlemesi hız kazandırır; JIT yığın sınırı da ayrıca ayarlanır.

{% hint style="warning" %}
`(*SKIP)(*F)` ve `\K` gibi yapılar motor özelliğidir; JavaScript'e veya Java'ya doğrudan taşınamaz. Taşınabilirlik için hedef motor üzerinde yeniden test yapılmalıdır.
{% endhint %}

#### 3. Diğer motorlarla karşılaştırma

- Lookahead, lookbehind, backreference ve atomik grup vardır.
- Python `re`'de olmayan recursion ve backtracking kontrolü PCRE2'de bulunur.
- .NET'teki balancing group'un karşılığı PCRE2'de recursion ile kurulur; yazımı farklıdır.

#### Alıştırmalar
##### 1. Soru

`(*SKIP)(*F)` ne işe yarar?

<details>
<summary>Cevap</summary>

Eşleşen parçayı daha fazla denemeden dışlar ve aramaya ondan sonrasında devam eder. Özellikle "şu bağlamda olmasın" kurallarını tek desenle yazmak için kullanılır.

</details>

##### 2. Soru

`\K` çıktıyı nasıl etkiler?

<details>
<summary>Cevap</summary>

Eşleşmenin başlangıç konumunu sıfırlar. `\K`'dan önceki karakterler tüketilmiş olsa da sonuçta görünmez; örneğin `foo\Kbar` yalnızca `bar` döndürür.

</details>

##### 3. Soru

PCRE2 neden ReDoS riski taşır?

<details>
<summary>Cevap</summary>

Geri izlemeli çalıştığı için belirsiz ve iç içe quantifier'lar üstel sayıda olasılık denetlenebilir. Sınır ayarları ve atomik yapılar riski azaltır ama ortadan kaldırmaz.

</details>
