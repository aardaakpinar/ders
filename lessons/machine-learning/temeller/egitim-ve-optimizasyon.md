# Eğitim ve optimizasyon

## Eğitim döngüsü

Model eğitimi aynı adımların tekrarıdır. Model bir grup örnek için tahmin yapar. **Loss function** tahminin gerçekten ne kadar saptığını ölçer. **Backpropagation**, bu hatanın her parametreye göre gradyanını hesaplar. **Optimizer** da parametreleri günceller. En temel yöntem olan **gradient descent**, parametreleri gradyanın ters yönünde hareket ettirir.

**Learning rate** her adımın büyüklüğünü belirler. Çok büyükse model iyi noktayı atlayıp durur, çok küçükse eğitim gereğinden uzun sürer. Loss artık anlamlı biçimde düşmüyorsa optimizasyon **convergence** noktasına yaklaşmıştır.

## Epoch, batch, iteration

**Batch size** tek adımda kullanılan örnek sayısıdır. Bir batch'in işlenip güncelleme yapılmasına **iteration**, tüm eğitim verisinin bir kez işlenmesine **epoch** denir. 10.000 örnek, 100'lük batch ve 10 epoch ile toplam 1.000 iteration yapılır.

## Parametre ve hyperparameter

Ağırlıklar gibi modelin kendisinin öğrendiği değerler parametredir. Learning rate veya batch size gibi eğitimi yönlendiren, eğitimle öğrenilmeyen ayarlar **hyperparameter**'dır. En iyi kombinasyonu aramaya **hyperparameter tuning** denir.

## Overfitting ve underfitting

**Overfitting**'de model eğitim verisini gereğinden fazla ezberler ve yeni veride başarısız olur. **Underfitting**'de temel ilişkiyi bile öğrenememiştir. Overfitting'e karşı **regularization** modelin aşırı karmaşıklaşmasını sınırlar; **early stopping** ise validation performansı iyileşmeyi bıraktığında eğitimi durdurur.

## Fine-tuning

Önceden eğitilmiş bir modeli yeni bir göreve veya veriye uyarlamaktır. Sıfırdan eğitmeye göre çoğunlukla daha az veri ve zaman ister.

## Loss ve accuracy

Loss hatayı matematiksel bir fonksiyonla ölçer, accuracy tahminlerin kaçının doğru olduğunu söyler. Model az sayıdaki yanlışında aşırı emin davranıyorsa accuracy de loss da yüksek çıkabilir.
