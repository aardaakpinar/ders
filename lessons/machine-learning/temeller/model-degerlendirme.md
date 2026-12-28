# Model değerlendirme

Bir modele "iyi" demeden önce hangi hatayı ne kadar yaptığını bilmen gerekir.

## Dört olası sonuç

1.000 ödemeden 50'si dolandırıcılık olsun ve "dolandırıcılık" pozitif sınıf sayılsın. Modelin sonucu şöyle:

- **True positive (40):** dolandırıcılıktı, model yakaladı.
- **False negative (10):** dolandırıcılıktı, model kaçırdı.
- **False positive (20):** normaldi, model alarm verdi.
- **True negative (930):** normaldi, model de normal dedi.

Bu dört sayının sınıflara göre yan yana dizilmiş haline **confusion matrix** denir.

## Accuracy

Tüm tahminlerin ne kadarının doğru olduğudur: `(40 + 930) / 1000 = %97`.

Kulağa iyi geliyor, ama her ödemeye "normal" diyen bir model de `%95` alır ve tek bir dolandırıcılığı bile yakalamaz. Dengesiz veride accuracy'ye tek başına güvenme.

## Precision, recall ve F1

**Precision**, alarm verdiklerinin kaçının gerçekten dolandırıcılık olduğunu söyler: `40 / (40 + 20) = %66,7`.

**Recall**, gerçek dolandırıcılıkların kaçını yakaladığını söyler: `40 / (40 + 10) = %80`.

**F1**, ikisinin harmonik ortalamasıdır: `2 × 40 / (2 × 40 + 20 + 10) = %72,7`.

Kaçırmak pahalıysa (hastalık taraması) recall'a, yanlış alarm pahalıysa (normal e-postayı spam'e atmak) precision'a öncelik ver.

## Threshold, ROC ve AUC

Model çoğunlukla bir olasılık üretir; bunu sınıfa çeviren sınır **threshold**'dur. Eşiği düşürürsen recall artar ya da aynı kalır, precision ise çoğunlukla düşer.

**ROC curve**, farklı eşiklerde true positive rate ile false positive rate ilişkisini çizer. **AUC** bu eğrinin altındaki alandır ve modelin iki sınıfı ne kadar iyi ayırdığını özetler.

## Sonucu doğrulamak

**Cross validation** veriyi birkaç farklı eğitim/doğrulama bölmesiyle deneyip tek bir bölmenin şansına bağlı kalmamanı sağlar. **Benchmark** modeli basit bir referansla veya başka modellerle karşılaştırır. **Error analysis** ise modelin hangi örneklerde ve neden yanıldığını incelemektir.
