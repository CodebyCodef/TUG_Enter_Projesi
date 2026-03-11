# TUG - Türkiye Ulusal Gözlemevleri Enter Projesi

Bu proje, ofis içinde tamamlanan görevleri / projeleri kaydetmek ve dev bir "Enter" yastığına/butonuna fiziksel olarak basarak eğlenceli animasyonlar eşliğinde kutlama yapmak amacıyla geliştirilmiş tek sayfalık bir web uygulamasıdır.

## Özellikler
- **Yeni Proje Ekleme:** Proje adı ve paydaşları girerek yeni kayıt oluşturma.
- **Kamera Entegrasyonu:** Fotoğraf çekerek projeye yüzünüzü veya anı ekleme.
- **SQLite Veritabanı:** Projelerin kalıcı olarak yerel veritabanında saklanması.
- **Dinamik Animasyonlar:** Yıldızlı uzay arka planı, dev Enter butonunda RGB renk ve büyüme (pulse) animasyonları.
- **Patlama Efekti (FX):** Enter tuşuna basıldığında Canvas üzerinde oluşan parçacık patlamaları ve sarmal dönme efektleri.
- **Proje Silme:** Listeden projenizi kolayca seçip silme imkanı.

## Kurulum
1. Bilgisayarınızda [Node.js](https://nodejs.org/) kurulu olduğundan emin olun.
2. Proje dizininde terminali açın ve gerekli kütüphaneleri yükleyin:
   ```bash
   npm install
   ```

## Çalıştırma (Nasıl Başlatılır?)
Projeyi başlatmak için proje dizininde şu komutu çalıştırın:
```bash
node server.js
```
Ardından tarayıcınızdan şu adrese gidin: **http://localhost:3000**

## Kullanım
1. Tarayıcıdan siteye girdiğinizde **"+ Yeni Proje Başlat"** diyerek projenin adını ve ortaklarını yazın.
2. Kameraya izin verip fotoğrafınızı çekin veya resim seçin.
3. Sonraki adımda animasyonlu kocaman bir "ENTER" belirecek. 
4. Gerçek klavyenizdeki veya bağlı olan kocaman **Enter süngerine/butonuna** güçlüce vurun!
5. Animasyonların ve patlama efektlerinin tadını çıkarın. Listede projeniz görünecektir. 

Silmek isterseniz, ana ekrandaki "Projeler" listesinden projenin üstüne tıklayıp altta beliren **Seçili Projeyi Sil** kırmızı butonuna basabilirsiniz.

---
**Not:** Bu proje ofis içi eğlence organizasyonu düşünülerek lokal sunucu üzerinde çalıştırılmak üzere minimal tasarlanmıştır.
