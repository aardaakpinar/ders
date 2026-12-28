# Problem türleri

Problemin türünü modelden nasıl bir çıktı istediğin belirler.

## Classification

Örneği önceden tanımlı sınıflardan birine veya birkaçına atar. Model genellikle her sınıf için bir skor üretir, karar eşiği ya da en yüksek skor sınıfı belirler. Bir ödemenin dolandırıcılık olup olmadığını tahmin etmek buna örnektir. Logistic regression, adında "regression" geçmesine rağmen sınıflandırmada kullanılır.

## Regression

Sürekli bir sayı tahmin eder: ev fiyatı veya teslimat süresi gibi. Model, tahmini ile gerçek değer arasındaki farkı küçültmeyi öğrenir. Bu fark çoğunlukla MSE ya da MAE ile ölçülür.

## Clustering

Benzer örnekleri label kullanmadan gruplar. Örneğin K-means her noktayı en yakın merkeze atar, merkezleri yeniden hesaplar ve atamalar oturana kadar bunu tekrarlar. Oluşan grupların ne anlama geldiğini yorumlamak sana kalır.

## Dimensionality reduction

Bilginin önemli kısmını koruyarak değişken sayısını azaltır. PCA, verinin en çok değiştiği yönleri bulup veriyi o yönlere yansıtır. Feature selection mevcut sütunlardan bazılarını seçerken, PCA onların birleşiminden yeni değişkenler üretir.
