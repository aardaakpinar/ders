# MLOps

Notebook'ta çalışan bir model henüz bir ürün değildir. **MLOps**, modeli güvenilir biçimde yayına alma, izleme ve güncelleme işidir.

## Yaşam döngüsü

<div style="max-width:320px;margin:24px auto">
<div style="border:1px solid #23b5b5;border-radius:10px;padding:10px;text-align:center">Veri hazırlama</div>
<div style="text-align:center">↓</div>
<div style="border:1px solid #23b5b5;border-radius:10px;padding:10px;text-align:center">Eğitim</div>
<div style="text-align:center">↓</div>
<div style="border:1px solid #23b5b5;border-radius:10px;padding:10px;text-align:center">Değerlendirme</div>
<div style="text-align:center">↓</div>
<div style="border:1px solid #23b5b5;border-radius:10px;padding:10px;text-align:center">Model registry</div>
<div style="text-align:center">↓</div>
<div style="border:1px solid #23b5b5;border-radius:10px;padding:10px;text-align:center">Deployment</div>
<div style="text-align:center">↓</div>
<div style="border:1px solid #23b5b5;border-radius:10px;padding:10px;text-align:center">İzleme</div>
<div style="text-align:center;margin-top:8px">↻ Performans düşerse başa dön</div>
</div>

Bu adımların sırayla ve otomatik yürütülmesini sağlamaya **orchestration** denir.

## Deneyleri ve modelleri takip etmek

Onlarca deneme yaptığında hangi sonucun hangi ayarla geldiğini unutursun. **Experiment tracking** her denemenin parametrelerini, metriklerini ve çıktılarını kaydeder. Eğitimin ürettiği ağırlık, tokenizer ve konfigürasyon gibi dosyalar **model artifact**'tir. **Model registry** bunları sürümleriyle saklar ve hangisinin production'da olduğunu gösterir.

Bir sürümü yeniden üretebilmek için kodun yanında verinin sürümünü ve ortamdaki kütüphane sürümlerini de kaydet.

## Modeli servis etmek

**Deployment** modeli çalışacağı ortama yerleştirmek, **serving** ise tahminlerini uygulamalara sunmaktır. En yaygın yollardan biri bir **API endpoint** açmaktır. FastAPI ile küçük bir örnek:

```python
import joblib
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
model = joblib.load("model.joblib")  # yalnızca güvendiğin dosyaları yükle

class Ev(BaseModel):
    metrekare: float
    oda: int
    yas: int

@app.post("/predict")
def predict(ev: Ev):
    tahmin = model.predict([[ev.metrekare, ev.oda, ev.yas]])
    return {"fiyat": float(tahmin[0])}
```

Eğitilmiş modelin yeni girdi için tahmin üretmesine **inference** denir; yukarıdaki `predict` çağrısı budur.

## Paketlemek

"Benim bilgisayarımda çalışıyordu" sorununu **containerization** çözer. **Docker image**, uygulamayı bağımlılıklarıyla birlikte paketleyen şablondur:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py model.joblib ./
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Tek konteyner için Docker yeter. Çok sayıda konteyneri dağıtmak, ölçeklemek ve çökenleri yeniden başlatmak gerektiğinde **Kubernetes** devreye girer.

## Güvenli yayın

**CI/CD**, kod değişince testleri çalıştırıp dağıtımı otomatikleştirir. ML'de yalnızca kod değil, model de test edilir: yeni model eskisinden kötüyse yayına çıkmamalıdır.

Yeni sürüm önce **staging** ortamında denenir, sonra **production**'a alınır. Riski azaltmanın iki yolu vardır: **shadow deployment**'ta yeni model gerçek istekleri alır ama cevabı kullanıcıya gitmez; **canary release**'te trafiğin küçük bir kısmı yeni modele yönlendirilir. Sorun çıkarsa **rollback** ile önceki sürüme dönülür.

## İzleme

**Model monitoring** iki şeye bakar: sistem sağlığı (gecikme, hata oranı, kaynak kullanımı) ve model kalitesi. Gerçek label'lar çoğunlukla geç geldiği için kalite hemen ölçülemeyebilir; bu durumda girdi ve tahmin dağılımları takip edilir.

**Data drift**, girdi dağılımının eğitim verisinden uzaklaşmasıdır; modele daha önce görmediği bölgelerden evler gelmesi gibi. **Concept drift**, girdi ile target arasındaki ilişkinin değişmesidir; aynı evin ekonomik koşullar yüzünden bambaşka bir fiyata gitmesi gibi. Her drift performans kaybı yaratmaz.

## Retraining

Kalite düştüğünde model güncel veriyle yeniden eğitilir. Bu belirli aralıklarla veya bir metrik eşiği aşıldığında yapılabilir. Yeni model de aynı değerlendirme ve yayın adımlarından geçmelidir.
