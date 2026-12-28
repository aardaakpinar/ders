# Öğrenme türleri

Türleri ayıran soru şudur: model neyin doğru olduğunu nereden öğreniyor?

## Supervised learning

Her örneğin doğru cevabı vardır. Model tahmin yapar, tahmin label ile karşılaştırılır ve hatayı azaltacak şekilde güncellenir. "Spam" diye işaretlenmiş e-postalarla bir filtre eğitmek buna örnektir.

## Unsupervised learning

Label yoktur. Model verinin kendi içindeki benzerlik ve yapıyı arar. Müşterileri alışveriş davranışına göre gruplamak bir örnektir. Clustering bu türün görevlerinden biridir, tamamı değil.

## Semi-supervised learning

Az sayıda etiketli, çok sayıda etiketsiz veriyi birlikte kullanır. Yaygın yöntemlerden birinde model, emin olduğu etiketsiz örneklere geçici etiket (pseudo-label) verir ve eğitime onlarla devam eder. Etiketlemenin pahalı olduğu tıbbi görüntüler gibi alanlarda işe yarar.

## Self-supervised learning

Doğru cevap verinin kendisinden üretilir. Verinin bir kısmı gizlenir ve modelden onu tahmin etmesi istenir; bir dil modelinin metinde sıradaki token'ı tahmin etmesi gibi. Semi-supervised'dan farkı, bu ön eğitimde insan etiketine hiç ihtiyaç duymamasıdır.
