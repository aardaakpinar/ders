# Nedir?

Bu bölümdeki stiller, tek bir uygulamanın iç yapısını ve bağımlılık yönünü düzenler.

Her desenin kendi sayfası vardır. Desen sayfasında problem, çözüm, yapı, gizli (açılır) kod örneği, kullanım ve kaçınma durumları, artılar, eksiler, sık yapılan hatalar ve ilişkili desenler yer alır.

| Desen | Özet |
| --- | --- |
| [Layered (N-Tier) Architecture](layered.md) | Kod yatay katmanlara ayrılır. |
| [Onion Architecture](onion.md) | Domain en ortada bulunur, bağımlılıklar her zaman içe doğru akar. |
| [Hexagonal Architecture (Ports and Adapters)](hexagonal.md) | Uygulama çekirdeği port adı verilen arayüzleri tanımlar. |
| [Clean Architecture](clean.md) | Onion ve Hexagonal fikirlerinin birleşimi. |
| [Vertical Slice Architecture](vertical-slice.md) | Kod teknik katmanlara değil özelliğe (use case) göre dilimlenir. |
| [Microkernel (Plugin) Architecture](microkernel.md) | Küçük bir çekirdek ve takılıp çıkarılabilen eklentilerden oluşur. |
| [Pipe and Filter](pipe-and-filter.md) | Veri, art arda dizilmiş dönüşüm adımlarından (filtre) geçer. |
| [Transaction Script / CRUD](transaction-script-crud.md) | Her iş senaryosu tek bir prosedür olarak yazılır. |
