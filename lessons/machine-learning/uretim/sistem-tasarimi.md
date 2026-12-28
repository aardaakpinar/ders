# ML sistem tasarımı

İyi bir model, yavaş veya sık çöken bir sistemin içinde işe yaramaz.

## Batch mi, real-time mı?

İlk karar tahminin ne zaman gerekeceğidir. **Batch inference** tahminleri toplu ve önceden üretir; her gece müşteri başına öneri hesaplamak gibi. Kurması ve işletmesi basittir ama sonuçlar bayatlayabilir. **Real-time inference** istek geldiği anda tahmin üretir; ödeme sırasında dolandırıcılık kontrolü gibi. Düşük gecikme ve sürekli ayakta bir servis ister.

## Hız ve kapasite

**Latency** bir isteğin ne kadar sürede yanıtlandığı, **throughput** birim zamanda kaç isteğin işlendiğidir. İstekleri gruplayıp işlemek throughput'u artırabilir ama bekleme yüzünden latency'yi yükseltebilir. Sistemi sınırlayan parça **bottleneck**'tir ve her zaman model değildir; feature'ları veritabanından çekmek daha yavaş olabilir.

**Caching**, aynı sonucu tekrar hesaplamamak için saklar. **GPU utilization** düşükse pahalı donanım boşta bekliyor demektir.

## Ölçekleme

**Vertical scaling** mevcut makineyi güçlendirir, **horizontal scaling** yeni makineler ekler. Birden fazla sunucu olduğunda **load balancing** istekleri aralarında dağıtır. **Resource allocation** CPU, GPU ve RAM'in hangi işe ne kadar verileceğidir. Eğitim tek makineye sığmıyorsa **distributed training** ile birden fazla işlemciye veya makineye bölünür.

## Dayanıklılık

**Reliability** sistemin tutarlı biçimde doğru çalışması, **high availability** ihtiyaç duyulduğunda erişilebilir olması, **fault tolerance** ise bir parça bozulduğunda çalışmayı sürdürebilmesidir. Model servisi cevap veremezse ne olacağını baştan belirle: basit bir kurala ya da önbellekteki son sonuca düşmek hiç cevap vermemekten iyi olabilir.

## Training-serving skew

Feature eğitimde bir şekilde, serviste başka şekilde hesaplanırsa model production'da beklenmedik biçimde kötüleşir. Aynı ön işleme kodunu iki tarafta da kullan. Bunu merkezi olarak yönetmek için kullanılan sistemlere **feature store** denir.
