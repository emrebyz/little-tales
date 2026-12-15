# Teknik Mimari ve Yol Haritası

## 1. Minimum Maliyetli Teknoloji Yaklaşımı
- **Statik Web / Client-Side Mimari:** Ağır sunucu veya veritabanı maliyeti olmadan hızlı ve düşük maliyetli ilerleme.
- **İçerik Verisi:** Hikayeleri ayrı JSON dosyalarında tutarak yeni masal eklemeyi kolaylaştırma.
- **Seslendirme:** Önceden üretilmiş sabit ses dosyaları (`.mp3`) ile tutarlı telaffuz; gereğinde yedek olarak tarayıcı ses sentezi.
- **Yayınlama:** Ücretsiz katman sunan statik hosting platformları (ör. GitHub Pages, Vercel veya Cloudflare Pages).

## 2. Agile İlerleme Modeli
- Kısa sprintler ve net **Definition of Done** ile kapsam şişmesini önleme.
- Önce **1–3 masallık çalışan ücretsiz MVP** çıkarıp kızınla ve arkadaşınla test etme.
- Geri bildirimlere göre yeni masallar, mini etkileşimler ve ses/görsel iyileştirmeleri ekleme.

## 3. Tablet ve Gelecek Fikirleri (Notlar)
- Çocukların tablet kullanımına uygun büyük dokunma alanları ve sade ekran yerleşimi.
- İlk aşamada **PWA (Ana Ekrana Ekle)** ile uygulama hissi ve çevrimdışı önbellekleme; ileride istenirse iOS/Android paketleme.
- **Gelecek Fikir Notu:** İleride *Pamuk Prenses* gibi masallarda karakter seçimlerinin çok temel İngilizce komut/kelimelerle sesli kontrol edildiği etkileşimli hikaye-oyun formatı değerlendirilebilir.

## 4. Önerilen Hikaye JSON Veri Yapısı (MVP)
Her masal `data/stories/<slug>.json` altında kendi dosyasında tutulur. Ana ekranda Türkçe çeviri gösterilmez; `tr` alanları yalnızca açılır/kapanır **"Veliler İçin Türkçe İpucu"** panelinde, kelime kartı detaylarında veya masal seçim kartında kullanılır. Ses dosyası (`.mp3`) bulunmadığında istemci tarafında tarayıcı ses sentezi (Web Speech API) yedek olarak devreye girer.

```json
{
  "id": "the-tortoise-and-the-hare",
  "title": { "en": "The Tortoise and the Hare", "tr": "Kaplumbağa ile Tavşan" },
  "level": "Pre-A1",
  "characters": ["Hare", "Tortoise"],
  "repeatedPatterns": ["The Hare is fast.", "The Tortoise is slow."],
  "coverImage": "assets/images/tortoise-hare/cover.png",
  "badge": { "id": "steady-explorer", "titleTr": "Sabırlı Kaşif", "icon": "🐢" },
  "pages": [
    {
      "pageNumber": 1,
      "sceneSummaryTr": "Veli için kısa sahne özeti",
      "image": "assets/images/tortoise-hare/page-1.png",
      "imageAlt": "İngilizce görsel açıklaması",
      "sentences": [
        { "id": "p1-s1", "en": "Look! It is the Hare.", "audio": "assets/audio/tortoise-hare/p1-s1.mp3" }
      ],
      "words": [
        { "word": "hare", "tr": "tavşan", "image": "assets/images/words/hare.png", "audio": "assets/audio/words/hare.mp3" }
      ],
      "parentTipTr": "Çocuğa sorulabilecek basit yönlendirme"
    }
  ],
  "endActivity": {
    "type": "listen-and-match",
    "promptTr": "Sesi dinle ve doğru resmi seç!",
    "items": [
      { "word": "hare", "tr": "tavşan", "image": "assets/images/words/hare.png", "audio": "assets/audio/words/hare.mp3" }
    ]
  }
}
```