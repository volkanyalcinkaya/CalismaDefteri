import {
  OptionKey,
  ReferenceSchema,
  StudyQuestion,
  StudyTopic,
  SubtopicDefinition,
} from '../../types/study';
import { deduplicateExactQuestions } from '../../utils/deduplicateQuestions';

const baSubtopics: SubtopicDefinition[] = [
  {
    id: 'ba-vize',
    title: 'Bölüm 1: Vize Çalışma Soruları (OSI, Topoloji, Kablo, Ağ Cihazları)',
    startNumber: 1,
    endNumber: 41,
  },
  {
    id: 'ba-tcpip',
    title: 'Bölüm 2: TCP/IP Katmanları, Protokoller ve Ağ Komutları',
    startNumber: 42,
    endNumber: 51,
  },
  {
    id: 'ba-ipv4-ipv6',
    title: 'Bölüm 3: IPv4 Başlık Yapısı, Adres Türleri ve IPv6',
    startNumber: 52,
    endNumber: 60,
  },
  {
    id: 'ba-subnetting',
    title: 'Bölüm 4: Alt Ağlara Bölme (IP Subnetting ve CIDR)',
    startNumber: 61,
    endNumber: 70,
  },
  {
    id: 'ba-ip-acik-uclu',
    title: 'Bölüm 5: IP Adresleme ve Alt Ağ Uygulamaları (Açık Uçlu)',
    startNumber: 71,
    endNumber: 91,
  },
];

const baReferenceSchemas: ReferenceSchema[] = [
  {
    name: 'OSI ve TCP/IP Katman Eşleşmesi',
    definition: [
      '• TCP/IP Uygulama Katmanı = OSI Uygulama + Sunum + Oturum (DNS, HTTP/HTTPS, FTP/SFTP, SNMP, DHCP, NFS, LPD, SMTP, POP3, Telnet)',
      '• TCP/IP Taşıma Katmanı = OSI Taşıma / İletim (TCP: bağlantılı & hata denetimli, UDP: bağlantısız)',
      '• TCP/IP Ağ (İnternet) Katmanı = OSI Ağ (IP, ICMP/ping, ARP, IGMP; Yönlendirici/Router)',
      '• TCP/IP Fiziksel Katman = OSI Veri Bağlantısı + Fiziksel (Ethernet/MAC 48-bit, LAN, WAN, SLIP, PPP)',
    ].join('\n'),
  },
  {
    name: 'IPv4 Sınıfları ve Özel Adres Blokları',
    definition: [
      '• A Sınıfı: 1–126 | Maske: 255.0.0.0 (/8) | Ağ: 8 bit, Host: 24 bit (16.777.214 host) | Özel: 10.0.0.0 – 10.255.255.255',
      '• B Sınıfı: 128–191 | Maske: 255.255.0.0 (/16) | Ağ: 16 bit, Host: 16 bit (65.534 host) | Özel: 172.16.0.0 – 172.31.255.255',
      '• C Sınıfı: 192–223 | Maske: 255.255.255.0 (/24) | Ağ: 24 bit, Host: 8 bit (254 host) | Özel: 192.168.0.0 – 192.168.255.255',
      '• D Sınıfı (Multicast): 224–239 (ilk 4 bit 1110) | E Sınıfı (IETF Araştırma): 240–255',
      '• Özel Kullanım: 0.0.0.0 (IP alamayan cihaz), 127.0.0.1 (Loopback/Localhost), 169.254.0.0–169.254.255.255, 255.255.255.255 (Broadcast)',
    ].join('\n'),
  },
  {
    name: 'IPv6 ve Temel Ağ Komutları',
    definition: [
      '• IPv6: 128 bit (8 × 4 hexadecimal grup), eski adı IPng, :: ardışık sıfır kısaltması, ::1 loopback, :: belirsiz adres',
      '• ping: 32 bayt ICMP paketi gönderir (ping 127.0.0.1 loopback testi)',
      '• ipconfig /all: IP, alt ağ maskesi, varsayılan ağ geçidi, MAC, DHCP ve DNS bilgilerini gösterir',
      '• tracert / pathping: Hedefe giden yönlendirme yolunu gösterir | arp -a: IP–MAC tablosu | netstat: Etkin bağlantılar | nslookup: DNS sorgusu | nbtstat: NetBIOS',
    ].join('\n'),
  },
  {
    name: 'Alt Ağlara Bölme (Subnetting) Formülleri',
    definition: [
      '• Ağ Adresi = IP Adresi VE (AND) Alt Ağ Maskesi',
      '• Oluşturulan Alt Ağ Sayısı = 2^n (n = ödünç alınan alt ağ bit sayısı, 2^n >= istenen alt ağ)',
      '• Alt Ağ Başına Kullanılabilir Host = 2^m - 2 (m = kalan 0/host bit sayısı; Network ID ve Broadcast çıkarılır)',
      '• Yeni Maske (CIDR): Eski ön ek + n | Uygun en büyük alt ağ maskesi: /30 (en az 2 host biti)',
    ].join('\n'),
  },
];

type RawBaTuple = [
  number,
  string,
  string,
  [OptionKey, string][],
  OptionKey,
  string,
  string,
];

const RAW_BA_QUESTIONS: RawBaTuple[] = [
  // --- BÖLÜM 1: VİZE ÇALIŞMA SORULARI (1–41) ---
  [
    1,
    'ba-vize',
    'OSI modelindeki hangi katmanda, üst katmandan gelen bilgiler paketlere bölünür.',
    [
      ['A', 'İletim'],
      ['B', 'Sunu'],
      ['C', 'Ağ'],
      ['D', 'Veri Bağlantısı'],
    ],
    'A',
    'OSI modelinde üst katmanlardan gelen verileri segment/paketlere bölerek uçtan uca iletimi yöneten katman İletim (Taşıma) katmanıdır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 1)',
  ],
  [
    2,
    'ba-vize',
    'Yönlendirici (router) hangi OSI katmanında tanımlanmıştır.',
    [
      ['A', 'Fiziksel katman'],
      ['B', 'İletişim katmanı'],
      ['C', 'Sunum katmanı'],
      ['D', 'Ağ katmanı'],
    ],
    'D',
    'Yönlendiriciler (router) IP adreslerine bakarak ağlar arası paket yönlendirmesi yaptığından OSI modelinin 3. katmanı olan Ağ katmanında çalışır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 2)',
  ],
  [
    3,
    'ba-vize',
    'Ağ (Ethernet) kartı hangi OSI katmanında tanımlanmıştır?',
    [
      ['A', 'Sunum katmanı'],
      ['B', 'Veri bağlantı'],
      ['C', 'İletişim katmanı'],
      ['D', 'Ağ katmanı'],
    ],
    'B',
    'Ethernet kartı MAC adresleriyle çerçeveleme yaptığı için OSI modelinin 2. katmanı olan Veri Bağlantı katmanında tanımlanır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 3)',
  ],
  [
    4,
    'ba-vize',
    'Aşağıdakilerden hangisi yıldız topolojisinin üstünlüklerinden değildir?',
    [
      ['A', 'Ağ istasyonlarını ekleme -çıkarma'],
      ['B', 'Arıza takibi kolaydır'],
      ['C', 'Merkezi kontrol'],
      ['D', 'Yüksek Kurulum maliyeti'],
    ],
    'D',
    'Yıldız topolojisinde her cihaz merkezi düğüme ayrı kabloyla bağlandığı için yüksek kurulum maliyeti bir üstünlük değil dezavantajdır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 4)',
  ],
  [
    5,
    'ba-vize',
    'Ağ üzerindeki bilgisayarlara ait ethernet kartlarının birbirleriyle iletişim kurdukları 48 bitlik adres aşağıdakilerden hangisidir?',
    [
      ['A', 'Ping'],
      ['B', 'NIC'],
      ['C', 'MAC'],
      ['D', 'IPC'],
    ],
    'C',
    'Ethernet kartlarına üretim aşamasında verilen 48 bitlik benzersiz fiziksel donanım adresine MAC (Media Access Control) adresi denir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 5)',
  ],
  [
    6,
    'ba-vize',
    'Verileri (dijital bilgileri) elektrik sinyaline çevirerek kabloya gönderen katman aşağıdakilerden hangisidir?',
    [
      ['A', 'Veri bağlantı katmanı'],
      ['B', 'Sunum katmanı'],
      ['C', 'Uygulama katmanı'],
      ['D', 'Fiziksel katman'],
    ],
    'D',
    'OSI modelinin 1. katmanı olan Fiziksel katman, dijital bitleri (0 ve 1) elektrik, ışık veya radyo sinyallerine dönüştürerek iletim ortamına aktarır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 6)',
  ],
  [
    7,
    'ba-vize',
    'IEEE adlı kuruluşun 802.3 numaralı komisyonu hangi teknolojinin geliştirilmesinden sorumludur?',
    [
      ['A', 'Token ring'],
      ['B', 'Ethernet'],
      ['C', 'Kablosuz ağlar'],
      ['D', 'Frame relay'],
    ],
    'B',
    'IEEE 802.3 standardı kablolu Ethernet ağ teknolojisini tanımlar (802.5 Token Ring, 802.11 Kablosuz ağlardır).',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 7)',
  ],
  [
    8,
    'ba-vize',
    'Aşağıdakilerden hangisi C sınıfı ip adresi olarak kullanılabilir?',
    [
      ['A', '176.124.4.56'],
      ['B', '192.168.2.154'],
      ['C', '84.132.45.155'],
      ['D', '128.10.32.250'],
    ],
    'B',
    'C sınıfı IP adreslerinin ilk okteti 192–223 aralığındadır; 192.168.2.154 bu aralıkta yer alır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 8)',
  ],
  [
    9,
    'ba-vize',
    'Aşağıdakilerden hangisi sunucu tabanlı ağın özelliklerinden değildir?',
    [
      ['A', 'Sunucu, ağın yöneticisidir'],
      ['B', 'Sunucu, istemcilerin bilgi taleplerini takip eder, öncelik sırasına koyar'],
      ['C', 'Sunucu, bilgi akışının yönetiminden sorumludur'],
      ['D', 'Her bilgisayar istediği bilgi veya servisi alabilir'],
    ],
    'D',
    'Sunucu tabanlı ağlarda erişim hakları ve yetkiler merkezi olarak denetlenir; her bilgisayar yetkisiz biçimde istediği bilgi veya servisi alamaz.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 9)',
  ],
  [
    10,
    'ba-vize',
    'Mbps ifadesinin açılımı nedir?',
    [
      ['A', 'Million bit piece second'],
      ['B', 'Million byte Per seconds'],
      ['C', 'Mega byte Per second'],
      ['D', 'Mega bits Per second'],
    ],
    'D',
    'Mbps, saniyede aktarılan megabit sayısını gösteren "Mega bits Per second" ifadesinin kısaltmasıdır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 10)',
  ],
  [
    11,
    'ba-vize',
    'Aşağıdakilerden hangisi topolojilere örnek olamaz?',
    [
      ['A', 'Yol topolojisi'],
      ['B', 'Yıldız topolojisi'],
      ['C', 'Kablolu topolojisi'],
      ['D', 'Ağaç topolojisi'],
      ['E', 'Halka topolojisi'],
    ],
    'C',
    'Yol (Bus), Yıldız (Star), Ağaç (Tree) ve Halka (Ring) temel ağ topolojileridir; "Kablolu topolojisi" diye bir topoloji türü yoktur.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 11)',
  ],
  [
    12,
    'ba-vize',
    'Cat 3 tipi UTP kabloda veri hızı aşağıdakilerden hangisidir?',
    [
      ['A', '4 Mbps'],
      ['B', '16 Mbps'],
      ['C', '20 Mbps'],
      ['D', '100 Mbps'],
    ],
    'B',
    'Cat 3 tipi UTP kablolar en fazla 16 Mbps (16 MHz bant genişliği) veri iletim hızını destekler.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 12)',
  ],
  [
    13,
    'ba-vize',
    '10 Base T standardında kullanılan en düşük veri iletimine sahip UTP kablo aşağıdakilerden hangisidir?',
    [
      ['A', 'Cat 1'],
      ['B', 'Cat 2'],
      ['C', 'Cat 3'],
      ['D', 'Cat 5'],
    ],
    'C',
    '10Base-T Ethernet standardı (10 Mbps) için gerekli en düşük UTP kablo kategorisi Cat 3’tür.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 13)',
  ],
  [
    14,
    'ba-vize',
    '10 Base T standardında çalışma istasyonu ile hub arasındaki mesafe aşağıdakilerden hangisidir?',
    [
      ['A', '125 m'],
      ['B', '200 m'],
      ['C', '150 m'],
      ['D', '100 m'],
    ],
    'D',
    '10Base-T bakır UTP bağlantılarında bir istasyon ile hub/switch arasındaki azami kablo uzunluğu 100 metredir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 14)',
  ],
  [
    15,
    'ba-vize',
    'UTP kablolarda aşağıdaki renklerden hangisi kullanılmaz.',
    [
      ['A', 'Turuncu'],
      ['B', 'Siyah'],
      ['C', 'Yeşil'],
      ['D', 'Kahverengi'],
    ],
    'B',
    'UTP kablolarda 4 çift renk vardır: Turuncu, Yeşil, Mavi ve Kahverengi (ve bunların beyaz-çizgili eşleri). Siyah renk kullanılmaz.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 15)',
  ],
  [
    16,
    'ba-vize',
    'UTP kablolarda kullanılan konnektör aşağıdakilerden hangisidir?',
    [
      ['A', 'RJ- 45'],
      ['B', 'RG - 45'],
      ['C', 'RJ- 58'],
      ['D', 'RG – 58'],
    ],
    'A',
    'UTP (bükümlü çift) Ethernet kablolarının ucunda 8 pinli RJ-45 konnektör kullanılır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 16)',
  ],
  [
    17,
    'ba-vize',
    'Gigabit ethernet sisteminde hangi kablo standardı kullanılır?',
    [
      ['A', 'Cat 3'],
      ['B', 'Cat 4'],
      ['C', 'Cat 5'],
      ['D', 'Cat 6'],
    ],
    'D',
    'Verilen seçenekler içinde Gigabit Ethernet (1000 Mbps) altyapısı için önerilen kablo standardı Cat 6’dır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 17)',
  ],
  [
    18,
    'ba-vize',
    'İnternet ile ilgili aşağıdakilerden hangisi yanlıştır?',
    [
      ['A', 'Dünyadaki bütün bilgisayarların birbirine bağlandığı bir ağdır.'],
      ['B', 'Kablolu ya da kablosuz bağlanılabilir.'],
      ['C', 'Kıtalar birbirlerine kabloyla bağlıdır.'],
      ['D', 'VPN kullanılacaksak internete gerek yoktur.'],
      ['E', 'İnternet bağlantısı olan tek bir ağ kablosuyla yüzlerce bilgisayarlık bir ağa internet sağlanabilir.'],
    ],
    'D',
    'VPN (Sanal Özel Ağ) mevcut bir internet bağlantısı üzerinden şifreli tünel kurar; internet bağlantısı olmadan VPN çalışmaz.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 18)',
  ],
  [
    19,
    'ba-vize',
    'Aşağıdaki aygıtlardan hangisi ağınızda bir internet bağlantısı olabilmesi için mutlaka olmalıdır?',
    [
      ['A', 'ADSL/VDSL modem'],
      ['B', 'Repeater (tekrarlayıcı)'],
      ['C', 'Switch (yönlendirici)'],
      ['D', 'Access point (erişim noktası)'],
      ['E', 'Bridge (köprü)'],
    ],
    'A',
    'İnternet servis sağlayıcısının hattından gelen sinyali yerel ağa aktarabilmek için modem (ADSL/VDSL modem) zorunludur.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 19)',
  ],
  [
    20,
    'ba-vize',
    'Aşağıdakilerden hangisi OSI katmanlarından biri değildir?',
    [
      ['A', 'Sunum katmanı'],
      ['B', 'Oturum katmanı'],
      ['C', 'Taşıma katmanı'],
      ['D', 'Fiziksel katman'],
      ['E', 'İnternet katmanı'],
    ],
    'E',
    'İnternet katmanı 7 katmanlı OSI modelinde değil, 4 katmanlı TCP/IP modelinde yer alır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 20)',
  ],
  [
    21,
    'ba-vize',
    'Aşağıdaki aygıtlardan hangisi kablolu bağlantının yapılamadığı ve kablosuz bağlantının güçlendirilmesi gerektiği durumlarda kullanılır?',
    [
      ['A', 'Access point (erişim noktası)'],
      ['B', 'Repeater (tekrarlayıcı)'],
      ['C', 'ADSL/VDSL modem'],
      ['D', 'Switch (yönlendirici)'],
      ['E', 'Gateway (ağ geçidi)'],
    ],
    'B',
    'Repeater (tekrarlayıcı), zayıflayan kablosuz veya kablolu sinyali alıp güçlendirerek kapsama alanını genişletir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 21)',
  ],
  [
    22,
    'ba-vize',
    'Aşağıdakilerden hangisi verileri ışık hızıyla ileten kablo türüdür?',
    [
      ['A', 'Fiber optik kablolar'],
      ['B', 'UTP kablolar'],
      ['C', 'STP kablolar'],
      ['D', 'Koaksiyel kablolar'],
      ['E', 'Elektrik kabloları'],
    ],
    'A',
    'Fiber optik kablolar cam veya plastik çekirdek içinden veriyi elektrik yerine ışık sinyalleriyle çok yüksek hızda iletir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 22)',
  ],
  [
    23,
    'ba-vize',
    'Aşağıdakilerden hangisi 10100101-00110011-10010011-01111010 adresinin karşılığıdır?',
    [
      ['A', '165.255.255.1'],
      ['B', '135.254.213.25'],
      ['C', '192.168.1.1'],
      ['D', '165.51.147.122'],
      ['E', '123.111.214.214'],
    ],
    'D',
    'İkilikten onluğa: 10100101 = 165, 00110011 = 51, 10010011 = 147, 01111010 = 122 → 165.51.147.122.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 23)',
  ],
  [
    24,
    'ba-vize',
    'Aşağıdakilerden hangisi en çok kullanılan IP sınıfıdır?',
    [
      ['A', 'A sınıfı'],
      ['B', 'B sınıfı'],
      ['C', 'C sınıfı'],
      ['D', 'D sınıfı'],
      ['E', 'E sınıfı'],
    ],
    'C',
    'Küçük ve orta ölçekli yerel ağlarda (evler, ofisler, okullar) en yaygın kullanılan IP sınıfı C sınıfıdır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 24)',
  ],
  [
    25,
    'ba-vize',
    'Aşağıda verilen elle IP vermekle ile ilgili bilgilerden hangisi doğrudur?',
    [
      ['A', 'İstediğimiz IP adresini verebiliriz.'],
      ['B', 'İnternet’e verileri şifreli gönderir.'],
      ['C', 'Bilgisayarı dışarıdan erişime kapatır.'],
      ['D', 'İnternet’e daha hızlı bağlanmamızı sağlar.'],
      ['E', 'Kullanıcı istemediği sürece değişmez.'],
    ],
    'E',
    'Elle (statik) atanan IP adresi sabittir; kullanıcı veya yönetici değiştirmediği sürece değişmez.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 25)',
  ],
  [
    26,
    'ba-vize',
    'Aşağıdakilerden hangisi sıfırdan LAN bağlantısı kurmak için gerekli değildir?',
    [
      ['A', 'Ağ pensesi'],
      ['B', 'RJ45 konnektör'],
      ['C', 'İnternet'],
      ['D', 'Bilgisayarlara IP verilmesi'],
      ['E', 'İşletim sistemi'],
    ],
    'C',
    'Yerel alan ağı (LAN) kendi içinde internete bağlı olmadan da kurulabilir; internet bağlantısı LAN kurulumu için şart değildir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 26)',
  ],
  [
    27,
    'ba-vize',
    'OSI katmanlarının sıralaması hangi seçenekte doğru olarak verilmiştir?',
    [
      ['A', 'Fiziksel-Veri bağı-Ulaşım-Ağ -Oturum-Sunuş-Uygulama'],
      ['B', 'Fiziksel- Veri bağı- Ağ - Ulaşım- Oturum-Sunuş-Uygulama'],
      ['C', 'Uygulama- Fiziksel- Sunuş- Oturum- Ulaşım- Ağ - Veri bağı'],
      ['D', 'Uygulama- Sunum- Oturum- İletim- Ağ - Veri bağı – Fiziksel'],
    ],
    'D',
    'Resmi cevap anahtarına göre yukarıdan aşağıya doğru 7 OSI katmanı: Uygulama (7) – Sunum (6) – Oturum (5) – İletim (4) – Ağ (3) – Veri Bağı (2) – Fiziksel (1).',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 27)',
  ],
  [
    28,
    'ba-vize',
    'Bilgisayarın birbirlerine veya ağa bağlanmasını sağlayan kart hangisidir?',
    [
      ['A', 'Ethernet kartı'],
      ['B', 'Ekran kartı'],
      ['C', 'Ses kartı'],
      ['D', 'TV kartı'],
    ],
    'A',
    'Bilgisayarların ağ ortamına bağlanıp veri alışverişi yapmasını sağlayan donanım bileşeni Ethernet (NIC) kartıdır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 28)',
  ],
  [
    29,
    'ba-vize',
    'Aşağıdakilerden hangisi network topolojilerindendir?',
    [
      ['A', 'Koaksiyel'],
      ['B', 'Client'],
      ['C', 'Hub'],
      ['D', 'Bus (Doğrusal)'],
      ['E', 'Node'],
    ],
    'D',
    'Bus (Doğrusal) tüm bilgisayarların tek bir ana hat üzerine bağlandığı klasik ağ topolojisidir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 29)',
  ],
  [
    30,
    'ba-vize',
    'Aşağıdakilerden hangisi bilgisayar ağlarının avantajlarından değildir?',
    [
      ['A', 'Ortak donanım kullanımı'],
      ['B', 'Ortak çalışma'],
      ['C', 'Bireysel çalışma'],
      ['D', 'Zaman, para kazancı'],
      ['E', 'Bir veri tabanının değişik bilgisayarlar tarafından kullanımı'],
    ],
    'C',
    'Bilgisayar ağları donanım, dosya, veritabanı paylaşımı ve ortak çalışma sağlar; bireysel çalışma ağların sağladığı bir avantaj değildir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 30)',
  ],
  [
    31,
    'ba-vize',
    'Aşağıdakilerden hangisi Star(Yıldız) network sisteminin özelliği değildir?',
    [
      ['A', 'Az kablo kullanımı'],
      ['B', 'Hızlı kurulum'],
      ['C', 'Kolay genişletilebilirlik'],
      ['D', 'Arızanın kolay tespiti'],
    ],
    'A',
    'Yıldız topolojisinde her istemci merkeze ayrı kabloyla bağlandığından az değil fazla kablo kullanılır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 31)',
  ],
  [
    32,
    'ba-vize',
    'Hub ile ilgili olarak aşağıdakilerden hangisi yanlıştır?',
    [
      ['A', 'Tekrarlayıcı görevi görür'],
      ['B', 'Büyük ağı “alt ağlara” bölerek ağ performansını arttırır.'],
      ['C', 'Gelen sinyalleri olduğu gibi verir, içeriğe bakmaz.'],
      ['D', 'Verilerin gerekliliğini kontrol etmez'],
      ['E', 'Durum ışıkları ile arıza tespiti kolay olur'],
    ],
    'B',
    'Hub fiziksel katmanda çalışan pasif/çok portlu tekrarlayıcıdır; ağı alt ağlara bölmez, tüm portlara yayın yapar.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 32)',
  ],
  [
    33,
    'ba-vize',
    '“Network üzerindeki bilgisayarlar Ethernet kartları aracılığıyla birbirleriyle iletişim kurarlar. Ethernet kartları adresleri 48 bitlik kodlardır. Her bir kartın ayrı bir adresi vardır.” Bu adresin ismi denir?',
    [
      ['A', 'Ping'],
      ['B', 'Ethernet'],
      ['C', 'IPC'],
      ['D', 'NIC'],
      ['E', 'MAC'],
    ],
    'E',
    'Ethernet kartlarına ait 48 bitlik benzersiz fiziksel adres MAC adresidir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 33)',
  ],
  [
    34,
    'ba-vize',
    'Yerel bir ağda bulunan bilgisayarların birbirleriyle haberleşmesini aşağıdakilerden hangisi sağlar?',
    [
      ['A', 'Ethernet kartı'],
      ['B', 'MAC'],
      ['C', 'Modem'],
      ['D', 'Subnet Mask'],
      ['E', 'ARP'],
    ],
    'A',
    'Yerel ağda bilgisayarların ağ ortamına bağlanıp birbirleriyle haberleşmesini sağlayan temel donanım Ethernet kartıdır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 34)',
  ],
  [
    35,
    'ba-vize',
    'Bir bilgisayar ağı çalışmaz durumdaysa ilk olarak aşağıdakilerden hangisine bakmak doğrudur.\nI. İletişim kablolarına bakmak\nII. Yazıcılara bakmak\nIII. Office programına bakmak',
    [
      ['A', 'Yalnız I'],
      ['B', 'I – II'],
      ['C', 'I – III'],
      ['D', 'Yalnız III'],
      ['E', 'II – III'],
    ],
    'A',
    'Ağ arızası tespitinde en alt (fiziksel) katmandan başlanır; ilk olarak iletişim kabloları ve bağlantılar kontrol edilir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 35)',
  ],
  [
    36,
    'ba-vize',
    'Maksimum 30 istasyon bağlanan, arıza tespitinin zor olduğu ve bir istasyonun arızalanması durumunda bütün ağın devre dışı kaldığı, sonlandırılmaya ihtiyacı olmayan topoloji hangisidir?',
    [
      ['A', 'Yıldız'],
      ['B', 'Ağaç'],
      ['C', 'Bus'],
      ['D', 'Halka'],
    ],
    'C',
    'Vize çalışma sorusu resmi cevap anahtarına göre doğru yanıt C (Bus) seçeneğidir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 36)',
  ],
  [
    37,
    'ba-vize',
    'İşletim sistemimizde ağ ayarlarını yapmak için aşağıdaki hangi menü seçeneği kullanılır?',
    [
      ['A', 'Denetim Masası – Ağ ve Paylaşım Merkezi'],
      ['B', 'Denetim Masası – Sistem Ayarları'],
      ['C', 'Denetim Masası – Ağ Bağlantıları Ayarları'],
      ['D', 'Denetim Masası – Ağ Yöneticisi'],
    ],
    'A',
    'Windows işletim sisteminde ağ bağdaştırıcısı ve IP ayarlarına Denetim Masası – Ağ ve Paylaşım Merkezi menüsünden ulaşılır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 37)',
  ],
  [
    38,
    'ba-vize',
    'Aşağıdakilerden hangisi ADSL modem çeşitlerinden biri değildir?',
    [
      ['A', 'USB Modemler'],
      ['B', 'Kablosuz Modemler'],
      ['C', 'Dial-Up Modemler'],
      ['D', 'PCI Modemler'],
    ],
    'C',
    'Dial-Up (çevirmeli ağ) modemler eski tip telefon çevirmeli bağlantı teknolojisidir; ADSL modem çeşidi değildir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 38)',
  ],
  [
    39,
    'ba-vize',
    'Telefon hatları üzerinden çok yüksek hızlarda veri alışveriş hızı sunabilen DSL teknolojisi aşağıdakilerden hangisidir?',
    [
      ['A', 'ADSL'],
      ['B', 'ADSL 2'],
      ['C', '3G'],
      ['D', 'VDSL'],
    ],
    'D',
    'VDSL (Very-high-bit-rate Digital Subscriber Line), bakır telefon hatları üzerinden ADSL’e göre çok daha yüksek veri hızları sunar.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 39)',
  ],
  [
    40,
    'ba-vize',
    'Aşağıdaki IP adreslerinden hangisi yayın adresi olarak kullanılmaktadır?',
    [
      ['A', '255.255.0.0'],
      ['B', '0.0.0.0'],
      ['C', '192.168.0.0'],
      ['D', '255.255.255.255'],
    ],
    'D',
    '255.255.255.255 yerel ağdaki tüm cihazlara paket göndermek için kullanılan genel yayın (broadcast) adresidir.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 40)',
  ],
  [
    41,
    'ba-vize',
    'Aşağıdaki IP adreslerinden hangisi B sınıfı bir IP adresidir?',
    [
      ['A', '127.0.0.1'],
      ['B', '214.50.32'],
      ['C', '175.104.148.4'],
      ['D', '225.220.12.18'],
    ],
    'C',
    'B sınıfı IP adreslerinin ilk okteti 128–191 arasındadır; 175.104.148.4 adresi B sınıfındadır.',
    'Bilgisayar Ağları Vize Çalışma Soruları (Soru 41)',
  ],

  // --- BÖLÜM 2: TCP/IP KATMANLARI, PROTOKOLLER VE AĞ KOMUTLARI (42–51) ---
  [
    42,
    'ba-tcpip',
    'TCP/IP modelindeki Uygulama (Application) katmanı, OSI modelindeki hangi katmanların görevlerini kapsar?',
    [
      ['A', 'Yalnızca Uygulama katmanı'],
      ['B', 'Uygulama, Sunum ve Oturum katmanları'],
      ['C', 'Taşıma, Ağ ve Veri İletim katmanları'],
      ['D', 'Oturum, Taşıma ve Ağ katmanları'],
    ],
    'B',
    '4 katmanlı TCP/IP modelinde OSI’nin Uygulama, Sunum ve Oturum katmanları tek bir Uygulama katmanı altında birleştirilmiştir.',
    'TCP/IP Ders Notu (OSI vs. TCP/IP)',
  ],
  [
    43,
    'ba-tcpip',
    'TCP/IP standartlarını anlatan dokümanların genel adı aşağıdakilerden hangisidir?',
    [
      ['A', 'NIC'],
      ['B', 'ISOC'],
      ['C', 'RFC'],
      ['D', 'IAB'],
      ['E', 'ARPANET'],
    ],
    'C',
    'RFC (Request for Comments), TCP/IP ve internet standartlarını tanımlayan teknik dokümanların genel adıdır.',
    'TCP/IP Ders Notu (TCP/IP Temelleri)',
  ],
  [
    44,
    'ba-tcpip',
    'Alan adı verilen isimler ile IP adreslerini birbirine bağlayan ve paylaştırılmış bir veritabanı olarak çalışan uygulama katmanı protokolü hangisidir?',
    [
      ['A', 'DHCP'],
      ['B', 'DNS'],
      ['C', 'SNMP'],
      ['D', 'SMTP'],
      ['E', 'NFS'],
    ],
    'B',
    'DNS (Domain Name System - Alan Adı Sistemi), alan adlarını ilgili IP adreslerine çözen paylaştırılmış veritabanı sistemidir.',
    'TCP/IP Ders Notu (Uygulama Katmanı Protokolleri)',
  ],
  [
    45,
    'ba-tcpip',
    'Ağdaki terminallere otomatik olarak IP adresi dağıtılmasını sağlayan protokol aşağıdakilerden hangisidir?',
    [
      ['A', 'ARP'],
      ['B', 'DNS'],
      ['C', 'DHCP'],
      ['D', 'Telnet'],
      ['E', 'POP3'],
    ],
    'C',
    'DHCP (Dynamic Host Configuration Protocol), ağa katılan istemci cihazlara otomatik olarak IP adresi ve ağ ayarları dağıtır.',
    'TCP/IP Ders Notu (Uygulama Katmanı Protokolleri)',
  ],
  [
    46,
    'ba-tcpip',
    'E-posta göndermek ve e-posta almak için kullanılan uygulama katmanı protokolleri sırasıyla aşağıdakilerden hangisidir?',
    [
      ['A', 'POP3 ve SMTP'],
      ['B', 'HTTP ve FTP'],
      ['C', 'SMTP ve POP3'],
      ['D', 'Telnet ve SNMP'],
      ['E', 'NFS ve LPD'],
    ],
    'C',
    'SMTP (Simple Mail Transfer Protocol) e-posta göndermek, POP3 (Post Office Protocol 3) ise e-posta almak için kullanılır.',
    'TCP/IP Ders Notu (Uygulama Katmanı Protokolleri)',
  ],
  [
    47,
    'ba-tcpip',
    'Taşıma katmanında çalışan, paketlerin hedefe ulaşıp ulaşmadığını takip etmeyen ve ulaşmasını garantilemeyen protokol hangisidir?',
    [
      ['A', 'TCP'],
      ['B', 'UDP'],
      ['C', 'ICMP'],
      ['D', 'ARP'],
      ['E', 'PPP'],
    ],
    'B',
    'UDP (User Datagram Protocol) bağlantısız çalışır; TCP’nin aksine hata denetimi veya teslim garantisi sunmaz.',
    'TCP/IP Ders Notu (Taşıma Katmanı Protokolleri)',
  ],
  [
    48,
    'ba-tcpip',
    'Bir IP adresini fiziksel (MAC) adrese dönüştürmek için yerel ağda kullanılan ağ katmanı protokolü aşağıdakilerden hangisidir?',
    [
      ['A', 'ICMP'],
      ['B', 'IGMP'],
      ['C', 'ARP'],
      ['D', 'SLIP'],
      ['E', 'SNMP'],
    ],
    'C',
    'ARP (Address Resolution Protocol - Adres Çözümleme Protokolü), hedef IP adresine karşılık gelen 48 bitlik MAC adresini bulur ve önbellekler.',
    'TCP/IP Ders Notu (Ağ Katmanı Protokolleri)',
  ],
  [
    49,
    'ba-tcpip',
    'Dial-up bağlantılarda kullanılan, SLIP’e benzemekle birlikte verileri sıkıştıran ve hata düzeltme algoritmaları içeren fiziksel katman protokolü hangisidir?',
    [
      ['A', 'PPP'],
      ['B', 'HTTP'],
      ['C', 'UDP'],
      ['D', 'LPD'],
      ['E', 'FTP'],
    ],
    'A',
    'PPP (Point-to-Point Protocol), SLIP’ten farklı olarak veri sıkıştırma, geniş donanım desteği ve hata belirleme/düzeltme özellikleri sunar.',
    'TCP/IP Ders Notu (Fiziksel Katman Protokolleri)',
  ],
  [
    50,
    'ba-tcpip',
    'Ping komutu bir hedef bilgisayara varsayılan olarak hangi protokolle kaç baytlık paket gönderir?',
    [
      ['A', '64 baytlık TCP paketi'],
      ['B', '32 baytlık ICMP paketi'],
      ['C', '48 baytlık ARP paketi'],
      ['D', '16 baytlık UDP paketi'],
    ],
    'B',
    'Windows’ta ping komutu hedef makineye varsayılan olarak 32 baytlık ICMP yankı (echo) paketleri gönderir ve raporu ekrana yazar.',
    'TCP/IP Ders Notu (Ping Komutu)',
  ],
  [
    51,
    'ba-tcpip',
    'Bir hedef adrese giderken paketin izlediği yönlendirme yolunu (atlama noktalarını) gösteren komut aşağıdakilerden hangisidir?',
    [
      ['A', 'ipconfig'],
      ['B', 'arp -a'],
      ['C', 'nslookup'],
      ['D', 'tracert'],
      ['E', 'nbtstat'],
    ],
    'D',
    'tracert komutu bir hedef IP/alan adına ulaşılırken geçilen yönlendiricileri (yolu) listeler; pathping ise tracert ve ping’in birleşimidir.',
    'TCP/IP Ders Notu (Tracert Komutu)',
  ],

  // --- BÖLÜM 3: IPv4 BAŞLIK YAPISI, ADRES TÜRLERİ VE IPv6 (52–60) ---
  [
    52,
    'ba-ipv4-ipv6',
    'Ağ katmanında taşınan IPv4 paketlerine verilen genel ad aşağıdakilerden hangisidir?',
    [
      ['A', 'Çerçeve (Frame)'],
      ['B', 'Datagram'],
      ['C', 'Oktet'],
      ['D', 'Konuşma (Session)'],
    ],
    'B',
    'IPv4 ağ katmanında oluşturulan IP paketlerine datagram adı verilir.',
    'IP Adresleme Ders Notu (IP Yapısı)',
  ],
  [
    53,
    'ba-ipv4-ipv6',
    'IPv4 başlığında paketin geçtiği her sistemde bir azaltılan ve sıfıra ulaştığında paketin ağdan çıkarılarak sonsuz döngülerin engellenmesini sağlayan alan hangisidir?',
    [
      ['A', 'Protokol (Protocol)'],
      ['B', 'Servis Tipi (Type of Service)'],
      ['C', 'Yaşam Süresi (TTL - Time to Live)'],
      ['D', 'Başlık Kontrolü (Header Checksum)'],
      ['E', 'Tanımlama (Identification)'],
    ],
    'C',
    'Yaşam Süresi (TTL - Time to Live) alanı her yönlendiricide 1 azaltılır; 0 olduğunda paket yok edilerek ağda sonsuz döngü oluşması önlenir.',
    'IP Adresleme Ders Notu (IP Başlık Alanları)',
  ],
  [
    54,
    'ba-ipv4-ipv6',
    'Kaynak cihazın mesajı ağdaki tüm cihazlara değil yalnızca belirlediği hedef cihaz grubuna gönderdiği, D sınıfı (224–239) adreslerle ilişkilendirilen yayın türü hangisidir?',
    [
      ['A', 'Unicast'],
      ['B', 'Broadcast'],
      ['C', 'Multicast'],
      ['D', 'Loopback'],
    ],
    'C',
    'Multicast (çoklu gönderim), bir kaynaktan ağda belirlenen belirli hedef cihaz grubuna mesaj gönderilmesini sağlar ve D sınıfı (224–239) adresleri kullanır.',
    'IP Adresleme Ders Notu (IPv4 Yayınlar ve Sınıflar)',
  ],
  [
    55,
    'ba-ipv4-ipv6',
    'Aşağıdakilerden hangisi yerel ağlar için ayrılmış özel (private) IP adres aralıklarından biri değildir?',
    [
      ['A', '10.0.0.0 – 10.255.255.255'],
      ['B', '172.16.0.0 – 172.31.255.255'],
      ['C', '192.168.0.0 – 192.168.255.255'],
      ['D', '198.51.100.0 – 198.51.100.255'],
      ['E', '169.254.0.0 – 169.254.255.255'],
    ],
    'D',
    'Ders notlarında yerel ağlar için ayrılmış özel IP blokları 10.x.x.x, 172.16–31.x.x, 192.168.x.x ve 169.254.x.x olarak tanımlanmıştır.',
    'TCP/IP ve IP Adresleme Ders Notu (Özel IP Adresleri)',
  ],
  [
    56,
    'ba-ipv4-ipv6',
    'Sistemde IP adresi alamayan bir cihaz, yeni bir IP adresi alana kadar geçici olarak hangi adresi alır?',
    [
      ['A', '127.0.0.1'],
      ['B', '255.255.255.255'],
      ['C', '0.0.0.0'],
      ['D', '192.168.0.1'],
    ],
    'C',
    'Ağda henüz bir IP adresi alamayan cihaz 0.0.0.0 adresini alır ve geçerli bir IP adresi atanana kadar bu adresle devam eder.',
    'IP Adresleme Ders Notu (Adres Türleri)',
  ],
  [
    57,
    'ba-ipv4-ipv6',
    'Bir makinenin kendisiyle haberleşmesini (Loopback / Localhost) sağlayan ve TCP/IP yapılandırmasının düzgün çalışıp çalışmadığını test etmek için kullanılan adres hangisidir?',
    [
      ['A', '127.0.0.1'],
      ['B', '0.0.0.0'],
      ['C', '224.0.0.1'],
      ['D', '169.254.0.1'],
    ],
    'A',
    '127.0.0.1 yerel hostu tanımlayan Loopback adresidir; "ping 127.0.0.1" ile Ethernet kartı ve TCP/IP yığını test edilir.',
    'TCP/IP ve IP Adresleme Ders Notu (Loopback)',
  ],
  [
    58,
    'ba-ipv4-ipv6',
    'Bir hostun gerçek ağ adresini bulabilmek için IP adresi ile alt ağ maskesi (subnet mask) bitleri hangi mantıksal işleme sokulur?',
    [
      ['A', 'VEYA (OR)'],
      ['B', 'DEĞİL (NOT)'],
      ['C', 'VE (AND)'],
      ['D', 'ÖZEL VEYA (XOR)'],
    ],
    'C',
    'IP adresi ile alt ağ maskesi bit düzeyinde mantıksal VE (AND) işlemine sokulur; maskenin 0 bitleri IP bitlerini sıfırlar, 1 bitleri korur.',
    'IP Adresleme Ders Notu (IP Sınıfları ve Subnet Mask)',
  ],
  [
    59,
    'ba-ipv4-ipv6',
    'IP adresi 194.154.17.2 ve alt ağ maskesi 255.255.255.0 olan bir bilgisayarın ağ adresi ve yayın (broadcast) adresi sırasıyla nedir?',
    [
      ['A', '194.154.17.0 ve 194.154.17.255'],
      ['B', '194.154.0.0 ve 194.154.255.255'],
      ['C', '194.154.17.1 ve 194.154.17.254'],
      ['D', '194.0.0.0 ve 194.255.255.255'],
    ],
    'A',
    '194.154.17.2 VE 255.255.255.0 = 194.154.17.0 (Ağ Adresi); host bitlerinin tamamı 1 yapıldığında 194.154.17.255 (Broadcast Adresi) elde edilir.',
    'IP Adresleme Ders Notu (AND İşlemi Örneği)',
  ],
  [
    60,
    'ba-ipv4-ipv6',
    'IPv6 adresleme sistemi ile ilgili aşağıdaki ifadelerden hangisi doğrudur?',
    [
      ['A', '64 bit uzunluğundadır ve 10’luk sayı sisteminde yazılır.'],
      ['B', '128 bit uzunluğundadır ve 8 adet 4’lü onaltılık (hexadecimal) sayıdan oluşur.'],
      ['C', 'Loopback adresi 127.0.0.1 olup :: kısaltması kullanılamaz.'],
      ['D', 'IPv4’ten daha az adres üretebilmektedir.'],
    ],
    'B',
    'IPv6 128 bit uzunluğundadır (2^128 adres), 8 adet 4’lü hexadecimal gruptan oluşur, ardışık sıfırlar "::" ile kısaltılır ve loopback adresi "::1"dir.',
    'TCP/IP Ders Notu (IPv6 Adresler)',
  ],

  // --- BÖLÜM 4: ALT AĞLARA BÖLME (IP SUBNETTING VE CIDR) (61–70) ---
  [
    61,
    'ba-subnetting',
    'CIDR (slaş) gösteriminde cihaz (host) bitleri için en az 2 bit ayrılmak zorunda olduğundan, adresin sınıfına bakılmaksızın uygun olan en büyük alt ağ maskesi hangisidir?',
    [
      ['A', '/32'],
      ['B', '/31'],
      ['C', '/30'],
      ['D', '/28'],
      ['E', '/24'],
    ],
    'C',
    '32 bitlik IPv4 adresinde cihazlar için en az 2 host biti (2^2 - 2 = 2 kullanılabilir host) ayrılması gerektiğinden uygun en büyük alt ağ maskesi /30’dur.',
    'IP Adresleme Örnekleri (Alt Ağlara Bölme ve CIDR)',
  ],
  [
    62,
    'ba-subnetting',
    'Alt ağlara bölme işleminde m adet host biti kalan bir alt ağa atanabilecek net kullanılabilir IP adresi sayısı hangi formülle bulunur?',
    [
      ['A', '2^m'],
      ['B', '2^m - 1'],
      ['C', '2^m - 2'],
      ['D', '2^(m - 2)'],
    ],
    'C',
    'Her alt ağda bir adres Network ID, bir adres ise Broadcast için ayrıldığından kullanılabilir host sayısı 2^m - 2 formülüyle hesaplanır.',
    'IP Adresleme Örnekleri (Subnetting Formülleri)',
  ],
  [
    63,
    'ba-subnetting',
    '192.168.1.0/24 IP bloğu 2 alt ağa (subnet) bölündüğünde yeni alt ağ maskesi ve her alt ağa tanımlanabilecek host sayısı sırasıyla nedir?',
    [
      ['A', '255.255.255.128 ve 126'],
      ['B', '255.255.255.192 ve 62'],
      ['C', '255.255.255.224 ve 30'],
      ['D', '255.255.255.128 ve 128'],
    ],
    'A',
    '2^n >= 2 için n = 1 alınır. Yeni maske 24 + 1 = /25 (255.255.255.128), kalan m = 7 host bitinden 2^7 - 2 = 126 kullanılabilir host elde edilir.',
    'IP Adresleme Örnekleri (192.168.1.0/24 Örneği)',
  ],
  [
    64,
    'ba-subnetting',
    '37.1.1.0/24 IP bloğu her birinde en az 50 kullanıcı bulunacak şekilde 4 ofise (4 alt ağa) bölündüğünde yeni ön ek ve 2. alt ağın ağ adresi aşağıdakilerden hangisi olur?',
    [
      ['A', '/25 ve 37.1.1.128/25'],
      ['B', '/26 ve 37.1.1.64/26'],
      ['C', '/27 ve 37.1.1.32/27'],
      ['D', '/26 ve 37.1.1.128/26'],
    ],
    'B',
    '50 + 2 = 52 <= 2^6 (64) olduğundan 6 host biti bırakılır, 2 bit alt ağa verilir (24+2 = /26). Alt ağlar 64’er artar: 1. Alt Ağ 37.1.1.0/26, 2. Alt Ağ 37.1.1.64/26.',
    'IP Adresleme Örnekleri (37.1.1.0/24 Örneği)',
  ],
  [
    65,
    'ba-subnetting',
    '192.168.30.0/24 IP aralığı 4 alt ağa bölündüğünde oluşan 2. alt ağın yayın (broadcast) adresi aşağıdakilerden hangisidir?',
    [
      ['A', '192.168.30.63'],
      ['B', '192.168.30.64'],
      ['C', '192.168.30.127'],
      ['D', '192.168.30.191'],
    ],
    'C',
    '4 alt ağ için /26 (blok boyutu 64) kullanılır. 2. alt ağ 192.168.30.64 Network ID ile başlar, 192.168.30.65–126 host aralığını alır ve 192.168.30.127 broadcast adresiyle biter.',
    'IP Adresleme Örnekleri (192.168.30.0/24 Örneği)',
  ],
  [
    66,
    'ba-subnetting',
    '192.168.5.0/24 IP aralığı 5 alt ağa bölünmek istendiğinde kaç alt ağ biti ödünç alınır ve yeni alt ağ maskesi ne olur?',
    [
      ['A', '2 bit – 255.255.255.192'],
      ['B', '3 bit – 255.255.255.224'],
      ['C', '4 bit – 255.255.255.240'],
      ['D', '3 bit – 255.255.255.248'],
    ],
    'B',
    '2^n >= 5 koşulu için en küçük n = 3 seçilir (2^3 = 8 alt ağ). Yeni maske 24 + 3 = /27 yani 255.255.255.224 olur.',
    'IP Adresleme Örnekleri (192.168.5.0/24 Örneği)',
  ],
  [
    67,
    'ba-subnetting',
    '154.65.0.0/16 ağı 14 alt ağa bölünmek istendiğinde yeni alt ağ maskesi ve her alt ağdaki net kullanılabilir IP sayısı sırasıyla hangisidir?',
    [
      ['A', '255.255.224.0 ve 8190'],
      ['B', '255.255.240.0 ve 4094'],
      ['C', '255.255.248.0 ve 2046'],
      ['D', '255.255.240.0 ve 4096'],
    ],
    'B',
    '2^n >= 14 için n = 4 (16 alt ağ) seçilir; yeni maske 16 + 4 = /20 (255.255.240.0). Kalan 12 host bitinden 2^12 - 2 = 4094 kullanılabilir IP elde edilir.',
    'IP Adresleme Örnekleri (154.65.0.0/16 Örneği)',
  ],
  [
    68,
    'ba-subnetting',
    '191.192.255.0/16 IP bloğu 8 adet alt ağa bölündüğünde yeni alt ağ maskesi ve 2. alt ağın ağ (Subnet) adresi hangisidir?',
    [
      ['A', '255.255.224.0 ve 191.192.32.0'],
      ['B', '255.255.192.0 ve 191.192.64.0'],
      ['C', '255.255.240.0 ve 191.192.16.0'],
      ['D', '255.255.224.0 ve 191.192.64.0'],
    ],
    'A',
    '2^3 = 8 için 3 bit ödünç alınır; maske /19 (255.255.224.0) olur. 3. oktet 32’şer artar: 1. alt ağ 191.192.0.0, 2. alt ağ 191.192.32.0.',
    'IP Adresleme Örnekleri (191.192.255.0/16 Örneği)',
  ],
  [
    69,
    'ba-subnetting',
    '10.0.0.0/8 IP aralığı 2 alt ağa bölündüğünde yeni alt ağ maskesi ve 1. alt ağın yayın (broadcast) adresi sırasıyla hangisidir?',
    [
      ['A', '255.128.0.0 ve 10.127.255.255'],
      ['B', '255.192.0.0 ve 10.63.255.255'],
      ['C', '255.128.0.0 ve 10.128.0.0'],
      ['D', '255.255.0.0 ve 10.0.255.255'],
    ],
    'A',
    '2 alt ağ için n = 1 alınır; yeni maske /9 (255.128.0.0) olur. 1. alt ağ 10.0.0.0–10.127.255.255 aralığındadır (2. alt ağ 10.128.0.0 ile başlar).',
    'IP Adresleme Örnekleri (10.0.0.0/8 Örneği)',
  ],
  [
    70,
    'ba-subnetting',
    '191.87.0.0/18 IP bloğu 4 alt ağa bölündüğünde oluşan 2. alt ağın ağ adresi ve yayın (broadcast) adresi sırasıyla hangisidir?',
    [
      ['A', '191.87.16.0 ve 191.87.31.255'],
      ['B', '191.87.32.0 ve 191.87.63.255'],
      ['C', '191.87.16.0 ve 191.87.47.255'],
      ['D', '191.87.48.0 ve 191.87.63.255'],
    ],
    'A',
    '/18 bloğundan 2 bit daha alınarak /20 elde edilir; 3. oktet 16’şar artar. 1. alt ağ 191.87.0.0–191.87.15.255, 2. alt ağ 191.87.16.0–191.87.31.255’tir.',
    'IP Adresleme Örnekleri (191.87.0.0/18 Örneği)',
  ],
];

type RawBaOpenTuple = [
  number: number,
  subtopicId: string,
  text: string,
  openTaskLabel: string,
  openPlaceholder: string,
  hint: string,
  modelAnswer: string,
  explanation: string,
];

const RAW_BA_OPEN_QUESTIONS: RawBaOpenTuple[] = [
  [
    71,
    'ba-ip-acik-uclu',
    '192.168.20.10 IPv4 adresini her oktet 8 bit olacak şekilde ikilik (binary) sayı sistemine çeviriniz.',
    'İkilik (Binary) Dönüşüm',
    'Örn: 11000000.10101000.xxxxxxxx.xxxxxxxx',
    'Her okteti soldan sağa 128, 64, 32, 16, 8, 4, 2, 1 basamak ağırlıklarının toplamı şeklinde yazarak karşılık gelen bitlere 1, diğerlerine 0 koyun.',
    `192 = 128 + 64          = 11000000
168 = 128 + 32 + 8      = 10101000
 20 = 16 + 4            = 00010100
 10 = 8 + 2             = 00001010

Sonuç (32 bit):
11000000.10101000.00010100.00001010`,
    'IPv4 adresleri 4 adet 8 bitlik oktetten oluşur. Her oktet 0 ile 255 arasında değer alır ve ikilik sistemde 8 basamakla temsil edilir.',
  ],
  [
    72,
    'ba-ip-acik-uclu',
    'Aşağıdaki IPv4 adreslerinin her biri için IP sınıfını, varsayılan alt ağ maskesini, bağlı olduğu ağ numarasını ve broadcast (yayın) adresini yazınız:\na) 131.107.20.4\nb) 208.234.23.4\nc) 108.15.45.4',
    'Sınıf, Maske, Ağ ve Broadcast Hesabı',
    'a) Sınıf: ..., Maske: ..., Ağ: ..., Broadcast: ...\nb) ...\nc) ...',
    'İlk oktete göre sınıfı belirleyin: A (1-126, /8), B (128-191, /16), C (192-223, /24). Ağ adresinde host oktetleri 0, broadcast adresinde 255 olur.',
    `a) 131.107.20.4
   Sınıf: B Sınıfı (128-191)
   Alt Ağ Maskesi: 255.255.0.0 (/16)
   Ağ Numarası:    131.107.0.0
   Broadcast:      131.107.255.255

b) 208.234.23.4
   Sınıf: C Sınıfı (192-223)
   Alt Ağ Maskesi: 255.255.255.0 (/24)
   Ağ Numarası:    208.234.23.0
   Broadcast:      208.234.23.255

c) 108.15.45.4
   Sınıf: A Sınıfı (1-126)
   Alt Ağ Maskesi: 255.0.0.0 (/8)
   Ağ Numarası:    108.0.0.0
   Broadcast:      108.255.255.255`,
    'Sınıflı IPv4 adreslemede ilk oktet sınıfı belirler. Ağ kısmı sabit kalırken host bitlerinin tamamı 0 yapıldığında ağ adresi, tamamı 1 (255) yapıldığında broadcast adresi elde edilir.',
  ],
  [
    73,
    'ba-ip-acik-uclu',
    '123.34.0.1 IP adresinin alt ağ maskesi 255.255.0.0 olarak verilmiştir. IP adresi ile alt ağ maskesini ikilik sistemde mantıksal VE (AND) işlemine sokarak ağ adresini ve sistem (host) adresini bulunuz.',
    'Mantıksal VE (AND) ile Ağ Adresi',
    'İkilik gösterimi ve AND sonucunu yazınız (Örn: Ağ Adresi: 123.34.x.x)...',
    'Mantıksal VE (AND) işleminde maskenin 1 olan bitleri IP bitini korur, 0 olan bitleri sonucu 0 yapar. 123 = 01111011, 34 = 00100010.',
    `IP Adresi  (123.34.0.1)  : 01111011.00100010.00000000.00000001
Maske      (255.255.0.0) : 11111111.11111111.00000000.00000000
                           ----------------------------------- (VE / AND)
Ağ Adresi  (123.34.0.0)  : 01111011.00100010.00000000.00000000

Ağ Adresi     : 123.34.0.0
Sistem Adresi : 123.34.0.1 (Host kısmı: 0.1)`,
    'IP adresi ile alt ağ maskesi bit düzeyinde VE (AND) işlemine tabi tutulduğunda cihazın bağlı olduğu ağ adresi kesin olarak bulunur.',
  ],
  [
    74,
    'ba-ip-acik-uclu',
    'IP adresi 194.154.17.2 ve alt ağ maskesi 255.255.255.0 olan bir sistemin ikilik (binary) gösterimini yazarak mantıksal AND işlemi ile ağ adresini ve broadcast (yayın) adresini hesaplayınız.',
    'İkilik AND ve Broadcast Hesabı',
    'IP (ikilik), Maske (ikilik), Ağ Adresi ve Broadcast Adresini yazınız...',
    'Önce 194, 154, 17, 2 sayılarını 8 bitlik ikilik forma çevirip maskeyle AND yapın. Broadcast için host kısmındaki tüm 0 bitlerini 1 yapın.',
    `IP Adresi (194.154.17.2)  : 11000010.10011010.00010001.00000010
Maske     (255.255.255.0) : 11111111.11111111.11111111.00000000
                            ----------------------------------- (AND)
Ağ Adresi                 : 11000010.10011010.00010001.00000000 = 194.154.17.0
Broadcast Adresi          : 11000010.10011010.00010001.11111111 = 194.154.17.255`,
    'Maskenin son 8 biti 0 olduğu için son oktet host kısmıdır. Ağ adresinde son oktet 00000000 (0), broadcast adresinde 11111111 (255) olur.',
  ],
  [
    75,
    'ba-ip-acik-uclu',
    'IP adresi 154.42.194.17 ve alt ağ maskesi 255.255.229.0 olarak verildiğinde, ikilik sistemde mantıksal AND (VE) işlemi uygulayarak ağ adresini hesaplayınız.',
    'Bit Düzeyinde AND İşlemi',
    '3. oktette 194 AND 229 işlemini gösterip ağ adresini yazınız...',
    'İlk iki oktet 255 ile AND yapıldığında değişmez, 4. oktet 0 ile AND yapıldığında 0 olur. Yalnızca 3. oktette 194 (11000010) ile 229 (11100101) değerlerini bit bit AND yapın.',
    `IP Adresi (154.42.194.17) : 10011010.00101010.11000010.00010001
Maske     (255.255.229.0) : 11111111.11111111.11100101.00000000
                            ----------------------------------- (AND)
Ağ Adresi                 : 10011010.00101010.11000000.00000000

3. Oktet Kontrolü:
  194 = 11000010
  229 = 11100101
  AND = 11000000 = 128 + 64 = 192

Ağ Adresi: 154.42.192.0`,
    'AND işleminde yalnızca her iki bitin de 1 olduğu basamaklar 1 kalır. 194 ve 229 sayılarının ortak 1 bitleri 128 ve 64 basamakları olduğundan sonuç 192 olur.',
  ],
  [
    76,
    'ba-ip-acik-uclu',
    'Alt ağ maskesi 255.255.255.0 olan bir ortamda 195.223.101.3 ve 195.223.101.15 IP adreslerine sahip iki bilgisayar, araya yönlendirici (router) gerekmeden doğrudan haberleşebilir mi? Ağ adreslerini hesaplayarak açıklayınız.',
    'Aynı Ağ Kontrolü',
    'Her iki IP için ağ adresini hesaplayıp doğrudan haberleşme durumunu açıklayınız...',
    'İki cihazın doğrudan (router olmadan) haberleşebilmesi için IP adreslerinin alt ağ maskesi ile AND işleminden çıkan ağ adreslerinin aynı olması gerekir.',
    `1. Bilgisayar: 195.223.101.3  AND 255.255.255.0 = 195.223.101.0
2. Bilgisayar: 195.223.101.15 AND 255.255.255.0 = 195.223.101.0

Sonuç:
Her iki bilgisayarın ağ adresi aynıdır (195.223.101.0).
Aynı yerel ağda bulundukları için yönlendirici (router) olmadan doğrudan haberleşebilirler.`,
    'Alt ağ maskesi iki cihazın aynı ağda olup olmadığını belirler. Ağ adresleri eşitse paketler doğrudan yerel ağda (anahtar/switch üzerinden) iletilir; farklıysa yönlendirici (router) gerekir.',
  ],
  [
    77,
    'ba-ip-acik-uclu',
    '150 cihazdan oluşan bir yerel ağ (LAN) için en uygun IPv4 sınıfını seçiniz. Seçtiğiniz sınıfa uygun örnek bir özel ağ adresi, alt ağ maskesi, kullanılabilir IP aralığı ve broadcast adresini yazınız.',
    'Ağ Planlama (150 Cihaz)',
    'Uygun sınıfı, örnek ağ adresini, maskeyi, IP aralığını ve broadcast adresini yazınız...',
    'C sınıfı bir ağda 8 host biti bulunur ve 2^8 - 2 = 254 kullanılabilir IP sağlar; 150 cihazı en az israfla karşılar. Özel C sınıfı aralığı 192.168.x.0/24 şeklindedir.',
    `Seçilen Sınıf : C Sınıfı (2^8 - 2 = 254 kullanılabilir host >= 150)
Örnek Ağ      : 192.168.2.0/24
Alt Ağ Maskesi: 255.255.255.0
İlk IP Adresi : 192.168.2.1
Son IP Adresi : 192.168.2.254 (150 cihaz için .1 - .150 arası atanabilir)
Broadcast     : 192.168.2.255`,
    '150 cihaz için A veya B sınıfı çok büyük adres israfı oluşturur. C sınıfı (254 host) ihtiyacı tam ve verimli biçimde karşılar.',
  ],
  [
    78,
    'ba-ip-acik-uclu',
    'İki bölümünde 100\'er cihaz bulunan bir kurum için 192.168.1.0/24 IP bloğunu 2 alt ağa (subnet) bölünüz. Ödünç alınan bit sayısını, yeni alt ağ maskesini (CIDR ve ondalık), alt ağ başına kullanılabilir host sayısını ve her iki alt ağın Network ID, kullanılabilir IP aralığı ve Broadcast adreslerini yazınız.',
    'C Sınıfı Alt Ağlara Bölme (2 Alt Ağ)',
    'n değeri, yeni maske, host sayısı ve 1. / 2. alt ağ adreslerini yazınız...',
    '2^n >= 2 formülünden n = 1 bit ödünç alınır. Yeni maske 24 + 1 = /25 (255.255.255.128) olur. Kalan 7 host biti ile alt ağ başına 2^7 - 2 = 126 cihaz desteklenir.',
    `Alt Ağ Sayısı : 2^n >= 2  => n = 1 (2^1 = 2 alt ağ)
Yeni Maske    : /24 + 1 = /25
İkilik Maske  : 11111111.11111111.11111111.10000000
Ondalık Maske : 255.255.255.128
Host / Alt Ağ : 2^7 - 2 = 126 (100 cihaz ihtiyacını karşılar)

1. Alt Ağ:
   Network ID : 192.168.1.0/25
   Host Aralığı: 192.168.1.1 - 192.168.1.126
   Broadcast  : 192.168.1.127

2. Alt Ağ:
   Network ID : 192.168.1.128/25
   Host Aralığı: 192.168.1.129 - 192.168.1.254
   Broadcast  : 192.168.1.255`,
    'Host kısmından 1 bit ödünç alındığında 256 adreslik C sınıfı blok 128\'er adreslik 2 eşit alt ağa ayrılır ve her alt ağda 126 cihaz adreslenebilir.',
  ],
  [
    79,
    'ba-ip-acik-uclu',
    'Bir şirketin her birinde 50 kullanıcı bulunan 4 ofisi vardır. Şirkete tahsis edilen 37.1.1.0/24 bloğunu her biri en az 50 kullanılabilir IP içeren 4 alt ağa bölünüz. Gerekli host bitini, alt ağ bitini, yeni maskeyi ve 4 ofis için alt ağ adreslerini, kullanılabilir IP aralıklarını ve yayın (broadcast) adreslerini yazınız.',
    'Kullanıcı Sayısına Göre Subnetting',
    'Host biti, yeni maske (/26) ve 4 ofisin adres aralıklarını yazınız...',
    '50 kullanıcı + 2 (ağ ve yayın) = 52 adres gerekir. 2^6 = 64 >= 52 olduğundan 6 host biti bırakılır, kalan 2 bit alt ağ biti olur (24 + 2 = /26).',
    `Gerekli Host Biti   : 50 + 2 = 52 <= 2^6 (64) => m = 6 bit
Kullanılabilir Host : 2^6 - 2 = 62 host / alt ağ
Alt Ağ Biti         : 8 - 6 = 2 bit => 2^2 = 4 alt ağ
Yeni Maske          : /24 + 2 = /26 (255.255.255.192)
Blok Artış Miktarı  : 256 - 192 = 64

Ofis 1: Ağ 37.1.1.0/26   | Aralık 37.1.1.1   - 37.1.1.62  | Broadcast 37.1.1.63
Ofis 2: Ağ 37.1.1.64/26  | Aralık 37.1.1.65  - 37.1.1.126 | Broadcast 37.1.1.127
Ofis 3: Ağ 37.1.1.128/26 | Aralık 37.1.1.129 - 37.1.1.190 | Broadcast 37.1.1.191
Ofis 4: Ağ 37.1.1.192/26 | Aralık 37.1.1.193 - 37.1.1.254 | Broadcast 37.1.1.255`,
    'Kullanıcı sayısına göre alt ağlama yapılırken önce 2^m - 2 >= istenen kullanıcı sayısını sağlayan en küçük m değeri bulunur, kalan bitler alt ağ biti olarak maskeye eklenir.',
  ],
  [
    80,
    'ba-ip-acik-uclu',
    '192.168.30.0/24 IP aralığını 4 eşit alt ağa (subnet) bölünüz. Yeni alt ağ maskesini, alt ağ başına host sayısını ve 4 alt ağın Network ID, kullanılabilir IP aralığı ve Broadcast adreslerini yazınız.',
    'C Sınıfı Alt Ağlara Bölme (4 Alt Ağ)',
    'Yeni maske, host sayısı ve 4 alt ağın adres bilgilerini yazınız...',
    '4 alt ağ için 2^n >= 4 => n = 2 bit ödünç alınır. Maske /26 (255.255.255.192) olur ve son oktet 64\'er artar.',
    `Alt Ağ Biti   : 2^n >= 4 => n = 2 (2^2 = 4 alt ağ)
Yeni Maske    : /24 + 2 = /26 (255.255.255.192)
İkilik Maske  : 11111111.11111111.11111111.11000000
Host / Alt Ağ : 2^6 - 2 = 62

1. Alt Ağ: 192.168.30.0   | 192.168.30.1   - 192.168.30.62  | Broadcast: 192.168.30.63
2. Alt Ağ: 192.168.30.64  | 192.168.30.65  - 192.168.30.126 | Broadcast: 192.168.30.127
3. Alt Ağ: 192.168.30.128 | 192.168.30.129 - 192.168.30.190 | Broadcast: 192.168.30.191
4. Alt Ağ: 192.168.30.192 | 192.168.30.193 - 192.168.30.254 | Broadcast: 192.168.30.255`,
    '/26 maskesinde 2 alt ağ biti ve 6 host biti vardır. Her blok 64 adres içerir; ilk adres Network ID, son adres Broadcast olduğu için 62 kullanılabilir IP kalır.',
  ],
  [
    81,
    'ba-ip-acik-uclu',
    '192.168.5.0/24 IP aralığını 5 alt ağa (subnet) bölmeniz istenmektedir. Gerçekte kaç alt ağ oluşacağını, yeni alt ağ maskesini, alt ağ başına host sayısını ve oluşan tüm alt ağların Network ID, kullanılabilir IP aralığı ve Broadcast adreslerini yazınız.',
    'C Sınıfı Alt Ağlara Bölme (5 İhtiyaç -> 8 Alt Ağ)',
    'n değeri, yeni maske (/27), host sayısı ve oluşan 8 alt ağı yazınız...',
    'Alt ağ sayısı 2\'nin kuvveti olmak zorundadır: 2^n >= 5 için en küçük n = 3 (2^3 = 8 alt ağ). Yeni maske /27 (255.255.255.224), artış miktarı 32 olur.',
    `Alt Ağ Biti   : 2^n >= 5 => n = 3 (2^3 = 8 alt ağ oluşur)
Yeni Maske    : /24 + 3 = /27 (255.255.255.224)
İkilik Maske  : 11111111.11111111.11111111.11100000
Host / Alt Ağ : 2^5 - 2 = 30

1. Alt Ağ: 192.168.5.0   | 192.168.5.1   - 192.168.5.30  | Broadcast: 192.168.5.31
2. Alt Ağ: 192.168.5.32  | 192.168.5.33  - 192.168.5.62  | Broadcast: 192.168.5.63
3. Alt Ağ: 192.168.5.64  | 192.168.5.65  - 192.168.5.94  | Broadcast: 192.168.5.95
4. Alt Ağ: 192.168.5.96  | 192.168.5.97  - 192.168.5.126 | Broadcast: 192.168.5.127
5. Alt Ağ: 192.168.5.128 | 192.168.5.129 - 192.168.5.158 | Broadcast: 192.168.5.159
6. Alt Ağ: 192.168.5.160 | 192.168.5.161 - 192.168.5.190 | Broadcast: 192.168.5.191
7. Alt Ağ: 192.168.5.192 | 192.168.5.193 - 192.168.5.222 | Broadcast: 192.168.5.223
8. Alt Ağ: 192.168.5.224 | 192.168.5.225 - 192.168.5.254 | Broadcast: 192.168.5.255`,
    '5 alt ağ istendiğinde 2^2 = 4 yetersiz kaldığı için n = 3 seçilir ve 8 alt ağ oluşturulur; 5 tanesi kullanılır, 3 tanesi yedek kalır.',
  ],
  [
    82,
    'ba-ip-acik-uclu',
    '199.200.201.202/28 IP adresine sahip bir cihaz için:\na) Alt ağ maskesini (ondalık),\nb) Bağlı olduğu alt ağ adresini (Network ID),\nc) Bu alt ağa bağlanabilecek maksimum cihaz (host) sayısını,\nd) Bu alt ağın broadcast (yayın) adresini,\ne) Ana C sınıfı bloğun /28 ile bölünmesi sonucu tüm alt ağlara bağlanabilecek toplam cihaz sayısını hesaplayınız.',
    'CIDR Analizi (/28)',
    'a) Maske: ...\nb) Ağ Adresi: ...\nc) Host/Alt Ağ: ...\nd) Broadcast: ...\ne) Toplam Host: ...',
    '/28 maskesi 255.255.255.240 (son oktet 11110000) demektir. Blok boyutu 256 - 240 = 16\'dır. 202 sayısından küçük veya eşit en büyük 16 katını bulun (16 x 12 = 192).',
    `a) Alt Ağ Maskesi   : 255.255.255.240 (11111111.11111111.11111111.11110000)
b) Alt Ağ Adresi    : 199.200.201.192  (202 AND 240 = 192; 192..207 bloğu)
c) Alt Ağda Cihaz   : 2^4 - 2 = 14 cihaz (199.200.201.193 - 199.200.201.206)
d) Broadcast Adresi : 199.200.201.207
e) Toplam Cihaz     : 2^4 = 16 alt ağ => 16 x 14 = 224 cihaz`,
    '/28 maskesinde 4 alt ağ biti (16 alt ağ) ve 4 host biti (alt ağ başına 14 kullanılabilir adres) bulunur. 202 adresi 192-207 aralığına düşer.',
  ],
  [
    83,
    'ba-ip-acik-uclu',
    'Bir İSS, 128.211.0.0/16 bloğundan iki müşterisine CIDR ile 128.211.0.16/28 ve 128.211.0.32/28 bloklarını tahsis etmiştir. Her iki müşteri için ondalık alt ağ maskesini, kullanılabilir host sayısını, kullanılabilir IP aralığını ve broadcast adresini yazınız.',
    'İSS CIDR Blok Tahsisi (/28)',
    'Maske, host sayısı, Müşteri 1 ve Müşteri 2 IP aralıklarını yazınız...',
    '/28 ön eki 255.255.255.240 maskesine ve 16\'lık blok boyutuna karşılık gelir. Her blokta ilk adres ağ, son adres broadcast olduğu için 14 kullanılabilir IP kalır.',
    `Alt Ağ Maskesi      : 255.255.255.240 (/28)
Kullanılabilir Host : 2^4 - 2 = 14 IP / müşteri

Müşteri 1 (128.211.0.16/28):
   Ağ Adresi    : 128.211.0.16
   Host Aralığı : 128.211.0.17 - 128.211.0.30
   Broadcast    : 128.211.0.31

Müşteri 2 (128.211.0.32/28):
   Ağ Adresi    : 128.211.0.32
   Host Aralığı : 128.211.0.33 - 128.211.0.46
   Broadcast    : 128.211.0.47`,
    'CIDR sayesinde İSS\'ler tek bir B sınıfı (/16) adres uzayını küçük /28 blokları hâlinde birden fazla müşteriye çakışmasız biçimde dağıtabilir.',
  ],
  [
    84,
    'ba-ip-acik-uclu',
    '131.192.0.0/16 B sınıfı IP aralığını 2 alt ağa (subnet) bölünüz. Yeni alt ağ maskesini (CIDR, ikilik ve ondalık), alt ağ başına kullanılabilir host sayısını ve her iki alt ağın Network ID, kullanılabilir IP aralığı ve Broadcast adreslerini yazınız.',
    'B Sınıfı Alt Ağlara Bölme (2 Alt Ağ)',
    'Yeni maske (/17), host sayısı ve 2 alt ağın adres aralıklarını yazınız...',
    '2^n >= 2 => n = 1 bit 3. oktetten ödünç alınır. Maske /17 (255.255.128.0) olur; 3. oktet 0-127 ve 128-255 olarak ikiye ayrılır.',
    `Alt Ağ Biti   : 2^n >= 2 => n = 1 (2 alt ağ)
Yeni Maske    : /16 + 1 = /17
İkilik Maske  : 11111111.11111111.10000000.00000000
Ondalık Maske : 255.255.128.0
Host / Alt Ağ : 2^15 - 2 = 32.766

1. Alt Ağ:
   Network ID  : 131.192.0.0/17
   Host Aralığı: 131.192.0.1 - 131.192.127.254
   Broadcast   : 131.192.127.255

2. Alt Ağ:
   Network ID  : 131.192.128.0/17
   Host Aralığı: 131.192.128.1 - 131.192.255.254
   Broadcast   : 131.192.255.255`,
    'B sınıfında alt ağ bitleri 3. oktetten alınır. /17 maskesi 3. oktette 128\'lik iki blok oluşturur ve her alt ağ 15 host bitine (32.766 host) sahip olur.',
  ],
  [
    85,
    'ba-ip-acik-uclu',
    '191.192.255.0/16 (B sınıfı 191.192.0.0/16 ana ağı) 8 adet alt ağa bölünmek istenmektedir. Ödünç alınacak bit sayısını, yeni alt ağ maskesini, alt ağ başına kullanılabilir host sayısını ve 8 alt ağın Network ID, host aralığı ve Broadcast adreslerini yazınız.',
    'B Sınıfı Alt Ağlara Bölme (8 Alt Ağ)',
    'n değeri, yeni maske (/19), host sayısı ve 8 alt ağı yazınız...',
    '8 alt ağ için 2^n = 8 => n = 3 bit 3. oktetten alınır. Yeni maske /19 (255.255.224.0) olur ve 3. oktet 256 - 224 = 32 artarak ilerler.',
    `Ödünç Alınan Bit : 2^n = 8 => n = 3 bit
Yeni Maske       : /16 + 3 = /19 (255.255.224.0)
Host / Alt Ağ    : 2^13 - 2 = 8.190
3. Oktet Artışı  : 256 - 224 = 32

1. Alt Ağ: 191.192.0.0   | 191.192.0.1   - 191.192.31.254  | Broadcast: 191.192.31.255
2. Alt Ağ: 191.192.32.0  | 191.192.32.1  - 191.192.63.254  | Broadcast: 191.192.63.255
3. Alt Ağ: 191.192.64.0  | 191.192.64.1  - 191.192.95.254  | Broadcast: 191.192.95.255
4. Alt Ağ: 191.192.96.0  | 191.192.96.1  - 191.192.127.254 | Broadcast: 191.192.127.255
5. Alt Ağ: 191.192.128.0 | 191.192.128.1 - 191.192.159.254 | Broadcast: 191.192.159.255
6. Alt Ağ: 191.192.160.0 | 191.192.160.1 - 191.192.191.254 | Broadcast: 191.192.191.255
7. Alt Ağ: 191.192.192.0 | 191.192.192.1 - 191.192.223.254 | Broadcast: 191.192.223.255
8. Alt Ağ: 191.192.224.0 | 191.192.224.1 - 191.192.255.254 | Broadcast: 191.192.255.255`,
    '/16 maskesi ilk 16 biti ağ olarak tanımladığı için 191.192.255.0/16 adresinin ana ağı 191.192.0.0/16\'dır. 3 bit eklenerek /19 ile 8 eşit alt ağa bölünür.',
  ],
  [
    86,
    'ba-ip-acik-uclu',
    '154.65.0.0/16 ağını 14 alt ağa (subnet) bölünüz. Gerçekte kaç alt ağ oluşacağını, yeni alt ağ maskesini, alt ağ başına ve toplam kullanılabilir IP sayısını ve 16 alt ağın tamamının kullanılabilir IP aralıklarını yazınız.',
    'B Sınıfı Alt Ağlara Bölme (14 İhtiyaç -> 16 Alt Ağ)',
    'n değeri, yeni maske (/20), host sayıları ve 3. oktette 16\'şar artan aralıkları yazınız...',
    '2^n >= 14 => n = 4 (16 alt ağ). Yeni maske /20 (255.255.240.0), kalan host biti 12 (2^12 - 2 = 4.094). 3. oktet 16\'şar artar (0..15, 16..31, ..., 240..255).',
    `Alt Ağ Biti          : 2^n >= 14 => n = 4 (2^4 = 16 alt ağ)
Yeni Maske           : /16 + 4 = /20 (255.255.240.0)
Host / Alt Ağ        : 2^12 - 2 = 4.094
Toplam Kullanılabilir: 16 x 4.094 = 65.504 IP
3. Oktet Artışı      : 256 - 240 = 16

 1. Alt Ağ: 154.65.0.1   - 154.65.15.254   (Ağ: .0.0   | Broadcast: .15.255)
 2. Alt Ağ: 154.65.16.1  - 154.65.31.254   (Ağ: .16.0  | Broadcast: .31.255)
 3. Alt Ağ: 154.65.32.1  - 154.65.47.254   (Ağ: .32.0  | Broadcast: .47.255)
 4. Alt Ağ: 154.65.48.1  - 154.65.63.254   (Ağ: .48.0  | Broadcast: .63.255)
 5. Alt Ağ: 154.65.64.1  - 154.65.79.254   (Ağ: .64.0  | Broadcast: .79.255)
 6. Alt Ağ: 154.65.80.1  - 154.65.95.254   (Ağ: .80.0  | Broadcast: .95.255)
 7. Alt Ağ: 154.65.96.1  - 154.65.111.254  (Ağ: .96.0  | Broadcast: .111.255)
 8. Alt Ağ: 154.65.112.1 - 154.65.127.254  (Ağ: .112.0 | Broadcast: .127.255)
 9. Alt Ağ: 154.65.128.1 - 154.65.143.254  (Ağ: .128.0 | Broadcast: .143.255)
10. Alt Ağ: 154.65.144.1 - 154.65.159.254  (Ağ: .144.0 | Broadcast: .159.255)
11. Alt Ağ: 154.65.160.1 - 154.65.175.254  (Ağ: .160.0 | Broadcast: .175.255)
12. Alt Ağ: 154.65.176.1 - 154.65.191.254  (Ağ: .176.0 | Broadcast: .191.255)
13. Alt Ağ: 154.65.192.1 - 154.65.207.254  (Ağ: .192.0 | Broadcast: .207.255)
14. Alt Ağ: 154.65.208.1 - 154.65.223.254  (Ağ: .208.0 | Broadcast: .223.255)
15. Alt Ağ: 154.65.224.1 - 154.65.239.254  (Ağ: .224.0 | Broadcast: .239.255)
16. Alt Ağ: 154.65.240.1 - 154.65.255.254  (Ağ: .240.0 | Broadcast: .255.255)`,
    'İlk iki oktet (154.65) tüm alt ağlarda sabit kalır. 3. oktet 16\'şar artarak 16 alt ağ oluşturur ve her alt ağda 4.094 kullanılabilir IP yer alır.',
  ],
  [
    87,
    'ba-ip-acik-uclu',
    '10.0.0.0/8 A sınıfı IP aralığını 2 alt ağa (subnet) bölünüz. Eski ve yeni alt ağ maskesini (ikilik ve ondalık), alt ağ başına kullanılabilir host sayısını ve her iki alt ağın Network ID, kullanılabilir IP aralığı ve Broadcast adreslerini yazınız.',
    'A Sınıfı Alt Ağlara Bölme (2 Alt Ağ)',
    'Eski/yeni maske (/9), host sayısı ve 2 alt ağın adreslerini yazınız...',
    'A sınıfında 2. oktetten 1 bit ödünç alınır (8 + 1 = /9). Yeni maske 255.128.0.0 olur ve 2. oktet 0-127 ile 128-255 olarak ayrılır.',
    `Alt Ağ Biti   : 2^n >= 2 => n = 1 (2 alt ağ)
Eski Maske    : 11111111.00000000.00000000.00000000 = 255.0.0.0 (/8)
Yeni Maske    : 11111111.10000000.00000000.00000000 = 255.128.0.0 (/9)
Host / Alt Ağ : 2^23 - 2 = 8.388.606

1. Alt Ağ:
   Network ID  : 10.0.0.0/9
   Host Aralığı: 10.0.0.1 - 10.127.255.254
   Broadcast   : 10.127.255.255

2. Alt Ağ:
   Network ID  : 10.128.0.0/9
   Host Aralığı: 10.128.0.1 - 10.255.255.254
   Broadcast   : 10.255.255.255`,
    'A sınıfında varsayılan maske /8\'dir. 2. oktetin en soldaki biti alt ağ biti yapıldığında 10.0.0.0/8 ağı iki büyük /9 alt ağına bölünür.',
  ],
  [
    88,
    'ba-ip-acik-uclu',
    '111.0.0.0/8 A sınıfı IP aralığını 4 alt ağa (subnet) ayırınız. Yeni alt ağ maskesini, alt ağ başına kullanılabilir host sayısını ve 4 alt ağın Network ID, kullanılabilir IP aralığı ve Broadcast adreslerini yazınız.',
    'A Sınıfı Alt Ağlara Bölme (4 Alt Ağ)',
    'Yeni maske (/10), host sayısı ve 2. oktette 64\'er artan 4 alt ağı yazınız...',
    '4 alt ağ için 2^n >= 4 => n = 2 bit 2. oktetten alınır. Yeni maske /10 (255.192.0.0), 2. oktet artış miktarı 256 - 192 = 64 olur.',
    `Alt Ağ Biti   : 2^n >= 4 => n = 2 (4 alt ağ)
Yeni Maske    : /8 + 2 = /10 (255.192.0.0)
İkilik Maske  : 11111111.11000000.00000000.00000000
Host / Alt Ağ : 2^22 - 2 = 4.194.302
2. Oktet Artışı: 256 - 192 = 64

1. Alt Ağ: 111.0.0.0   | 111.0.0.1   - 111.63.255.254  | Broadcast: 111.63.255.255
2. Alt Ağ: 111.64.0.0  | 111.64.0.1  - 111.127.255.254 | Broadcast: 111.127.255.255
3. Alt Ağ: 111.128.0.0 | 111.128.0.1 - 111.191.255.254 | Broadcast: 111.191.255.255
4. Alt Ağ: 111.192.0.0 | 111.192.0.1 - 111.255.255.254 | Broadcast: 111.255.255.255`,
    'A sınıfı /10 alt ağlamasında 2. oktet 0, 64, 128 ve 192 değerlerinden başlar; 3. ve 4. oktetler tamamen host bitlerine aittir.',
  ],
  [
    89,
    'ba-ip-acik-uclu',
    '145.143.0.0/17 IP adresinde 4 adet alt ağ oluşturmak için gerekli işlemleri gerçekleştiriniz. Yeni maskeyi ve 4 alt ağın 3. ve 4. oktetlerini 8\'li bitler halinde (Ağ Biti | Alt Ağ Biti | Host Biti) göstererek ondalık ağ ve broadcast aralıklarını yazınız.',
    'Sınıfsız (CIDR) Alt Ağlama (/17 -> /19)',
    'Yeni maskeyi (/19), bit dağılımını ve 4 alt ağın başlangıç-bitiş adreslerini yazınız...',
    '/17 nedeniyle 3. oktetin ilk biti sabit 0\'dır. 4 alt ağ için sonraki 2 bit (00, 01, 10, 11) alt ağ biti olur; yeni maske 17 + 2 = /19 (255.255.224.0) olur.',
    `Yeni Maske    : /17 + 2 = /19 (255.255.224.0)
Host / Alt Ağ : 2^13 - 2 = 8.190
3. Oktet Yapısı: [1 bit Ağ (0)] [2 bit Alt Ağ] [5 bit Host]

1. Alt Ağ:
   Ağ (Min)  : 145.143 . 0|00|00000 . 00000000 = 145.143.0.0
   Brc (Max) : 145.143 . 0|00|11111 . 11111111 = 145.143.31.255

2. Alt Ağ:
   Ağ (Min)  : 145.143 . 0|01|00000 . 00000000 = 145.143.32.0
   Brc (Max) : 145.143 . 0|01|11111 . 11111111 = 145.143.63.255

3. Alt Ağ:
   Ağ (Min)  : 145.143 . 0|10|00000 . 00000000 = 145.143.64.0
   Brc (Max) : 145.143 . 0|10|11111 . 11111111 = 145.143.95.255

4. Alt Ağ:
   Ağ (Min)  : 145.143 . 0|11|00000 . 00000000 = 145.143.96.0
   Brc (Max) : 145.143 . 0|11|11111 . 11111111 = 145.143.127.255`,
    'Orijinal /17 ağ bitine (3. oktetteki ilk 0 bitine) dokunulmaz. Yalnızca host kısmından 2 bit alt ağ biti olarak alınır; bu nedenle 4 alt ağ 0 ile 127 aralığını kapsar.',
  ],
  [
    90,
    'ba-ip-acik-uclu',
    '191.87.0.0/18 IP adresinde 4 adet alt ağ oluşturmak için gerekli işlemleri gerçekleştiriniz. Yeni maskeyi ve 4 alt ağın 3. ve 4. oktetlerini 8\'li bitler halinde göstererek ondalık ağ ve broadcast aralıklarını yazınız.',
    'Sınıfsız (CIDR) Alt Ağlama (/18 -> /20)',
    'Yeni maskeyi (/20), bit dağılımını ve 4 alt ağın başlangıç-bitiş adreslerini yazınız...',
    '/18 nedeniyle 3. oktetin ilk 2 biti (00) sabittir. 4 alt ağ için sonraki 2 bit (00, 01, 10, 11) alt ağ biti olur; yeni maske 18 + 2 = /20 (255.255.240.0) olur ve 3. oktet 16\'şar artar.',
    `Yeni Maske    : /18 + 2 = /20 (255.255.240.0)
Host / Alt Ağ : 2^12 - 2 = 4.094
3. Oktet Yapısı: [2 bit Ağ (00)] [2 bit Alt Ağ] [4 bit Host]

1. Alt Ağ:
   Ağ (Min)  : 191.87 . 00|00|0000 . 00000000 = 191.87.0.0
   Brc (Max) : 191.87 . 00|00|1111 . 11111111 = 191.87.15.255

2. Alt Ağ:
   Ağ (Min)  : 191.87 . 00|01|0000 . 00000000 = 191.87.16.0
   Brc (Max) : 191.87 . 00|01|1111 . 11111111 = 191.87.31.255

3. Alt Ağ:
   Ağ (Min)  : 191.87 . 00|10|0000 . 00000000 = 191.87.32.0
   Brc (Max) : 191.87 . 00|10|1111 . 11111111 = 191.87.47.255

4. Alt Ağ:
   Ağ (Min)  : 191.87 . 00|11|0000 . 00000000 = 191.87.48.0
   Brc (Max) : 191.87 . 00|11|1111 . 11111111 = 191.87.63.255`,
    '/18 bloğu 191.87.0.0 - 191.87.63.255 aralığını kapsar. 2 bit alt ağ biti eklenince /20 ile 16\'şar artan 4 eşit alt ağ elde edilir.',
  ],
  [
    91,
    'ba-ip-acik-uclu',
    'IPv6 adresleme kurallarına göre aşağıdaki işlemleri yapınız:\na) 2001:0DB8:0400:965a:0000:0000:0000:0001 adresini :: kullanarak kısaltınız.\nb) 2001:0DB8:400:965a:0042::1 ve 2001:0DB8:400:965a:: adreslerinin tam (8 gruplu) hâlini yazınız.\nc) FE80:0000:0000:0000:02A0:D2FF:FEA5:E9F5/64 adresinin Ağ (Network) ve Host (Interface) kısımlarını ayırınız.',
    'IPv6 Kısaltma, Açma ve Ön Ek Ayrımı',
    'a) ...\nb) ...\nc) Ağ: ... / Host: ...',
    'IPv6 8 adet 4 basamaklı onaltılık (hex) gruptan (128 bit) oluşur. Ardışık tümü sıfır olan gruplar :: ile bir kez kısaltılabilir; /64 ilk 4 grubu ağ, son 4 grubu host yapar.',
    `a) Kısaltma:
   2001:0DB8:0400:965a:0000:0000:0000:0001
   => 2001:0DB8:400:965a::1  (baştaki sıfırlar da atılırsa: 2001:db8:400:965a::1)

b) Tam (8 Gruplu) Biçim:
   2001:0DB8:400:965a:0042::1 => 2001:0DB8:0400:965a:0042:0000:0000:0001
   2001:0DB8:400:965a::       => 2001:0DB8:0400:965a:0000:0000:0000:0000

c) FE80:0000:0000:0000:02A0:D2FF:FEA5:E9F5/64 Ayrımı:
   Ağ No   (ilk 64 bit / 4 grup) : FE80:0000:0000:0000
   Host No (son 64 bit / 4 grup) : 02A0:D2FF:FEA5:E9F5`,
    'IPv6 adresleri 128 bittir ve her hex grubu 16 bittir. Bu yüzden /64 ön eki tam olarak ilk 4 grubu ağ adresi, son 4 grubu ise host adresi olarak ayırır.',
  ],
];

const baSubtopicTitleById = new Map(
  baSubtopics.map((subtopic) => [subtopic.id, subtopic.title])
);

const rawBaMcqQuestions: StudyQuestion[] = RAW_BA_QUESTIONS.map(
  ([number, subtopicId, text, options, correctKey, explanation]) => ({
    id: `ba-q${number}`,
    number,
    type: 'mcq',
    text,
    options: options.map(([key, optText]) => ({ key, text: optText })),
    correctKey,
    explanation,
    subtopicId,
    subtopicTitle: baSubtopicTitleById.get(subtopicId) ?? 'Bilgisayar Ağları',
  })
);

const rawBaOpenQuestions: StudyQuestion[] = RAW_BA_OPEN_QUESTIONS.map(
  ([
    number,
    subtopicId,
    text,
    openTaskLabel,
    openPlaceholder,
    hint,
    modelAnswer,
    explanation,
  ]) => ({
    id: `ba-q${number}`,
    number,
    type: 'open',
    text,
    options: [],
    openTaskLabel,
    openPlaceholder,
    hint,
    modelAnswer,
    modelAnswerIsCode: true,
    explanation,
    subtopicId,
    subtopicTitle: baSubtopicTitleById.get(subtopicId) ?? 'Bilgisayar Ağları',
  })
);

const rawBaQuestions: StudyQuestion[] = [...rawBaMcqQuestions, ...rawBaOpenQuestions];

const { questions: baQuestions, report: baDedupReport } =
  deduplicateExactQuestions(rawBaQuestions);

export const bilgisayarAglariTopic: StudyTopic = {
  id: 'bilgisayar-aglari',
  title: 'Bilgisayar Ağları',
  subtitle: 'Vize + Final + Açık Uçlu IP Adresleme (91 Soru)',
  description:
    'OSI ve TCP/IP katmanları, ağ topolojileri, kablolama, ağ cihazları, protokoller, IPv4/IPv6 adresleme, test soruları ve açık uçlu IP adresleme / alt ağ (subnetting) uygulamaları.',
  createdAt: '2026-12-27',
  referenceTitle: 'Bilgisayar Ağları Hızlı Referans',
  referenceShortLabel: 'Ağ Özeti',
  referenceSchemas: baReferenceSchemas,
  deduplicationReport: baDedupReport,
  examMixRules: [{ subtopicId: 'ba-vize', ratio: 0.35, min: 3 }],
  subtopics: baSubtopics,
  questions: baQuestions,
};
