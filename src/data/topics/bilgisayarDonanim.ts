import {
  OptionKey,
  ReferenceSchema,
  StudyQuestion,
  StudyTopic,
  SubtopicDefinition,
} from '../../types/study';
import { deduplicateExactQuestions } from '../../utils/deduplicateQuestions';

const SUBTOPIC_META = [
  { id: 'don-tarihce', title: 'Tarihçe ve Temel Kavramlar' },
  { id: 'don-anakart', title: 'Anakart, Portlar ve Yuvalar' },
  { id: 'don-bellek', title: 'Bellekler (RAM/ROM) ve Yonga Seti' },
  { id: 'don-islemci', title: 'İşlemci (CPU) ve Soğutma' },
  { id: 'don-depolama', title: 'Depolama, RAID ve NAS' },
  { id: 'don-giris-guc', title: 'Giriş Birimleri, Kasa, PSU ve UPS' },
  { id: 'don-goruntu', title: 'Ekran Kartı, Görüntü Portları ve Monitör' },
  { id: 'don-ses-ag', title: 'Ses, Ağ Donanımı, Yazıcı ve Raspberry Pi' },
] as const;

type DonSubtopicId = (typeof SUBTOPIC_META)[number]['id'];

const SUBTOPIC_TITLE_MAP: Record<DonSubtopicId, string> = Object.fromEntries(
  SUBTOPIC_META.map((s) => [s.id, s.title])
) as Record<DonSubtopicId, string>;

type RawTuple = [
  number: number,
  subtopicId: DonSubtopicId,
  text: string,
  options: [string, string, string, string],
  correctKey: OptionKey,
  explanation?: string,
];

const RAW_ITEMS: RawTuple[] = [
  // 1-24: Tarihçe ve Temel Kavramlar
  [1, 'don-tarihce', 'Bilgisayarların tarihçesinde erken dönem hesaplama araçlarından biri hangisidir?', ['EDVAC', 'Abaküs', 'IBM PC', 'ENIAC'], 'B'],
  [2, 'don-tarihce', "Pascal'ın geliştirdiği mekanik hesap makinesi hangi adla bilinir?", ['Pascaline', 'Mark I', 'UNIVAC', 'Fark Makinesi'], 'A'],
  [3, 'don-tarihce', "Leibniz'in hesaplama alanına katkısı hangisidir?", ['İlk entegre devre', 'İlk mikroişlemci', 'Vakum tüpü', 'Leibniz Çarkı'], 'D'],
  [4, 'don-tarihce', 'Fark Makinesi tasarımıyla tanınan bilim insanı kimdir?', ['Alan Turing', 'John von Neumann', 'Charles Babbage', 'Blaise Pascal'], 'C'],
  [5, 'don-tarihce', 'Bilgisayar biliminin kuramsal temellerinde Turing makinesiyle tanınan kişi kimdir?', ['Howard Aiken', 'Blaise Pascal', 'Gottfried Leibniz', 'Alan Turing'], 'D'],
  [6, 'don-tarihce', "1940'lı yıllarda üretilen Mark I hangi tür hesaplama sistemidir?", ['Entegre devreli tablet', 'Mikroişlemcili kişisel bilgisayar', 'Transistörlü dizüstü bilgisayar', 'Elektromekanik'], 'D'],
  [7, 'don-tarihce', "ENIAC'ın temel elektronik bileşeni hangisidir?", ['MOS bellek kartı', 'Mikroişlemci', 'SSD', 'Vakum tüpü'], 'D'],
  [8, 'don-tarihce', 'EDVAC ile ilişkilendirilen ve komutların bellekte saklanmasını esas alan mimari kimin adıyla anılır?', ['Charles Babbage', 'Blaise Pascal', 'John von Neumann', 'Douglas Engelbart'], 'C'],
  [9, 'don-tarihce', 'İkinci kuşak bilgisayarlarda vakum tüplerinin yerini hangi bileşen almıştır?', ['Manyetik disk', 'Mikroişlemci', 'Fiber optik kablo', 'Transistör'], 'D'],
  [10, 'don-tarihce', 'Üçüncü kuşak bilgisayarları karakterize eden teknoloji hangisidir?', ['Kuantum işlemciler', 'Entegre devreler', 'Mekanik dişliler', 'Vakum tüpleri'], 'B'],
  [11, 'don-tarihce', 'Dördüncü kuşak bilgisayarların temel teknolojisi hangisidir?', ['Vakum tüpleri', 'Elektromekanik röleler', 'Mikroişlemciler', 'Delikli kartlar'], 'C'],
  [12, 'don-tarihce', 'Beşinci kuşak bilgisayarların hedeflenen temel özelliği nedir?', ['Yalnızca mekanik hesaplama', 'Sadece delikli kart işleme', 'Vakum tüplü hesaplama', 'Yapay zekâ yetenekleri'], 'D'],
  [13, 'don-tarihce', 'Bilgisayarın üç temel işlevi hangi sırayla gerçekleşir?', ['Girdi, çıktı, işleme', 'Çıktı, girdi, işleme', 'Girdi, işleme, çıktı', 'İşleme, çıktı, girdi'], 'C'],
  [14, 'don-tarihce', 'Aşağıdakilerden hangisi bir girdi birimidir?', ['Hoparlör', 'Klavye', 'Monitör', 'Yazıcı'], 'B'],
  [15, 'don-tarihce', 'Aşağıdakilerden hangisi bir çıktı birimidir?', ['Tarayıcı', 'Fare', 'Mikrofon', 'Yazıcı'], 'D'],
  [16, 'don-tarihce', 'Bilgisayarın elle tutulabilen fiziksel bileşenlerine ne ad verilir?', ['Donanım', 'Yazılım', 'Algoritma', 'Veri'], 'A'],
  [17, 'don-tarihce', 'Bilgisayarda belirli işlemleri gerçekleştirmek üzere hazırlanmış komutlar bütününe ne ad verilir?', ['Konektör', 'Yazılım', 'Anakart', 'Güç kaynağı'], 'B'],
  [18, 'don-tarihce', "CPU'nun matematiksel işlemlerine hangi örnek verilebilir?", ['İki sayıyı toplamak', 'Monitörün parlaklığını fiziksel olarak ölçmek', 'Kâğıda mürekkep püskürtmek', 'Klavye tuşuna basmak'], 'A'],
  [19, 'don-tarihce', "CPU'nun mantıksal işlemine örnek hangisidir?", ['Harddiski mekanik olarak döndürmek', 'Ekrana ışık yaymak', 'Elektrik gerilimini dönüştürmek', 'Bir sayının diğerinden büyük olup olmadığını karşılaştırmak'], 'D'],
  [20, 'don-tarihce', 'Bir bayt kaç bitten oluşur?', ['4', '8', '16', '32'], 'B'],
  [21, 'don-tarihce', '32 bit veri kaç bayttır?', ['32', '16', '8', '4'], 'D', '1 bayt = 8 bit olduğundan 32 / 8 = 4 bayttır.'],
  [22, 'don-tarihce', 'Bilgisayarın ikilik sayı sisteminde kullandığı rakamlar hangileridir?', ['0 ve 1', 'A ve B', '0 ve 9', '1 ve 2'], 'A'],
  [23, 'don-tarihce', 'Bilgisayarda mantık kapılarının oluşturulmasında temel yarı iletken eleman hangisidir?', ['Transistör', 'Konektör', 'Fan', 'Hoparlör'], 'A'],
  [24, 'don-tarihce', 'Bilgisayarın bileşenleri arasında veri ve sinyal taşıyan iletişim yollarına ne ad verilir?', ['Termal macun', 'Piksel dizileri', 'Veri yolları', 'Sabit disk plakaları'], 'C'],

  // 25-38: Anakart, Portlar ve Yuvalar
  [25, 'don-anakart', 'Anakartın temel görevi nedir?', ['Ses sinyallerini tek başına yükseltmek', 'Donanım bileşenlerini bağlamak ve iletişimlerini sağlamak', 'Kâğıt üzerine baskı yapmak', 'Ekrana dokunmayı algılamak'], 'B'],
  [26, 'don-anakart', 'Anakartın işlemci uyumluluğunu belirleyen başlıca özelliklerden biri nedir?', ['Klavye düzeni', 'Hoparlör çapı', 'İşlemci soketi', 'Monitör boyutu'], 'C'],
  [27, 'don-anakart', 'XT, AT ve ATX kavramları hangi donanımla ilişkilidir?', ['Disk dosya sistemleri', 'Fare algılama yöntemleri', 'Anakart biçimleri', 'Ekran çözünürlükleri'], 'C'],
  [28, 'don-anakart', 'ATX anakart standardı hangi özelliğin düzenlenmesine yardımcı olur?', ['Anakartın fiziksel boyutu ve bağlantı yerleşimi', 'İnternet adresinin uzunluğu', 'Monitörün renk derinliği', 'Klavye harflerinin sırası'], 'A'],
  [29, 'don-anakart', 'Geleneksel PS/2 bağlantı noktası hangi çevre birimleri için kullanılır?', ['Hoparlör ve mikrofon', 'Sabit disk ve SSD', 'Klavye ve fare', 'Monitör ve projeksiyon'], 'C'],
  [30, 'don-anakart', 'Eskiden yazıcıların bağlanmasında yaygın kullanılan LPT bağlantı noktası hangi türdedir?', ['Optik port', 'Paralel port', 'Seri SATA portu', 'PCI Express yuvası'], 'B'],
  [31, 'don-anakart', 'COM portu hangi iletişim yöntemini kullanır?', ['Optik iletişim', 'Kablosuz kızılötesi iletişim', 'Seri iletişim', 'Paralel grafik iletişimi'], 'C'],
  [32, 'don-anakart', 'Anakart üzerindeki RJ45 bağlantı noktası hangi amaçla kullanılır?', ['Monitöre görüntü vermek', 'Mikrofon bağlamak', 'Kablolu ağa bağlanmak', 'İşlemciyi beslemek'], 'C'],
  [33, 'don-anakart', 'Standart PC ses bağlantılarında açık mavi renkli Line In girişinin işlevi nedir?', ['Hoparlöre çıkış vermek', 'Ethernet bağlantısı kurmak', 'Monitöre görüntü aktarmak', 'Harici ses kaynağından ses almak'], 'D'],
  [34, 'don-anakart', 'PCI yuvasının temel kullanım amacı nedir?', ['Klavye harflerini değiştirmek', 'Genişleme kartlarını anakarta bağlamak', 'İşlemci soğutucusunu sabitlemek', 'Disk plakalarını döndürmek'], 'B'],
  [35, 'don-anakart', 'PCI Express x16 yuvası çoğunlukla hangi donanım için kullanılır?', ['CMOS pili', 'Mikrofon', 'Harici ekran kartı', 'Optik fare'], 'C'],
  [36, 'don-anakart', 'AGP yuvasının geliştirilme amacı nedir?', ['Grafik kartı bağlantısını desteklemek', "RAM'i şarj etmek", 'Ağ kablosu bağlamak', 'Güç kaynağı voltajını ölçmek'], 'A'],
  [37, 'don-anakart', 'IDE (PATA) arabirimi hangi aygıtların bağlantısında kullanılmıştır?', ['Sabit disk ve optik sürücü', 'İşlemci ve RAM', 'Monitör ve klavye', 'Mikrofon ve hoparlör'], 'A'],
  [38, 'don-anakart', "SATA arabiriminin IDE'den temel farkı nedir?", ['Sadece işlemciye bağlanması', 'Yalnızca analog ses aktarması', 'Veriyi seri olarak iletmesi', 'Radyo dalgası kullanması'], 'C'],

  // 39-52: Bellekler (RAM/ROM) ve Yonga Seti
  [39, 'don-bellek', "RAM'in temel görevi nedir?", ['Çalışan programların verilerini geçici olarak tutmak', 'Görüntüyü kâğıda aktarmak', 'Verileri elektrik kesintisinde mutlaka saklamak', 'Şebeke gerilimini dönüştürmek'], 'A'],
  [40, 'don-bellek', "Bilgisayar kapatıldığında normal RAM'deki veriler ne olur?", ['Kaybolur', "ROM'a taşınır", "Her zaman SSD'ye aktarılır", 'Kalıcı olarak korunur'], 'A'],
  [41, 'don-bellek', 'Dizüstü bilgisayarlarda yaygın kullanılan küçük boyutlu RAM modülü hangisidir?', ['SO-DIMM', 'RJ45', 'PCIe x16', 'ATX'], 'A'],
  [42, 'don-bellek', 'DDR belleklerde DDR kısaltması neyi ifade eder?', ['Direct Data Register', 'Double Data Rate', 'Digital Disk Reader', 'Dual Display Resolution'], 'B'],
  [43, 'don-bellek', 'DDR2 ve DDR3 RAM modülleri için hangisi doğrudur?', ['İkisi de kalıcı depolama aygıtıdır', 'Farklı nesillerdir ve yuva uyumluluğu kontrol edilmelidir', 'İkisi de görüntü bağlantı noktasıdır', 'Her anakartta birbirinin yerine doğrudan takılırlar'], 'B'],
  [44, 'don-bellek', "Pariteli RAM'in temel amacı nedir?", ['Bazı bellek hatalarını tespit etmek', 'Fan hızını düzenlemek', 'İşlemci hızını otomatik artırmak', 'Sabit disk kapasitesini büyütmek'], 'A'],
  [45, 'don-bellek', "ROM'un RAM'e göre ayırt edici özelliği nedir?", ['Her zaman işlemciden daha hızlı olması', 'Mekanik parçalardan oluşması', 'Elektrik kesildiğinde içeriğini koruyabilmesi', 'Yalnızca görüntü saklaması'], 'C'],
  [46, 'don-bellek', 'PROM belleğin temel özelliği nedir?', ['Programlandıktan sonra normalde yeniden yazılamaması', 'Her saat darbesinde silinmesi', 'Manyetik plakalar içermesi', 'Yalnızca RAM modülü olarak kullanılması'], 'A'],
  [47, 'don-bellek', 'EPROM belleğin içeriği geleneksel olarak nasıl silinir?', ['Fan hızını artırarak', 'Manyetik alanla', 'Morötesi ışıkla', 'Ethernet sinyaliyle'], 'C'],
  [48, 'don-bellek', "EEPROM belleğin EPROM'dan farkı nedir?", ['Kalıcı veri saklayamaması', 'Sadece morötesi ışıkla silinebilmesi', 'Mekanik hareketle çalışması', 'Elektriksel olarak silinip yeniden programlanabilmesi'], 'D'],
  [49, 'don-bellek', 'Anakart üzerindeki chipset (yonga seti) hangi işleve sahiptir?', ['Ekranın fiziksel boyutunu değiştirmek', 'Yazıcı mürekkebini ısıtmak', 'Çeşitli sistem bileşenleri arasındaki iletişimi yönetmek', 'Klavye tuşlarını mekanik olarak döndürmek'], 'C'],
  [50, 'don-bellek', 'Geleneksel kuzey köprüsü hangi bileşenlerle ilişkilidir?', ['Disk plakası ve motoru', 'Klavye, fare ve hoparlör kasası', 'Yazıcı kâğıdı ve toner', 'İşlemci, bellek ve yüksek hızlı grafik bağlantısı'], 'D'],
  [51, 'don-bellek', 'Geleneksel güney köprüsü hangi birimleri yönetir?', ['USB, depolama ve diğer çevre birimi bağlantıları', 'Yalnızca RAM hücreleri', 'Monitörün ışık kaynağı', 'Yalnızca işlemcinin aritmetik birimi'], 'A'],
  [52, 'don-bellek', 'CMOS/BIOS pilinin temel amacı nedir?', ['Ekran kartını tam yükte beslemek', 'İşlemciye ana çalışma gücü sağlamak', 'Sistem saati ve ilgili ayarların korunmasına yardımcı olmak', 'Sabit diski döndürmek'], 'C'],

  // 53-76: İşlemci (CPU) ve Soğutma
  [53, 'don-islemci', 'CPU kısaltmasının Türkçe karşılığı nedir?', ['Merkezi Depolama Birimi', 'Sayısal Görüntü Birimi', 'Çevresel Bağlantı Birimi', 'Merkezi İşlem Birimi'], 'D'],
  [54, 'don-islemci', 'İşlemcide aritmetik ve mantıksal işlemleri hangi birim gerçekleştirir?', ['RAMDAC', 'ROM', 'ALU', 'SATA'], 'C'],
  [55, 'don-islemci', 'İşlemcinin kontrol birimi temel olarak ne yapar?', ['Verileri manyetik plağa kaydeder', 'Güç kaynağını mekanik olarak soğutur', 'Komutları çözer ve ilgili işlemleri koordine eder', 'Monitörün yenileme hızını ölçer'], 'C'],
  [56, 'don-islemci', 'Komut setine göre RISC işlemci mimarisinin temel yaklaşımı nedir?', ['Daha sade komutlardan oluşan komut seti', 'Komut seti olmadan çalışma', 'Her komutta zorunlu olarak çok karmaşık işlem', 'Yalnızca analog veri işleme'], 'A'],
  [57, 'don-islemci', 'CISC işlemci mimarisi genel olarak hangi özelliğe sahiptir?', ['Yalnızca tek bir komut türü', 'Sadece optik sinyalleri işleme', 'Daha karmaşık komutlar içeren komut seti', 'İşlemci çekirdeği kullanmama'], 'C'],
  [58, 'don-islemci', 'CPU önbelleğinin (cache) temel amacı nedir?', ['Klavye girişini tamamen engellemek', 'Ekran kartına analog sinyal sağlamak', 'Sık kullanılan verilere hızlı erişim sağlamak', 'Tüm dosyaları kalıcı olarak arşivlemek'], 'C'],
  [59, 'don-islemci', 'İşlemci önbelleğinde L1 ile L2 karşılaştırıldığında genel olarak hangisi çekirdeğe daha yakındır?', ['L2', "Her ikisi de ROM'dadır", 'Her ikisi de sabit disktedir', 'L1'], 'D'],
  [60, 'don-islemci', 'İşlemci ile diğer birimler arasında verilerin taşındığı hat hangisidir?', ['Veri yolu', 'Adres yolu', 'Güç kablosu', 'Saat pili'], 'A'],
  [61, 'don-islemci', 'İşlemcinin erişeceği bellek konumunu bildiren iletişim yolu hangisidir?', ['Ses kablosu', 'Adres yolu', 'Optik görüntü yolu', 'Veri yolu'], 'B'],
  [62, 'don-islemci', 'Okuma ve yazma gibi işlem sinyallerini ileten yol hangisidir?', ['HDMI yolu', 'Kontrol yolu', 'Adres yolu', 'Fan güç yolu'], 'B'],
  [63, 'don-islemci', 'İşlemci saat frekansının ölçü birimi hangisidir?', ['Bayt', 'Ohm', 'İnç', 'Hertz'], 'D'],
  [64, 'don-islemci', '2 GHz işlemci saat frekansı saniyede kaç saat çevrimine karşılık gelir?', ['2 milyar', '200 bin', '2 bin', '2 milyon'], 'A', '1 GHz = 1 milyar Hz olduğundan 2 GHz saniyede 2 milyar çevrimdir.'],
  [65, 'don-islemci', '100 MHz temel saat ve 30 çarpan değerine sahip bir işlemcinin frekansı nedir?', ['300 MHz', '3 GHz', '1 GHz', '30 GHz'], 'B', '100 MHz × 30 = 3000 MHz = 3 GHz.'],
  [66, 'don-islemci', 'Overclock işlemi ne anlama gelir?', ['Bir bileşeni varsayılan çalışma frekansının üzerinde çalıştırmak', 'Ekranın çözünürlüğünü azaltmak', 'Sabit diski biçimlendirmek', 'İşlemciyi fabrika frekansının altına sabitlemek'], 'A'],
  [67, 'don-islemci', 'Hız aşırtma sırasında ortaya çıkabilecek temel risklerden biri nedir?', ['Konektör sayısının çoğalması', 'Artan ısı ve kararsızlık', 'Diskin otomatik yedeklenmesi', 'RAM kapasitesinin kendiliğinden artması'], 'B'],
  [68, 'don-islemci', 'Çift çekirdekli işlemci neyi ifade eder?', ['Tek işlemci paketinde iki işlem çekirdeği bulunmasını', 'İki ayrı sabit disk bulunmasını', "RAM'in iki kat kapasiteye çıkmasını", 'İki farklı güç kaynağı bulunmasını'], 'A'],
  [69, 'don-islemci', 'Turbo Boost teknolojisinin temel amacı nedir?', ["Sabit diski SSD'ye dönüştürmek", 'Monitörün fiziksel boyutunu büyütmek', 'Uygun güç ve sıcaklık koşullarında işlemci frekansını artırmak', 'İşlemciyi sürekli en düşük frekansta tutmak'], 'C'],
  [70, 'don-islemci', 'Soket tipi işlemci satın alınırken ilk kontrol edilmesi gereken uyumluluk hangisidir?', ['Klavye düzeni', 'Anakartın soket ve işlemci desteği', 'Hoparlör bağlantısı', 'Yazıcı toner türü'], 'B'],
  [71, 'don-islemci', '1971 yılında piyasaya çıkan ilk ticari mikroişlemci olarak tanınan model hangisidir?', ['Intel Core i7', 'Intel 4004', 'AMD Athlon 64', 'Intel Pentium 4'], 'B'],
  [72, 'don-islemci', 'İşlemci soğutucusunun metal kanatlarının amacı nedir?', ['Isı dağıtım yüzeyini artırmak', 'İşlemciye depolama kapasitesi eklemek', 'MAC adresini değiştirmek', 'Veri yolu genişliğini yükseltmek'], 'A'],
  [73, 'don-islemci', 'Termal macun hangi amaçla kullanılır?', ['RAM yuvasını genişletmek', 'Disk plakalarını yağlamak', 'İşlemcinin elektrik pinlerini birbirine bağlamak', 'İşlemci ile soğutucu arasındaki ısı transferini iyileştirmek'], 'D'],
  [74, 'don-islemci', 'Hava soğutmalı işlemcide fanın işlevi nedir?', ['Soğutucu üzerinden hava akışı sağlamak', 'RAM verisini saklamak', 'Görüntü sinyalini analog yapmak', 'İşlemci komutlarını çözmek'], 'A'],
  [75, 'don-islemci', 'Sıvı soğutma sisteminde radyatörün amacı nedir?', ["CPU'nun adres yolunu kontrol etmek", "Anakartın BIOS'unu güncellemek", 'Sıvıyı kalıcı olarak depolama ortamı yapmak', 'Soğutucu sıvıdaki ısıyı çevreye aktarmak'], 'D'],
  [76, 'don-islemci', 'İşlemci aşırı ısındığında koruma amaçlı frekans düşürülmesi hangi sonucu doğurabilir?', ['İşlemci performansının azalması', 'Sabit disk kapasitesinin artması', 'Monitör boyutunun küçülmesi', "RAM'in ROM'a dönüşmesi"], 'A'],

  // 77-105: Depolama, RAID ve NAS
  [77, 'don-depolama', 'Sabit diskin temel görevi nedir?', ['Komutları çözmek', 'İşlemciyi soğutmak', 'Ekranın parlaklığını ayarlamak', 'Verileri kalıcı biçimde depolamak'], 'D'],
  [78, 'don-depolama', "HDD'de verilerin saklandığı ortam nedir?", ['LCD pikselleri', 'Manyetik disk plakaları', 'Optik fare sensörü', 'İşlemci çekirdekleri'], 'B'],
  [79, 'don-depolama', "HDD'de plakaların dönmesini sağlayan parça hangisidir?", ['Elektrikli motor', 'Tampon bellek', 'Okuma kafası', 'SATA konektörü'], 'A'],
  [80, 'don-depolama', "HDD'de verileri manyetik yüzeyden okuyan ve yazan birim hangisidir?", ['Güç kaynağı fanı', 'İşlemci soketi', 'USB kontrolcüsü', 'Okuma/yazma kafası'], 'D'],
  [81, 'don-depolama', "HDD'nin disk yüzeyindeki eş merkezli veri yollarına ne ad verilir?", ['İz (track)', 'Port', 'Piksel', 'Çekirdek'], 'A'],
  [82, 'don-depolama', 'Disk üzerindeki sabit büyüklükteki adreslenebilir veri bölümüne ne ad verilir?', ['Silindir motoru', 'Sektör', 'Entegre devre', 'Konektör'], 'B'],
  [83, 'don-depolama', "Bir HDD'nin farklı plakalarında aynı yarıçapta yer alan izlerin oluşturduğu yapıya ne ad verilir?", ['Bölüm tablosu', 'Tampon', 'Sektör', 'Silindir'], 'D'],
  [84, 'don-depolama', "SSD'nin HDD'ye göre temel fiziksel farkı nedir?", ['Manyetik disk plakaları kullanması', 'Yalnızca harici olarak kullanılabilmesi', 'Hareketli mekanik parça içermemesi', 'Elektrik kesilince tüm veriyi kaybetmesi'], 'C'],
  [85, 'don-depolama', "SSD'lerde verileri saklamak için yaygın olarak hangi teknoloji kullanılır?", ['Vakum tüpü', 'NAND flash bellek', 'DRAM tamponu', 'Manyetik teyp'], 'B'],
  [86, 'don-depolama', 'Hibrit disk (HHD/SSHD) hangi teknolojileri birleştirir?', ['Optik disk ve RAM', 'Klavye ve fare', 'Manyetik disk ve flash bellek', 'İşlemci ve ekran kartı'], 'C'],
  [87, 'don-depolama', "HDD'de RPM parametresi neyi belirtir?", ['Okuma kafasının genişliğini', 'Dakikadaki dönüş sayısını', 'Saniyedeki piksel sayısını', 'Diskin kapasitesini'], 'B'],
  [88, 'don-depolama', '5400 RPM değerindeki disk bir dakikada kaç tur döner?', ['324000', '5400', '540', '90'], 'B'],
  [89, 'don-depolama', 'HDD tampon belleğinin (buffer) temel işlevi nedir?', ['Veri aktarımını hızlandırmaya yardımcı olmak', 'Manyetik alanı tamamen yok etmek', 'Disk plakalarını döndürmek', 'Güç kaynağını değiştirmek'], 'A'],
  [90, 'don-depolama', 'Diskin seek time (konumlanma süresi) parametresi neyi ölçer?', ['Kasanın boyutunu', 'İşlemcinin saat frekansını', 'Diskin dosya sayısını', 'Kafanın istenen ize ulaşma süresini'], 'D'],
  [91, 'don-depolama', 'Disk kapasitesi hangi özelliği ifade eder?', ['Dönüş hızını', 'Depolayabileceği veri miktarını', 'Gerilim seviyesini', 'Konektör boyutunu'], 'B'],
  [92, 'don-depolama', 'PATA ifadesindeki P harfi hangi iletişim biçimini belirtir?', ['Paralel', 'Programlanabilir', 'Paketli', 'Pasif'], 'A'],
  [93, 'don-depolama', 'SAS depolama arabiriminin açılımı hangisidir?', ['Synchronous Array Storage', 'Storage Access System', 'Serial Analog Signal', 'Serial Attached SCSI'], 'D'],
  [94, 'don-depolama', 'SCSI disklerin özellikle kullanıldığı sistem türü hangisidir?', ['Klavye matrisleri', 'Sunucu sistemleri', 'Kızılötesi kumandalar', 'Analog monitörler'], 'B'],
  [95, 'don-depolama', 'Geleneksel IDE kablosuna iki sürücü bağlandığında hangi ayar önem taşır?', ['SSID', 'Master/slave', 'RGB', 'DPI'], 'B'],
  [96, 'don-depolama', 'IDE disklerde master/slave ayarı geleneksel olarak hangi parçayla yapılır?', ['RAM modülü', 'Soğutucu', 'HDMI konektörü', 'Jumper'], 'D'],
  [97, 'don-depolama', 'Üst düzey disk biçimlendirme işleminin amacı nedir?', ['Fiziksel disk plakası sayısını artırmak', 'Disk bölümü üzerinde dosya sistemi oluşturmak', 'CPU çekirdek sayısını yükseltmek', 'Disk motorunun dönüş hızını artırmak'], 'B'],
  [98, 'don-depolama', 'HDD üzerinde disk birleştirme işlemi neyi amaçlar?', ['RAM kapasitesini artırmak', 'Tüm dosyaları şifrelemek', 'Parçalanmış dosya verilerini daha düzenli konumlara yerleştirmek', 'Her diski fiziksel olarak birleştirmek'], 'C'],
  [99, 'don-depolama', 'Disk bölümleme işlemi neyi sağlar?', ['Diskin motorunu değiştirmeyi', 'Bir fiziksel diski mantıksal bölümlere ayırmayı', 'Bir işlemciyi çok çekirdekli yapmayı', 'Kablolu ağı kablosuz ağa dönüştürmeyi'], 'B'],
  [100, 'don-depolama', 'Harici sabit disklerin temel avantajı nedir?', ['Elektrik bağlantısı olmadan sürekli çalışabilmesi', 'IP adresi atanmasını zorunlu kılması', "Her durumda RAM'den hızlı çalışması", 'Verilerin taşınabilir biçimde depolanabilmesi'], 'D'],
  [101, 'don-depolama', "RAID 0'ın temel özelliği nedir?", ['Tüm veriyi her diske aynen kopyalaması', 'Veriyi diskler arasında şeritler halinde dağıtması ve yedeklilik sağlamaması', 'Dağıtılmış eşlik bilgisi kullanması', 'Tek diskte dosyaları sıkıştırması'], 'B'],
  [102, 'don-depolama', 'RAID 1 hangi yöntemle veri yedekliliği sağlar?', ['Şeritlere ayırma ve eşlik bilgisi kullanmama', 'Disk birleştirme', 'Aynalama', 'Veri sıkıştırma'], 'C'],
  [103, 'don-depolama', 'RAID 5 yapılandırmasında eşlik (parity) bilgisi nasıl tutulur?', ['Her zaman ayrı bir USB diskte', 'Yalnızca RAM üzerinde', 'Yalnızca bir sabit eşlik diskinde', 'Diskler arasında dağıtılarak'], 'D'],
  [104, 'don-depolama', 'RAID 5 için gerekli en az disk sayısı kaçtır?', ['1', '2', '3', '5'], 'C'],
  [105, 'don-depolama', 'NAS cihazının temel işlevi nedir?', ['Bilgisayarın güç kaynağını değiştirmek', 'Ağdaki kullanıcılara depolama hizmeti sağlamak', 'Klavye sinyallerini çözmek', 'Monitörün yenileme oranını artırmak'], 'B'],

  // 106-138: Giriş Birimleri, Kasa, PSU ve UPS
  [106, 'don-giris-guc', 'Klavye temel olarak hangi donanım kategorisindedir?', ['Kalıcı depolama birimi', 'Görüntü işleme birimi', 'Girdi birimi', 'Çıktı birimi'], 'C'],
  [107, 'don-giris-guc', 'Klavye tuşları üzerindeki anahtarlar genellikle nasıl düzenlenir?', ['Manyetik plakalar halinde', 'Tek bir optik disk üzerinde', 'Satır ve sütunlardan oluşan matris halinde', 'İşlemci çekirdekleri halinde'], 'C'],
  [108, 'don-giris-guc', 'Kauçuk membranlı klavyede tuşa basıldığında ne gerçekleşir?', ['Manyetik disk dönmeye başlar', 'Monitörün çözünürlüğü değişir', 'RAM bellekteki bütün veriler silinir', 'İletken temas oluşarak ilgili tuş algılanır'], 'D'],
  [109, 'don-giris-guc', 'F klavyenin geliştirilmesindeki temel amaç nedir?', ['İşlemci frekansını artırmak', 'Türkçe yazımına uygun harf yerleşimi sağlamak', 'Sadece İngilizce karakterleri desteklemek', 'Kablosuz ağ bağlantısını sağlamak'], 'B'],
  [110, 'don-giris-guc', 'Q ve F klavyeler arasındaki temel farklılık nedir?', ['Harflerin yerleşimi', 'Bilgisayar işletim sistemi', 'Sadece bağlayıcı tipi', 'Tuşların elektrik gerilimi'], 'A'],
  [111, 'don-giris-guc', 'Kablolu klavyenin bilgisayara bağlanabileceği yaygın portlar hangileridir?', ['USB ve PS/2', 'SATA ve IDE', 'HDMI ve VGA', 'SC ve BNC'], 'A'],
  [112, 'don-giris-guc', 'Sanal projeksiyon klavyesinin ayırt edici özelliği nedir?', ['İşlemciyi hava ile soğutması', 'Yalnızca analog ses üretmesi', 'Her tuş için ayrı sabit disk kullanması', 'Tuş düzenini bir yüzeye yansıtması'], 'D'],
  [113, 'don-giris-guc', "Joystick'in bilgisayar sistemindeki temel görevi nedir?", ['Veriyi kalıcı olarak saklamak', 'Görüntüleri kâğıda basmak', 'Yön ve hareket komutlarını girdi olarak vermek', 'Ses sinyalini yükseltmek'], 'C'],
  [114, 'don-giris-guc', 'Bilgisayar faresinin geliştirilmesiyle tanınan mucit kimdir?', ['Douglas Engelbart', 'Charles Babbage', 'Alan Turing', 'John von Neumann'], 'A'],
  [115, 'don-giris-guc', 'Mekanik toplu fare hareketi hangi bileşenle algılar?', ['Sıvı kristal panel', 'Manyetik disk plakası', 'Top ve hareket aktaran makaralar', 'Lazer yazıcı tamburu'], 'C'],
  [116, 'don-giris-guc', 'Optik fare hareketi hangi yöntemle belirler?', ['Sabit disk üzerindeki izleri okuyarak', 'Aydınlatılan yüzeyin optik görüntülerindeki değişimi analiz ederek', 'Klavye matrisindeki tuşları tarayarak', 'Hoparlör titreşimlerini ölçerek'], 'B'],
  [117, 'don-giris-guc', 'Farenin DPI değeri genel olarak hangi özelliği belirtir?', ['Kablosuz frekansının GHz değerini', 'Fiziksel harekete karşılık algılanan konum değişiminin hassasiyetini', 'Farenin pil kapasitesini', 'Ekranın maksimum parlaklığını'], 'B'],
  [118, 'don-giris-guc', 'Kablosuz farelerde bilgisayarla haberleşmede yaygın kullanılan teknoloji hangisidir?', ['Koaksiyel video hattı', 'SATA bağlantısı', 'Paralel yazıcı portu', 'Radyo frekansı'], 'D'],
  [119, 'don-giris-guc', 'Kızılötesi fare bağlantısında hangi iletişim ortamı kullanılır?', ['Bakır Ethernet kablosu', 'Ses dalgaları', 'Kızılötesi ışık', 'Manyetik disk yüzeyi'], 'C'],
  [120, 'don-giris-guc', 'Dokunsal (haptic) farelerin temel farkı nedir?', ['Sadece metin yazabilmesi', 'Sabit diski biçimlendirmesi', 'Titreşim yoluyla dokunsal geri bildirim verebilmesi', 'Yazıcının tonerini değiştirebilmesi'], 'C'],
  [121, 'don-giris-guc', 'Bilgisayar kasasının temel görevi nedir?', ['İç donanım bileşenlerini barındırıp korumak', 'İşletim sistemini çalıştıran komutları çözmek', 'Yalnızca veri depolamak', 'Yalnızca ses üretmek'], 'A'],
  [122, 'don-giris-guc', 'Masa üzerinde yatay olarak kullanılan kasa türü hangisidir?', ['Mini tower', 'Desktop', 'Full tower', 'Midi tower'], 'B'],
  [123, 'don-giris-guc', 'Çok sayıda genişleme kartı ve sürücü için geniş iç hacim sunan kasa türü hangisidir?', ['Mini tower', 'Kompakt HTPC', 'Full tower', 'Slim'], 'C'],
  [124, 'don-giris-guc', 'Ev sinema sistemi amacıyla tasarlanan bilgisayar kasası hangisidir?', ['HTPC', 'PCI kart yuvası', 'NAS disk bölümü', 'ATX güç konektörü'], 'A'],
  [125, 'don-giris-guc', 'Güç kaynağının (PSU) temel görevi nedir?', ['CPU komutlarını çözmek', 'Görüntüyü optik olarak algılamak', 'Verileri ağ üzerinden yönlendirmek', 'Donanımlara gerekli doğru akım gerilimlerini sağlamak'], 'D'],
  [126, 'don-giris-guc', 'Bilgisayar güç kaynağı şebekeden gelen alternatif akımı genellikle neye dönüştürür?', ['Optik sinyale', 'Düşük gerilimli doğru akıma', 'Daha yüksek frekanslı sese', 'Manyetik veri paketlerine'], 'B'],
  [127, 'don-giris-guc', 'Standart 24 pinli ATX güç konektörü hangi bileşene bağlanır?', ['Monitöre', 'Klavyeye', 'Fareye', 'Anakarta'], 'D'],
  [128, 'don-giris-guc', '4+4 pin CPU güç konektörü hangi donanıma enerji sağlanması için kullanılır?', ['Ses kartının mikrofon girişine', 'SATA veri yoluna', 'İşlemci güç devresine', 'VGA monitörüne'], 'C'],
  [129, 'don-giris-guc', 'PCIe güç konektörü hangi bileşenin ek güç gereksinimi için kullanılır?', ['Harici ekran kartı', 'RAM modülü', 'CMOS pili', 'USB klavye'], 'A'],
  [130, 'don-giris-guc', 'UPS cihazının temel kullanım amacı nedir?', ['Ekran kartının renk derinliğini artırmak', 'Diskin dosya sistemini değiştirmek', 'Klavye harflerini yeniden dizmek', 'Elektrik kesintisinde geçici güç sağlamak'], 'D'],
  [131, 'don-giris-guc', 'Standby (offline) UPS normal şebeke koşullarında yükü genellikle nasıl besler?', ['USB portundan', 'Yalnızca güneş enerjisinden', 'Şebeke üzerinden doğrudan', 'Aküden sürekli çift dönüşümle'], 'C'],
  [132, 'don-giris-guc', "Line-interactive UPS'in ayırt edici işlevi nedir?", ['Her durumda jeneratör kullanması', 'Verileri otomatik yedeklemesi', 'Şebeke gerilimindeki bazı dalgalanmaları düzenleyebilmesi', 'Kablolu ağ trafiğini yönetmesi'], 'C'],
  [133, 'don-giris-guc', "Online UPS'in ayırt edici özelliği nedir?", ['İnverterin normal çalışma sırasında sürekli aktif olması', 'Klavye üzerinden çalışması', 'Sadece bilgisayardan veri alması', 'Elektrik kesintisinde hiç enerji sağlayamaması'], 'A'],
  [134, 'don-giris-guc', "USB'nin açılımı hangisidir?", ['Unified System Board', 'User Signal Bridge', 'Universal Storage Battery', 'Universal Serial Bus'], 'D'],
  [135, 'don-giris-guc', "USB'deki tak-çalıştır özelliği neyi ifade eder?", ['Uyumlu cihazın bağlandığında sistemce tanınabilmesini', 'Bağlantı hızının her zaman en yüksek olması', 'Her aygıtın sürücüsüz ve koşulsuz çalışmasını', 'Tüm aygıtların aynı güç değerini kullanmasını'], 'A'],
  [136, 'don-giris-guc', 'USB 2.0 High-Speed standardının teorik azami veri aktarım hızı nedir?', ['12 Mbit/s', '480 Mbit/s', '100 Mbit/s', '5 Gbit/s'], 'B'],
  [137, 'don-giris-guc', 'Kasa fanlarının temel amacı nedir?', ["RAM'in kapasitesini artırmak", 'Anakartın boyutunu değiştirmek', 'Kasa içindeki sıcak havanın uzaklaştırılmasına yardımcı olmak', 'Depolama verilerini sıkıştırmak'], 'C'],
  [138, 'don-giris-guc', 'İşlemci soketindeki çentik ve yön işaretlerinin amacı nedir?', ['Fan hızını belirlemek', 'İşlemcinin doğru yönde yerleştirilmesini sağlamak', 'BIOS parolasını sıfırlamak', 'İşlemci çekirdeklerini artırmak'], 'B'],

  // 139-163: Ekran Kartı, Görüntü Portları ve Monitör
  [139, 'don-goruntu', 'Ekran kartının temel görevi nedir?', ['Klavye matrisini taramak', 'Mikrofon sinyalini kaydetmek', 'Görüntü verisini işleyip ekran çıkışına göndermek', 'Sabit diskin dönüşünü sağlamak'], 'C'],
  [140, 'don-goruntu', 'Onboard ekran kartı neyi ifade eder?', ['Sadece VGA kablosunu', 'Sisteme entegre grafik birimini', 'Ayrı bir güç kaynağını', 'USB üzerinden çalışan harici depolamayı'], 'B'],
  [141, 'don-goruntu', "GPU'nun temel işlevi nedir?", ['Ses dalgalarını algılamak', 'Ethernet adresi dağıtmak', 'Grafik hesaplamalarını ve görüntü işleme görevlerini yürütmek', 'İşlemciyi soğutmak'], 'C'],
  [142, 'don-goruntu', 'Video RAM hangi amaçla kullanılır?', ['Yazıcı şeridini yönetmek', 'Klavye düzenini depolamak', 'Şebeke gerilimini düşürmek', 'Grafik işleme için gerekli verileri ve görüntüleri tutmak'], 'D'],
  [143, 'don-goruntu', 'RAMDAC hangi dönüşümü gerçekleştirir?', ['Elektrik enerjisini mekanik enerjiye dönüştürür', 'IP adresini MAC adresine dönüştürür', 'Dijital görüntü verisini analog sinyale dönüştürür', 'Analog sesi dijital dosyaya dönüştürür'], 'C'],
  [144, 'don-goruntu', 'SLI teknolojisinin amacı nedir?', ['İki klavyeyi kablosuz bağlamak', 'Uyumlu birden fazla grafik kartını birlikte çalıştırmak', 'Sabit diskteki dosyaları birleştirmek', 'İşlemcinin RAM yuvasını büyütmek'], 'B'],
  [145, 'don-goruntu', 'Z-buffering tekniği üç boyutlu görüntü işlemede hangi işlevi görür?', ['Nesnelerin derinliğini ve görünürlük sırasını belirlemek', 'Klavye tuşlarını tanımlamak', 'Sesin frekansını ölçmek', 'Sabit disk kapasitesini hesaplamak'], 'A'],
  [146, 'don-goruntu', "Grafik API'lerinin (örneğin OpenGL) görevi nedir?", ['Verileri manyetik plakaya yazmak', 'Kasa fanını fiziksel olarak döndürmek', 'Yazılımın grafik donanımının işlevlerinden yararlanmasını sağlamak', 'Akü voltajını düzenlemek'], 'C'],
  [147, 'don-goruntu', 'VGA bağlantısı hangi tür video sinyali taşır?', ['Kablosuz', 'Yalnızca dijital', 'Optik', 'Analog'], 'D'],
  [148, 'don-goruntu', 'DVI standardında hem analog hem dijital görüntüyü destekleyen tür hangisidir?', ['DVI-I', 'HDMI', 'DVI-D', 'DisplayPort'], 'A'],
  [149, 'don-goruntu', 'HDMI bağlantısının önemli bir özelliği nedir?', ['Sadece analog ses taşıması', 'Dijital görüntü ve sesi aynı bağlantı üzerinden taşıyabilmesi', 'Ethernet kablosunu test etmesi', 'Yalnızca sabit diskleri bağlaması'], 'B'],
  [150, 'don-goruntu', 'DisplayPort hangi amaç için geliştirilmiştir?', ['Analog mikrofon portu', 'Sayısal görüntü arayüzü', 'İşlemci güç girişi', 'RAM genişletme yuvası'], 'B'],
  [151, 'don-goruntu', '1920×1080 çözünürlüklü ekranda toplam kaç piksel bulunur?', ['4.147.200', '1.080.000', '2.073.600', '192.000'], 'C', '1920 × 1080 = 2.073.600 pikseldir.'],
  [152, 'don-goruntu', 'Monitör boyutu inç cinsinden nasıl ölçülür?', ['Ekranın yalnızca genişliği ile', 'Monitörün ağırlığı ile', 'Piksel sayısı ile', 'Ekranın köşegen uzunluğu ile'], 'D'],
  [153, 'don-goruntu', 'Dot pitch parametresi neyi ifade eder?', ['Panelin watt cinsinden gücünü', 'Ekrandaki görüntü noktaları arasındaki mesafeyi', 'Bağlayıcının pin sayısını', 'Ekranın en-boy oranını'], 'B'],
  [154, 'don-goruntu', '1920×1080 çözünürlüğün en-boy oranı nedir?', ['21:9', '4:3', '1:1', '16:9'], 'D'],
  [155, 'don-goruntu', '75 Hz yenileme hızına sahip ekran saniyede teorik olarak kaç kez yenilenir?', ['75', '25', '150', '750'], 'A'],
  [156, 'don-goruntu', '24 bit renk derinliği teorik olarak kaç farklı renk kodlayabilir?', ['1.024', '65.536', '16.777.216', '256'], 'C', '2^24 = 16.777.216 farklı renk.'],
  [157, 'don-goruntu', 'Monitörde tepki süresi hangi birimle ifade edilir?', ['Watt', 'Bayt', 'İnç', 'Milisaniye'], 'D'],
  [158, 'don-goruntu', 'Monitör parlaklığını ifade etmek için hangi birim kullanılır?', ['Hertz', 'RPM', 'Ohm', 'Nit (cd/m²)'], 'D'],
  [159, 'don-goruntu', 'Ekranın en parlak beyazı ile en koyu siyahı arasındaki parlaklık oranına ne ad verilir?', ['Kontrast oranı', 'Renk derinliği', 'Tepki süresi', 'Piksel aralığı'], 'A'],
  [160, 'don-goruntu', 'CRT monitörlerde görüntünün oluşmasını sağlayan temel yapı hangisidir?', ['Sıvı kristal panel', 'Katot ışın tüpü', 'NAND bellek', 'Manyetik okuma kafası'], 'B'],
  [161, 'don-goruntu', 'LCD monitörlerde görüntünün oluşturulmasında hangi teknoloji kullanılır?', ['Manyetik plaka dönüşü', 'Sıvı kristallerin ışığı kontrol etmesi', 'Isıl mürekkep püskürtme', 'Mekanik tuş hareketi'], 'B'],
  [162, 'don-goruntu', 'Plazma monitörlerde ışık oluşumu hangi olaya dayanır?', ['Hoparlör bobininin titreşmesine', 'LCD kristallerinin dönmesine', 'Gaz hücrelerinin elektriksel olarak uyarılmasına', 'Sabit disk plakalarının mıknatıslanmasına'], 'C'],
  [163, 'don-goruntu', 'Web kameralarında görüntüyü elektriksel sinyale dönüştüren yaygın sensörler hangileridir?', ['RAM ve ROM', 'VGA ve HDMI', 'SATA ve SAS', 'CCD ve CMOS'], 'D'],

  // 164-200: Ses, Ağ Donanımı, Yazıcı ve Raspberry Pi
  [164, 'don-ses-ag', 'Hoparlörün temel işlevi nedir?', ['Elektriksel ses sinyalini akustik titreşimlere dönüştürmek', 'Ses dalgasını elektrik sinyaline dönüştürmek', 'Görüntüyü dijitalleştirmek', 'Veriyi manyetik yüzeye yazmak'], 'A'],
  [165, 'don-ses-ag', 'Elektrodinamik hoparlörlerde hareketi sağlayan temel etkileşim nedir?', ['Lazer ışınının tonerle etkileşimi', 'Kızılötesi sensörün ışık alması', 'Akım taşıyan bobin ile manyetik alanın etkileşimi', 'RAM hücrelerinin şarjı'], 'C'],
  [166, 'don-ses-ag', 'Hoparlörde diyafram hangi görevi yerine getirir?', ['İşlemcinin sıcaklığını ölçmek', 'Dijital ses dosyasını depolamak', 'Titreşerek havada ses dalgaları oluşturmak', 'Kablo sinyalini şifrelemek'], 'C'],
  [167, 'don-ses-ag', 'Mikrofonun temel işlevi nedir?', ['Kalıcı veri depolamak', 'Elektriksel ses sinyalini akustik sese dönüştürmek', 'Ses dalgalarını elektriksel sinyale dönüştürmek', 'Görüntüyü monitöre iletmek'], 'C'],
  [168, 'don-ses-ag', 'Bilgisayardaki mikrofon hangi donanım kategorisindedir?', ['Girdi birimi', 'Güç birimi', 'Çıktı birimi', 'Depolama birimi'], 'A'],
  [169, 'don-ses-ag', 'Ses kartındaki ADC hangi dönüşümü yapar?', ['Analog sesi dijital veriye dönüştürür', "SATA verisini USB'ye dönüştürür", 'Dijital sesi analog sinyale dönüştürür', 'Analog görüntüyü optik sinyale dönüştürür'], 'A'],
  [170, 'don-ses-ag', "Ses kartındaki DAC'ın temel işlevi nedir?", ['Analog sesi dijital veriye dönüştürmek', 'Ekranın piksel sayısını artırmak', 'Verileri SSD üzerinde depolamak', 'Dijital ses verisini analog sinyale dönüştürmek'], 'D'],
  [171, 'don-ses-ag', 'Ses kartının DSP birimi hangi işleve sahiptir?', ['Ekran çözünürlüğünü belirlemek', 'Anakartın güç gerilimini dönüştürmek', 'Dijital ses sinyallerini işlemek', 'Sabit diskin motorunu kontrol etmek'], 'C'],
  [172, 'don-ses-ag', 'Ses kartında Line Out bağlantısı hangi amaçla kullanılır?', ['Klavye tuşlarını algılamak', 'Ses sinyalini harici ses sistemine iletmek', 'Monitöre video göndermek', 'Mikrofondan ses almak'], 'B'],
  [173, 'don-ses-ag', 'Ses kartında Mic In bağlantısı hangi çevre birimi içindir?', ['Monitör', 'Hoparlör', 'Yazıcı', 'Mikrofon'], 'D'],
  [174, 'don-ses-ag', 'Kaliteli bir hoparlörde düşük ses bozulması neyi ifade eder?', ['Elektrik tüketiminin sıfıra inmesini', 'Sadece düşük frekansların yok edilmesini', 'Sesin her zaman daha yüksek olmasını', 'Sesin aslına daha sadık biçimde üretilmesini'], 'D'],
  [175, 'don-ses-ag', 'Koaksiyel Ethernet kablosunda kullanılan geleneksel konektör hangisidir?', ['HDMI', 'BNC', 'PS/2', 'RJ45'], 'B'],
  [176, 'don-ses-ag', '10BASE2 koaksiyel Ethernet bağlantısının azami segment uzunluğu kaç metredir?', ['185', '1000', '100', '500'], 'A'],
  [177, 'don-ses-ag', 'UTP kablosu hangi yapıya sahiptir?', ['Tek optik cam lif', 'Ekransız bükümlü tel çiftleri', 'Manyetik disk plakaları', 'Tek katmanlı düz yassı kablo'], 'B'],
  [178, 'don-ses-ag', 'Bükümlü çift Ethernet kablolarında yaygın kullanılan konektör hangisidir?', ['RJ45', 'DVI', 'VGA', 'BNC'], 'A'],
  [179, 'don-ses-ag', '10BASE-T ve 100BASE-T bakır Ethernet bağlantılarında yaygın maksimum kanal uzunluğu nedir?', ['2 kilometre', '185 metre', '500 metre', '100 metre'], 'D'],
  [180, 'don-ses-ag', 'Fiber optik kablolar veriyi hangi biçimde iletir?', ['Işık sinyalleriyle', 'Manyetik titreşimlerle', 'Mekanik basınçla', 'Ses dalgalarıyla'], 'A'],
  [181, 'don-ses-ag', 'MAC adresini kullanarak çerçeveyi uygun porta ileten ağ aygıtı hangisidir?', ['Hub', 'Switch', 'Modem', 'Repeater'], 'B'],
  [182, 'don-ses-ag', 'Zayıflamış dijital ağ sinyalini yeniden oluşturan aygıt hangisidir?', ['Repeater', 'Yazıcı', 'Router', 'Tarayıcı'], 'A'],
  [183, 'don-ses-ag', 'Farklı IP ağları arasında paket yönlendiren donanım hangisidir?', ['Bridge', 'Klavye', 'Hub', 'Router'], 'D'],
  [184, 'don-ses-ag', 'Farklı iletişim protokolleri arasında dönüşüm sağlayabilen ağ bileşeni hangisidir?', ['UTP konektörü', 'Hub', 'Repeater', 'Gateway'], 'D'],
  [185, 'don-ses-ag', 'Nokta vuruşlu yazıcılarda kâğıda baskı nasıl oluşturulur?', ['İğnelerin mürekkepli şeride vurmasıyla', 'Manyetik diskin dönmesiyle', 'Lazer ışığının sıvı mürekkebi ısıtmasıyla', 'LCD panelin şeffaflaşmasıyla'], 'A'],
  [186, 'don-ses-ag', 'Nokta vuruşlu yazıcılarda yazıcı kafasını yatay yönde hareket ettiren parça hangisidir?', ['Görüntü işlemcisi', 'Toner kutusu', 'Tarayıcı sensörü', 'Adım motoru'], 'D'],
  [187, 'don-ses-ag', 'Karbon kopyalı çok nüshalı formların basımında hangi yazıcı türü özellikle uygundur?', ['Mürekkep püskürtmeli', 'Lazer', 'Termal mürekkepsiz fotoğraf yazıcısı', 'Nokta vuruşlu'], 'D'],
  [188, 'don-ses-ag', 'Mürekkep püskürtmeli yazıcıların baskı malzemesi nedir?', ['Mürekkepli şerit', 'Sıvı mürekkep', 'Kuru toner', 'Manyetik bant'], 'B'],
  [189, 'don-ses-ag', 'Thermal Bubble Jet yöntemi mürekkep damlasını nasıl dışarı çıkarır?', ['İğnenin şeride mekanik vuruşuyla', 'Optik görüntünün dijitalleştirilmesiyle', 'Isı ile oluşturulan kabarcığın basıncıyla', 'Lazerin tambura toner aktarmasıyla'], 'C'],
  [190, 'don-ses-ag', 'Piezoelektrik mürekkep püskürtmede kristalin şekil değiştirmesi nasıl sağlanır?', ['Mürekkep şeridi döndürülerek', 'Toner lazerle eritilerek', 'Kâğıt elle hareket ettirilerek', 'Elektrik gerilimi uygulanarak'], 'D'],
  [191, 'don-ses-ag', 'Lazer yazıcılarda kullanılan baskı malzemesi hangisidir?', ['Karbon şeridi', 'Toner', 'Manyetik bant', 'Sıvı mürekkep'], 'B'],
  [192, 'don-ses-ag', 'Lazer yazıcıda elektrostatik görüntünün oluşturulduğu bileşen hangisidir?', ['Tambur (drum)', 'CCD sensörü', 'Adım motoru', 'Optik fare okuyucusu'], 'A'],
  [193, 'don-ses-ag', 'Lazer yazıcıda fuser ünitesinin temel işlevi nedir?', ['Kâğıdı optik olarak taramak', 'Sıvı mürekkebi kartuşa geri çekmek', 'İğneleri mürekkepli şeride vurdurmak', 'Toneri ısı ve basınçla kâğıda sabitlemek'], 'D'],
  [194, 'don-ses-ag', 'Tarayıcı hangi tür bilgisayar donanımıdır?', ['Girdi birimi', 'Depolama denetleyicisi', 'Güç kaynağı', 'Çıktı birimi'], 'A'],
  [195, 'don-ses-ag', 'Düzyataklı (flatbed) tarayıcının ayırt edici özelliği nedir?', ['Tüm verinin manyetik plağa yazılması', 'Belgenin cam yüzeye düz yerleştirilerek taranması', 'Sadece ses kaydı yapabilmesi', 'Belgenin toner kullanılarak basılması'], 'B'],
  [196, 'don-ses-ag', 'Tarayıcıların CIS teknolojisinde CIS kısaltması neyi ifade eder?', ['Color Integrated Storage', 'Computer Interface Standard', 'Central Input System', 'Contact Image Sensor'], 'D'],
  [197, 'don-ses-ag', 'Raspberry Pi temel olarak hangi cihaz türüdür?', ['Geleneksel sabit disk', 'Tek kartlı mini bilgisayar', 'Analog hoparlör', 'Nokta vuruşlu yazıcı'], 'B'],
  [198, 'don-ses-ag', 'Raspberry Pi üzerindeki GPIO pinlerinin amacı nedir?', ['Sensörler ve diğer elektronik bileşenlerle giriş-çıkış iletişimi', 'Tüm görüntüyü mekanik olarak oluşturmak', 'Sabit diskin motorunu doğrudan döndürmek', 'Klavye harflerini değiştirmek'], 'A'],
  [199, 'don-ses-ag', 'Raspberry Pi sistemlerinde işletim sisteminin depolanması için yaygın olarak kullanılan ortam hangisidir?', ['SD/microSD kart', 'CRT tüpü', 'Mürekkepli şerit', 'VGA konektörü'], 'A'],
  [200, 'don-ses-ag', "Raspberry Pi'de monitör veya televizyona dijital görüntü aktarmak için hangi bağlantı kullanılabilir?", ['Mikrofon girişi', 'SATA güç konektörü', 'HDMI', 'PS/2'], 'C'],
];

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

const rawQuestions: StudyQuestion[] = RAW_ITEMS.map(
  ([num, subtopicId, text, opts, correctKey, explanation]) => ({
    id: `don-${num}`,
    number: num,
    type: 'mcq',
    text,
    options: opts.map((optText, idx) => ({
      key: OPTION_KEYS[idx],
      text: optText,
    })),
    correctKey,
    explanation,
    subtopicId,
    subtopicTitle: SUBTOPIC_TITLE_MAP[subtopicId],
  })
);

const deduped = deduplicateExactQuestions(rawQuestions);

const subtopics: SubtopicDefinition[] = SUBTOPIC_META.map((meta) => {
  const nums = deduped.questions
    .filter((q) => q.subtopicId === meta.id)
    .map((q) => q.number);
  return {
    id: meta.id,
    title: meta.title,
    startNumber: nums.length > 0 ? Math.min(...nums) : 0,
    endNumber: nums.length > 0 ? Math.max(...nums) : 0,
  };
}).filter((st) => st.startNumber > 0);

const referenceSchemas: ReferenceSchema[] = [
  {
    name: 'Bilgisayar Kuşakları',
    definition:
      '1. Kuşak: Vakum tüpü (ENIAC/EDVAC) · 2. Kuşak: Transistör · 3. Kuşak: Entegre devre · 4. Kuşak: Mikroişlemci (Intel 4004) · 5. Kuşak: Yapay zekâ yetenekleri',
  },
  {
    name: 'Bellek & Depolama Hızlı Özet',
    definition:
      '1 Bayt = 8 Bit · RAM (geçici, SO-DIMM dizüstü, DDR=Double Data Rate) · ROM (kalıcı) · PROM (tek yazım) · EPROM (UV ışıkla silinir) · EEPROM (elektriksel silinir) · RAID 0 (şeritleme, yedek yok) · RAID 1 (aynalama) · RAID 5 (dağıtık parity, min 3 disk)',
  },
  {
    name: 'Portlar, Ekran ve Ağ Limitleri',
    definition:
      'VGA (analog) · DVI-I (analog+dijital) · HDMI (dijital görüntü+ses) · USB 2.0 (480 Mbit/s) · 10BASE2 koaksiyel/BNC (185 m) · 10/100BASE-T UTP/RJ45 (100 m) · Switch (MAC) · Router (IP) · Gateway (protokol dönüşümü) · ADC (Analog→Dijital) · DAC (Dijital→Analog)',
  },
];

export const bilgisayarDonanimTopic: StudyTopic = {
  id: 'bilgisayar-donanim',
  title: 'Bilgisayar Donanımı',
  subtitle: '200 Çalışma Sorusu · Tarihçe, Anakart, CPU, Bellek, Depolama, Görüntü & Ağ',
  description:
    'Bilgisayar tarihçesi, anakart ve portlar, RAM/ROM bellekler, işlemci mimarisi, HDD/SSD/RAID, güç kaynağı ve UPS, ekran kartı/monitör, ses, ağ donanımları, yazıcılar ve Raspberry Pi çalışma soruları.',
  createdAt: '2026-12-27',
  referenceTitle: 'Bilgisayar Donanımı — Hızlı Referans',
  referenceShortLabel: 'Özet',
  referenceSchemas,
  deduplicationReport: deduped.report,
  subtopics,
  questions: deduped.questions,
};
