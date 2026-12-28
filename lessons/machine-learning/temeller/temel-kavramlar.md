# Temel kavramlar

Bu sayfa boyunca tek bir örnek kullanacağız: elinde satılmış evlerin metrekaresi, oda sayısı, yaşı ve fiyatı var; yeni bir evin fiyatını tahmin etmek istiyorsun.

## Dataset

**Dataset**, modeli eğitmek, doğrulamak veya test etmek için kullandığın veri topluluğudur. Örnekte satılmış bütün evlerin kayıtları dataset'i oluşturur. Her ev bir örnektir.

## Feature ve target

**Feature**, modelin tahmin yaparken baktığı girdidir: metrekare, oda sayısı, bina yaşı. **Target** ise tahmin etmesini istediğin değişkendir, yani fiyat.

Her sütun feature olmak zorunda değildir; ilan numarası gibi bir sütun tahmine katkı sağlamaz. Target'ın türü de problemin türünü belirler. Fiyat gibi sürekli bir sayı (continuous), spam olup olmamak gibi iki sınıf (binary) veya hastalık türü gibi çok sınıf (multiclass) olabilir.

## Label

**Label**, bir örnek için doğru kabul edilen cevaptır; bir e-postanın yanındaki `Spam` işareti gibi. Target tahmin edilen değişkenin adı, label ise o değişkenin belirli bir örnekteki doğru değeri olarak düşünülebilir. Günlük kullanımda çoğunlukla birbirinin yerine geçer.

## Training, validation ve test

Veriyi genellikle üçe bölersin. Model parametrelerini **training** verisinden öğrenir. **Validation** verisiyle farklı modelleri ve ayarları karşılaştırırsın, örneğin learning rate'in ne olacağına burada karar verirsin. **Test** verisine ise işin sonunda bakarsın; modelin hiç görmediği veride ne yaptığını o gösterir.

> **Uyarı**
>
> Test sonucuna bakıp modeli tekrar tekrar değiştirirsen, model dolaylı olarak test verisine uyum sağlar ve sonuç olduğundan iyi görünür.

## Feature engineering, selection ve extraction

**Feature engineering**, ham veriden daha anlamlı girdiler üretmektir: yapım yılından bina yaşını hesaplamak gibi. **Feature selection**, var olan girdilerden işe yarayanları seçip gerisini atmaktır. **Feature extraction** ise ham veriden yeni bir temsil çıkarmaktır; deep learning modelleri bir görüntüdeki kenar ve doku gibi temsilleri çoğunlukla kendisi öğrenir.
