# AAG Live Score v1.0
Bağımsız, mobil odaklı futbol canlı yayın skorboard'u. AAG apps için hazırlanmıştır.

## 1. Ücretsiz demo (lokal)
ZIP'i aç. Terminalde bu klasöre gir ve `python -m http.server 8000` çalıştır.
Tarayıcıda http://localhost:8000 adresini aç ve **Demo modunu aç** butonuna bas.
Demo, aynı tarayıcıdaki sekmelerde ortak localStorage verisi kullanır; farklı telefonları bağlamaz.
Başka bir maç uygulamasında kullanmak için aşağıdaki gerçek sunucu kurulumu gereklidir.

## 2. Supabase: yeni bağımsız proje
1. https://supabase.com/dashboard adresinden yeni bir proje aç: **aag-live-score**.
2. SQL Editor → New query → `supabase.sql` içeriğinin tamamını yapıştır → Run.
3. Sonuçtaki **MAC_OLUSTURMA_KODU** değerini güvenli bir yerde sakla.
4. Proje Connect/API Keys alanından Project URL ve **publishable key** (eski projede anon key) al.
5. `config.js` dosyasındaki supabaseUrl ve supabaseKey alanlarına bunları yerleştir. Secret veya service_role key KULLANMA.
6. Supabase Data API'nin açık ve public şemasının erişilebilir olduğunu doğrula.

## 3. GitHub ve GitHub Pages
1. GitHub'da yeni, bağımsız `aag-live-score` deposu aç.
2. `index.html`, `style.css`, `app.js`, `config.js`, `README.md` dosyalarını deponun köküne yükle. SQL dosyası da kaynak olarak yüklenebilir; içindeki kurulum kodu verisi sunucuda üretilir.
3. Pages için GitHub Settings → Pages → Deploy from a branch → main / (root) → Save.
4. Pages'in yayımladığı HTTPS adresini aç. Kullanılabilirlik GitHub planına ve şube/depo görünürlüğüne bağlıdır. GitHub Pages yerine mevcut web hostinginin bir klasörüne de bu statik dosyaları yükleyebilirsin.
5. Web sayfasında maç oluşturma kodunu gir, Yeni maç oluştur'a bas.
6. Yönetim adresi ile yayın adresini sakla; yönetim adresi özel, yayın adresi sadece okumaya yetkilidir. Yeni maç yeni URL'ler oluşturur.

## 4. PRISM Live Studio ile maç yayını
- Huawei Pura 90: PRISM'i aç → My Studio → Widget → Web → **Şeffaf yayın ekranı** bağlantısını yapıştır, boyutunu ve konumunu ayarla.
- İkinci telefon: **Skor kumandası** bağlantısını tarayıcıda aç.
- Önce YouTube'da liste dışı bir deneme yayını yap. PRISM'in şeffaf arka planı, URL hash kısmını koruması, yerleşimi ve ağ bağlantısını cihaz üzerinde doğrula.
- Skorlar ve saat yaklaşık 1,5 saniye aralıkla sunucudan okunur; internet gecikmesi eklenebilir. Saat her karede yerelde hesaplanır; arka planda bekleme veya sayfa yenilenmesi süreyi sıfırlamaz.
- Devre başlangıcı: 1. devreyi 00:00, 2. devreyi ayarlanan devre süresinden başlatır. Devre arası veya maç sonu saat durur. Otomatik devre kapatma yoktur; hakemin uzatmalarını izleyebilmek için manuel kontrol edilir.

## 5. Özellikler
Skor +/−, kart +/−, başlat/durdur, süre düzeltme, 1. ve 2. devre, sponsor adı ve HTTPS logo adresleri, üç tema, gol bildirimi ve yayın görünümü. Takım ve sponsor görselleri doğrudan HTTPS adresinden yüklenir; dosya yükleme sonraki sürüme bırakıldı.

## Güvenlik ve işletim
- Veritabanı özel şemadadır. Anon rolüne tablo erişimi verilmez. RPC fonksiyonları ayrı okuma ve kumanda UUID'leri gerektirir. Yönetim kodu DB'de oluşturulur. Kumanda bağlantısını paylaşmayın; kaybolursa yeni maç oluşturun.
- Yeni maç oluşturma kodunu GitHub'a, config.js'ye veya ekran görüntülerine koymayın.
- Ücretsiz altyapı planlarının kota ve kullanım koşulları değişebilir; sürekli yüksek trafikte sorgu sayısını izleyin. Demo için altyapı gerekmez.
- Bu sürüm tek operatör kullanımına odaklıdır. Aynı anda iki kumanda değişiklik yaparsa veritabanı revizyon denetimi eski yazmayı reddeder; tekrar deneyin.
- Bu paket canlı Supabase hesabına kurulmuş değildir. Gerçek SQL ve iki cihaz entegrasyon testi kurulumdan sonra yapılmalıdır.
- PRISM kılavuzu: https://guide.prismlive.com/mobile/guides/widgets-and-effects/web-widget/using-web-browser-widget
- Supabase API anahtarları: https://supabase.com/docs/guides/getting-started/api-keys
