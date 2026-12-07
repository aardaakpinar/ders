# Nedir?

Bu bölümdeki mimariler, uygulamanın nasıl paketlenip dağıtılacağını ve parçaların birbiriyle nasıl haberleşeceğini belirler.

Her desenin kendi sayfası vardır. Desen sayfasında problem, çözüm, yapı, gizli (açılır) kod örneği, kullanım ve kaçınma durumları, artılar, eksiler, sık yapılan hatalar ve ilişkili desenler yer alır.

| Desen | Özet |
| --- | --- |
| [Monolithic Architecture](monolith.md) | Tüm uygulama tek bir birim olarak derlenir ve dağıtılır. |
| [Modular Monolith](modular-monolith.md) | Tek dağıtım birimidir ama içi net sınırlı modüllere bölünmüştür. |
| [SOA (Service-Oriented Architecture)](soa.md) | İş fonksiyonları yeniden kullanılabilir servisler olarak sunulur. |
| [Microservices](microservices.md) | Uygulama, bağımsız dağıtılabilen ve tek bir iş yeteneğine odaklanan küçük servislerden oluşur. |
| [Serverless / FaaS](serverless-faas.md) | Kod fonksiyon olarak yazılır, sunucu yönetimini bulut sağlayıcı üstlenir. |
| [EDA (Event-Driven Architecture)](eda.md) | Bileşenler birbirini doğrudan çağırmak yerine olay yayınlar ve dinler. |
| [Client-Server](client-server.md) | İstemci istek yapar, sunucu yanıt verir. |
| [Peer to Peer (P2P)](peer-to-peer.md) | Her düğüm (peer) hem istemci hem sunucu görevi görür. |
| [Space-Based Architecture](space-based.md) | Veritabanı darboğazını kaldırmak için durum bellek içi bir veri ızgarasında tutulur ve işlem birimleri çoğaltılarak ölçeklenir. |
