# Data leakage

Modelin, gerçek kullanımda tahmin anında elinde olmayacak bir bilgiyi eğitim sırasında görmesidir. Testte sonuçlar çok iyi görünür, production'da performans düşer.

## Sık görülen türler

| Tür | Örnek |
| --- | --- |
| Target leakage | Kredinin ödenip ödenmeyeceğini tahmin ederken "icra dosyası açıldı mı" sütununu kullanmak. |
| Ön işleme sızıntısı | Ölçekleyiciyi veri bölünmeden önce tüm veriye `fit` etmek. |
| Tekrarlanan veya ilişkili örnekler | Aynı hastanın görüntülerinin hem training hem test verisinde olması. |
| Zaman sızıntısı | Geçmişi tahmin etmesi gereken modeli gelecekteki veriyle eğitmek. |

## Yanlış ve doğru

`X` sayısal feature'lar, `y` label olsun.

```python
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# YANLIŞ: test verisinin istatistikleri ölçeklemeye karışır
X_scaled = StandardScaler().fit_transform(X)
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, random_state=42)

# DOĞRU: önce böl, ön işlemeyi yalnızca training verisinden öğren
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=42)
model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(X_train, y_train)
print(model.score(X_test, y_test))
```

## Kontrol listesi

- Bu feature tahmin anında gerçekten elimde olacak mı?
- Veriyi ön işlemeden **önce** böldüm mü?
- Aynı kişi veya cihaz iki bölümde birden var mı? Varsa gruba göre böl.
- Zamana bağlı veride eskiyle eğitip yeniyle mi test ediyorum?
- Sonuç beklenmedik derecede iyiyse önce sızıntı ara.
