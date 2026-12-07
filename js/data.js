/* =====================================================================
   TEKNOFEST 2027 Takip — VERİ DOSYASI (data.js)
   Tarihler, yarışmalar, haftalık görevler, varsayılan malzeme listeleri
   ve örnek ekip üyeleri burada. İçerik değiştirmek için çoğunlukla
   yalnızca bu dosyayı düzenlemeniz yeterli. Uygulama mantığı: app.js
   ===================================================================== */
"use strict";

/* =====================================================================
   1) TEMEL AYARLAR — kolayca düzenlenebilir
   ===================================================================== */
const SEASON_MONDAY = new Date(2026, 11, 7);   // 1. haftanın pazartesisi (sezon 8 Aralık Salı başlar)
const KICKOFF       = new Date(2026, 11, 8);
const STORE_KEY     = "teknofest2027-takip-v1";

const COMPS = {
  ida:  { name: "İDA",        full: "İnsansız Deniz Aracı", icon: "🌊" },
  iha:  { name: "İHA",        full: "İnsansız Hava Aracı",  icon: "✈️" },
  ika:  { name: "İKA",        full: "İnsansız Kara Aracı",  icon: "🚙" },
  uydu: { name: "Model Uydu", full: "Model Uydu",           icon: "🛰️" }
};
const GROUP_META = { gen: { name: "Topluluk Geneli", icon: "🧭" } };
const ROLES  = { M: "Mekanik", E: "Elektronik/Aviyonik", Y: "Yazılım/Otonomi", R: "Rapor & Sponsorluk", T: "Tüm Takım" };
const LEVELS = { K: "Kıdemli lider", J: "Yeni üye", P: "Mentor + Çırak", A: "Herkes" };
const PHASES = {
  1: "Faz 1 · Ekip & Şartname",
  2: "Faz 2 · Fikir & Kavramsal Tasarım",
  3: "Faz 3 · Detay Tasarım, BOM & Tedarik",
  4: "Faz 4 · Ön Eleme Raporları",
  5: "Faz 5 · Prototip & KTR/PDR",
  6: "Faz 6 · Entegrasyon, Saha Testi & Video",
  7: "Faz 7 · Final Hazırlığı & Yarışma",
  0: "Pasif Dönem"
};
const KIND_LABEL = { deadline: "Teslim", result: "Sonuç", event: "Sunum / Etkinlik", final: "Final / Yarışma" };

/* Kilometre taşları — 2026 şartnamelerindeki takvimler 2027'ye kaydırılarak TAHMİNİ girildi.
   c: yarışma (ida/iha/ika/uydu/ortak) · s/e: başlangıç/bitiş (YYYY-AA-GG) · k: tür · f: kesinleşti mi */
const DEFAULT_MS = [
  { id: "d_bas",  c: "ida",  l: "Son başvuru",                                   s: "2027-02-28", k: "deadline" },
  { id: "d_tyr",  c: "ida",  l: "Teknik Yeterlilik Raporu (TYR) teslimi",       s: "2027-03-23", k: "deadline" },
  { id: "d_tyrs", c: "ida",  l: "TYR sonuçları",                                 s: "2027-03-30", k: "result" },
  { id: "d_ktr",  c: "ida",  l: "Kritik Tasarım Raporu (KTR) teslimi",          s: "2027-05-19", k: "deadline" },
  { id: "d_ktrs", c: "ida",  l: "KTR sonuçları",                                 s: "2027-06-07", k: "result" },
  { id: "d_vid",  c: "ida",  l: "Sistem Kabiliyeti Videosu teslimi",            s: "2027-07-20", k: "deadline" },
  { id: "d_fin",  c: "ida",  l: "Finalist takımların açıklanması",               s: "2027-07-26", k: "result" },
  { id: "d_final",c: "ida",  l: "İDA Final Yarışması (2026: Gölcük)",           s: "2027-08-19", e: "2027-08-22", k: "final" },

  { id: "h_bas",  c: "iha",  l: "Son başvuru",                                   s: "2027-02-28", k: "deadline" },
  { id: "h_psr",  c: "iha",  l: "Proje Sunum Raporu (PSR) gönderimi",           s: "2027-03-08", e: "2027-03-15", k: "deadline" },
  { id: "h_psrs", c: "iha",  l: "PSR sonuçlarının ilanı",                        s: "2027-04-12", e: "2027-04-16", k: "result" },
  { id: "h_taah", c: "iha",  l: "Taahhütname & muvafakatname yükleme",          s: "2027-04-20", e: "2027-05-07", k: "deadline" },
  { id: "h_cek",  c: "iha",  l: "Çekilme / üye değişikliği son günü",           s: "2027-06-04", k: "deadline" },
  { id: "h_vid",  c: "iha",  l: "Hazırlık ve Görev Videosu gönderimi",          s: "2027-07-12", e: "2027-07-16", k: "deadline" },
  { id: "h_vids", c: "iha",  l: "Video sonuçlarının ilanı",                      s: "2027-08-09", e: "2027-08-13", k: "result" },
  { id: "h_final",c: "iha",  l: "İHA Yarışma Haftası",                           s: "2027-09-06", e: "2027-09-11", k: "final" },

  { id: "k_bas",  c: "ika",  l: "Son başvuru",                                   s: "2027-02-28", k: "deadline" },
  { id: "k_tyf",  c: "ika",  l: "Teknik Yeterlik Formu (TYF) teslimi",          s: "2027-03-30", k: "deadline" },
  { id: "k_tyfs", c: "ika",  l: "TYF sonuçları",                                 s: "2027-04-15", k: "result" },
  { id: "k_ktr",  c: "ika",  l: "Kritik Tasarım Raporu (KTR) teslimi (≤25 sayfa)", s: "2027-05-31", k: "deadline" },
  { id: "k_ktrs", c: "ika",  l: "KTR sonuçları",                                 s: "2027-06-21", k: "result" },
  { id: "k_vid",  c: "ika",  l: "Video teslimi (720p+, 2–5 dk)",                 s: "2027-07-30", k: "deadline" },
  { id: "k_fin",  c: "ika",  l: "Finalistlerin açıklanması",                     s: "2027-08-11", k: "result" },
  { id: "k_final",c: "ika",  l: "Teknik Sunum ve Final Yarışmaları (Ağustos–Eylül)", s: "2027-08-30", e: "2027-09-17", k: "final" },

  { id: "u_bas",  c: "uydu", l: "Son başvuru",                                   s: "2027-02-28", k: "deadline" },
  { id: "u_por",  c: "uydu", l: "POR (Proje Planı & Organizasyon) raporu",      s: "2027-03-15", k: "deadline" },
  { id: "u_pdr",  c: "uydu", l: "PDR (Ön Tasarım) raporu teslimi",              s: "2027-05-13", k: "deadline" },
  { id: "u_pdrs", c: "uydu", l: "PDR sunumları (online)",                        s: "2027-06-21", e: "2027-06-25", k: "event" },
  { id: "u_cdr",  c: "uydu", l: "CDR (Kritik Tasarım) raporu teslimi",          s: "2027-07-16", k: "deadline" },
  { id: "u_qr",   c: "uydu", l: "QR (Yeterlilik İnceleme) sunumları (online)",  s: "2027-08-09", e: "2027-08-13", k: "event" },
  { id: "u_frr",  c: "uydu", l: "FRR + Uçuşlar (Eylül)",                         s: "2027-09-06", e: "2027-09-17", k: "final" },
  { id: "u_pfr",  c: "uydu", l: "Uçuş Sonrası İnceleme (PFR) & sonuç",           s: "2027-09-13", e: "2027-09-24", k: "event" },

  { id: "o_tf",   c: "ortak",l: "TEKNOFEST festivali & ödül töreni",             s: "2027-09-29", e: "2027-10-03", k: "event" }
];

/* Akademik dönemler (Düzce Üniversitesi 2026–2027 akademik takviminden).
   t: "exam" = Sınav Haftası – Pasif Dönem, "light" = hafif tempo (bayram/bütünleme). Haftayla ≥3 gün çakışırsa uygulanır. */
const DEFAULT_PERIODS = [
  { id: "p_yil",   l: "Güz dönemi son hafta + Yılbaşı",         s: "2026-12-31", e: "2027-01-02", t: "light" },
  { id: "p_gfin",  l: "Güz Final Haftası",                       s: "2027-01-03", e: "2027-01-10", t: "exam" },
  { id: "p_gbut",  l: "Güz Bütünleme Sınavları",                 s: "2027-01-18", e: "2027-01-22", t: "light" },
  { id: "p_ram",   l: "Ramazan Bayramı",                         s: "2027-03-08", e: "2027-03-12", t: "light" },
  { id: "p_bvize", l: "Bahar Vize (Ara Sınav) Haftası",          s: "2027-04-03", e: "2027-04-11", t: "exam" },
  { id: "p_kur",   l: "Kurban Bayramı",                          s: "2027-05-16", e: "2027-05-19", t: "light" },
  { id: "p_bfin",  l: "Bahar Final Haftaları",                   s: "2027-06-07", e: "2027-06-18", t: "exam" },
  { id: "p_bbut",  l: "Bahar Bütünleme Sınavları",               s: "2027-06-28", e: "2027-07-02", t: "light" }
];

/* =====================================================================
   2) HAFTALIK SPRİNT VERİSİ (43 hafta)
   Görev biçimi: [Rol, Seviye, Metin]
   Rol: M Mekanik · E Elektronik/Aviyonik · Y Yazılım/Otonomi · R Rapor & Sponsorluk · T Tüm Takım
   Seviye: K Kıdemli lider · J Yeni üye · P Mentor+Çırak (eşli) · A Herkes
   Metinde @kimlik yazılırsa ilgili kilometre taşının güncel tarihi yazılır (ör. @d_ktr).
   rv: { yarışma: "rapor adı" } → İç Denetim ve Revizyon haftası
   ===================================================================== */
const WEEKS = [
/* H1 */ { ph: 1, th: "Kick-off: Ekip Kurma, Rol Dağılımı & Tecrübe Eşleştirmesi",
  out: "4 takımın üye listesi, rol matrisi ve mentor–çırak eşleşme tablosu yayınlandı.",
  gen: [["T","A","Kick-off toplantısı (8 Aralık Salı): sezon hedefleri, 4 yarışmanın tanıtımı ve bu takvimin sunumu"],
        ["R","K","Üye yetkinlik anketi (bölüm, sınıf, CAD/Python/ROS/lehim/rapor deneyimi, haftalık müsait saat) toplanıp analiz edilir"],
        ["T","P","Mentor–çırak eşleştirmesi: her kıdemli üyeye 1–2 yeni üye atanır, tablo herkesle paylaşılır"],
        ["R","K","Ortak Drive/GitHub organizasyonu, iletişim kanalları ve dosya isimlendirme standardı kurulur"]],
  ida:  [["T","K","Kaptan ve alt sistem liderleri seçilir: Tekne/Mekanik, Elektronik, Otonomi/Yazılım, Rapor & Sponsorluk"],
         ["T","A","Tüm üyeler 2026 İDA şartnamesini okur; okuma tutanağında soru/karar listesi oluşturulur"]],
  iha:  [["T","K","Kategori ön tartışması (Sabit Kanat / Döner Kanat / Serbest Görev); kaptan ve alt sistem liderleri belirlenir"],
         ["T","A","2026 İHA şartnamesi ve THK eğitim kılavuzu dağıtılır; okuma bölümleri üyeler arasında paylaştırılır"]],
  ika:  [["T","K","Kaptan ve alt sistem liderleri belirlenir: Şasi/Mekanik, Güç/Elektronik, Otonomi/Görüntü İşleme, Rapor"],
         ["T","A","2026 İKA şartnamesi okunur; parkur görevleri (durma, lazerle işaretleme vb.) maddeler hâlinde listelenir"]],
  uydu: [["T","K","Görev dağılımı: Yapısal/Mekanik, Aviyonik, Yer İstasyonu Yazılımı, Ayrılma Mekanizması, Rapor (POR) sorumlusu"],
         ["T","A","Şartname + PDR/CDR şablonları incelenir; POR→PDR→CDR→QR→FRR→PFR gözden geçirme zinciri anlatılır"]] },

/* H2 */ { ph: 1, th: "Şartname Analizi & Gereksinim Matrisi",
  out: "Her yarışma için gereksinim izlenebilirlik matrisi v1 (gereksinim → tasarım kararı → doğrulama yöntemi).",
  gen: [["T","P","Mentorluk oturumu #1: Git/GitHub temelleri, branch–PR akışı ve proje klasör yapısı (Bilgisayar kıdemlileri)"],
        ["R","K","Sponsorluk dosyası taslağı: topluluk tanıtımı, geçmiş başarılar, sponsor paketleri (Altın/Gümüş/Bronz)"],
        ["T","A","Sınav takvimi ve kişisel müsaitlik tablosu doldurulur (kim hangi hafta yoğun)"]],
  ida:  [["T","K","Zorunlu gereksinimler (boyut, ağırlık, acil durdurma, haberleşme, görev tanımları) gereksinim matrisine işlenir"],
         ["Y","P","Geçmiş yıl görev senaryoları incelenir; ROS2 / ArduPilot (Rover-Boat) seçenekleri araştırılır"]],
  iha:  [["T","K","Kategori seçimi kesinleşir; görev tanımları ve puanlama tablosu analiz edilir"],
         ["E","P","Uçuş kontrolcü (Pixhawk – ArduPilot/PX4) seçenekleri ve telemetri gereksinimleri listelenir"]],
  ika:  [["T","K","Parkur görevleri, puanlama ve teknik kısıtlar (boyut, acil stop, lazer) gereksinim matrisine işlenir"],
         ["Y","P","Yeni üyeler için OpenCV/Python mini görevi: şerit/levha tespiti örnek kodu çalıştırılır"]],
  uydu: [["T","K","Görev gereksinimleri (taşıyıcı–görev yükü ayrılması, iniş hızları, telemetri paketi, bonus görevler) matrise işlenir"],
         ["E","P","Sensör listesi (basınç, IMU, GPS, gerilim) ve haberleşme modülü (XBee/LoRa) gereksinimleri çıkarılır"]] },

/* H3 */ { ph: 2, th: "Fikir Geliştirme (Ideation) & Alternatifler",
  out: "Her takım için en az 3 kavramsal alternatif ve ağırlıklı karar matrisi.",
  gen: [["T","P","Mentorluk oturumu #2: CAD (SolidWorks/Fusion 360) giriş atölyesi — Makine/Mekatronik kıdemlileri"],
        ["T","A","Ideation çalıştayı: her takım beyin fırtınası çıktısını 5 dakikada sunar, diğer takımlar soru sorar"]],
  ida:  [["M","P","Gövde alternatifleri (katamaran / tek gövde / trimaran) ve itki düzeni (diferansiyel / vektörel) karşılaştırılır"],
         ["Y","K","Algılama yaklaşımı (kamera+LiDAR / kamera+derinlik) ve işlem birimi (Jetson / Raspberry Pi) değerlendirilir"]],
  iha:  [["M","P","Gövde/kanat konfigürasyonu alternatifleri (hazır gövde modifikasyonu vs. özgün üretim) karşılaştırılır"],
         ["Y","K","Görev yazılımı mimarisi (hedef tespiti, otonom kalkış-iniş, yer kontrol) için blok diyagram taslağı çizilir"]],
  ika:  [["M","P","Şasi alternatifleri (4 teker diferansiyel / Ackermann / palet) ve süspansiyon seçenekleri karşılaştırılır"],
         ["Y","K","Otonomi yığını alternatifleri: ROS2 Nav2, kamera+LiDAR füzyonu, lokalizasyon yöntemi"]],
  uydu: [["M","P","Taşıyıcı–görev yükü ayrılma mekanizması alternatifleri (servo kilit, elektromıknatıs, yay) çizilir"],
         ["M","K","Paraşüt/iniş sistemi ve aktif iniş kontrolü kavramları için ön hesap (iniş hızı, paraşüt alanı)"]] },

/* H4 */ { ph: 2, th: "Kavramsal Tasarım Dondurma (Concept Freeze)",
  out: "Kavramsal tasarım dokümanı v0 + ön BOM taslağı + ön bütçe çerçevesi.",
  gen: [["R","K","Ön bütçe çerçevesi: 4 takımın kaba maliyet tahmini birleştirilir; üniversite/SKS destek koşulları araştırılır"],
        ["T","A","Final öncesi son toplantı: sınav haftasının pasif görevleri dağıtılır (o hafta toplantı yapılmayacak)"]],
  ida:  [["T","K","Karar matrisiyle konsept seçilir; seçilen konseptin 1 sayfalık özeti yazılır"],
         ["R","J","Ön BOM tablosu şablonu doldurulur (parça, adet, tedarikçi linki, birim fiyat)"]],
  iha:  [["T","K","Konsept seçimi + itki/ağırlık ve kanat yüklemesi ön hesabı"],
         ["R","J","Ön BOM: motor, ESC, batarya, uçuş kontrolcü, telemetri, kamera kalemleri"]],
  ika:  [["T","K","Konsept seçilir; araç boyutu ve motor torku ön hesabı yapılır"],
         ["R","J","Ön BOM: motor-sürücü, batarya, LiDAR, kamera, işlem birimi, lazer modülü"]],
  uydu: [["T","K","Konsept dondurulur; kütle bütçesi ve güç bütçesi tablosu v0"],
         ["R","J","Ön BOM: sensörler, mikrodenetleyici, haberleşme modülü, servo, paraşüt malzemesi"]] },

/* H5 */ { ph: 0, th: "Güz Final Haftası — Pasif Dönem",
  out: "Pasif: tedarikçi fiyat listesi güncel, okuma notları paylaşıldı.",
  gen: [["T","A","Toplantı yok. Yalnızca gruba 5 dakikalık yazılı durum mesajı"],
        ["R","J","Bireysel: ön BOM kalemleri için tedarikçi fiyat araştırması (kalem başına en az 2 tedarikçi)"]],
  ida:  [["T","A","Bireysel literatür (isteğe bağlı): önceki yıl finalist İDA raporlarından birini okumak"]],
  iha:  [["T","A","Bireysel literatür (isteğe bağlı): geçmiş yıl görev videolarını izleyip not almak"]],
  ika:  [["T","A","Bireysel literatür (isteğe bağlı): ROS2 Nav2 dokümantasyonu"]],
  uydu: [["T","A","Bireysel literatür (isteğe bağlı): geçmiş yıl Model Uydu PDR/CDR örnekleri"]] },

/* H6 */ { ph: 3, th: "Yarıyıl Sprint 1: Detaylı Tasarıma Giriş & BOM v1",
  out: "BOM v1 + bütçe tablosu + sponsorluk dosyası v1; her takımda CAD v1.",
  gen: [["R","K","Sponsor hedef listesi (30+ firma) ve iletişim planı; sponsorluk dosyası v1 tamamlanır"],
        ["T","P","Mentorluk oturumu #3: Elektronik temelleri — lehim, güç dağıtımı, KiCad (EEM kıdemlileri)"],
        ["R","K","TEKNOFEST 2027 şartname ve başvuru duyurularının haftalık takibi başlatılır (sorumlu atanır)"]],
  ida:  [["M","K","Gövde ön boyutlandırma (deplasman, yüzerlik, stabilite) hesapları ve CAD v1"],
         ["E","P","Elektrik mimarisi: batarya, güç dağıtımı, acil durdurma (kill-switch) şeması v1"],
         ["R","J","BOM v1 + bütçe; yerli ürün tercihleri işaretlenir"]],
  iha:  [["M","K","CAD v1: gövde/kanat/kol yapısı ve ağırlık merkezi hesabı"],
         ["E","P","Güç sistemi hesabı: motor–pervane–batarya eşleştirmesi"],
         ["R","J","BOM v1 + bütçe"]],
  ika:  [["M","K","Şasi CAD v1 ve malzeme seçimi (alüminyum profil / sac)"],
         ["E","P","Motor sürücü ve güç dağıtım şeması v1; acil stop devresi"],
         ["R","J","BOM v1 + bütçe"]],
  uydu: [["M","K","Yapısal CAD v1 (taşıyıcı + görev yükü); roket kapsülü boyut uyumu kontrolü"],
         ["E","P","Aviyonik blok diyagramı ve PCB ön şeması"],
         ["R","J","BOM v1 + bütçe"]] },

/* H7 */ { ph: 3, th: "Simülasyon & Analiz Altyapısı",
  out: "Her takımda simülasyon ortamı çalışıyor; uzun teslim süreli parçaların siparişi onaylandı.",
  gen: [["R","K","Uzun teslim süreli parçalar (LiDAR, uçuş kontrolcü, Jetson, XBee vb.) için toplu sipariş onayı"],
        ["T","A","Bütünleme sınavı olan üyelere bu hafta görev atanmaz; diğer üyeler devam eder"]],
  ida:  [["Y","P","Gazebo/ROS2 simülasyon ortamı kurulur; yeni üyeler örnek görev senaryosunu çalıştırır"],
         ["M","K","Gövde direnç ön analizi ve basit model havuz testi planı"]],
  iha:  [["Y","P","SITL (ArduPilot/PX4) simülasyonu kurulur; otonom görev uçuşu simüle edilir"],
         ["M","K","Yapısal analiz (FEA): kanat kökü / kol bağlantıları"]],
  ika:  [["Y","P","Gazebo'da araç modeli ve parkur simülasyonu kurulur"],
         ["M","K","Şasi FEA ve tork/hız doğrulaması"]],
  uydu: [["Y","P","Yer istasyonu yazılımı iskeleti (telemetri arayüzü, canlı grafik, CSV kayıt) başlatılır"],
         ["M","K","Ayrılma mekanizması ve paraşüt açılma kuvveti için ön hesap"]] },

/* H8 */ { ph: 3, th: "Yarıyıl Sprint 2: Sipariş & Test Tezgâhları",
  out: "Siparişler verildi; motor/sensör test tezgâhları çalışıyor ve ilk ölçümler kaydedildi.",
  gen: [["R","K","Sponsor görüşmeleri: ilk 10 firma ile toplantı/e-posta; geri dönüş takip tablosu"],
        ["T","P","Mentorluk oturumu #4: Teknik rapor yazımı — şablon kullanımı, şekil/tablo numaralandırma, kaynakça"]],
  ida:  [["E","P","İtki test tezgâhı: motor–ESC–pervane itki ölçümü"],
         ["Y","K","Kamera ile şamandıra/renk tespiti prototip kodu (YOLO/OpenCV)"],
         ["R","J","Tedarik takip tablosu (sipariş tarihi, kargo durumu) güncellenir"]],
  iha:  [["E","P","Motor itki testi ve titreşim ölçümü"],
         ["Y","K","Hedef tespiti/görüntü işleme prototipi; veri seti toplama"],
         ["R","J","Tedarik takip tablosu güncellenir"]],
  ika:  [["E","P","Motor + sürücü tezgâh testi; enkoder okuması"],
         ["Y","K","Şerit/levha tespiti prototipi; LiDAR ile engel tespiti denemesi"],
         ["R","J","Tedarik takip tablosu güncellenir"]],
  uydu: [["E","P","Sensör kartı breadboard testi (basınç, IMU, GPS) ve veri kaydı"],
         ["Y","K","Telemetri paket formatı şartnameye göre kodlanır"],
         ["R","J","Tedarik takip tablosu güncellenir"]] },

/* H9 */ { ph: 3, th: "Yarıyıl Sprint 3: Başvurular & Erken Prototip",
  out: "4 yarışmanın TEKNOFEST başvurusu portalda açıldı (taslak veya tamamlandı); prototip üretimi başladı.",
  gen: [["R","K","TEKNOFEST 2027 başvuruları portal üzerinden açılır; takım üyeleri ve danışman bilgileri girilir"],
        ["T","A","Bahar ders kayıtları: yeni ders programına göre haftalık toplantı saatleri güncellenir"]],
  ida:  [["R","K","Başvuru formu ve üye bilgileri girilir"],
         ["M","P","Gövde üretim yöntemi belirlenir (kompozit, köpük+fiber, PVC boru vb.) ve kalıp planı yapılır"]],
  iha:  [["R","K","Başvuru formu ve kategori seçimi girilir"],
         ["M","P","Prototip gövde/iskelet üretimine başlanır (3D baskı / kompozit parçalar)"]],
  ika:  [["R","K","Başvuru formu girilir"],
         ["M","P","Şasi parça kesim/üretim planı hazırlanır; atölye randevusu alınır"]],
  uydu: [["R","K","Başvuru formu girilir"],
         ["M","P","Yapı prototipi 3D baskı v1"]] },

/* H10 */ { ph: 4, th: "Bahar Başlangıcı: Rapor İskeletleri",
  out: "TYR / TYF / PSR / POR iskelet dokümanları ve bölüm bazlı yazar–gözden geçiren ataması.",
  gen: [["R","K","Rapor yazım planı: her bölüm için yazar (yeni üye) + gözden geçiren (kıdemli) ataması"],
        ["T","P","Mentorluk oturumu #5: Proje yönetimi — Gantt, risk tablosu, sprint takibi (Endüstri/YBS kıdemlileri)"]],
  ida:  [["R","P","TYR iskeleti: başlıklar, şekil listesi, sayfa sınırı kontrolü"],
         ["Y","K","Otonomi akış diyagramı ve sistem mimarisi şeması (rapor figürü)"]],
  iha:  [["R","P","Proje Sunum Raporu (PSR) iskeleti: tasarım, görev, test planı bölümleri"],
         ["E","K","Elektronik mimari ve bağlantı şeması (rapor figürü)"]],
  ika:  [["R","P","Teknik Yeterlik Formu (TYF) iskeleti ve gerekli kanıt/görsel listesi"],
         ["M","K","Şasi teknik resimleri ve render görselleri (rapor figürü)"]],
  uydu: [["R","P","POR iskeleti: organizasyon şeması, iş paketleri, takvim, bütçe"],
         ["T","K","İş Kırılım Yapısı (WBS) ve Gantt şeması hazırlanır"]] },

/* H11 */ { ph: 4, th: "Rapor Yazımı v1 + Analizler",
  out: "Tüm ön eleme raporlarının v1 tam metni.",
  gen: [["T","A","Senkron toplantıda her takım rapor ilerleme yüzdesini raporlar"],
        ["R","K","Sponsor geri dönüşleri; ayni (malzeme) sponsorluk seçenekleri değerlendirilir"]],
  ida:  [["R","P","TYR v1: tasarım, elektronik ve yazılım bölümleri yazılır"],
         ["M","K","Stabilite/yüzerlik hesapları rapora eklenir"]],
  iha:  [["R","P","PSR v1 yazılır"],
         ["Y","K","SITL simülasyon sonuçları ve ekran görüntüleri rapora eklenir"]],
  ika:  [["R","P","TYF v1 doldurulur"],
         ["E","K","Güç bütçesi ve batarya süresi hesabı"]],
  uydu: [["R","P","POR v1 yazılır"],
         ["R","J","Bütçe tablosu ve tedarik planı POR'a işlenir"]] },

/* H12 */ { ph: 4, th: "Son Başvuru Tarihi + Rapor v2",
  out: "4 yarışmanın başvurusu tamamlandı (@u_bas) ve rapor v2'ler hazır.",
  gen: [["R","K","Tüm başvuruların tamamlandığı portal ekran görüntüsüyle doğrulanır (son gün @u_bas)"]],
  ida:  [["R","P","TYR v2: eksik şekiller ve hesaplar tamamlanır"],
         ["E","P","Elektronik kart/devre ilk montajı"]],
  iha:  [["R","P","PSR v2 – tam metin"],
         ["M","K","Prototip ağırlık ölçümü; hesaplarla karşılaştırma"]],
  ika:  [["R","P","TYF v2"],
         ["M","P","Şasi montajı başlar"]],
  uydu: [["R","P","POR v2 – tam metin"],
         ["E","K","Aviyonik PCB tasarımı tamamlanır ve sipariş edilir"]] },

/* H13 */ { ph: 4, th: "İç Denetim & Revizyon: PSR + POR (bayram öncesi)", rv: { iha: "PSR", uydu: "POR" },
  out: "PSR ve POR final PDF'leri bayramdan önce gönderime hazır.",
  gen: [["T","K","Çapraz okuma: her takımın raporunu başka takımın kıdemlisi şartname kriterleriyle puanlar"],
        ["T","A","Bayram haftası planı: gönderimler bayram başlamadan tamamlanacak"]],
  ida:  [["R","P","TYR v3; danışman hocaya gönderilir"],
         ["Y","P","Simülasyonda ilk uçtan uca otonom parkur denemesi"]],
  iha:  [["R","K","İÇ DENETİM: PSR kontrol listesi (sayfa sınırı, format, şekil kalitesi, imla) + revizyon"],
         ["R","K","PSR final PDF; gönderim penceresinin ilk günü yükleme planı (@h_psr)"]],
  ika:  [["R","P","TYF v3; danışman onayı alınır"],
         ["E","P","Elektronik montaj ve kablo yönetimi"]],
  uydu: [["R","K","İÇ DENETİM: POR kontrol listesi + çapraz okuma + revizyon"],
         ["R","K","POR final PDF hazır"]] },

/* H14 */ { ph: 4, th: "Ramazan Bayramı — Gönderim Haftası",
  out: "PSR gönderildi; POR yüklenmeye hazır.",
  gen: [["T","A","Bayram: toplantı yok; yalnızca gönderim kontrolleri"]],
  ida:  [["R","J","TYR imla/format son okuması (bireysel, hafif)"]],
  iha:  [["R","K","PSR gönderimi (@h_psr) — ilk gün gönder, onay e-postasını arşivle"]],
  ika:  [["R","J","TYF görsellerinin çözünürlük kontrolü (bireysel, hafif)"]],
  uydu: [["R","K","POR son kontrolü; teslim gününden (@u_por) önce yükleme"]] },

/* H15 */ { ph: 4, th: "POR Teslimi + TYR İç Denetimi", rv: { ida: "TYR" },
  out: "POR teslim edildi; TYR final PDF hazır.",
  gen: [["T","P","Mentorluk oturumu #6: Test planı yazma ve veri kaydı (log) disiplini"]],
  ida:  [["R","K","İÇ DENETİM: TYR kontrol listesi, çapraz okuma ve revizyon"],
         ["R","K","TYR final PDF (teslim @d_tyr)"]],
  iha:  [["M","P","Prototip üretimi: gövde montajı"],
         ["Y","P","Görev yazılımı modülleri (görev planlama, hedef takibi) geliştirilir"]],
  ika:  [["R","K","TYF v4 — iç denetim haftasına hazırlık"],
         ["M","P","Şasi montajı tamamlanır"]],
  uydu: [["R","K","POR teslimi (@u_por)"],
         ["M","P","PDR için detay tasarım başlar: yapısal analiz, ayrılma mekanizması CAD v2"]] },

/* H16 */ { ph: 4, th: "TYR Teslimi + TYF İç Denetimi", rv: { ika: "TYF" },
  out: "TYR teslim edildi; TYF final PDF hazır.",
  gen: [["R","K","Sponsor durum raporu: alınan destekler ve kalan bütçe açığı"]],
  ida:  [["R","K","TYR teslimi (@d_tyr)"],
         ["E","P","Elektronik kutu (su geçirmezlik) tasarımı"]],
  iha:  [["E","P","Aviyonik montajı ve yer testleri (motor yönleri, sensör kalibrasyonu)"],
         ["Y","K","Hedef tespit modeli eğitimi"]],
  ika:  [["R","K","İÇ DENETİM: TYF kontrol listesi + revizyon"],
         ["Y","P","Araç üzerinde ilk uzaktan kumandalı (teleop) sürüş"]],
  uydu: [["E","P","Aviyonik PCB montajı ve testi"],
         ["Y","P","Yer istasyonu v1: canlı grafik + harita"]] },

/* H17 */ { ph: 4, th: "TYF Teslimi + Vize Öncesi Toparlama",
  out: "TYF teslim edildi; vize haftası için pasif görevler ve kargo takip sorumluları atandı.",
  gen: [["T","A","Vize haftası öncesi: sipariş/kargo takip sorumluları atanır"]],
  ida:  [["R","A","TYR sonuç takibi (@d_tyrs)"],
         ["M","P","Gövde üretimi başlar"]],
  iha:  [["M","P","İlk uçuş öncesi kontrol listesi hazırlanır"],
         ["E","K","Güvenli alanda hover/taksi testi"]],
  ika:  [["R","K","TYF teslimi (@k_tyf)"],
         ["Y","P","Sensör entegrasyonu (kamera + LiDAR ROS2 düğümleri)"]],
  uydu: [["M","P","Ayrılma mekanizması prototip testi"],
         ["R","J","PDR şablonu incelenir; bölüm sorumluları atanır"]] },

/* H18 */ { ph: 0, th: "Bahar Vize Haftası — Pasif Dönem",
  out: "Pasif: kargo/sipariş tablosu güncel.",
  gen: [["T","A","Toplantı yok. Yalnızca yazılı durum mesajı"],
        ["R","J","Kargo ve sipariş takip tablosunun güncellenmesi"]],
  ida:  [["T","A","Bireysel (isteğe bağlı): örnek KTR'lerin okunması"]],
  iha:  [["T","A","Bireysel (isteğe bağlı): görev videosu senaryosu fikirleri"]],
  ika:  [["T","A","Bireysel (isteğe bağlı): KTR şablonunun incelenmesi"]],
  uydu: [["T","A","Bireysel (isteğe bağlı): örnek PDR okuması"]] },

/* H19 */ { ph: 5, th: "Ön Eleme Sonuçları & Prototip Üretimi",
  out: "Hakem geri bildirimleri aksiyon listesine dönüştü; KTR/PDR yazımı başladı.",
  gen: [["T","K","Sonuç değerlendirme toplantısı: hakem geri bildirimleri → aksiyon listesi"]],
  ida:  [["M","P","Gövde üretimi (laminasyon / montaj)"],
         ["R","P","KTR iskeleti ve yazar ataması"]],
  iha:  [["R","K","PSR sonuçları (@h_psrs) — geri bildirim analizi"],
         ["M","P","Prototip montajı tamamlanır"]],
  ika:  [["R","K","TYF sonuçları (@k_tyfs)"],
         ["R","P","KTR iskeleti (en fazla 25 sayfa) ve bölüm sorumluları"]],
  uydu: [["R","P","PDR yazımı başlar: görev özeti, gereksinimler, tasarım"],
         ["E","P","Uçuş yazılımı durum makinesi (fırlatma, ayrılma, iniş)"]] },

/* H20 */ { ph: 5, th: "Alt Sistem Entegrasyonu 1",
  out: "Elektronik ve mekanik ilk entegrasyonu; ilk (manuel) test sürüş/uçuşları.",
  gen: [["T","P","Mentorluk oturumu #7: Saha testi güvenliği ve risk analizi (FMEA)"]],
  ida:  [["E","P","Elektronik kutu montajı ve tekne içine yerleşim"],
         ["Y","K","GPS waypoint navigasyon kodu"]],
  iha:  [["R","K","Taahhütname/muvafakatname evrakları toplanır (@h_taah)"],
         ["E","P","İlk manuel test uçuşu ve log analizi"]],
  ika:  [["E","P","Elektronik montaj araç üzerinde"],
         ["Y","K","Nav2 ile otonom waypoint sürüşü"]],
  uydu: [["R","P","PDR: analiz ve test bölümleri"],
         ["M","P","Paraşüt üretimi ve düşürme testi planı"]] },

/* H21 */ { ph: 5, th: "KTR / PDR v1 Yazımı",
  out: "İDA KTR v1, İKA KTR v1, Model Uydu PDR v1; ilk saha testleri yapıldı.",
  gen: [["T","A","Senkron: rapor ilerleme kontrolü"]],
  ida:  [["R","P","KTR v1 tam metin"],
         ["T","K","İlk havuz/göl yüzdürme ve sızdırmazlık testi"]],
  iha:  [["Y","P","Otonom görev uçuşu denemeleri"],
         ["R","K","Taahhütnamelerin yüklenmesi"]],
  ika:  [["R","P","KTR v1"],
         ["T","K","Kampüs içi ilk saha testi"]],
  uydu: [["R","P","PDR v1"],
         ["E","K","Telemetri menzil testi"]] },

/* H22 */ { ph: 5, th: "İç Denetim & Revizyon: PDR", rv: { uydu: "PDR" },
  out: "PDR final PDF; KTR'lere test verileri eklendi.",
  gen: [["R","K","Bütçe ara raporu ve ek sipariş kararları"]],
  ida:  [["R","P","KTR v2 — test verileri eklenir"],
         ["Y","P","Kamera tabanlı engel/şamandıra tespiti sahada test edilir"]],
  iha:  [["R","K","Taahhütname son gün kontrolü (@h_taah)"],
         ["Y","K","Hedef tespitinin uçuşta testi"]],
  ika:  [["R","P","KTR v2"],
         ["Y","P","Engelden kaçınma testleri"]],
  uydu: [["R","K","İÇ DENETİM: PDR çapraz okuma + revizyon"],
         ["R","K","PDR final PDF (teslim @u_pdr)"]] },

/* H23 */ { ph: 5, th: "PDR Teslimi + İDA KTR İç Denetimi (bayram öncesi)", rv: { ida: "KTR" },
  out: "PDR teslim edildi; İDA KTR final PDF bayramdan önce yüklendi.",
  gen: [["T","A","Kurban Bayramı öncesi tüm teslimler planlanır"]],
  ida:  [["R","K","İÇ DENETİM: KTR kontrol listesi + revizyon"],
         ["R","K","KTR'yi bayram öncesinde yükle (son gün @d_ktr)"]],
  iha:  [["T","K","Uzun süreli uçuş ve batarya dayanım testi"],
         ["Y","P","Görev videosu senaryosu taslağı"]],
  ika:  [["R","P","KTR v3"],
         ["M","P","Test bulgularına göre mekanik iyileştirmeler"]],
  uydu: [["R","K","PDR teslimi (@u_pdr)"],
         ["R","P","PDR sunumu (@u_pdrs) için slayt taslağı başlar"]] },

/* H24 */ { ph: 5, th: "Kurban Bayramı — Hafif Tempo",
  out: "İDA KTR teslimi doğrulandı.",
  gen: [["T","A","Bayram: toplantı yok"]],
  ida:  [["R","K","KTR son teslim günü (@d_ktr) — yükleme onayı arşivlenir"]],
  iha:  [["T","A","Bireysel (hafif): video kurgu araçlarının denenmesi"]],
  ika:  [["R","J","KTR imla/format okuması (bireysel)"]],
  uydu: [["R","J","PDR sunum slaytlarında görsel düzenleme (bireysel)"]] },

/* H25 */ { ph: 5, th: "İKA KTR İç Denetimi + Saha Testleri", rv: { ika: "KTR" },
  out: "İKA KTR final PDF; saha test logları arşivlendi.",
  gen: [["T","A","Bu hafta bayram telafi dersleri var — toplantılar kısa tutulur"]],
  ida:  [["T","P","Saha testi: otonom görev denemeleri"],
         ["Y","K","Log analizi ve parametre ayarı"]],
  iha:  [["T","P","Görev testleri; video çekim lokasyonu belirlenir"]],
  ika:  [["R","K","İÇ DENETİM: KTR + çapraz okuma + revizyon"],
         ["R","K","KTR final PDF (teslim @k_ktr)"]],
  uydu: [["R","P","PDR sunum provası #1 (iç jüri)"],
         ["M","P","Düşürme testi (drone ile / yüksekten bırakma)"]] },

/* H26 */ { ph: 5, th: "İKA KTR Teslimi + Final Öncesi Toparlama",
  out: "İKA KTR teslim edildi; final dönemi için pasif görevler dağıtıldı.",
  gen: [["T","A","Ekipman envanteri ve atölye düzeni; final haftaları için pasif görev dağıtımı"]],
  ida:  [["T","A","Kısa test bulguları raporu"]],
  iha:  [["R","K","Üye listesi kesinleşir (çekilme/değişiklik son günü @h_cek)"]],
  ika:  [["R","K","KTR teslimi (@k_ktr)"]],
  uydu: [["R","K","PDR sunum provası #2 ve slayt finali"]] },

/* H27 */ { ph: 0, th: "Bahar Final Haftası 1 — Pasif Dönem",
  out: "Pasif: sipariş/kargo takibi.",
  gen: [["T","A","Toplantı yok"],
        ["R","J","Kargo/sipariş takibi"]],
  ida:  [["T","A","KTR sonuç duyurusunun takibi (@d_ktrs)"]],
  iha:  [["T","A","Bireysel (isteğe bağlı): video senaryosu notları"]],
  ika:  [["T","A","Bireysel (isteğe bağlı): literatür"]],
  uydu: [["T","A","Bireysel (isteğe bağlı): PDR sunum notlarını gözden geçirme"]] },

/* H28 */ { ph: 0, th: "Bahar Final Haftası 2 — Pasif Dönem",
  out: "Pasif: yaz dönemi müsaitlik bilgisi toplandı.",
  gen: [["T","A","Toplantı yok"],
        ["R","J","Yaz dönemi müsaitlik anketi (staj, yaz okulu, şehir dışı)"]],
  ida:  [["T","A","Sipariş takibi"]],
  iha:  [["T","A","Batarya bakımı (depolama voltajı) — sorumlu kişi"]],
  ika:  [["T","A","Sipariş takibi"]],
  uydu: [["T","A","Online PDR sunumu için bağlantı/yazılım testi (10 dk)"]] },

/* H29 */ { ph: 6, th: "Yaz Sprint 1: PDR Sunumu & Tam Entegrasyon",
  out: "PDR sunumu yapıldı; yaz çalışma planı ve saha günleri belirlendi.",
  gen: [["T","K","Yaz sprint planı: yaz okulu/staj durumuna göre haftalık saha günleri belirlenir"]],
  ida:  [["T","K","KTR geri bildirim analizi → final iyileştirme listesi"],
         ["T","P","Tam sistem entegrasyonu ve göl testi"]],
  iha:  [["T","P","Görev uçuşu seri testleri"],
         ["Y","K","Yazılım kararlılık iyileştirmeleri"]],
  ika:  [["R","K","KTR sonuçları (@k_ktrs)"],
         ["T","P","Tam parkur provası (kampüs maketi)"]],
  uydu: [["R","K","PDR sunumu (@u_pdrs, online)"],
         ["R","P","CDR yazımı başlar; PDR hakem yorumları işlenir"]] },

/* H30 */ { ph: 6, th: "Entegrasyon 2 (Bütünleme haftası — hafif tempo)",
  out: "Tüm araçlar tam entegre ve sahada çalışıyor; video senaryoları hazır.",
  gen: [["T","A","Bütünleme sınavı olanlar bu hafta muaf"]],
  ida:  [["T","P","Sistem kabiliyeti videosu senaryosu ve çekim planı"],
         ["Y","K","Görev senaryolarının uçtan uca testi"]],
  iha:  [["T","K","Görev videosu çekim provası"]],
  ika:  [["T","P","Video senaryosu planlanır (720p+, 2–5 dk şartı)"]],
  uydu: [["R","P","CDR v1"],
         ["E","P","Uçuş yazılımı uçtan uca test (ayrılma tetikleme)"]] },

/* H31 */ { ph: 6, th: "CDR İç Denetimi + Video Çekimleri", rv: { uydu: "CDR", iha: "Görev Videosu" },
  out: "CDR final PDF; İHA görev videosu kurgusu bitti; İDA ham çekimleri alındı.",
  gen: [["T","P","Mentorluk oturumu #8: Video kurgu ve teknik anlatım"]],
  ida:  [["T","P","Video çekimleri (göl/havuz)"]],
  iha:  [["R","K","İÇ DENETİM: görev videosu şartname kontrol listesi + kurgu revizyonu"]],
  ika:  [["T","P","Video çekim provası"]],
  uydu: [["R","K","İÇ DENETİM: CDR + revizyon"],
         ["R","K","CDR final PDF (teslim @u_cdr)"]] },

/* H32 */ { ph: 6, th: "İHA Görev Videosu + CDR Teslimi", rv: { ida: "Video" },
  out: "İHA hazırlık & görev videosu ve Model Uydu CDR teslim edildi.",
  gen: [["T","A","15 Temmuz resmi tatil — toplantı kaydırılır"]],
  ida:  [["R","K","İÇ DENETİM: sistem kabiliyeti videosu (şartname kontrol listesi) + revizyon"]],
  iha:  [["R","K","Hazırlık ve görev videosu gönderimi (@h_vid)"]],
  ika:  [["T","P","Video çekimleri"]],
  uydu: [["R","K","CDR teslimi (@u_cdr)"],
         ["E","P","QR için sistem seviyesi test planı"]] },

/* H33 */ { ph: 6, th: "İDA Video Teslimi", rv: { ika: "Video" },
  out: "İDA sistem kabiliyeti videosu teslim edildi; final lojistiği ön planı hazır.",
  gen: [["R","K","Final lojistiği ön planı: ulaşım, konaklama, bütçe"]],
  ida:  [["R","K","Video teslimi (@d_vid)"]],
  iha:  [["T","P","Yarışma haftası için dayanıklılık ve yedek parça planı"]],
  ika:  [["R","K","İÇ DENETİM: video + revizyon"]],
  uydu: [["T","P","QR sistem testleri (düşürme, menzil, batarya süresi, ayrılma)"]] },

/* H34 */ { ph: 6, th: "İKA Video Teslimi + İDA Finalist İlanı",
  out: "İKA videosu teslim edildi; İDA final iyileştirme sprinti başladı.",
  gen: [["R","K","Sponsorlara ara bilgilendirme (fotoğraf/video ile)"]],
  ida:  [["R","A","Finalist açıklaması (@d_fin)"],
         ["T","K","Final için iyileştirme sprinti"]],
  iha:  [["T","P","Yedek gövde/parça üretimi"]],
  ika:  [["R","K","Video teslimi (@k_vid)"]],
  uydu: [["R","P","QR sunumu hazırlığı"]] },

/* H35 */ { ph: 7, th: "Final Hazırlığı 1 & QR Provası",
  out: "İDA final paket listesi hazır; QR sunum provası yapıldı.",
  gen: [["R","K","Final lojistiği rezervasyonları"]],
  ida:  [["T","K","Final simülasyonu: tam görev senaryosu tekrarları"],
         ["R","J","Ekipman ve yedek parça paket listesi"]],
  iha:  [["T","P","Görev tekrarları ve zaman ölçümü"]],
  ika:  [["T","P","Final parkur provası"]],
  uydu: [["R","K","QR sunum provası"]] },

/* H36 */ { ph: 7, th: "QR Sunumu & Ara Sonuçlar",
  out: "QR tamamlandı; İHA video ve İKA finalist sonuçları değerlendirildi.",
  gen: [["T","A","Sonuçlara göre final planlarının güncellenmesi"]],
  ida:  [["T","K","Son prova + araç taşıma kasası hazırlığı"]],
  iha:  [["R","A","Video sonuçları (@h_vids)"]],
  ika:  [["R","A","Finalist açıklaması (@k_fin)"],
         ["T","K","Final teknik sunum hazırlığı"]],
  uydu: [["R","K","QR sunumları (@u_qr, online)"]] },

/* H37 */ { ph: 7, th: "İDA Final Haftası",
  out: "İDA finali tamamlandı; günlük debrief notları alındı.",
  gen: [["T","A","Finaldeki takıma uzaktan destek; diğer takımlar hazırlığa devam"]],
  ida:  [["T","K","Final yarışması (@d_final) — her gün sonunda debrief"]],
  iha:  [["T","P","Yarışma simülasyonu"]],
  ika:  [["T","P","Teknik sunum provası"]],
  uydu: [["T","P","FRR öncesi uçuş hazırlık kontrol listesi"]] },

/* H38 */ { ph: 7, th: "Final Hazırlığı 2",
  out: "İKA finale hazır; İDA retrospektifi yazıldı.",
  gen: [["T","A","Ekipman paketleme ve kontrol listeleri"]],
  ida:  [["R","K","Retrospektif ve teknik devir dokümanı"]],
  iha:  [["T","K","Final simülasyonları"]],
  ika:  [["T","K","Final lojistiği; tarih ilanını takip (@k_final)"]],
  uydu: [["T","P","FRR hazırlığı"]] },

/* H39 */ { ph: 7, th: "Son Simülasyonlar",
  out: "İHA ve Model Uydu yarışma kitleri paketlendi.",
  gen: [["R","K","TEKNOFEST stant/görsel materyal planı"]],
  ida:  [["R","P","TEKNOFEST stant materyalleri (poster, video döngüsü)"]],
  iha:  [["T","K","Son simülasyonlar, yedekler ve ekipman paketleme"]],
  ika:  [["T","K","Final yarışması / teknik sunum (@k_final)"]],
  uydu: [["T","K","FRR provası"]] },

/* H40 */ { ph: 7, th: "İHA Yarışma Haftası + Model Uydu FRR & Uçuşlar",
  out: "İHA yarışma haftası tamamlandı; Model Uydu FRR ve uçuşlar yapıldı.",
  gen: [["T","A","Sahadaki takımlara uzaktan destek ve sosyal medya paylaşımları"]],
  ida:  [["R","J","Stant materyalinin baskıya hazırlanması"]],
  iha:  [["T","K","Yarışma haftası (@h_final)"]],
  ika:  [["T","K","Final (devam ediyorsa) — günlük debrief"]],
  uydu: [["T","K","FRR ve uçuşlar (@u_frr)"]] },

/* H41 */ { ph: 7, th: "Uçuş Sonrası İnceleme & Retrospektifler",
  out: "PFR sunuldu; İHA ve İKA retrospektifleri yazıldı.",
  gen: [["T","A","Sezon retrospektifi taslağı: ne iyi gitti / ne kötü gitti / gelecek yıl"]],
  ida:  [["R","P","TEKNOFEST stant hazırlığı"]],
  iha:  [["R","K","Retrospektif ve teknik devir dokümanı"]],
  ika:  [["R","K","Retrospektif ve teknik devir dokümanı"]],
  uydu: [["R","K","Uçuş Sonrası İnceleme Raporu (PFR) (@u_pfr)"]] },

/* H42 */ { ph: 7, th: "Yeni Akademik Yıl & Devir Teslim",
  out: "Yeni üye alım planı ve tüm takımların bilgi devri dokümanı.",
  gen: [["R","K","2027–2028 yeni üye tanıtım günü planı (akademik yıl 20 Eylül'de başlıyor)"],
        ["T","P","Kıdemliden yeni üyeye bilgi devri: kod depoları, CAD dosyaları, rapor arşivi"]],
  ida:  [["T","A","Aracın TEKNOFEST stantına hazırlanması"]],
  iha:  [["T","A","Aracın TEKNOFEST stantına hazırlanması"]],
  ika:  [["T","A","Aracın TEKNOFEST stantına hazırlanması"]],
  uydu: [["R","K","PFR sonrası sonuç ilanının takibi"]] },

/* H43 */ { ph: 7, th: "TEKNOFEST Festivali & Ödül Töreni",
  out: "Sezon kapanışı: festival, ödül töreni ve sezon raporu.",
  gen: [["T","A","TEKNOFEST festivali ve ödül töreni (@o_tf)"],
        ["R","K","Sezon raporu ve sponsor teşekkür dosyası"]],
  ida:  [["T","A","Stant sunumu ve ziyaretçi bilgilendirme"]],
  iha:  [["T","A","Stant sunumu ve ziyaretçi bilgilendirme"]],
  ika:  [["T","A","Stant sunumu ve ziyaretçi bilgilendirme"]],
  uydu: [["T","A","Stant sunumu ve ziyaretçi bilgilendirme"]] }
];

/* =====================================================================
   11) MODÜL VERİLERİ — BOM (varsayılan malzeme listeleri)
   Hazır parça:  [ad, kategori, adet, birim fiyat ₺, hata payı %, yedek adet, hata payı sebebi]
   3D baskı:     [ad, adet, filament gram/adet, hata payı %, yedek adet, hata payı sebebi]
   Fiyatlar Aralık 2026 için TAHMİNİ TL değerleridir — tedarikçi teklifleriyle güncelleyin.
   ===================================================================== */
const BOM_CATS = ["Elektronik","İtki & Güç","Sensör","Haberleşme","Mekanik","Kablo & Sarf"];
const BOM_SRC = {
  ida: {
    r: [
      ["Jetson Orin Nano Super (8GB) geliştirme kiti","Elektronik",1,15000,10,0,"Kritik ve pahalı parça: kur farkı ile nem/statik hasar riski için pay ayrılır, yedek alınmaz"],
      ["Pixhawk 6C + M10 GPS seti","Elektronik",1,14000,15,0,"Saha testinde su teması ve GPS konnektörü kırılması riski"],
      ["Su altı itki motoru (T200 sınıfı)","İtki & Güç",2,12500,25,1,"Yosun/kum sıkışması ve test sırasında aşırı akımla sargı yanması"],
      ["Çift yönlü ESC 30A","İtki & Güç",2,1800,30,2,"Ters akım, kısa devre ve nem kaynaklı yanma — testte en sık arızalanan kalem"],
      ["LiPo 4S 10000 mAh batarya","İtki & Güç",2,4500,20,1,"Şişme, derin deşarj ve şarj hatası; saha günü yedek batarya şart"],
      ["2D LiDAR (RPLIDAR S2 sınıfı)","Sensör",1,20000,10,0,"Montaj darbesi ve sıçrayan su riski; kur farkı"],
      ["Derinlik kamerası (OAK-D Lite sınıfı)","Sensör",1,8000,10,0,"Lens çizilmesi / nem; kur farkı"],
      ["Telemetri modülü 433 MHz (çift)","Haberleşme",1,2500,15,0,"Anten konnektörü kırılması, yanlış güç bağlantısı"],
      ["RC verici + alıcı (acil durdurma kanalı)","Haberleşme",1,6000,5,0,"Düşük arıza riski; yalnızca kur farkı"],
      ["Su geçirmez acil durdurma butonu + röle","Elektronik",1,900,20,1,"Şartname zorunlu güvenlik parçası; arızada test durur, yedek tutulur"],
      ["Gövde malzemesi: XPS köpük + cam elyaf + epoksi","Mekanik",1,9000,30,0,"Laminasyon hatası, kalıptan çıkarma kırımı ve saha testinde çarpma"],
      ["Alüminyum sigma profil iskelet + bağlantı elemanları","Mekanik",1,3000,15,0,"Yanlış kesim ve tasarım revizyonu"],
      ["IP67 elektronik kutusu + kablo rakorları","Mekanik",1,1800,15,0,"Sızdırmazlık testinde conta/rakor değişimi"],
      ["Kablo, XT60/XT90, sigorta, makaron","Kablo & Sarf",1,2500,35,0,"Hatalı lehim, kayıp ve sürekli revizyon — sarf malzemesi hızlı tükenir"]
    ],
    p: [
      ["Kamera & LiDAR tutucu (PETG)",2,80,40,1,"Baskı hatası (warping) ve saha testinde darbe ile çatlama"],
      ["İtki nozulu / pervane koruması (PETG)",2,120,35,1,"Kayaya/iskeleye çarpma; büyük parça olduğu için baskı fire oranı yüksek"],
      ["Batarya yatağı ve kilit aparatı",2,90,30,0,"Ölçü toleransı nedeniyle 1–2 deneme baskısı gerekir"],
      ["GPS/anten direği tabanı",1,60,30,1,"Rüzgâr ve taşıma sırasında kırılma"],
      ["Elektronik kutu iç montaj plakası",1,110,30,0,"Kart delik aralıkları için tolerans denemesi"],
      ["Kablo rakor flanşları",4,25,40,2,"Küçük parça; sızdırmazlık için birkaç tolerans denemesi"]
    ]
  },
  iha: {
    r: [
      ["Karbon fiber gövde seti 650 mm (döner kanat varsayımı)","Mekanik",1,4500,30,0,"İlk uçuşlarda sert iniş/düşmede kol kırılması; yedek kol bu paydan alınır"],
      ["Fırçasız motor 4114 400KV","İtki & Güç",4,1900,25,1,"Crash sonrası rulman/şaft hasarı ve test tezgâhında aşırı yüklenme ile yanma"],
      ["ESC 40A (BLHeli_32)","İtki & Güç",4,900,30,2,"Kısa devre, aşırı ısınma ve hatalı kalibrasyon kaynaklı yanma"],
      ["Karbon pervane 15\" (CW/CCW çift)","İtki & Güç",4,450,50,4,"En sık kırılan parça: ilk testlerde ve iniş kazalarında"],
      ["Pixhawk 6C + M10 GPS seti","Elektronik",1,14000,15,0,"Crash'te GPS direği/konnektör kırılması"],
      ["Görev bilgisayarı (Jetson Orin Nano Super)","Elektronik",1,15000,10,0,"Kur farkı; titreşim kaynaklı konnektör sorunları"],
      ["Global shutter kamera modülü","Sensör",1,3500,15,0,"Lens / şerit kablo hasarı"],
      ["LiPo 6S 10000 mAh batarya","İtki & Güç",2,7500,20,1,"Şişme ve yüksek deşarjda hücre hasarı; uçuş günü yedek zorunlu"],
      ["Güç modülü (PM02 sınıfı)","Elektronik",1,1200,20,1,"Ters bağlantı ve akım sıçramasında yanma"],
      ["Telemetri modülü 433 MHz (çift)","Haberleşme",1,2500,15,0,"Anten konnektörü kırılması"],
      ["RC verici + alıcı","Haberleşme",1,7000,5,0,"Düşük arıza riski; kur farkı"],
      ["Kablo, XT90, titreşim sönümleyici, vida seti","Kablo & Sarf",1,2000,35,0,"Sarf; hızlı tükenir ve sık revizyon gerekir"]
    ],
    p: [
      ["Kamera gimbal yuvası (PETG)",1,110,40,1,"Titreşim testinde çatlama; ağırlık merkezi için birkaç revizyon"],
      ["İniş takımı ayak aparatları (TPU/PETG)",4,35,45,2,"Sert inişte ilk kırılan parçalar"],
      ["Elektronik kutusu / üst kapak",1,150,30,0,"Büyük baskı; warping riski"],
      ["GPS direği tabanı",1,40,35,1,"Crash'te kırılma"],
      ["Batarya tepsisi ve kayış klipsleri",1,70,30,0,"Ölçü toleransı denemeleri"],
      ["Anten tutucular",2,15,40,2,"Küçük ve kırılgan parça"]
    ]
  },
  ika: {
    r: [
      ["Alüminyum sigma profil şasi (30×30) + köşebent","Mekanik",1,4000,15,0,"Kesim hatası ve tasarım revizyonu"],
      ["24V redüktörlü DC motor + enkoder","İtki & Güç",4,2800,20,1,"Yük altında aşırı ısınma ve dişli kutusu hasarı"],
      ["Çift kanallı motor sürücü 20A (MDD20A sınıfı)","İtki & Güç",2,1600,30,1,"Ters akım ve motor kilitlenmesinde kısa devre/yanma"],
      ["Arazi tekeri 6\" + göbek","Mekanik",4,600,15,1,"Parkur engellerinde göbek kırılması"],
      ["Görev bilgisayarı (Jetson Orin Nano Super)","Elektronik",1,15000,10,0,"Kur farkı; titreşim"],
      ["2D LiDAR (RPLIDAR A2 sınıfı)","Sensör",1,11500,10,0,"Darbe ve toz"],
      ["Derinlik kamerası (OAK-D Lite sınıfı)","Sensör",1,8000,10,0,"Lens hasarı; kur farkı"],
      ["IMU (BNO085)","Sensör",1,1500,15,0,"Lehim / montaj hatası"],
      ["Düşük seviye kontrol kartı (STM32 Nucleo)","Elektronik",1,1200,25,1,"Motor gürültüsü ve yanlış besleme ile kart yanması"],
      ["24V 20Ah Li-ion batarya paketi + BMS","İtki & Güç",1,9000,15,0,"BMS arızası ve hücre dengesizliği"],
      ["Kablosuz + fiziksel acil stop seti","Elektronik",1,2500,15,0,"Şartname zorunlu; arıza testleri durdurur"],
      ["Lazer işaretleme modülü","Elektronik",2,800,30,1,"Hizalama sırasında düşme ve aşırı akımla diyot yanması"],
      ["Kablo, konnektör, sigorta kutusu","Kablo & Sarf",1,3000,35,0,"Sarf; hatalı lehim ve revizyon"]
    ],
    p: [
      ["LiDAR tutucu (PETG)",1,90,35,1,"Titreşim ve darbe ile çatlama"],
      ["Kamera braketi (açı ayarlı)",1,60,40,1,"Açı revizyonu için birden çok deneme"],
      ["Elektronik kutusu (Jetson + sürücüler)",1,350,30,0,"Büyük baskı; warping ve ölçü revizyonu"],
      ["Lazer modülü gimbal yuvası",1,70,40,1,"Hassas hizalama; birkaç tolerans denemesi"],
      ["Tampon köşe koruyucular (TPU)",4,45,35,2,"Engel çarpışmalarında aşınma"],
      ["Kablo kanalı klipsleri",10,6,50,5,"Küçük, sık kırılan ve kaybolan parça"]
    ]
  },
  uydu: {
    r: [
      ["Uçuş bilgisayarı (Teensy 4.1 / STM32)","Elektronik",2,2000,25,1,"Ayrılma ve iniş darbesinde konnektör/kart hasarı"],
      ["Basınç sensörü (BMP390)","Sensör",2,600,25,1,"İniş darbesi ve lehim kopması"],
      ["IMU (BNO055 sınıfı)","Sensör",1,1200,20,0,"Darbe ve kalibrasyon kaybı"],
      ["GPS modülü (M9N sınıfı)","Sensör",1,2200,15,0,"Anten kopması"],
      ["XBee 3 Pro haberleşme modülü","Haberleşme",3,3000,15,0,"Görev yükü + taşıyıcı + yer istasyonu; anten konnektörü riski"],
      ["Mini kamera (görev videosu kaydı)","Sensör",1,2500,30,0,"İniş darbesinde lens/kart hasarı"],
      ["Metal dişli mikro servo (ayrılma mekanizması)","Mekanik",2,250,40,2,"Ayrılma testlerinde dişli sıyırma"],
      ["18650 Li-ion hücre","İtki & Güç",4,200,25,2,"Darbe ve aşırı deşarj"],
      ["Paraşüt kumaşı (ripstop naylon) + paraşüt ipi","Mekanik",1,1500,30,0,"Dikiş hatası; düşürme testlerinde yırtılma"],
      ["Özel PCB baskısı (5 adet + kargo)","Elektronik",1,2500,50,0,"İlk revizyonda tasarım hatası olasılığı yüksek; ikinci sipariş beklenir"],
      ["microSD modülü + endüstriyel kart","Elektronik",1,500,20,0,"Darbede veri kaybı / kart yerinden çıkması"],
      ["Yer istasyonu yagi anteni + kablo","Haberleşme",1,1500,10,0,"Düşük arıza riski"],
      ["Buzzer, LED, kablo, konnektör seti","Kablo & Sarf",1,800,35,0,"Sarf malzemesi"]
    ],
    p: [
      ["Taşıyıcı iskelet halkaları (PETG)",1,180,35,1,"Düşürme testinde kırılma; şartname ölçü uyumu için revizyon"],
      ["Görev yükü iskeleti",1,120,35,1,"İniş darbesinde çatlama"],
      ["Ayrılma mekanizması kilit/mandal parçaları",2,20,50,2,"Ayrılma testlerinde en çok aşınan parça"],
      ["Sensör tutucu plakaları",2,25,30,1,"Ölçü toleransı denemeleri"],
      ["Batarya yuvası",1,40,30,0,"Ölçü toleransı"],
      ["Kamera yuvası",1,20,40,1,"Açı revizyonu"]
    ]
  }
};

/* =====================================================================
   12) MODÜL VERİLERİ — EKİP (örnek üyeler)
   sk: y Yazılım · m Mekanik/CAD · e Elektronik · r Raporlama — 1 Başlangıç, 2 Orta, 3 Yüksek
   ===================================================================== */
const SKILLS = { y: { n: "Yazılım", i: "💻" }, m: { n: "Mekanik/CAD", i: "⚙️" }, e: { n: "Elektronik", i: "🔌" }, r: { n: "Raporlama", i: "📝" } };
const SK_LV = { 1: "Başlangıç Seviyesi", 2: "Orta Düzey", 3: "Yüksek Düzey" };
const CLASSES = { H: "Hazırlık", "1": "1. Sınıf", "2": "2. Sınıf", "3": "3. Sınıf", "4": "4. Sınıf", YL: "Yüksek Lisans" };
const TEAM_SRC = {
  ida:  [["Aydın Özden","2","Bilgisayar Mühendisliği","Otonomi/Yazılım Lideri",{ y:3, e:1 }],
         ["Elif Karaca","3","Makine Mühendisliği","Kaptan · Tekne/Mekanik",{ m:3, r:2 }],
         ["Burak Şen","1","Elektrik-Elektronik Mühendisliği","",{ e:2, y:1 }]],
  iha:  [["Zeynep Arslan","4","Mekatronik Mühendisliği","Kaptan · Aviyonik",{ e:3, y:2 }],
         ["Mert Yıldız","2","Makine Mühendisliği","Gövde & Yapı",{ m:2 }],
         ["Selin Aksoy","2","Yönetim Bilişim Sistemleri","Rapor & Sponsorluk",{ r:3, y:1 }]],
  ika:  [["Emre Doğan","3","Bilgisayar Mühendisliği","Kaptan · Otonomi",{ y:3, e:2 }],
         ["Ayşe Kılıç","1","Makine Mühendisliği","",{ m:1, r:1 }]],
  uydu: [["Can Demir","3","Elektrik-Elektronik Mühendisliği","Kaptan · Aviyonik",{ e:3, y:2 }],
         ["Deniz Çelik","2","Makine Mühendisliği","Yapısal/Ayrılma Mekanizması",{ m:2, e:1 }],
         ["Hakan Öztürk","1","Endüstri Mühendisliği","BOM & Tedarik",{ r:2 }]]
};
