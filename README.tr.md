[🇬🇧 English](README.md) | [🇹🇷 Türkçe](README.tr.md)

# 🎓 Exam Preparation

Yapay zekâ destekli, kişiselleştirilebilir ve yeniden kullanılabilir bir sınav hazırlık platformu.

Ders materyallerinizden herhangi bir yapay zekâ aracını kullanarak soru bankaları oluşturabilir, JSON formatında uygulamaya aktarabilir ve kaynak kodunda hiçbir değişiklik yapmadan sınavlara hazırlanabilirsiniz.

**Kullanıcı hesabı, sunucu, API anahtarı veya kurulum gerektirmez.**

## 🚀 Canlı Uygulama

[Uygulamayı kullanmaya başla](GITHUB_PAGES_URL)

## 🎯 Projenin Amacı

Öğrencilerin herhangi bir derse veya sınava yönelik kendi soru bankalarını oluşturabilmelerini ve tek bir platform üzerinden çalışmalarını sağlamaktır.

Her kullanıcı kendi derslerini, soru bankalarını ve sınav geçmişini bağımsız olarak yönetebilir.

## ✨ Özellikler

- Birden fazla ders oluşturma ve yönetme
- JSON formatında soru bankası içe ve dışa aktarma
- Katı JSON sözdizimi ve şema doğrulaması
- Mevcut derslere yeni sorular ekleme
- Öğrenme ve sınav modları
- Soruları ve cevap seçeneklerini rastgele sıralama
- Konu ve zorluk seviyesine göre filtreleme
- Soru sayısını belirleme
- Yanlış cevaplanan soruları tekrar çözme
- Sınav sonuçları ve konu bazlı analiz
- Otomatik ilerleme kaydı
- IndexedDB ile yerel veri depolama
- Koyu ve açık tema
- Mobil cihazlarla uyumlu arayüz
- Yapay zekâ için hazır soru üretme promptu

## 📚 Nasıl Kullanılır?

1. Canlı uygulamayı açın.
2. **AI soru üretme promptu** seçeneğini kullanarak hazır promptu alın.
3. Ders materyallerinizi ve promptu ChatGPT, Claude, Gemini veya tercih ettiğiniz başka bir yapay zekâ aracına gönderin.
4. Yapay zekânın oluşturduğu JSON dosyasını indirin.
5. Uygulamadaki **JSON içe aktar** seçeneğini kullanın.
6. Yeni bir ders oluşturun veya mevcut dersinize soru ekleyin.
7. Öğrenme ya da sınav modunu seçerek çalışmaya başlayın.

Uygulamayı kullanmak için programlama bilgisine sahip olmanız gerekmez.

## 🤖 Yapay Zekâ Entegrasyonu

Uygulama herhangi bir yapay zekâ sağlayıcısına bağımlı değildir.

Soru bankalarınızı istediğiniz yapay zekâ aracında oluşturabilirsiniz. Tek gereklilik, oluşturulan JSON dosyasının uygulamanın desteklediği şemaya uygun olmasıdır.

- [Hazır soru üretme promptu](prompts/generate-question-bank.md)
- [Örnek JSON dosyası](examples/template.json)
- [JSON şeması](schemas/question-bank.schema.json)

## 🛡️ JSON Doğrulama Sistemi

Veri bütünlüğünü korumak amacıyla tüm soru bankaları içe aktarılmadan önce doğrulanır.

Aşağıdaki hataları içeren dosyalar kabul edilmez:

- JSON sözdizimi hataları
- Eksik veya desteklenmeyen alanlar
- Yanlış veri tipleri
- Tekrarlanan JSON anahtarları
- Tekrarlanan soru kimlikleri
- Geçersiz doğru cevap indeksleri
- Boş veya tekrarlanan cevap seçenekleri
- Desteklenmeyen şema sürümleri
- Geçersiz UTF-8 kodlaması

Hatalı dosyalar otomatik olarak düzeltilmez. Dosyanın tamamı reddedilir.

Her soru bankası en fazla 2.000 soru ve 5 MiB veri içerebilir. Mevcut sürüm yalnızca `schemaVersion: 1` formatını desteklemektedir.

## 🔒 Veri Gizliliği

Uygulama kullanıcı verilerini herhangi bir sunucuya göndermez.

Dersler, soru bankaları ve sınav ilerlemeleri tarayıcının IndexedDB veritabanında saklanır.

- Kullanıcı hesabı oluşturmanız gerekmez.
- Kişisel soru bankalarınız diğer kullanıcılarla paylaşılmaz.
- Uygulama içerisinde harici bir yapay zekâ servisine veri gönderilmez.
- Veriler farklı cihazlar arasında otomatik olarak senkronize edilmez.

**Önemli:** Tarayıcının site verilerini temizlemeniz durumunda kayıtlı verileriniz silinebilir. Bu nedenle soru bankalarınızı düzenli olarak JSON formatında yedeklemeniz önerilir.

JSON dışa aktarma işlemi sınav geçmişini ve aktif oturumları içermez.

## 📦 Örnek Soru Bankaları

Uygulamayı denemek için hazır soru bankalarını kullanabilirsiniz.

| Ders | Soru Sayısı |
|---|---:|
| [Operating Systems](examples/operating-systems.json) | 50 |
| [İslam Mezhepleri](examples/islam-mezhepleri.json) | 100 |
| [JSON Şablonu](examples/template.json) | Örnek |

## 🛠️ Kullanılan Teknolojiler

- HTML5
- CSS3
- Vanilla JavaScript
- ES Modules
- IndexedDB
- JSON Schema
- GitHub Pages

Uygulama herhangi bir frontend framework'üne veya backend servisine bağımlı değildir.

## 📁 Proje Mimarisi

| Dosya / Klasör | Görevi |
|---|---|
| `index.html` | Uygulamanın giriş noktası |
| `css/` | Arayüz ve tema tasarımı |
| `js/app.js` | Uygulama akışı ve navigasyon |
| `js/ui.js` | Kullanıcı arayüzü |
| `js/quiz-engine.js` | Sınav motoru |
| `js/json-validator.js` | JSON doğrulama sistemi |
| `js/course-manager.js` | Ders yönetimi |
| `js/storage.js` | IndexedDB depolama katmanı |
| `js/import-export.js` | Dosya içe ve dışa aktarma |
| `schemas/` | JSON şemaları |
| `examples/` | Örnek soru bankaları |
| `prompts/` | Yapay zekâ promptları |
| `tests/` | Otomatik testler |

## 💻 Yerel Ortamda Çalıştırma

Projeyi bilgisayarınıza indirdikten sonra proje dizininde aşağıdaki komutu çalıştırabilirsiniz:

```bash
python -m http.server 8000
```

Ardından tarayıcınızda `http://localhost:8000` adresini açın.

ES Modules kullanıldığı için uygulamanın HTTP veya HTTPS üzerinden çalıştırılması gerekmektedir.

## 🌐 GitHub Pages Üzerinde Yayınlama

1. Proje dosyalarını GitHub repository'nizin ana dizinine yükleyin.
2. Settings → Pages bölümüne gidin.
3. Deploy from a branch seçeneğini seçin.
4. Main branch ve root dizinini seçin.
5. Yayınlama işleminin tamamlanmasını bekleyin.

Herhangi bir build işlemi gerekmez.

## 🧪 Testler

Otomatik testleri çalıştırmak için Node.js 20 veya üzeri gereklidir.

```bash
npm test
```

IndexedDB tarayıcı testi için uygulamayı HTTP üzerinden çalıştırdıktan sonra `tests/browser-smoke.html` sayfasını açabilirsiniz.

## 🗺️ Gelecek Planları

- [ ] Firebase Authentication entegrasyonu
- [ ] Google ile giriş
- [ ] Cloud Firestore entegrasyonu
- [ ] Cihazlar arası veri senkronizasyonu
- [ ] Herkese açık soru bankaları
- [ ] Kullanıcılar arasında ders ve soru bankası paylaşımı
- [ ] Bulut tabanlı sınav geçmişi

## 🤝 Katkıda Bulunma

Hata bildirimleri, özellik önerileri ve geliştirme katkıları memnuniyetle karşılanır.

Önerilerinizi GitHub Issues üzerinden paylaşabilir veya Pull Request oluşturarak projeye katkıda bulunabilirsiniz.

## ⭐ Destek

Projeyi faydalı bulduysanız GitHub üzerinden yıldız vererek destekleyebilirsiniz.

---

Öğrencilerin kendi öğrenme ortamlarını oluşturabilmeleri için geliştirilmiştir.
