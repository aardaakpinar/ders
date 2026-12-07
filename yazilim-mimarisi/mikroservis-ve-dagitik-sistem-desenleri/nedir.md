# Nedir?

Bu bölümdeki desenler, birden fazla servisten oluşan dağıtık sistemlerin giriş noktası, tutarlılık ve dayanıklılık problemlerini çözer.

Her desenin kendi sayfası vardır. Desen sayfasında problem, çözüm, yapı, gizli (açılır) kod örneği, kullanım ve kaçınma durumları, artılar, eksiler, sık yapılan hatalar ve ilişkili desenler yer alır.

| Desen | Özet |
| --- | --- |
| [API Gateway](api-gateway.md) | İstemciler için tek giriş noktasıdır. |
| [BFF (Backend for Frontend)](bff.md) | Her istemci türü (web, mobil, TV) için ayrı ve o istemciye özel bir backend katmanıdır. |
| [Saga Pattern](saga.md) | Birden fazla servise yayılan bir iş akışını, dağıtık transaction kullanmadan yerel transaction'lar zinciriyle ve telafi işlemleriyle yönetir. |
| [Outbox Pattern](outbox.md) | Mesaj, iş verisiyle aynı transaction içinde bir `outbox` tablosuna yazılır. |
| [Circuit Breaker](circuit-breaker.md) | Sürekli hata veren bir servise istek göndermeye devam etmek yerine devreyi açar ve hızlıca hata döner. |
| [Strangler Fig](strangler-fig.md) | Eski sistemi bir anda yıkmak yerine, yeni sistemi etrafında büyütüp özellikleri parça parça yeni sisteme yönlendirmek. |
| [Sidecar / Service Mesh](sidecar-service-mesh.md) | Sidecar, ana servisin yanında ayrı bir süreç olarak çalışıp ortak altyapı işlerini üstlenir. |
