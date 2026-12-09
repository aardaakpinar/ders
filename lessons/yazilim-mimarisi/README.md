# Yazılım mimarisi

Bu doküman, yazılım mimarisinde sık kullanılan 44 desen ve mimari stili sade bir dille anlatır. Her desenin kendi sayfası vardır. Desen sayfasında şu başlıklar yer alır:

* **Problem**
* **Çözüm ve çalışma mantığı**
* **Yapı**
* **Kod örneği**
* **Ne zaman kullanılır**
* **Ne zaman kullanılmamalı**
* **Artılar**
* **Eksiler**
* **Sık yapılan hatalar**
* **Gerçek hayattan örnekler**
* **İlişkili desenler**

Kod örnekleri TypeScript ve JavaScript ile yazılmıştır. Tip sözleşmesinin önemli olduğu yerlerde TypeScript, dinamik ve kısa örneklerde JavaScript kullanılmıştır.

> **Bilgi**
>
> Kod örnekleri varsayılan olarak gizlidir. Açmak için **“Kodu göster”** başlığına tıklayın. Örnekler fikri göstermek için sadeleştirilmiştir; üretim koduna olduğu gibi kopyalanmamalıdır.

***

## 0. Başlamadan Önce

### Mimari nedir?

Mimari, bir sistemin önemli kararlarının toplamıdır: Hangi bileşenler var, birbirleriyle nasıl konuşur, bağımlılıklar hangi yöne akar, veri nerede tutulur.

### Mimari stil, mimari desen ve tasarım deseni

| Kavram         | Ölçek                          | Örnek                         |
| -------------- | ------------------------------ | ----------------------------- |
| Mimari stil    | Tüm sistem veya büyük parçalar | Microservices, Layered, Clean |
| Mimari desen   | Belirli bir yapısal problem    | CQRS, Saga, API Gateway       |
| Tasarım deseni | Sınıf ve kod seviyesi          | Repository, Mediator, DI      |

### Temel ilkeler

1. Her desenin bir bedeli vardır. Bedelini bilmeden desen seçme.
2. Önce problemi tanımla, sonra deseni seç.
3. Gereksiz karmaşıklık, en pahalı teknik borçtur.
4. Bağımlılık yönü ve değişim nedenleri, mimarinin ana eksenidir.
5. Desenler birlikte kullanılır. Örneğin Clean Architecture, CQRS, Mediator ve Repository bir arada çalışır.

## İçindekiler

| Klasör | İçerik |
| --- | --- |
| [UI Katmanı Desenleri](ui-katmani-desenleri/nedir.md) | MVC, MVP, MVVM, MVI, Flux / Redux, Component-Based |
| [Uygulama İçi Mimari Stiller](uygulama-ici-mimari-stiller/nedir.md) | Layered, Onion, Hexagonal, Clean, Vertical Slice, Microkernel, Pipe and Filter, Transaction Script / CRUD |
| [Sistem ve Dağıtım Mimarileri](sistem-ve-dagitim-mimarileri/nedir.md) | Monolith, Modular Monolith, SOA, Microservices, Serverless, EDA, Client-Server, P2P, Space-Based |
| [Veri ve Alan Modelleme](veri-ve-alan-modelleme/nedir.md) | CQRS, Event Sourcing, DDD, Bounded Context, Anti-Corruption Layer, Aggregate / Entity / Value Object / Domain Event |
| [Veri Erişimi Desenleri](veri-erisimi-desenleri/nedir.md) | Repository, Unit of Work, Specification, Data Mapper, Active Record, DTO |
| [Kod Seviyesi ve Altyapı Desenleri](kod-seviyesi-ve-altyapi-desenleri/nedir.md) | Dependency Injection / IoC, Mediator |
| [Mikroservis ve Dağıtık Sistem Desenleri](mikroservis-ve-dagitik-sistem-desenleri/nedir.md) | API Gateway, BFF, Saga, Outbox, Circuit Breaker, Strangler Fig, Sidecar / Service Mesh |
| [Karşılaştırma ve Karar Rehberi](karsilastirma-ve-karar.md) | Karşılaştırma tabloları, karar akış şeması, sık yapılan hatalar, kontrol listesi |

Önerilen okuma sırası: önce bu sayfadaki **“Başlamadan Önce”** bölümü, ardından ihtiyacınıza göre bölümler. Yeni başlayanlar için 1, 2 ve 3. bölümler ile 8. bölümdeki karar rehberi iyi bir başlangıçtır.
