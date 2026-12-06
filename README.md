# ANATOMİ — Akademik Atlas ve Ders Kütüphanesi

Dr. Öğr. Gör. **Bekir Dağdeviren**’in kaynak notları temel alınarak hazırlanmış bağımsız öğrenci projesi. Fırat Üniversitesi’nin resmî sitesi değildir; hocanın veya üniversitenin onay verdiği iddia edilmez.

**Site tasarım ve geliştirme:** Muhammet TUĞRUL. Ders notlarının kaynak atfı Dr. Öğr. Gör. Bekir Dağdeviren olarak korunur.

## Kesit Laboratuvarı: aynı noktayı üç düzlemde izleme

`#/kesit/v1` bağlantısı Nilearn üzerinden dağıtılan MNI152 T1 ortalama beyin şablonunu açar. Hasta verisi veya üçüncü taraf görüntüleyici kullanılmaz. Aksiyel, koronal ve sagittal görünümler **aynı hacimden** üretilir; kesite tıklama, odaktaki ok tuşları ve sürgüler seçili vokseli günceller. Ekrandaki L/R/A/P/S/I işaretleri dil değişse bile anatomik yönü korur. Bir başlangıç noktası koyup başka bir dilime geçerek şablon uzayında iki nokta arası Öklid mesafesini ölçebilirsiniz. “Ayna konuma geç” yalnızca X koordinatını orta hatta göre yansıtır; doku eşleştirme veya yapı tanıma yapmaz.

Öğretim üyesi hedef nokta, ipucu ve kabul yarıçapı belirleyerek bir **nokta bulma görevi** bağlantısı oluşturabilir. Öğrenci üç görünümde noktasını seçer ve seçimi ile hedef arasındaki mesafeyi kontrol eder. Görev bağlantısı soruyu ve hedefi içerir; puan toplayan veya güvenli bir sınav değildir.

Başlıklı kayıt ve kişisel yorum **Araştırma dosyam** içinde ders pasajları ve yayınlarla birlikte saklanabilir, sunulabilir ve metin olarak indirilebilir. Konum bağlantısı iki noktanın koordinatlarını içerir; başlık veya yorum içermez. Hacim yalnız laboratuvar veya ilgili sunum slaytı açılınca yüklenir. Kaynak, izin ve tekrar üretim: `public/sections/SOURCE.md`, `public/sections/LICENSE.txt`, `scripts/prepare-section-template.py`.

## Atlas Edition — görsel tasarım ve Figma

Genel Bakış sayfasındaki kapak levhasını oklarla değiştirin; Latince başlığa dokunarak ilgili derse geçin. Dört çalışma istasyonunun çizimleri yerel SVG’dir. Kapak görselleri temsili illüstrasyonlardır, tıbbi referans değildir. Mobil ve sağdan sola görünümler aynı içerik ve işlem sırasını korur; otomatik kayan galeri yoktur.

[Figma aktarım paketi](design/figma/Atlas-Edition.zip) masaüstü ve mobil SVG panolarını, renk token’larını, font lisanslarını ve Figma Desktop için yerel katman aktarım kodunu içerir. [Aktarım ve tekrar üretim talimatları](design/figma/README.md). Uygulama dosyaları ile tasarım paketinde aynı `src/editionTokens.json` kullanılır.

## Anatomi Merceği: yapıdan araştırma dosyasına

**Anatomi Merceği** (`#/mercek`) derslerin editoryal paragraflarını, tablo satırlarını ve 26 şemanın etiketlerini yerel olarak arar. Örneğin `#/mercek?q=Radius&b=Ulna` iki yapıyı yan yana gösterir; **Aynı pasajda** yalnız iki terimin beraber geçtiği kayıtları getirir. Şemadaki başka bir etiketten yeni karşılaştırma başlatabilir, **Dersler arası iz** ile eşleşmeleri derse göre süzebilirsiniz. Sorgu adresi paylaşılabilir; kişisel araştırmacı notları adrese eklenmez.

Seçilen pasajlar, dili ve kaynak bölümü korunarak **Araştırma dosyam** içinde saklanır. Kendi notunuzu ekleyebilir, dosyayı kaynak bağlantılarıyla düz metin olarak indirebilir veya seçtiğiniz pasajları şemalarıyla sınıfta sunabilirsiniz. PDF sayfaları bölümün konusuna referanstır; pasajlar özgün PDF'den doğrudan alıntı değildir. **Bilimsel yayınları tara** ayrıca Europe PMC REST API’sinden en çok sekiz yayın künyesi getirir. İstek yalnızca kullanıcı aramayı başlatınca yapılır; araştırmacı notları gönderilmez. Yayınlar kaynak kaydına bağlanır, dosyaya eklenebilir ve RIS olarak aktarılabilir. Servis erişilemezse yerel arama çalışmaya devam eder. Bu araç kapsamlı sistematik derleme, makale kalitesi değerlendirmesi veya klinik karar sistemi değildir. Tarayıcı verilerinin silinmesi dosyayı kaldırır; taşınabilir kopya için indirme kullanılır.

## Akademik kullanım

Ana sayfadaki anatomik levhalar ilgili konu anlatımlarına açılır. **Ders Planlayıcı** (`#/ders-planlayici`), öğretim üyelerinin ders başlığı ve öğrenme hedefleri belirlemesine, konuları seçip sıralamasına ve özgün PDF kaynaklarıyla bir ders planı yazdırmasına olanak verir. **Yeni plan** her ders için ayrı bir taslak açar. **Planı kaydet** geçerli taslağı arşive ekler veya seçili kaydı günceller. Önceki sürümdeki plan arşivde görünür; kayıtlar bu tarayıcıya özeldir. Hesap veya bulut eşitlemesi yoktur.

**Sunumu başlat** planı sınıfa yansıtılabilecek biçimde açar: ilk slaytta hedefler ve konu sırası, ardından her konu için görsel anlatım ve yanıtı öğretim üyesinin açabileceği bir tartışma sorusu yer alır. Ok tuşlarıyla slaytlar arasında geçilir, Esc ile düzenleyiciye dönülür. Sunum, sitenin mevcut üç dildeki ders metinlerini ve tekrar sorularını kullanır. Öğrenciler ders kütüphanesi, 3B atlas, video ve sınav araçlarını aynı platformda kullanmaya devam edebilir.

## Topluluk panosu (`#/topluluk`)

Forum ve sosyal akışın ortasında bir sınıf panosu: soru sor, not paylaş, yorumla, beğen. Menüdeki **Topluluk** girişi ve ana sayfadaki şeritten açılır.

- **İki gönderi türü:** `Soru sor` ve `Not paylaş`. Her gönderiye etiket (Genel, Osteoloji, Arthrologia, Myologia, Nöroanatomi, Klinik bağlantı, Çalışma tekniği) ve isteğe bağlı ders bağlantısı (`Ders 1–11`) eklenir; ders etiketi ilgili konu anlatımına tek tıkla gider.
- **Akış:** Tümü / Sorular / Notlar sekmeleri, etiket süzgeçleri, Türkçe karakter duyarlı arama, Yeni–Popüler sıralaması; sabitlenmiş açılış gönderisi listenin başında kalır.
- **Sohbet:** Gönderiler altında satır içi yorumlar ve beğeniler bulunur. Yeni içerik diğer cihazlara en geç 15 saniyelik pano yoklamasıyla yansır; sekme odağa geldiğinde pano hemen yenilenir.
- **Kaydedilenler:** Yer imi düğmesiyle gönderiler kişisel olarak kaydedilip “Kaydettiklerim” sekmesinde süzülebilir; bu liste cihazda tutulur ve aynı tarayıcının diğer sekmeleriyle eşitlenir.
- **Kalıcı ortak pano:** Gönderi, yorum ve beğeniler Supabase Postgres'te saklanır. Tablo erişimleri RLS ile korunur; gönderi/yorum/beğeni yazma işlemleri herkese açıktır, bu sürümde hesap veya kimlik doğrulama yoktur. Beğeni ve kendi gönderisini silme, cihazın yerel depolamasında saklanan sabit aktör UUID'siyle ilişkilendirilir; bu bir kullanıcı hesabı değildir.
- **Görünen ad ve sınırlar:** Görünen ad (`anatomi-topluluk-profil`) yalnızca cihazda tutulur; toplulukta gönderi/yorum yazarken sunucuya içerik ve görünen ad gider. Hassas kişisel bilgi paylaşmayın. Supabase yapılandırılamazsa geliştirme/yerel modda pano localStorage'a düşebilir.
- **Mimari ve test:** `src/forum/remote.js` PostgREST istemcisi, `src/forum/config.js` ortam yapılandırması, `src/hooks/useCommunity.js` uzaktan pano ve yenileme kancasıdır. `VITE_FORUM_MODE=local` yerel modu, `VITE_FORUM_MODE=remote` uzaktan modu zorlar; aksi halde Supabase URL/anahtarı varsa uzaktan mod seçilir. `npm run test:forum` iki ayrı tarayıcı ile mock PostgREST backendinde paylaşım, beğeni, yorum ve canlı yenilemeyi sınar. Arayüz üç dilde (TR/EN/AR) çalışır; Arapça sağdan sola okunur.

## Çalıştırma

Node.js 22+ önerilir.

```sh
npm ci
npm run dev          # 0.0.0.0:5173
npm run build        # dist/
npm run preview
```

React 19 + Vite, yerel fontlar ve Lucide ikonları. Backend, API anahtarı veya ziyaretçi hesabı gerekmez.

## İki okuma biçimi

- **Sitede oku:** Kaynaklar okunarak, kavramları ve ilişkileri açıklayacak şekilde yeniden yazılmış Türkçe konu anlatımı. 11 ders + 1 kaynak rehberi; 119 ana bölüm, 230 açıklayıcı alt bölüm, yaklaşık 43.700 kelimelik anlatım (şema açıklamalarıyla yaklaşık 45.500) ve 58 açılır tekrar sorusu. İçindekiler, karşılaştırma tabloları, akışlar, terim kartları ve konu içine yerleştirilmiş 26 numaralı öğretici şema içerir. Atlas tarzı temsili kapaklar da korunur. **Otomatik slayt metni veya sayfa görüntüsü göstermez.** Google isteği gerekmez.
- **PDF’yi aç:** Hocanın özgün belgesi Google Drive `/preview` iframe’inde görüntülenir; indirme zorunluluğu yoktur. Erişim dosyanın mevcut paylaşım izinlerine bağlıdır. Anonim erişim ayrıca doğrulanmalıdır.

İlk sürümdeki “Kaynağın tamamı / Hızlı tekrar” seçimi kaldırılmıştır. Web okuyucusunun tek ana içeriği artık yazılmış ders anlatımıdır. PDF bağımsız bir okuma seçeneğidir. Kaynak sahibi ile web metninin hazırlayanı ayrı belirtilir; yeniden yazılan metin hocanın kendi eseri veya onayladığı ders kitabı olarak sunulmaz.

## Dil desteği (Türkçe · English · العربية)

Arayüz üç dilde çalışır: **Türkçe**, **English** ve **العربية**. Dil seçici masaüstünde üst çubukta, mobilde menünün içinde (TR/EN/AR) yer alır; seçim `anatomi-language` anahtarıyla cihazda saklanır ve Arapça seçildiğinde belge yönü `dir="rtl"` olur.

- **Çevrilen:** menü ve gezinme, ana sayfa bölümleri, ders başlıkları ve kısa açıklamaları, kategori etiketleri, atlas sayfası, quiz/alıştırma arayüz metinleri, PDF okuyucu, kaynak sayfası, yardım penceresi, atıf ve erişilebilirlik etiketleri (~470 sözlük satırı).
- **Ders gövdesi de çevriliyor:** her dersin İngilizce ve Arapça metni `src/content/lessons/i18n/{en,ar}/<no>.js` altında, Türkçe kaynağın bölüm kimlikleriyle eşleşen bir yama olarak durur. `src/content/lessonI18n.js` bu yamayı Türkçe derse aktarır: paragraf, alt bölüm, tablo, uyarı, sözlük ve tekrar soruları yerinde değişir; bölüm `id`'leri, kaynak sayfaları ve şema anahtarları Türkçe asıldan gelir. Aynı dosya çalışma rehberini (`guide`) ve o dersin sınav anlatımlarını (`teaching`) da çevirir.
- **Eksik çeviri güvenli düşer:** bir ders için yama yoksa sayfa Türkçe metni gösterir ve "bu ders henüz çevrilmedi" notu (çevrilen ders sayısıyla) görünür.
- **Tutarlılık denetimi:** `tests/lesson-i18n.test.js` her çevirinin paragraf/alt bölüm/tablo satırı sayısının Türkçe asılla aynı olduğunu, İngilizce gövdede Türkçe cümle kalmadığını ve sınav anlatımlarının da çevrildiğini doğrular. Sayı uyuşmazsa birleştirme sessizce kaymaz, test kırılır.
- **İçerik bankaları da çevriliyor:** yerel quiz bankası (12 set, 120 soru; `src/content/quizBank/i18n/{en,ar}.js`), “Kendini sına” alıştırma bankası, 26 ders şemasının başlık/alt yazı/etiketleri ve sınav anlatımları üç dilde durur. Çeviri yapısı bozamaz: aynı soru ve etiket sayısı, aynı doğru indeks, aynı soru tipi; metinler gerçekten farklı olmak zorundadır (`tests/quiz-i18n.test.js`, `tests/practice-i18n.test.js`, `tests/diagram-i18n.test.js`). Şema dosya adları diller arasında aynı kalır, görsellerin içine metin gömülmez; etiketler arayüzde çizilir. Arapçada soru metinleri ve seçenekler `dir="auto"` ile yazılır.
- Arapça ders notu ve özgün PDF’ler **Kaynaklar** bölümündedir.
- **İngilizce ve Arapça metinler isteğe bağlı yüklenir:** çeviri verileri (`src/content/packs/{en,ar}.js`, her dil ayrı bir parça) yalnızca o dil seçildiğinde indirilir; Türkçe ziyaretçi bunları indirmez. Dil değiştirilirken yeni dilin paketi hazır olana kadar ekran eski dilde kalır, sonra tüm metinler birlikte değişir.
- Sözlük `src/data/i18nPhrases.js` (düz JS), dil meta verisi `src/data/i18nMeta.js`, ders başlıkları `src/content/localizedContent.js` içinde. `tests/i18n.test.js` her Türkçe satırın İngilizce ve Arapça karşılığı olduğunu, her dersin çevrilmiş başlığı bulunduğunu ve bileşenlerdeki tüm `tr()` anahtarlarının sözlükte tanımlı olduğunu doğrular.

## Kaynaklar sayfası ve telif

Lisanslı kitap/atlas arşivi (**Netter, Gray’s, Sobotta, Moore, BD Chaurasia, Clemente, McMinn** vb.) ve paylaşılan Drive/MEGA klasör bağlantıları siteden **kaldırıldı**: bunlar telif hakkı korunan eserlerdir ve yeniden dağıtılamaz. `#/kitaplar` adresi geriye dönük uyumluluk için `#/kaynaklar` sayfasına yönlenir.

Kaynaklar sayfasında yalnızca şunlar listelenir:

- **Arapça ders notu** — hocamızın ders notlarının Arapça çevirisi, Google Drive dosya kimliği `1syfu-piLHAh3dPNlnqRuB2q3GfmURTu6` ile sitede gömülü okuyucuda açılır (`src/data/resources.js`).
- **Açık lisanslı / ücretsiz kaynaklar** — OpenStax *Anatomy and Physiology 2e* (CC BY 4.0), Wikimedia Commons anatomi kategorisi (dosya bazında lisans), kamu malı Gray’s Anatomy (1918) ve yalnızca bağlantı verilen ücretsiz makale siteleri. Her kartta lisans etiketi görünür, dosya barındırılmaz.
- **Hocamızın Drive arşivi** bağlantısı ve telif notu.

## Video konu anlatımı (`#/videolar`)

Derslerin **NotebookLM** ile üretilmiş video anlatımları sitede ayrı bir bölümde, ders ders listelenir. Video dosyaları depoda tutulmaz; hocanın Drive klasöründeki kayıtlar gömülü Drive oynatıcısıyla açılır.

- **Katalog:** `src/content/videos.js` — her ders için Drive dosya kimliği, süre ve üç dilli özet. Yeni bir video eklendiğinde tek yapılacak şey bu dosyaya bir satır eklemek; sayfa, sayaçlar ve süreler otomatik güncellenir.
- **Sayfa:** `#/videolar` (`src/pages/VideosPage.jsx`). Kartlar ders kapak görseli, süre ve konu grubu filtresiyle gelir; oynatıcı sayfa içinde açılır, `Esc` ile kapanır.
- **Ders bağlantısı:** Ders sayfasındaki araç çubuğu ve içindekiler sütununda “Videosunu izle” düğmesi o dersin oynatıcısını açar; oynatıcıdan da yazılı anlatıma dönülür.
- **Parçalı ders:** Anatomiye Giriş videosu altı sayfa aralığına bölünmüş hâlde yayınlanır; oynatıcıdaki parça düğmeleriyle geçilir.
- **Birleşik kayıt:** On iki dersin kesintisiz kaydı sayfanın üstünde ayrı bir kart olarak sunulur.
- **Hazırlanan dersler:** Henüz kaydı eklenmemiş dersler “Video hazırlanıyor” olarak dürüstçe listelenir; kayıt eklenince karta dönüşür.
- **Künye:** Videoların NotebookLM ile kaynak notlardan üretildiği, hocanın kendi sesi veya onayladığı bir yayın olmadığı sayfada ve oynatıcıda belirtilir.
- **Erişim:** Drive dosyaları “bağlantıya sahip olan herkes okuyabilir” olarak paylaşıldığı için oynatıcı üyelik istemez; dosya sahibi paylaşımı kaldırırsa oynatıcı çalışmaz, “Drive’da aç” bağlantısı kullanılabilir.

## 3D Anatomi Atlası (gömülü görünüm)

Site, Muhammet TUĞRUL’un kendi yayımladığı **TUĞRUL ATLAS — İnteraktif Anatomi Atlası** sayfasını gömülü olarak açar: `https://keykavus324-svg.github.io/anatomyATLAS/`. Atlas, “Bir Muhammet TUĞRUL projesi” olarak sayfada belirtilir.

- **Tek atlas sayfası:** `#/atlas` sayfası atlası tek bir gömülü pencerede gösterir. Yenileme, tam ekran ve “Yeni sekmede aç” düğmeleri araç çubuğundadır.
- **Ders bağlantısı yok:** Atlas sahneleri ve ders eşleşmeleri kaldırıldı; atlasın kendi menüleri (görünümler, kesit düzlemleri, sistemler) pencerenin içinde çalışır.
- **Erişilemeyen ağ durumu:** Atlasın adresine ulaşılamazsa boş bir çerçeve bekletmek yerine uyarı gösterilir ve “Yeni sekmede aç” seçeneği sunulur. Site atlas olmadan da çalışır.
- **Eski bağlantılar:** `#/atlas/<kimlik>` biçimindeki eski bağlantılar da aynı atlas sayfasını açar.
- **Gömülü görünümün sınırı:** Gömülü pencere ile site arasında durum senkronizasyonu yoktur; atlasın içindeki her etkileşim adres çubuğuna yazılmaz.

## Özellikler

- Türkçe/Latince katalog araması; Türkçe karakterlerin ASCII karşılıklarını da destekler.
- Konu filtreleri, sıralama, kart ve liste görünümü.
- Masaüstü ve mobil içindekiler; uzun derslerde kaydırılabilir konu listesi ve ayrıntılı alt başlıklara odaklanarak geçiş.
- Yazı boyutu ayarı, okuma ilerlemesi, terim kartları ve açılır cevaplar.
- 26 yerel ders şekli ve 6 sınav anlatım haritasının tamamı: gözden geçirilmiş gerçekçi anatomi plakaları (SVG içine gömülü raster, numaralı pinli); açıklamalar metin olarak da okunabilir.
- Şemalarda büyütme, %100–300 yakınlaştırma, iki parmak pinch ve ctrl-tekerlek, mobil kaydırma, odak sınırlandırma ve Escape ile okuyucuya dönüş.
- `/#/ders/0` … `/#/ders/11` adresleri; yenileme, geri/ileri gezinme.
- Web ve PDF arasında ortak kaydetme ve okundu durumu.
- Son açılan belgeye ve okuma biçimine dönüş; sayfa/scroll konumu saklanmaz.
- Mobil menü, klavyeyle kullanılabilen diyaloglar, Escape ile kapatma.
- Ana sayfanın parşömen, adaçayı ve gül tonlarındaki atlas tasarımı korunur.
- Kullanıcının seçtiği kaburga–sternum amblemi; ana menüde detaylı SVG, mobil/altbilgide sadeleştirilmiş simge ve uyumlu favicon.
- Latince–Türkçe anlık terim arama (i/ı, ş/s, ğ/g duyarsız), Terminologia Anatomica kartları ve yıldızlı tekrar listesi (`/#/tekrar`).
- Sistemler arası yapışkan hızlı geçiş barı; tek dokunuşla iskelet, kas, dolaşım, sinir, solunum ve sindirim dersleri.
- Ders başına 5 soruluk mini test (şekilden yapı bulma + terim eşleştirme) ve ders metnine dağıtılmış Klinik Bağlantı kutuları (TR/EN/AR).
- Koyu tema düğmesi (seçim cihazda saklanır), ilk açılışta saf CSS yükleniyor iskeleti, OpenGraph paylaşım kartı.
- PWA: uygulama kabuğu çevrimdışı çalışır; plakalar ve kesit hacimleri ilk kullanımda önbelleğe alınır.
- Mobilde konu metni aşağıdan açılan sürüklenebilir çekmecede (46/72/92 vh).
- Video konu anlatımı: `#/videolar` sayfasında ders ders NotebookLM videoları, parçalı oynatma, konu filtreleri ve ders sayfalarından doğrudan erişim.
- 3B anatomi atlası: Muhammet TUĞRUL’un TUĞRUL ATLAS’ı `#/atlas` sayfasında gömülü olarak açılır; tam ekran, yenileme, yeni sekmede açma ve ağ engeli için yedek açılış bulunur.
- Topluluk panosu (`#/topluluk`): Supabase'te kalıcı soru/not gönderileri, yorumlar ve beğeniler; cihazlar arası 15 saniyelik canlı yenileme, etiket/ders süzgeçleri ve cihazda tutulan görünen ad.
- Yerel anatomi quizleri (`#/quizler`): 12 konu seti × 10 = 120 özgün soru, dört yanıt biçimi (çoktan seçmeli, doğru/yanlış, çoklu seçim, sıralama), 86 şekilli soru, set bazlı arama/kategori/favori filtreleri ve her sorudan sonra doğru yanıt + açıklama.
- Sınav simülasyonu (`#/sinav`): tüm setlerden dengeli çekilen 10/20/30 soruluk karışık kâğıt, soru başına 45 saniyelik sayaç, soru paleti, Alt+ok geçişi, sınav sırasında yanıt gizliliği, boş bırakırken onay, sonda puan halkası + set/konu bazlı döküm.
- Ustalık haritası: çözülen set, yanıtlanan soru, doğru oranı, çalışma serisi, doğruluk seyri, zayıf konular ve en düşük ustalıklı setler; `anatomi-quiz-history-v1` anahtarında yalnız cihazda tutulur, tek tuşla temizlenir.

## İçerik ve kaynak düzeni

Kaynak dosyalar dört klasörde toplanmıştır: sayfa bileşenleri `src/pages/`, saf veri ve algoritma modülleri `src/data/`, React kancaları `src/hooks/`, stil dosyaları `src/styles/`. `src/` kökünde yalnızca uygulama kabuğu kalır: `main.jsx` (giriş + kabuk), `i18n.jsx` (dil sağlayıcısı), `routing.js` (hash tabanlı yönlendirme) ve `editionTokens.json` / `courseManifest.json`.

| Yol | Amaç |
|---|---|
| `src/data/data.js` | Doğrulanan 12 Drive kimliği, özgün adlar, kategori bilgileri |
| `src/content/lessons/{0..11}.js` | Elle yazılmış açıklamalar; tek ders / tek dosya |
| `src/data/lessons.js` | Alt bölümleri, tabloları ve şema açıklamalarını içeren okuma süresi hesabı |
| `src/content/diagrams.js` | Şema başlıkları, erişilebilir açıklamalar ve numaralı anahtarlar |
| `src/components/InstructionalFigure.jsx` | Konu içi şekil ve klavyeyle kullanılabilen büyütme penceresi |
| `public/diagrams/` | Proje için çizilen 26 SVG; slayt görüntüsü veya atlas kopyası değildir |
| `scripts/build-diagrams.mjs` | Elle tanımlanan SVG geometrisinden yerel şekilleri yeniden üretir |
| `src/pages/LessonPage.jsx` | Tek sürümlü, yerel konu anlatımı okuyucusu |
| `src/data/i18nPhrases.js` | Arayüz sözlüğü: her satır `[Türkçe, English, العربية]`; eksik çeviri Türkçeye düşer |
| `src/i18n.jsx` · `src/data/i18nMeta.js` | `LanguageProvider`, `useI18n`, `tr()`, `useLocalizedContent`; dil listesi ve `dir` bilgisi |
| `src/content/packs/` | Dil başına çeviri paketi (`en.js`, `ar.js`) ve `loadTranslationPack` yükleyicisi; paketler tembel yüklenir |
| `src/content/localizedContent.js` | Ders başlıkları/açıklamaları ve kategori adlarının EN/AR karşılıkları |
| `src/components/LanguageSwitch.jsx` | Üst çubuk ve menüdeki TR/EN/AR dil seçici |
| `src/data/resources.js` | Arapça not kimliği ve açık lisanslı kaynak listesi |
| `src/pages/ResourcesPage.jsx` · `src/styles/resources.css` | Kaynaklar sayfası, gömülü Arapça PDF okuyucusu ve lisans notları |
| `src/data/atlas.js` | TUĞRUL ATLAS kaynak bilgisi (adres, başlık, hazırlayan) |
| `src/pages/AtlasPage.jsx` | Gömülü TUĞRUL ATLAS sayfası: araç çubuğu, gömülü pencere, kullanım rehberi, erişim uyarısı |
| `src/styles/atlas.css` | Atlas sayfası, ana sayfa atlas bandı ve ders atlas bağlantısının biçimi |
| `tests/atlas.test.js` | TUĞRUL ATLAS adresi, atlas yolları ve Zygote bağlantısının kalmadığı kontrolü |
| `src/courseManifest.json` | Kaynak PDF sayfa sayıları ve SHA-256 kimlikleri |
| `reference/course-content/` | Editoryal kontrol için 697 kaynak sayfanın metin ve görsel arşivi; **public değildir, production build’e kopyalanmaz** |
| `public/brand/` | Seçilen logo, şeffaf SVG amblem ve tam logo, PNG sunum dosyası ve küçük boyut amblemi |
| `public/atlas/` | Dokuz temsili kapak; özgün atlas şekilleri değildir |
| `docs/content-notes.md` | Kapsam, düzeltmeler, inceleme sınırları ve yayın kontrolü |
| `docs/full-course-coverage.json` | 115 anatomi bölümünün son ayrıntılı anlatım başlıkları ve ilgili kaynak sayfa aralıkları |

Her bölüm `sourcePages` alanıyla kaynak PDF’nin gerçek sayfalarına bağlanır. Sayfa aralığı konu ilişkisini gösterir; her cümlenin kaynakta birebir bulunduğu anlamına gelmez. Açıklama, örnek ve düzeltmeler editoryal çalışmadır. Katalog ve yazılı içerikler statiktir; Drive değişiklikleri otomatik içeri alınmaz.

### Referans arşivini yeniden üretme

```sh
# Hak sahibinin sağladığı özgün PDF’leri git tarafından yok sayılan google_drive/ içine koyun.
python -m venv .venv
.venv/bin/pip install -r scripts/requirements-content.txt
.venv/bin/python scripts/import-course-content.py
```

Bu araç **ders anlatımı yazmaz**. Yalnızca `reference/course-content/` altındaki kaynak karşılaştırma arşivini yeniler. OCR veya tıbbi doğrulama yapmaz. Arşiv kayıtlarındaki `image` yolları arşiv köküne göredir; uygulama bu dosyaları istemez. Ham PDF ve sanal ortam commit edilmez.

## Haklar ve doğruluk

- [Akademik profil](https://abs.firat.edu.tr/tr/bdagdeviren)
- [Kaynak Drive klasörü](https://drive.google.com/drive/folders/1iAuY6LhNDTXsT6exyIzJiojeB_CLaeSz)
- **Lisanslı kitap ve atlas PDF’leri kaldırıldı.** Site artık Netter, Gray’s, Sobotta, Moore ve benzeri telifli eserleri listelemez, önizlemez veya bağlantılamaz. Yerine yalnızca hocanın Arapça ders notu ve açık lisanslı kaynaklar sunulur. Lisans etiketleri kaynağın kendi beyanına dayanır; yayın öncesi her bağlantı yeniden doğrulanmalıdır.
- 12 kaynak dosya 14 Ekim 2026 tarihinde incelenmiştir. Akademik unvan ve atıf: Dr. Öğr. Gör. Bekir Dağdeviren, Fırat Üniversitesi Sağlık Bilimleri Fakültesi, Fizyoterapi ve Rehabilitasyon.
- Derslerin ana konu grupları anlatıma alınmıştır; bir sayfa veya kelime sayısı tıbbi doğruluk/eksiksizlik kanıtı olarak kullanılmaz. Öğretim elemanı denetimi henüz yapılmış değildir.
- 3B atlas (TUĞRUL ATLAS) Muhammet TUĞRUL’un kendi çalışmasıdır; site yalnızca onu kendi yayımlanmış adresinden gömülü olarak gösterir ve atlasın içeriğini kopyalamaz, yeniden barındırmaz veya değiştirmez.
- Atlas bölümü tıbbi tanı veya tedavi amacı taşımaz; ders çalışmasına yardımcı bir inceleme aracıdır. Gömülü görünümün çalışması atlasın yayımlandığı sunucunun erişilebilirliğine bağlıdır.
- Yapay zekâ ile üretilmiş kapaklar dekoratiftir. Konu içi SVG şemalar özgün ve numaralıdır, fakat sadeleştirilmiş/ölçeksizdir; uzman denetiminden geçmiş atlasların yerini almaz.
- `reference/` production’a alınmasa da Git deposunda bulunur. Depoyu veya arşivi paylaşmadan önce üçüncü taraf görseller dahil hak sahiplerinin izinlerini doğrulayın.
- Orijinal PDF’ler değiştirilmez veya uygulamayla yeniden yayımlanmaz. Kalıcı yayın öncesi kaynak ve web metinleri için paylaşım/düzenleme onayı alın.

## Gizlilik

`anatom-saved`, `anatom-completed`, `anatom-last`, `anatomi-last-mode`, `anatomi-reading-size`, `anatomi-quiz-saved`, `anatomi-quiz-studied`, `anatomi-quiz-last`, `anatomi-quiz-history-v1` (quiz ve sınav denemelerinin geçmişi), `anatomi-topluluk-profil` (topluluk görünen adı), `anatomi-topluluk-aktor` (cihaza özgü anonim forum aktörü) ve `anatomi-language` tarayıcıda saklanır. Topluluk gönderileri, yorumları ve beğenileri herkese açık Supabase backendine yazılır ve cihazlar arasında eşitlenir; forum hesabı/oturum açma yoktur. Diğer çalışma kayıtları sunucuya gönderilmez. PDF açıldığında Google’ın üçüncü taraf hizmetine istek gönderilir; web derslerini okumak Google isteği oluşturmaz. “Hocamız Hakkında” sayfasında resmî portre `apiabs.firat.edu.tr` üzerinden yüklenir; bu sayfa üniversitenin fotoğraf sunucusuna istek gönderir. Fotoğrafta `no-referrer` kullanılır. Fotoğraf yüklenemezse baş harfler ve resmî profile bağlantı gösterilir. Ders okuyucusu ve ana sayfa bu fotoğrafı istemez. 3B atlas bölümünde `www.zygotebody.com` adresine iframe isteği gönderilir ve erişilebilirlik ön kontrolü için aynı alan adına `no-cors` bir istek yapılır; web derslerini okumak bu isteği oluşturmaz.

## Testler

```sh
npm test             # 158 katalog/içerik/kaynak/dil/quiz/sınav/gezinme/atlas/alıştırma/tekrar/topluluk testi
npm run test:ui      # 69 Playwright senaryosu (alt küme: npm run test:ui -- -g "exam")
npm run build
```

UI testleri 5175 portunda ayrı Vite sunucusu açıp kapatır. Kısıtlı Linux ortamında `@sparticuz/chromium` ve `tar` kullanılır; geçici dosyalar `.playwright/` içinde tutulur. Standart Playwright kurulumunda `npx playwright test` de kullanılabilir.

Şekilleri yeniden üretmek için `python3 scripts/build-quiz-plates.py` (ders + sınav raster plakaları), `node scripts/build-diagrams.mjs` (kalan vektör ders şemaları) ve `node scripts/build-exam-diagrams.mjs` (kalan vektör sınav haritaları) çalıştırılır. Hangi kimliklerin plaka olarak gönderildiği sürümlenen `scripts/plated-lessons.json` ve `scripts/plated-exam.json` bildirimlerinde tutulur. Plaka kaynak illüstrasyonları git dışında `art-src/` içinde tutulur; numaralı pin hedefleri kodda sabittir (`scripts/build-quiz-plates.py` ve `src/content/diagramPins.js`), böylece etiket hedefleri sürüm kontrolünde denetlenebilir. Çıktılar `public/diagrams/` içinde sürümlenir; çalışma anında ağ veya görsel üretimi gerekmez. Plakalar gerçekçi öğretim çizimleridir: ölçeksizdir, atlas veya ders kitabı yerine geçmez.

Testler her anatomi bölümündeki ayrıntılı anlatımın varlığını ve kaynak-konu eşleşmesini, alt başlıklara masaüstü/mobil erişimi, 26 şemanın yüklenmesini, büyütme ve odak döngüsünü, mobil şekil taşmalarını, yazılmış derslerin varsayılan açılmasını, slayt isteklerinin olmamasını, daha önce eksik olan kas/sindirim/sinir başlıklarını, kaynak sayfa sınırlarını, PDF geçişini, klavye odağını, font/kaydetme/okundu durumunu ve 320/390/768 piksel genişlikleri kontrol eder. PDF iframe gerektiğinde fixture ile taklit edilir; test başarısı anonim Drive erişimi veya tıbbi denetim anlamına gelmez.

## Yayınlama

Statik barındırıcı: kurulum `npm ci`, build `npm run build`, yayın dizini **`dist`**. Depo kökünü veya `reference/` klasörünü web kökü olarak yayımlamayın. Alt dizine yayın için Vite `base` ve public görsel yolları uyarlanmalıdır. CSP kullanılıyorsa `frame-src` içinde `https://drive.google.com` ve `https://www.zygotebody.com`, `connect-src` içinde de `https://www.zygotebody.com` (atlas erişilebilirlik ön kontrolü) izinli olmalıdır. Gömülü atlas WebGL gerektirir; `iframe` için `allow="fullscreen; xr-spatial-tracking"` kullanılır.

Canlı geliştirme önizlemesi kalıcı dağıtım değildir. PR açılması siteyi otomatik yayımlamaz.

### Görerek öğren çalışma alanı

11 anatomi dersinin başında konuya özgü açıklama, şemaya geçiş kartları, görsel çalışma görevi, açılır örnek yanıt ve sık karıştırılan nokta bulunur. 26 mevcut şemada numaralı yapılar tek tek incelenebilir; alt açıklamalar aktif hatırlama için gizlenip ayrı ayrı açılabilir. Çizimin üzerindeki etiketler gizlenmez. Bu araçlar puanlı sınav değildir ve yeni kişisel veri kaydetmez. İçerik `src/content/studyGuides.js` dosyasında düzenlenir. Bu ekle birlikte 30 birim/içerik testi ve 25 tarayıcı senaryosu geçmektedir.

## Soru odaklı ayrıntılı anlatım

“Sitede oku”daki 11 anatomi dersine, notlar ve paylaşılan soru arşivi karşılaştırılarak 42 ayrıntılı açıklama, karşılaştırma tablosu, 42 gerekçeli alıştırma ve 6 özgün şema eklendi. PDF ders notları ve orijinalleri değişmedi. Kaynak/okunabilirlik sınırları okuyucuda görülebilir; puan veya eksiksiz sınav kapsamı garantisi verilmez. Konu bazında eşleşme ve editoryal sınırlar: [`docs/exam-content-audit.md`](docs/exam-content-audit.md). Ek şemaları üretmek için `node scripts/build-exam-diagrams.mjs` çalıştırılır.

## Kendini sına — görsel çalışma, deneme ve tekrar defteri

Menüden **Kendini sına** (`#/calis`) veya ana sayfadaki çalışma kartından açılır. Ders anlatımları ve PDF okuyucu değiştirilmeden ayrı çalışma alanı eklenmiştir.

- **Görsel yapı tanıma:** Mevcut 26 numaralı öğretici şemanın 125 yapı/kavram etiketinden üretilen çoktan seçmeli alıştırmalar. İsteğe bağlı sözel ipucu ve yalnız görsel alanında yatay büyütme. Şemalar ölçekli atlas veya bağımsız uzman doğrulaması olarak sunulmaz.
- **Deneme:** Daha önce yazılmış 42 gerekçeli konu sorusundan konuya ve sayıya göre örnekleme. Soru ve seçenek sırası karıştırılır; cevap anahtarı seçim sırasıyla birlikte taşınır. 10/20/30 dakika veya süresiz çalışma. Zamanlayıcı gerçek bitiş anını kullanır; sekme arka planda kalsa bile sonraki kontrolde süre aşımı işlenir. Yanıt gerekçeleri denemeden sonra açılır.
- **Sonuç:** Doğru, yanlış, boş ve ders bazında özet; her sorudan ilgili web dersinin gerçek bölüm başlığına odaklı dönüş. Gerçek sınav notu veya vize/final kapsamı garantisi verilmez.
- **Tekrar:** Kontrol edilen yanlış görseller, tamamlanan denemedeki yanlışlar ve boşlar tarayıcıdaki `anatomi-practice-v1` kaydına eklenir. İlk tekrar 24 saat sonra; sonraki doğru hatırlamalarda 1/3/7/14/30 günlük aralıklar uygulanır. Zamanı gelmeden manuel tekrar mümkündür. Temizleme işlemi ayrıca onay ister.

Tekrar verisi yalnız bu tarayıcıdadır, sunucuya gönderilmez ve cihazlar arasında eşitlenmez. Depolama kapalıysa uyarı gösterilir ve oturum içinde çalışma sürer. Devam eden sınav/çalışma sayfa yenilendiğinde saklanmaz; arayüz bunu açıkça belirtir. Bu oturumdan henüz kontrol edilmemiş yanıtlar yenilemede deftere yazılmaz. Soru bankasında kaynak sorularının birebir kopyaları veya yeni bir resmî cevap anahtarı yoktur.

## Anatomi Quizleri ve sınav simülasyonu

Menüden **Anatomi Quizleri** (`#/quizler`) ve **Sınav Simülasyonu** (`#/sinav`) ayrı girişlerdir; ana sayfadaki quiz şeridi ikisini de açar. Bölüm tümüyle yereldir: sorular, açıklamalar ve şekiller bu proje için üretildi, hiçbir yayıncı isteği yapılmaz.

- **Banka:** 12 konu seti × 10 soru = **120 özgün soru** (`src/content/quizBank.js`). Setler ders kütüphanesine bağlıdır; 1–11 arasındaki her anatomi dersi en az bir setle kapsanır, duyu organları seti ders numarası olmadan durur. Katalog grupları: Temel anatomi (1), Hareket sistemi (5), Organ sistemleri (6).
- **Dört yanıt biçimi:** 104 çoktan seçmeli, 5 doğru/yanlış, 5 çoklu seçim (hep-ya-hiç puanlanır), 6 sıralama (seçenekler karıştırılır, sıra konuma göre puanlanır). Biçim, sorunun içinde `type` alanıyla taşınır; motor `src/data/quiz.js` saf fonksiyonlardan oluşur ve rastgelelik kaynağı dışarıdan verilebildiği için testler determinizmi doğrular.
- **Şekiller:** 86 soru şekillidir; 30 ayrı şekil kullanılır (24 ders şeması + 6 quiz plakası: vertebra, sarkomer, kalp, göz, kulak, beyin). Plakalar numaralı pinli, kâğıt dokulu ve projeye ait öğretim çizimleridir; ölçeksizdir, atlas yerine geçmez.
- **Adım adım çözüm:** giriş (kapak şekli, soru biçimleri, ders bağlantısı) → her yanıttan sonra doğru yanıt + kısa açıklama → sonuçta puan halkası, konu konu doğruluk çubukları ve soru soru döküm. Favoriler, “çalıştım” işaretleri ve son açılan quiz cihazda saklanır.
- **Ders → quiz köprüsü:** her anatomi dersinin anlatım sayfasında (`#/ders/<no>`), o derse ait quiz seti kapak şekli, soru/şekil sayısı ve mevcut ustalığıyla birlikte durur; “Adım adım çöz” seti, “Sınav modunda çöz” o setin zamanlı kâğıdını açar. Kaynak rehberinde (ders 0) köprü görünmez.
- **Sınav simülasyonu:** kapsam adreste taşınır — `#/sinav` (tüm setler), `#/sinav?k=weak` (zayıf konular), `#/sinav?k=pratik` (şema pratiği), `#/sinav?k=<set-id>` (tek set). Kâğıt `pickBalanced` ile set set dengeli çekilir (10/20/30 soru), süre soru başına 45 saniyedir. Sınav sırasında doğru yanıt gösterilmez; soru paleti ve Alt+ok ile gezilir, boş bırakırken onay sorulur, süre biterse kâğıt kendiliğinden teslim edilir.
- **Rapor ve ustalık haritası:** puan halkası, set set ve konu konu doğruluk, kalan/harcanan süre, boş sayısı, “bundan sonra” listesi (zayıf konudan ilgili sete ve dersi anlatan web dersine bağlantı) ve tam döküm. Merkezdeki ustalık haritası çözülen set, yanıtlanan soru, doğru oranı, çalışma serisi, doğruluk seyri, zayıf konular (doğruluk < %85 ve en az 2 soru kanıtı) ve en düşük ustalıklı setleri gösterir. Ustalık, son deneme ile en iyi denemenin karışımıdır (`round((0.6 × son + 0.4 × en iyi) × 100)`); böylece tek kötü deneme öğrenilmiş bir konuyu silmez.
- **Çok dillilik:** 12 setin ve 120 sorunun tamamı İngilizce ve Arapça olarak `src/content/quizBank/i18n/{en,ar}.js` içinde durur ve yalnız ilgili dil seçildiğinde yüklenir. Çeviri yapıyı bozamaz: aynı soru ve seçenek sayısı, aynı doğru indeks, aynı soru tipi, aynı şekil anahtarı; metinler gerçekten farklıdır.
- **Depolama:** `anatomi-quiz-saved`, `anatomi-quiz-studied`, `anatomi-quiz-last` ve `anatomi-quiz-history-v1` (en fazla 80 deneme) yalnız tarayıcıdadır; bozuk kayıt alan alan onarılır veya düşürülür, depolama kapalıysa uyarı gösterilir ve oturum içinde çalışma sürer. Geçmiş tek tuşla temizlenir.
- **İddia sınırı:** sorular hocanın sınav sorusu veya resmî bir banka değildir; sınav simülasyonu resmî sınav, gözetim veya not değildir; ustalık haritası kişisel çalışma izlenimidir ve gerçek sınav notunu garanti etmez. Bu sınır arayüzde açıkça yazılıdır.

Ayrıntılı mimari, motor sözleşmesi ve doğrulama listesi: [`docs/quiz-integration.md`](docs/quiz-integration.md). Birim testler `tests/quiz-bank.test.js`, `tests/quiz-engine.test.js`, `tests/quiz-progress.test.js` ve `tests/quiz-i18n.test.js` dosyalarındadır; tarayıcı senaryoları dört yanıt biçimini, ustalık haritasının dolmasını, sınav akışını ve adreslenebilir kapsamı doğrular.

### Şemalı pratik kâğıdı (pratik sınav modu)

`#/sinav?k=pratik` kapsamı, sınav simülasyonuna tıp fakültesi pratik sınavlarını andıran bir kâğıt ekler: projenin numaralı öğretici şemaları üzerinden “Şemadaki numaralı yapıyı bul” biçiminde, süreli çoktan seçmeli sorular (havuz `src/data/practice.js` içindeki görsel sorulardan `visualExamQuestions()` ile üretilir; ders 1–11 ve duyu organları şemaları kapsanır). Şemanın numaralı etiket anahtarı sınav sürerken gizlenir — soru görselden çözülür; dökümde doğru yanıt ve açıklama açılır. Deneme, `anatomi-quiz-history-v1` geçmişine `practical` moduyla yazılır; set ustalığını bozmaz, konu doğruluğu raporda şema başına gösterilir.

### Aralıklı tekrar kuyruğu (spaced repetition)

Quizlerde yanlış yapılan veya “Zorlandım” işaretlenen sorular `anatomi-review-queue-v1` kuyruğuna girer (`src/data/spacedRepetition.js` + `src/hooks/useReviewQueue.js`). SM-2 benzeri basamak: yanlış → 1 gün, “zorlandım” → 3 gün, hatırlandı → 7/14/30 gün; basamak yalnız doğru hatırlamayla yükselir. Kuyruğun “Bugünün tekrar kuyruğu” bölümü **Tekrar Edilecekler** (`#/tekrar`) sayfasında açılır; her kartta “Biliyordum” / “Zorlandım” eylemleri ve ilgili ders/quiz bağlantısı vardır. Menü rozeti bekleyen tekrar sayısını gösterir. Yıldızlı terimler de aynı kuyruğa “Zorlandım” düğmesiyle eklenebilir. Kuyruk yalnız bu cihazdadır; depolama kapalıysa oturum içinde çalışır.

### Kişisel çalışma özeti

Aynı sayfanın “Bu haftanın özeti” bölümü, `anatomi-quiz-history-v1` geçmişinden haftalık çözülen soru sayısı (7 günlük çubuk dökümü), haftalık doğruluk, çalışma serisi (streak) ve sistem bazlı doğruluk (İskelet, Kas, Sinir vb. — set kategorisine göre toplanır) gösterir; okundu/kaydedilen not sayıları kütüphane kaydıyla birleşir. Sayıların tamamı saf fonksiyonlarla (`weeklyActivity`, `accuracyByCategory`, `streakDays`) hesaplanır ve `tests/study-stats.test.js` ile doğrulanır; kişisel çalışma izlenimidir, puan veya sınav notu değildir.
