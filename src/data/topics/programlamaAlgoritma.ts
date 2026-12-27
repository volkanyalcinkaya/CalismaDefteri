import type {
  FlowchartShapeSpec,
  OptionKey,
  ReferenceSchema,
  StudyQuestion,
  StudyTopic,
  SubtopicDefinition,
} from '../../types/study';
import { deduplicateExactQuestions } from '../../utils/deduplicateQuestions';

interface SubtopicMeta {
  id: string;
  title: string;
}

const algoVizeSubtopicDefs: SubtopicMeta[] = [
  { id: 'algo-vize-not1', title: '1. Vize — Not 1 (Vize Hocam)' },
  { id: 'algo-vize-not2', title: '1. Vize — Not 2 (Vize Hocam)' },
  { id: 'algo-vize-not3', title: '1. Vize — Not 3 (Vize Hocam)' },
  { id: 'algo-vize-not4', title: '1. Vize — Not 4 (Vize Hocam)' },
];

const algoFinalSubtopicDefs: SubtopicMeta[] = [
  { id: 'algo-flowchart', title: 'Akış Şeması (Flowchart) Şekilleri' },
  { id: 'algo-final-teorik', title: 'Final — Teorik Python Soruları' },
  { id: 'algo-final-uygulama', title: 'Final — Uygulamalı Kod Çıktısı Soruları' },
  { id: 'algo-ipynb', title: 'Uygulamalı Defter Ek Soruları' },
];

const algoReferenceSchemas: ReferenceSchema[] = [
  {
    name: 'Akış Şeması (Flowchart) Temel Sembolleri',
    definition: [
      '• Elips (Oval): Başla / Bitir (algoritmanın başlangıç ve bitiş noktası)',
      '• Paralelkenar: Giriş / Çıkış (klavyeden veri okuma, dışa veri aktarma)',
      '• Dikdörtgen: İşlem (hesaplama, atama, formül uygulama)',
      '• Eşkenar Dörtgen: Karar / Koşul (Evet–Hayır dallanması)',
      '• Altıgen: Sayaçlı döngü / hazırlık (başlangıç, bitiş, artış)',
      '• İki Yanı Çizgili Dikdörtgen: Önceden tanımlı işlem / alt program (fonksiyon)',
      '• Daire: Sayfa içi bağlantı | Beşgen: Sayfa dışı bağlantı | Altı Dalgalı: Belge/Yazıcı | Ekran: Monitör çıktısı',
    ].join('\n'),
  },
  {
    name: 'Python Veri Tipleri ve Operatörler',
    definition: [
      '• Temel Tipler: int (tam sayı), float (ondalıklı), str (metin), bool (True/False), list ([...])',
      '• input() her zaman str döndürür; sayısal işlem için int() veya float() dönüşümü gerekir',
      '• Bölme Operatörleri: / (ondalıklı bölme), // (tam/taban bölme), % (mod/kalan)',
      '• Atama (=) ile Eşitlik Kontrolü (==) farklıdır | Mantıksal: and, or, not',
    ].join('\n'),
  },
  {
    name: 'Karar Yapıları, Döngüler ve İndeksleme',
    definition: [
      '• if / elif / else ve match-case (varsayılan dal: case _, çoklu desen: |)',
      '• range(baslangic, bitis, adim): bitiş değeri dahil edilmez',
      '• break: içinde bulunduğu döngüyü tamamen sonlandırır | continue: mevcut turun kalanını atlayıp sonraki tura geçer',
      '• Liste ve string indeksleri 0\'dan başlar; geçersiz indeks IndexError üretir',
    ].join('\n'),
  },
];

interface RawAlgoQuestion {
  number: number;
  subtopicId: string;
  type: 'mcq' | 'open';
  text: string;
  codeSnippet?: string;
  flowchartShape?: FlowchartShapeSpec;
  hint?: string;
  openTaskLabel?: string;
  openPlaceholder?: string;
  options: [OptionKey, string][];
  correctKey?: OptionKey;
  explanation?: string;
  modelAnswer?: string;
  modelAnswerIsCode?: boolean;
}

const RAW_ALGO_QUESTIONS: RawAlgoQuestion[] = [
  {
    "number": 1,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bir hesap makinesi uygulamasında kullanıcı 12 ve 4 sayılarını giriyor, bölme işlemini seçiyor ve ekranda 3 sonucunu görüyor. Bu örnekte çıktı hangisidir?",
    "options": [
      [
        "A",
        "12 ve 4 sayıları"
      ],
      [
        "B",
        "Bölme komutu"
      ],
      [
        "C",
        "Ekranda görünen 3"
      ],
      [
        "D",
        "Uygulamanın kurulu olduğu SSD"
      ],
      [
        "E",
        "İşlemi yapan CPU"
      ]
    ],
    "correctKey": "C",
    "explanation": "Kullanıcıya sunulan sonuç 'Çıktı' olarak adlandırılır."
  },
  {
    "number": 2,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bir öğrenci metin düzenleyicide yazdığı paragrafı ekranda görüyor ancak dosyayı kaydetmeden bilgisayarı kapatıyor. Hangisi en doğru açıklamadır?",
    "options": [
      [
        "A",
        "Ekranda göründüğü için paragraf mutlaka SSD'ye kaydedilmiştir."
      ],
      [
        "B",
        "CPU paragrafı kalıcı olarak saklamıştır."
      ],
      [
        "C",
        "Paragraf çalışma sırasında bellekte bulunmuştur ama kalıcı kaydı garanti değildir."
      ],
      [
        "D",
        "Monitör paragrafın bir kopyasını saklar."
      ],
      [
        "E",
        "Klavye girilen metni kalıcı olarak tutar."
      ]
    ],
    "correctKey": "C",
    "explanation": "RAM geçici bellektir, kaydedilmediği sürece güç kesilince silinir."
  },
  {
    "number": 3,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Programlama dilleri hangi amaca hizmet eder?",
    "options": [
      [
        "A",
        "Bilgisayar donanımını test etmek"
      ],
      [
        "B",
        "Bilgisayarlarla insan arasındaki iletişimi sağlamak"
      ],
      [
        "C",
        "Verileri depolamak"
      ],
      [
        "D",
        "İnterneti yönetmek"
      ],
      [
        "E",
        "Oyun oynamak"
      ]
    ],
    "correctKey": "B",
    "explanation": "Programlama dilleri, insan ile bilgisayar arasındaki iletişimi sağlayan yapısal dillerdir."
  },
  {
    "number": 4,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bilgisayarın temel çalışma prensibi hangi üç aşamadan oluşur?",
    "options": [
      [
        "A",
        "Girdi, çıktı, depolama"
      ],
      [
        "B",
        "Girdi, işlem, çıktı"
      ],
      [
        "C",
        "İşlem, bellek, depolama"
      ],
      [
        "D",
        "Girdi, veri, sonuç"
      ],
      [
        "E",
        "Çalışma, durma, başlatma"
      ]
    ],
    "correctKey": "B",
    "explanation": "Temel çalışma döngüsü girdi, işlem ve çıktı aşamalarından oluşur."
  },
  {
    "number": 5,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bir uygulama açıldığında programın ve kullandığı verilerin bir bölümü hızlı erişim için RAM'de bulunur. RAM'in buradaki temel görevi nedir?",
    "options": [
      [
        "A",
        "Dosyaları bilgisayar kapalıyken korumak"
      ],
      [
        "B",
        "Çalışma sırasında ihtiyaç duyulan bilgiye erişim sağlamak"
      ],
      [
        "C",
        "Görüntüyü fiziksel olarak ekrana yansıtmak"
      ],
      [
        "D",
        "Kullanıcının komutlarını yazmak"
      ],
      [
        "E",
        "Veriyi internet üzerinden göndermek"
      ]
    ],
    "correctKey": "B",
    "explanation": "RAM, çalışan programların ve verilerin geçici çalışma alanıdır."
  },
  {
    "number": 6,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Aşağıdaki eşleştirmelerden hangisi doğrudur?",
    "options": [
      [
        "A",
        "CPU - komutları fiziksel olarak yürütme"
      ],
      [
        "B",
        "RAM - kalıcı dosya saklama"
      ],
      [
        "C",
        "SSD - geçici çalışma belleği"
      ],
      [
        "D",
        "CPU - komutları yürütme ve hesaplama"
      ],
      [
        "E",
        "Monitör - kullanıcıdan metin alma"
      ]
    ],
    "correctKey": "A",
    "explanation": "CPU komutları yürüten merkezi işlem birimidir."
  },
  {
    "number": 7,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bir görüntülü görüşmede kullanıcının sesi karşı tarafa iletiliyor ve hoparlörden ses duyuluyor. Mikrofon ve hoparlörün görevleri sırasıyla nedir?",
    "options": [
      [
        "A",
        "Çıktı - girdi"
      ],
      [
        "B",
        "Girdi - çıktı"
      ],
      [
        "C",
        "Depolama - işlem"
      ],
      [
        "D",
        "İşlem - depolama"
      ],
      [
        "E",
        "Yazılım - donanım"
      ]
    ],
    "correctKey": "B",
    "explanation": "Mikrofon ses alarak girdi sağlar, hoparlör ses vererek çıktı üretir."
  },
  {
    "number": 8,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Aşağıdakilerden hangisi donanım ile yazılımı doğru ayırır?",
    "options": [
      [
        "A",
        "Chrome donanım, RAM yazılımdır."
      ],
      [
        "B",
        "İşletim sistemi donanım, işlemci yazılımdır."
      ],
      [
        "C",
        "Hoparlör donanım, müzik uygulaması yazılımdır."
      ],
      [
        "D",
        "Klavye yazılım, metin düzenleyici donanımdır."
      ],
      [
        "E",
        "SSD yazılım, dosya donanımdır."
      ]
    ],
    "correctKey": "C",
    "explanation": "Hoparlör fiziksel parça (donanım), müzik uygulaması programdır (yazılım)."
  },
  {
    "number": 9,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) CPU'nun 'getir-çöz-çalıştır' döngüsünde 'çöz' (decode) aşaması neyi ifade eder?",
    "options": [
      [
        "A",
        "İşlenecek komutun bellekten alınmasını"
      ],
      [
        "B",
        "Komutun hangi işlemi istediğinin belirlenmesini"
      ],
      [
        "C",
        "Sonucun dosyaya kaydedilmesini"
      ],
      [
        "D",
        "Kullanıcının klavyeye veri girmesini"
      ],
      [
        "E",
        "Monitörün görüntü üretmesini"
      ]
    ],
    "correctKey": "B",
    "explanation": "Çöz (decode) aşaması, komutun ne yapacağını analiz eder."
  },
  {
    "number": 10,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) İki bilgisayarın CPU modeli aynı. Birinde 8 GB, diğerinde 32 GB RAM var. Çok sayıda büyük uygulama açıldığında ilk bilgisayar yavaşlıyor. 'CPU'ları aynı olduğuna göre hızları da aynı olmalı' iddiasının eksiği nedir?",
    "options": [
      [
        "A",
        "Performansı yalnızca ekran belirler."
      ],
      [
        "B",
        "RAM kapasitesi ve depolamaya başvurma ihtiyacı da performansı etkileyebilir."
      ],
      [
        "C",
        "RAM arttığında CPU işlem yapmayı bırakır."
      ],
      [
        "D",
        "SSD yalnızca bilgisayar kapalıyken kullanılır."
      ]
    ],
    "correctKey": "B",
    "explanation": "Yetersiz RAM, sistemin yavaşlamasına yol açar."
  },
  {
    "number": 11,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Klavyeden 'A' tuşuna bastın ve ekranda A harfi belirdi. Klavye ile ekranın rolleri nedir?",
    "options": [
      [
        "A",
        "İkisi de girdi"
      ],
      [
        "B",
        "Klavye girdi, ekran çıktı"
      ],
      [
        "C",
        "Klavye çıktı, ekran girdi"
      ],
      [
        "D",
        "İkisi de depolama"
      ],
      [
        "E",
        "İkisi de çıktı"
      ]
    ],
    "correctKey": "B",
    "explanation": "Klavye veri alır (girdi), ekran sonuç gösterir (çıktı)."
  },
  {
    "number": 12,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bir öğrenci 'Python' ile 'Python'da yazılmış bir hesap makinesi programı'nı aynı şey olarak tanımlıyor. Hangi düzeltme en uygundur?",
    "options": [
      [
        "A",
        "Python bir depolama birimidir; hesap makinesi donanımdır."
      ],
      [
        "B",
        "Python bir programlama dilidir; hesap makinesi o dille geliştirilmiş bir programdır."
      ],
      [
        "C",
        "Python yalnızca CPU'nun diğer adıdır."
      ],
      [
        "D",
        "Hesap makinesi bir programlama dilidir; Python onun çıktısıdır."
      ],
      [
        "E",
        "İkisi de fiziksel bilgisayar parçasıdır."
      ]
    ],
    "correctKey": "B",
    "explanation": "Python dil, hesap makinesi ise o dille yazılmış programdır."
  },
  {
    "number": 13,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) İnsanların doğrudan makine komutları yerine Python gibi programlama dilleri kullanmasının temel nedeni nedir?",
    "options": [
      [
        "A",
        "CPU'nun Python sözcüklerini doğrudan Türkçe gibi anlaması"
      ],
      [
        "B",
        "Programlama dillerinin donanım ihtiyacını ortadan kaldırması"
      ],
      [
        "C",
        "Yapılacak işlemleri insanlar için daha okunabilir ve düzenli biçimde ifade etmeyi sağlaması"
      ],
      [
        "D",
        "Bu dillerle yazılan programlarda hata oluşmaması"
      ],
      [
        "E",
        "Yazılan her programın otomatik olarak SSD'ye kaydedilmesi"
      ]
    ],
    "correctKey": "C",
    "explanation": "Yüksek seviyeli diller okunabilirliği artırır."
  },
  {
    "number": 14,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bir programlama dilinde tırnak işaretinin eksik yazılması nedeniyle komutun kurallara uymaması hangi kavramla en doğrudan ilişkilidir?",
    "options": [
      [
        "A",
        "Depolama kapasitesi"
      ],
      [
        "B",
        "Sözdizimi (syntax)"
      ],
      [
        "C",
        "Ekran çözünürlüğü"
      ],
      [
        "D",
        "Giriş birimi"
      ],
      [
        "E",
        "CPU frekansı"
      ]
    ],
    "correctKey": "B",
    "explanation": "Yazım kuralları sözdizimi (syntax) olarak adlandırılır."
  },
  {
    "number": 15,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Derleyici ve yorumlayıcı kavramlarını başlangıç düzeyinde karşılaştıran hangi ifade en uygundur?",
    "options": [
      [
        "A",
        "Derleyici yalnızca donanım, yorumlayıcı yalnızca yazılımdır."
      ],
      [
        "B",
        "Derleyici kodu çalıştırmadan önce dönüştürme süreciyle ilişkilidir; yorumlayıcı kodun çalışma sırasında işlenmesiyle ilişkilidir."
      ],
      [
        "C",
        "Yorumlayıcı kullanılan bilgisayarlarda CPU bulunmaz."
      ],
      [
        "D",
        "Derleyici yalnızca görüntü oluşturur, yorumlayıcı yalnızca ses üretir."
      ],
      [
        "E",
        "Bir programlama dili her koşulda bu iki sınıftan yalnız birine kesin olarak girer."
      ]
    ],
    "correctKey": "B",
    "explanation": "Derleyici önceden çevirir, yorumlayıcı satır satır çalıştırır."
  },
  {
    "number": 16,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 1) Bir program kullanıcıdan iki sayı alıyor, ortalamasını hesaplıyor ve ekranda gösteriyor. Hangi sıralama programın davranışını en iyi özetler?",
    "options": [
      [
        "A",
        "Depolama -> çıktı -> girdi"
      ],
      [
        "B",
        "Girdi -> işlem -> çıktı"
      ],
      [
        "C",
        "Çıktı -> işlem -> girdi"
      ],
      [
        "D",
        "Donanım -> donanım -> donanım"
      ],
      [
        "E",
        "RAM -> SSD -> klavye"
      ]
    ],
    "correctKey": "B",
    "explanation": "Önce veriler alınır (girdi), hesaplanır (işlem) ve gösterilir (çıktı)."
  },
  {
    "number": 17,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Bir algoritmayı en doğru tanımlayan ifade hangisidir?",
    "options": [
      [
        "A",
        "Yalnızca bilgisayarda çalışan komutlar dizisidir."
      ],
      [
        "B",
        "Bir problemi çözen açık, sıralı ve sonlu adımlardır."
      ],
      [
        "C",
        "Problemin sonucunu tahmin etme yöntemidir."
      ],
      [
        "D",
        "Yalnızca matematiksel formüllerden oluşur."
      ]
    ],
    "correctKey": "B",
    "explanation": "Algoritma açık, sıralı ve sonlu adımlar bütünüdür."
  },
  {
    "number": 18,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) 'Sayılarla gereken işlemi yap' adımının temel eksikliği nedir?",
    "options": [
      [
        "A",
        "Bir çıktı üretmesi"
      ],
      [
        "B",
        "Çok kısa olması"
      ],
      [
        "C",
        "Yapılacak işlemi açıkça belirtmemesi"
      ],
      [
        "D",
        "Sayı içermesi"
      ]
    ],
    "correctKey": "C",
    "explanation": "Açıklık ilkesine aykırıdır, ne yapılacağı belirsizdir."
  },
  {
    "number": 19,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Bir uzunluk girdisinin yalnızca '100' olarak belirtilmesi neden yetersiz olabilir?",
    "options": [
      [
        "A",
        "Birim ve geçerlilik koşulları bilinmediği için"
      ],
      [
        "B",
        "100 bir tam sayı olduğu için"
      ],
      [
        "C",
        "Girdiler her zaman metin olması gerektiği için"
      ],
      [
        "D",
        "Uzunluklar algoritmada kullanılamadığı için"
      ]
    ],
    "correctKey": "A",
    "explanation": "Girdi değer yanında birim ve tür bilgisi içermelidir."
  },
  {
    "number": 20,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Eşit ağırlıklı 60 ve 80 notlarının ortalaması için doğru işlem hangisidir?",
    "options": [
      [
        "A",
        "60 + 80 / 2"
      ],
      [
        "B",
        "60 * 80 / 2"
      ],
      [
        "C",
        "(60 + 80) / 2"
      ],
      [
        "D",
        "(60 - 80) / 2"
      ]
    ],
    "correctKey": "C",
    "explanation": "Parantez ile önce toplama yapılıp sonra 2'ye bölünür."
  },
  {
    "number": 21,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Geçme kuralı '50 ve üzeri' ise hangi test grubu eşitlik hatasını en doğrudan yakalar?",
    "options": [
      [
        "A",
        "10, 20, 30"
      ],
      [
        "B",
        "60, 70, 80"
      ],
      [
        "C",
        "0, 10, 100"
      ],
      [
        "D",
        "49, 50, 51"
      ]
    ],
    "correctKey": "D",
    "explanation": "50 sınır değeridir; 49, 50 ve 51 test edilerek eşitlik hatası görünür kılınır."
  },
  {
    "number": 22,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Bir çözüm yeni bir sistemde kullanılacaksa en uygun yaklaşım hangisidir?",
    "options": [
      [
        "A",
        "Eski test sonuçlarını yeterli kabul etmek"
      ],
      [
        "B",
        "Yalnızca değişken adlarını değiştirmek"
      ],
      [
        "C",
        "Varsayımları ve girdi aralıklarını yeniden değerlendirmek"
      ],
      [
        "D",
        "Testleri azaltmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "Yeni sistem koşullarına göre varsayımlar gözden geçirilmelidir."
  },
  {
    "number": 23,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Bir döngüye giriliyor ama koşulu etkileyen değer hiç değişmiyorsa temel risk nedir?",
    "options": [
      [
        "A",
        "Sonucun mutlaka sıfır olması"
      ],
      [
        "B",
        "Döngünün sona ermemesi"
      ],
      [
        "C",
        "Girdinin otomatik düzelmesi"
      ],
      [
        "D",
        "Kararın ortadan kalkması"
      ]
    ],
    "correctKey": "B",
    "explanation": "Durma koşulu sağlanmadığı için sonsuz döngüye girilir."
  },
  {
    "number": 24,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Sözde kodun temel yararı hangisidir?",
    "options": [
      [
        "A",
        "Çözüm mantığını dil ayrıntılarından bağımsız anlatmak"
      ],
      [
        "B",
        "Bütün bilgisayarlarda doğrudan çalışmak"
      ],
      [
        "C",
        "Test gereksinimini kaldırmak"
      ],
      [
        "D",
        "Her algoritmayı otomatik hızlandırmak"
      ]
    ],
    "correctKey": "A",
    "explanation": "Sözde kod dil bağımsız mantık kurmayı sağlar."
  },
  {
    "number": 25,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) 'Toplam = A + B' adımı akış şemasında hangi sembolle gösterilir?",
    "options": [
      [
        "A",
        "Oval"
      ],
      [
        "B",
        "Paralelkenar"
      ],
      [
        "C",
        "Dikdörtgen"
      ],
      [
        "D",
        "Eşkenar dörtgen"
      ]
    ],
    "correctKey": "C",
    "explanation": "İşlem ve hesaplamalar dikdörtgenle gösterilir."
  },
  {
    "number": 26,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) 'Not >= 50?' adımı akış şemasında hangi sembolle gösterilir?",
    "options": [
      [
        "A",
        "Paralelkenar"
      ],
      [
        "B",
        "Eşkenar dörtgen"
      ],
      [
        "C",
        "Oval"
      ],
      [
        "D",
        "Bağlantı sembolü"
      ]
    ],
    "correctKey": "B",
    "explanation": "Karar ve koşullar eşkenar dörtgenle gösterilir."
  },
  {
    "number": 27,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) 'Sayı > 0 ise pozitif, değilse negatif yaz' çözümünün eksikliği nedir?",
    "options": [
      [
        "A",
        "Pozitifleri tanıyamaması"
      ],
      [
        "B",
        "Bütün sayılarda durmaması"
      ],
      [
        "C",
        "Negatifleri pozitif sayması"
      ],
      [
        "D",
        "Sıfırı negatif olarak sınıflandırması"
      ]
    ],
    "correctKey": "D",
    "explanation": "Sıfır ne pozitif ne negatiftir; doğrudan 'değilse negatif' demek sıfırı yanlışlıkla negatif yapar."
  },
  {
    "number": 28,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Algoritma, sözde kod ve akış şeması arasındaki ilişki hangisidir?",
    "options": [
      [
        "A",
        "Aynı çözüm mantığı farklı gösterimlerle ifade edilebilir."
      ],
      [
        "B",
        "Her biri zorunlu olarak farklı bir problem çözer."
      ],
      [
        "C",
        "Akış şeması çizilince algoritma gereksiz olur."
      ],
      [
        "D",
        "Sözde kod yalnızca tek bir dilde yazılabilir."
      ]
    ],
    "correctKey": "A",
    "explanation": "Hepsi aynı mantığın farklı anlatım biçimleridir."
  },
  {
    "number": 29,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Not için 0-100 kısıtı tanımlanmışken kullanıcı 120 giriyor. En uygun davranış hangisidir?",
    "options": [
      [
        "A",
        "120'yi doğrudan AA saymak"
      ],
      [
        "B",
        "Girdiyi sessizce 100'e çevirmek"
      ],
      [
        "C",
        "Geçersiz girdiyi belirlenen kurala göre ele almak"
      ],
      [
        "D",
        "Notu 2'ye bölerek kullanmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "Hata mesajı göstermek veya yeniden giriş istemek gerekir."
  },
  {
    "number": 30,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 2) Aşağıdakilerden hangisi topolojilere örnek olamaz?",
    "options": [
      [
        "A",
        "Yol topolojisi"
      ],
      [
        "B",
        "Yıldız topolojisi"
      ],
      [
        "C",
        "Kablolu topolojisi"
      ],
      [
        "D",
        "Ağaç topolojisi"
      ]
    ],
    "correctKey": "C",
    "explanation": "Resmi bir topoloji adı değildir, iletim ortamıdır."
  },
  {
    "number": 31,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 3) yas = 21 ifadesi için değişken adı, değer ve tür sırası hangisidir?",
    "options": [
      [
        "A",
        "21 - yas - metin"
      ],
      [
        "B",
        "yas - 21 - tam sayı"
      ],
      [
        "C",
        "yas - tam sayı - 21"
      ],
      [
        "D",
        "tam sayı - yas - 21"
      ]
    ],
    "correctKey": "B",
    "explanation": "Değişken adı: yas, Değer: 21, Tür: tam sayı."
  },
  {
    "number": 32,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 3) puan = 50 ve ardından puan = 75 adımlarından sonra bellekte puan değeri kaçtır?",
    "options": [
      [
        "A",
        "125"
      ],
      [
        "B",
        "50"
      ],
      [
        "C",
        "25"
      ],
      [
        "D",
        "75"
      ]
    ],
    "correctKey": "D",
    "explanation": "Son atanan değer güncel değer olur."
  },
  {
    "number": 33,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 3) Hangisi geçerli bir değişken adıdır?",
    "options": [
      [
        "A",
        "puan1"
      ],
      [
        "B",
        "2puan"
      ],
      [
        "C",
        "ad soyad"
      ],
      [
        "D",
        "true"
      ]
    ],
    "correctKey": "A",
    "explanation": "Harfle başlar, harf ve rakam içerir, geçerlidir."
  },
  {
    "number": 34,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 3) Bir okulda öğrenci numaraları '001245' biçiminde tutuluyor. En uygun tür hangisidir?",
    "options": [
      [
        "A",
        "Ondalıklı sayı"
      ],
      [
        "B",
        "Mantıksal"
      ],
      [
        "C",
        "Metin"
      ],
      [
        "D",
        "Tam sayı"
      ]
    ],
    "correctKey": "C",
    "explanation": "Başındaki sıfırların kaybolmaması için metin türü uygundur."
  },
  {
    "number": 35,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) 5 + 3 ifadesinde '+' işaretinin ve 5 sayısının rolleri sırasıyla hangileridir?",
    "options": [
      [
        "A",
        "Operand - operatör"
      ],
      [
        "B",
        "Operatör - operand"
      ],
      [
        "C",
        "Koşul - çıktı"
      ],
      [
        "D",
        "Değer - veri tipi"
      ]
    ],
    "correctKey": "B",
    "explanation": "'+' operatördür, 5 ise operanddır."
  },
  {
    "number": 36,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) Aşağıdakilerden hangisi aritmetik ifade yerine karşılaştırma ifadesidir?",
    "options": [
      [
        "A",
        "8 + 2"
      ],
      [
        "B",
        "8 // 2"
      ],
      [
        "C",
        "8 ** 2"
      ],
      [
        "D",
        "8 > 2"
      ]
    ],
    "correctKey": "D",
    "explanation": "'>' karşılaştırma operatörüdür."
  },
  {
    "number": 37,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) 23 nesne beşerli gruplara ayrıldığında kalan nesne sayısını hangi ifade verir?",
    "options": [
      [
        "A",
        "23 / 5"
      ],
      [
        "B",
        "23 // 5"
      ],
      [
        "C",
        "23 % 5"
      ],
      [
        "D",
        "23 * 5"
      ]
    ],
    "correctKey": "C",
    "explanation": "'%' (mod) operatörü kalanı verir."
  },
  {
    "number": 38,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) Python'da 2 ** 3 işleminin sonucu kaçtır?",
    "options": [
      [
        "A",
        "6"
      ],
      [
        "B",
        "8"
      ],
      [
        "C",
        "9"
      ],
      [
        "D",
        "5"
      ]
    ],
    "correctKey": "B",
    "explanation": "2'nin 3. kuvveti 8'dir."
  },
  {
    "number": 39,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) 2 + 3 * 4 ifadesinin sonucu kaçtır?",
    "options": [
      [
        "A",
        "20"
      ],
      [
        "B",
        "24"
      ],
      [
        "C",
        "18"
      ],
      [
        "D",
        "14"
      ]
    ],
    "correctKey": "D",
    "explanation": "Önce çarpma yapılır (3*4=12), sonra toplama (2+12=14)."
  },
  {
    "number": 40,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) 'Öğrencinin notu 50 veya üzerindeyse' kuralına uygun koşul hangisidir?",
    "options": [
      [
        "A",
        "puan > 50"
      ],
      [
        "B",
        "puan == 50"
      ],
      [
        "C",
        "puan >= 50"
      ],
      [
        "D",
        "puan <= 50"
      ]
    ],
    "correctKey": "C",
    "explanation": "'Veya üzeri' ifadesi büyük veya eşit (>=) anlamına gelir."
  },
  {
    "number": 41,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) Python'da x = 5 ile x == 5 arasındaki fark hangisidir?",
    "options": [
      [
        "A",
        "İlki atama, ikincisi karşılaştırmadır"
      ],
      [
        "B",
        "İlki karşılaştırma, ikincisi atamadır"
      ],
      [
        "C",
        "İkisi de x değerini 5 yapar"
      ],
      [
        "D",
        "İkisi de x değerini değiştirmeden karşılaştırır"
      ]
    ],
    "correctKey": "A",
    "explanation": "'=' atama yapar, '==' eşitliği sınar."
  },
  {
    "number": 42,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) İki koşul da doğru olmak zorundaysa hangi operatör kullanılır?",
    "options": [
      [
        "A",
        "or"
      ],
      [
        "B",
        "not"
      ],
      [
        "C",
        "and"
      ],
      [
        "D",
        "=="
      ]
    ],
    "correctKey": "C",
    "explanation": "'and' operatörü iki koşulun da sağlanmasını gerektirir."
  },
  {
    "number": 43,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) True or True ifadesinin sonucu nedir?",
    "options": [
      [
        "A",
        "False"
      ],
      [
        "B",
        "True"
      ],
      [
        "C",
        "2"
      ],
      [
        "D",
        "Tür hatası"
      ]
    ],
    "correctKey": "B",
    "explanation": "'or' işleminde en az birinin doğru olması sonucu True yapar."
  },
  {
    "number": 44,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) not(5 > 3) ifadesinin sonucu nedir?",
    "options": [
      [
        "A",
        "5"
      ],
      [
        "B",
        "True"
      ],
      [
        "C",
        "3"
      ],
      [
        "D",
        "False"
      ]
    ],
    "correctKey": "D",
    "explanation": "5 > 3 ifadesi True'dur; 'not' bunu ters çevirerek False yapar."
  },
  {
    "number": 45,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) x = 5; x += 2; x *= 3 satırları sırasıyla çalışırsa x kaç olur?",
    "options": [
      [
        "A",
        "21"
      ],
      [
        "B",
        "17"
      ],
      [
        "C",
        "15"
      ],
      [
        "D",
        "7"
      ]
    ],
    "correctKey": "A",
    "explanation": "x=5 -> x=7 -> 7*3=21."
  },
  {
    "number": 46,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) x = 10; x =+ 2 satırlarının sonunda x kaçtır?",
    "options": [
      [
        "A",
        "12"
      ],
      [
        "B",
        "8"
      ],
      [
        "C",
        "2"
      ],
      [
        "D",
        "10"
      ]
    ],
    "correctKey": "C",
    "explanation": "'=+ 2' ifadesi aslında `= +2` yani pozitif 2 atamasıdır, bu yüzden x değeri 2 olur."
  },
  {
    "number": 47,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) 0 ve 100 dâhil olmak üzere geçerli not aralığını hangi koşul denetler?",
    "options": [
      [
        "A",
        "notDegeri > 0 and notDegeri < 100"
      ],
      [
        "B",
        "notDegeri >= 0 or notDegeri <= 100"
      ],
      [
        "C",
        "notDegeri < 0 or notDegeri > 100"
      ],
      [
        "D",
        "notDegeri >= 0 and notDegeri <= 100"
      ]
    ],
    "correctKey": "D",
    "explanation": "Sınırlar dahil aralık kontrolü 'and' ile yapılır."
  },
  {
    "number": 48,
    "subtopicId": "algo-vize",
    "type": "mcq",
    "text": "(Not 4) yas = 17 iken if yas >= 18: bloğu için hangisi doğrudur?",
    "options": [
      [
        "A",
        "Blok atlanır; program bloktan sonra devam eder"
      ],
      [
        "B",
        "Programın tamamı mutlaka sona erer"
      ],
      [
        "C",
        "Koşul yanlış olduğundan Python hata verir"
      ],
      [
        "D",
        "Blok bir kez yine de çalışır"
      ]
    ],
    "correctKey": "A",
    "explanation": "Koşul False olduğundan if bloğu atlanır ve program sonraki adımdan devam eder."
  },
  {
    "number": 49,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıda gösterilen elips (oval) akış şeması sembolü algoritmada hangi amaçla kullanılır?",
    "flowchartShape": {
      "shape": "terminator",
      "label": "BAŞLA / BİTİR",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Algoritmanın başlangıcını ve bitişini göstermek için"
      ],
      [
        "B",
        "Aritmetik hesaplama ve değişken ataması yapmak için"
      ],
      [
        "C",
        "Koşula göre akışı iki dala ayırmak için"
      ],
      [
        "D",
        "Klavyeden veri girişi veya ekrana çıkış göstermek için"
      ],
      [
        "E",
        "Belirli sayıda tekrar eden döngüyü başlatmak için"
      ]
    ],
    "correctKey": "A",
    "explanation": "Elips (oval / uç birim) sembolü her akış şemasında algoritmanın BAŞLA ve BİTİR (DUR) noktalarını belirtir."
  },
  {
    "number": 50,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıdaki dikdörtgen akış şeması sembolü aşağıdakilerden hangisini temsil eder?",
    "flowchartShape": {
      "shape": "process",
      "label": "toplam = a + b",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Karar / koşul karşılaştırması"
      ],
      [
        "B",
        "İşlem, hesaplama veya değişken atama adımı"
      ],
      [
        "C",
        "Kullanıcıdan klavye girdisi alma"
      ],
      [
        "D",
        "Akışı başka bir sayfaya aktarma"
      ],
      [
        "E",
        "Yazıcıdan kâğıt çıktısı üretme"
      ]
    ],
    "correctKey": "B",
    "explanation": "Dikdörtgen (işlem / process) sembolü aritmetik işlemler, değer atamaları ve genel hesaplama adımları için kullanılır."
  },
  {
    "number": 51,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıdaki eşkenar dörtgen (baklava) sembolü akış şemasında neyi ifade eder?",
    "flowchartShape": {
      "shape": "decision",
      "label": "not >= 50 ?",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Algoritmayı sonlandırmayı"
      ],
      [
        "B",
        "Alt program (fonksiyon) çağırmayı"
      ],
      [
        "C",
        "Koşul kontrolü ve dallanma (Evet / Hayır karar yapısı)"
      ],
      [
        "D",
        "Ekrana sabit metin yazdırmayı"
      ],
      [
        "E",
        "Aynı sayfadaki iki akış çizgisini birleştirmeyi"
      ]
    ],
    "correctKey": "C",
    "explanation": "Eşkenar dörtgen (karar / decision) sembolü bir koşulu sınar ve sonuca göre (Evet/Hayır veya Doğru/Yanlış) akışın hangi yöne gideceğini belirler."
  },
  {
    "number": 52,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıdaki paralelkenar akış şeması sembolünün temel görevi nedir?",
    "flowchartShape": {
      "shape": "input-output",
      "label": "GİRİŞ: sayi",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Sabit tekrarlı sayaç döngüsü kurmak"
      ],
      [
        "B",
        "Koşula bağlı karar vermek"
      ],
      [
        "C",
        "Aritmetik çarpma veya bölme işlemi yapmak"
      ],
      [
        "D",
        "Veri girişi (okuma) veya veri çıkışı (yazdırma) işlemlerini göstermek"
      ],
      [
        "E",
        "Algoritmanın başlangıç noktasını belirtmek"
      ]
    ],
    "correctKey": "D",
    "explanation": "Paralelkenar sembolü dış ortamdan veri alma (input / oku) ve dış ortama veri gönderme (output / yaz) adımlarını temsil eder."
  },
  {
    "number": 53,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıda gösterilen altıgen akış şeması sembolü genellikle hangi yapı için kullanılır?",
    "flowchartShape": {
      "shape": "loop",
      "label": "i = 1, 10, 1",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Belirli başlangıç, bitiş ve artış adımı olan sayaçlı döngü (hazırlık / for döngüsü)"
      ],
      [
        "B",
        "Yalnızca programın bitiş noktası"
      ],
      [
        "C",
        "Yazıcıdan rapor dokümanı alma"
      ],
      [
        "D",
        "İki sayının eşit olup olmadığını sınama"
      ],
      [
        "E",
        "Akış şemasını sonraki sayfaya bağlama"
      ]
    ],
    "correctKey": "A",
    "explanation": "Altıgen (döngü / hazırlık) sembolü başlangıç, bitiş ve artış değerleri belirli olan sayaçlı tekrar yapılarında (for döngüsü) kullanılır."
  },
  {
    "number": 54,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıdaki küçük daire (bağlantı) sembolü akış şemasında hangi amaçla kullanılır?",
    "flowchartShape": {
      "shape": "connector",
      "label": "A",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Kâğıt belge çıktısı almak için"
      ],
      [
        "B",
        "Aynı sayfa içinde akış çizgilerini kesmeden birleştirmek veya yönlendirmek için"
      ],
      [
        "C",
        "Kullanıcıdan metin girdisi istemek için"
      ],
      [
        "D",
        "Değişken değerini ekranda göstermek için"
      ],
      [
        "E",
        "Başka bir fonksiyonu çalıştırmak için"
      ]
    ],
    "correctKey": "B",
    "explanation": "Daire (sayfa içi bağlantı / on-page connector) sembolü karmaşık çizgileri önlemek amacıyla aynı sayfadaki iki noktayı harf veya rakamla birbirine bağlar."
  },
  {
    "number": 55,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıdaki beşgen (ev/ok ucu biçimli) sembol akış şemasında ne işe yarar?",
    "flowchartShape": {
      "shape": "offpage-connector",
      "label": "S2",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Döngü sayacını bir artırmak"
      ],
      [
        "B",
        "Aritmetik işlem yapmak"
      ],
      [
        "C",
        "Bir sayfaya sığmayan akış şemasının devamını başka bir sayfaya bağlamak"
      ],
      [
        "D",
        "Algoritmayı koşulsuz olarak durdurmak"
      ],
      [
        "E",
        "Veriyi ekranda görüntülemek"
      ]
    ],
    "correctKey": "C",
    "explanation": "Sayfa dışı bağlantı (off-page connector) sembolü, tek sayfaya sığmayan uzun akış şemalarının farklı sayfadaki devamıyla eşleştirilmesini sağlar."
  },
  {
    "number": 56,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıda iki yanında dikey çizgiler bulunan dikdörtgen sembolü hangi kavramı gösterir?",
    "flowchartShape": {
      "shape": "predefined-process",
      "label": "OrtalamaHesapla()",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Klavyeden tek karakter okuma"
      ],
      [
        "B",
        "Sonsuz döngü oluşturma"
      ],
      [
        "C",
        "Yalnızca basit toplama işlemi"
      ],
      [
        "D",
        "Önceden tanımlanmış işlem / alt program (fonksiyon veya prosedür çağrısı)"
      ],
      [
        "E",
        "Kâğıda belge yazdırma"
      ]
    ],
    "correctKey": "D",
    "explanation": "İki kenarında dikey çizgiler yer alan dikdörtgen, önceden tanımlanmış bir işlemi yani başka yerde ayrıntılandırılmış alt programı (fonksiyon/prosedür) çağırır."
  },
  {
    "number": 57,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Alt kenarı dalgalı olan yukarıdaki akış şeması sembolü neyi temsil eder?",
    "flowchartShape": {
      "shape": "document",
      "label": "Fatura Yazdır",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Karar verme ve dallanma"
      ],
      [
        "B",
        "Değişken tanımlama"
      ],
      [
        "C",
        "Sayfa içi bağlantı noktası"
      ],
      [
        "D",
        "Klavyeden sayı okuma"
      ],
      [
        "E",
        "Belge / yazıcı çıktısı (rapor veya kâğıt doküman üretimi)"
      ]
    ],
    "correctKey": "E",
    "explanation": "Alt kenarı dalgalı dikdörtgen (belge / document) sembolü yazıcıdan alınan rapor, fatura veya doküman çıktısını ifade eder."
  },
  {
    "number": 58,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Sol tarafı sivri, sağ tarafı yuvarlatılmış yukarıdaki akış şeması sembolü ne için kullanılır?",
    "flowchartShape": {
      "shape": "display",
      "label": "Sonuç Göster",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Sonuç veya mesajın ekranda (monitörde) görüntülenmesini göstermek"
      ],
      [
        "B",
        "Algoritmayı başlatmak ve sonlandırmak"
      ],
      [
        "C",
        "Veriyi yazıcıya göndermek"
      ],
      [
        "D",
        "İki sayıyı karşılaştırmak"
      ],
      [
        "E",
        "Alt program çağırmak"
      ]
    ],
    "correctKey": "A",
    "explanation": "Ekran çıktısı (display) sembolü bilginin kullanıcıya monitör/ekran üzerinden gösterildiğini belirtir."
  },
  {
    "number": 59,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Yukarıdaki yönlü ok (akış çizgisi) sembolünün akış şemasındaki temel görevi nedir?",
    "flowchartShape": {
      "shape": "flow-arrow",
      "label": "Akış Yönü",
      "caption": "Akış Şeması Sembolü"
    },
    "options": [
      [
        "A",
        "Değişkenlerin veri tipini belirlemek"
      ],
      [
        "B",
        "Adımlar arasındaki yürütme sırasını ve akış yönünü göstermek"
      ],
      [
        "C",
        "Sadece döngüleri sonlandırmak"
      ],
      [
        "D",
        "Yazıcıdan belge çıktısı almak"
      ],
      [
        "E",
        "Hata mesajlarını gizlemek"
      ]
    ],
    "correctKey": "B",
    "explanation": "Akış çizgileri (yönlü oklar) sembolleri birbirine bağlayarak algoritmanın hangi adımdan hangi adıma ilerlediğini açıkça gösterir."
  },
  {
    "number": 60,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Bir öğrencinin sınav notunun 50 veya üzeri olup olmadığını kontrol ederek \"Geçti\" ya da \"Kaldı\" yoluna yönlendiren adımda hangi sembol kullanılmalıdır?",
    "flowchartShape": {
      "shape": "decision",
      "label": "puan >= 50 ?",
      "caption": "Koşul Senaryosu"
    },
    "options": [
      [
        "A",
        "Elips (Başla / Bitir)"
      ],
      [
        "B",
        "Dikdörtgen (İşlem)"
      ],
      [
        "C",
        "Eşkenar dörtgen (Karar)"
      ],
      [
        "D",
        "Paralelkenar (Giriş / Çıkış)"
      ],
      [
        "E",
        "Küçük daire (Bağlantı)"
      ]
    ],
    "correctKey": "C",
    "explanation": "Koşullu dallanma (if-else) gerektiren tüm adımlar akış şemasında eşkenar dörtgen (karar) sembolüyle gösterilir ve genellikle Evet/Hayır çıkışlarına sahiptir."
  },
  {
    "number": 61,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Aşağıdaki eşleştirmelerden hangisi akış şeması sembolleri açısından YANLIŞTIR?",
    "flowchartShape": {
      "shape": "process",
      "label": "ortalama = (v*0.4)+(f*0.6)",
      "caption": "Sembol–Görev Eşleştirmesi"
    },
    "options": [
      [
        "A",
        "Elips → Başla / Bitir"
      ],
      [
        "B",
        "Dikdörtgen → Hesaplama / Atama işlemi"
      ],
      [
        "C",
        "Eşkenar dörtgen → Koşul / Karar kontrolü"
      ],
      [
        "D",
        "Paralelkenar → Sadece alt program (fonksiyon) çağırma"
      ],
      [
        "E",
        "Altıgen → Sayaçlı döngü / hazırlık"
      ]
    ],
    "correctKey": "D",
    "explanation": "Paralelkenar veri girişi/çıkışı (Giriş/Çıkış) için kullanılır; alt program çağırma sembolü iki yanı çizgili dikdörtgendir (önceden tanımlı işlem)."
  },
  {
    "number": 62,
    "subtopicId": "algo-flowchart",
    "type": "mcq",
    "text": "Kullanıcıdan iki sayı alıp toplamını hesaplayan ve sonucu ekranda gösteren bir algoritmanın akış şemasında sembollerin doğru sırası hangisidir?",
    "flowchartShape": {
      "shape": "terminator",
      "label": "BAŞLA → ... → BİTİR",
      "caption": "Standart Akış Sırası"
    },
    "options": [
      [
        "A",
        "Dikdörtgen → Elips → Paralelkenar → Elips"
      ],
      [
        "B",
        "Elips → Eşkenar dörtgen → Dikdörtgen → Paralelkenar"
      ],
      [
        "C",
        "Paralelkenar → Dikdörtgen → Ekran → Elips"
      ],
      [
        "D",
        "Elips → Dikdörtgen → Paralelkenar → Elips"
      ],
      [
        "E",
        "Elips (Başla) → Paralelkenar (Giriş) → Dikdörtgen (İşlem) → Ekran/Paralelkenar (Çıkış) → Elips (Bitir)"
      ]
    ],
    "correctKey": "E",
    "explanation": "Standart akış: Elips ile başlanır, Paralelkenar ile girdiler okunur, Dikdörtgen ile toplama işlemi yapılır, Ekran/Paralelkenar ile sonuç gösterilir ve Elips ile bitirilir."
  },
  {
    "number": 63,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Programlamada değişkenlerin temel kullanım amacı nedir?",
    "options": [
      [
        "A",
        "Programın çalışma hızını artırmak"
      ],
      [
        "B",
        "Verileri saklamak ve gerektiğinde kullanmak"
      ],
      [
        "C",
        "Programdaki hataları otomatik düzeltmek"
      ],
      [
        "D",
        "Döngülerin çalışmasını engellemek"
      ],
      [
        "E",
        "Programı sonlandırmak"
      ]
    ],
    "correctKey": "B",
    "explanation": "Değişkenler program boyunca verileri bellekte saklamak ve gerektiğinde yeniden kullanmak için tanımlanır."
  },
  {
    "number": 64,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'un dinamik veri tipi özelliği ne anlama gelir?",
    "options": [
      [
        "A",
        "Bütün değişkenlerin tam sayı olması"
      ],
      [
        "B",
        "Değişkenlerin değerlerinin değiştirilememesi"
      ],
      [
        "C",
        "Her değişkenin veri tipinin önceden belirtilmesi"
      ],
      [
        "D",
        "Değişkenin veri tipinin atanan değere göre belirlenmesi"
      ],
      [
        "E",
        "Değişkenlerin yalnızca metin saklayabilmesi"
      ]
    ],
    "correctKey": "D",
    "explanation": "Python'da değişkenin veri tipi önceden bildirilmez; atanan değere göre çalışma zamanında otomatik belirlenir."
  },
  {
    "number": 65,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da tam sayıları temsil etmek için hangi veri tipi kullanılır?",
    "options": [
      [
        "A",
        "int"
      ],
      [
        "B",
        "str"
      ],
      [
        "C",
        "float"
      ],
      [
        "D",
        "bool"
      ],
      [
        "E",
        "list"
      ]
    ],
    "correctKey": "A",
    "explanation": "Tam sayılar Python dilinde int (integer) veri tipiyle temsil edilir."
  },
  {
    "number": 66,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "True ve False değerlerini saklamak için hangi veri tipi kullanılır?",
    "options": [
      [
        "A",
        "float"
      ],
      [
        "B",
        "int"
      ],
      [
        "C",
        "bool"
      ],
      [
        "D",
        "str"
      ],
      [
        "E",
        "tuple"
      ]
    ],
    "correctKey": "C",
    "explanation": "Mantıksal True ve False değerleri bool (boolean) veri tipinde tutulur."
  },
  {
    "number": 67,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da input() fonksiyonu kullanıcıdan aldığı veriyi varsayılan olarak hangi veri tipinde döndürür?",
    "options": [
      [
        "A",
        "int"
      ],
      [
        "B",
        "float"
      ],
      [
        "C",
        "bool"
      ],
      [
        "D",
        "list"
      ],
      [
        "E",
        "str"
      ]
    ],
    "correctKey": "E",
    "explanation": "input() fonksiyonu kullanıcıdan alınan her girdiyi varsayılan olarak metin (str) tipinde döndürür."
  },
  {
    "number": 68,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "print() fonksiyonunun temel görevi nedir?",
    "options": [
      [
        "A",
        "Kullanıcıdan veri almak"
      ],
      [
        "B",
        "Veri tipini değiştirmek"
      ],
      [
        "C",
        "Ekrana çıktı vermek"
      ],
      [
        "D",
        "Değişken oluşturmak"
      ],
      [
        "E",
        "Koşul kontrolü yapmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "print() fonksiyonu parametre olarak verilen değerleri ekrana (standart çıktıya) yazdırır."
  },
  {
    "number": 69,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Bir değişkenin veri tipini öğrenmek için hangi fonksiyon kullanılır?",
    "options": [
      [
        "A",
        "type()"
      ],
      [
        "B",
        "print()"
      ],
      [
        "C",
        "input()"
      ],
      [
        "D",
        "len()"
      ],
      [
        "E",
        "range()"
      ]
    ],
    "correctKey": "A",
    "explanation": "type() fonksiyonu içine verilen değişken veya değerin veri tipini döndürür."
  },
  {
    "number": 70,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da f-string kullanımının temel amacı nedir?",
    "options": [
      [
        "A",
        "Metindeki boşlukları silmek"
      ],
      [
        "B",
        "Metni tam sayıya dönüştürmek"
      ],
      [
        "C",
        "Metnin uzunluğunu hesaplamak"
      ],
      [
        "D",
        "Değişkenlerin değerlerini metin içerisinde kullanmak"
      ],
      [
        "E",
        "Metindeki karakterleri sıralamak"
      ]
    ],
    "correctKey": "D",
    "explanation": "f-string yapısı süslü parantezler ({}) yardımıyla değişken değerlerini ve ifadeleri doğrudan metin içine yerleştirmeyi sağlar."
  },
  {
    "number": 71,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da = operatörü hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Eşitlik kontrolü yapmak"
      ],
      [
        "B",
        "Değişkene değer atamak"
      ],
      [
        "C",
        "Veri tiplerini karşılaştırmak"
      ],
      [
        "D",
        "Bölme işlemi yapmak"
      ],
      [
        "E",
        "Mantıksal işlem yapmak"
      ]
    ],
    "correctKey": "B",
    "explanation": "Tek eşittir (=) atama operatörüdür; sağdaki değeri soldaki değişkene atar."
  },
  {
    "number": 72,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "İki değerin birbirine eşit olup olmadığını kontrol etmek için hangi operatör kullanılır?",
    "options": [
      [
        "A",
        "="
      ],
      [
        "B",
        "!="
      ],
      [
        "C",
        ">="
      ],
      [
        "D",
        "%"
      ],
      [
        "E",
        "=="
      ]
    ],
    "correctKey": "E",
    "explanation": "İki değerin eşitliğini sınamak için == karşılaştırma operatörü kullanılır."
  },
  {
    "number": 73,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Mod alma operatörünün (%) görevi nedir?",
    "options": [
      [
        "A",
        "Bir sayının yüzdesini hesaplamak"
      ],
      [
        "B",
        "İki sayıyı çarpmak"
      ],
      [
        "C",
        "İki sayıyı karşılaştırmak"
      ],
      [
        "D",
        "Bölme işleminin bölümünü bulmak"
      ],
      [
        "E",
        "Bölme işleminden kalan değeri bulmak"
      ]
    ],
    "correctKey": "E",
    "explanation": "Mod (%) operatörü bir bölme işleminden elde edilen kalan değeri verir."
  },
  {
    "number": 74,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da // operatörü hangi işlemi gerçekleştirir?",
    "options": [
      [
        "A",
        "Mod alma"
      ],
      [
        "B",
        "Taban bölmesi (Tam bölme)"
      ],
      [
        "C",
        "Üs alma"
      ],
      [
        "D",
        "Normal bölme"
      ],
      [
        "E",
        "Çarpma"
      ]
    ],
    "correctKey": "B",
    "explanation": "// operatörü bölme işleminin ondalık kısmını atarak tam (taban) bölümü döndürür."
  },
  {
    "number": 75,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "and mantıksal operatörüyle birleştirilen iki koşulun sonucunun True olması için hangi durum gereklidir?",
    "options": [
      [
        "A",
        "En az bir koşulun doğru olması"
      ],
      [
        "B",
        "İki koşulun da yanlış olması"
      ],
      [
        "C",
        "Koşullardan yalnızca birinin doğru olması"
      ],
      [
        "D",
        "İki koşulun da doğru olması"
      ],
      [
        "E",
        "İlk koşulun yanlış olması"
      ]
    ],
    "correctKey": "D",
    "explanation": "and operatörü yalnızca birleştirdiği tüm koşullar True olduğunda True sonucunu üretir."
  },
  {
    "number": 76,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "or mantıksal operatörünün sonucu hangi durumda True olur?",
    "options": [
      [
        "A",
        "Koşullardan en az biri doğru olduğunda"
      ],
      [
        "B",
        "Yalnızca iki koşul da yanlış olduğunda"
      ],
      [
        "C",
        "Yalnızca ilk koşul doğru olduğunda"
      ],
      [
        "D",
        "Yalnızca ikinci koşul doğru olduğunda"
      ],
      [
        "E",
        "İki koşulun veri tipi aynı olduğunda"
      ]
    ],
    "correctKey": "A",
    "explanation": "or operatörü koşullardan en az biri True olduğunda True sonucunu verir."
  },
  {
    "number": 77,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "not operatörünün görevi nedir?",
    "options": [
      [
        "A",
        "İki koşulu birleştirmek"
      ],
      [
        "B",
        "İki sayıyı karşılaştırmak"
      ],
      [
        "C",
        "Mantıksal değeri tersine çevirmek"
      ],
      [
        "D",
        "Değişkenin değerini silmek"
      ],
      [
        "E",
        "Programı durdurmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "not operatörü True değerini False, False değerini ise True yaparak mantıksal sonucu tersine çevirir."
  },
  {
    "number": 78,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "if yapısı hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Bir işlemi sürekli tekrarlamak"
      ],
      [
        "B",
        "Kullanıcıdan veri almak"
      ],
      [
        "C",
        "Bir liste oluşturmak"
      ],
      [
        "D",
        "Belirli bir koşula göre işlem gerçekleştirmek"
      ],
      [
        "E",
        "Değişkenin veri tipini değiştirmek"
      ]
    ],
    "correctKey": "D",
    "explanation": "if karar yapısı belirtilen koşul True olduğunda ilgili kod bloğunun çalışmasını sağlar."
  },
  {
    "number": 79,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "elif ifadesinin kullanım amacı nedir?",
    "options": [
      [
        "A",
        "Döngüden çıkmak"
      ],
      [
        "B",
        "İlk koşulu tekrar çalıştırmak"
      ],
      [
        "C",
        "Önceki koşullar sağlanmadığında alternatif bir koşulu kontrol etmek"
      ],
      [
        "D",
        "Tüm koşulları aynı anda çalıştırmak"
      ],
      [
        "E",
        "Programı baştan başlatmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "elif (else if) ifadesi önceki if veya elif koşulları False olduğunda yeni bir alternatif koşulu kontrol eder."
  },
  {
    "number": 80,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Bir if-elif-else yapısında else bloğu ne zaman çalışır?",
    "options": [
      [
        "A",
        "Önceki koşulların hiçbiri sağlanmadığında"
      ],
      [
        "B",
        "İlk koşul doğru olduğunda"
      ],
      [
        "C",
        "Her durumda"
      ],
      [
        "D",
        "Program başlatıldığında"
      ],
      [
        "E",
        "Bütün koşullar doğru olduğunda"
      ]
    ],
    "correctKey": "A",
    "explanation": "else bloğu kendisinden önceki if ve tüm elif koşulları sağlanmadığında varsayılan dal olarak çalışır."
  },
  {
    "number": 81,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da girintilerin (indentation) önemi nedir?",
    "options": [
      [
        "A",
        "Değişkenlerin veri tipini belirler."
      ],
      [
        "B",
        "Programdaki yorum satırlarını oluşturur."
      ],
      [
        "C",
        "Matematiksel işlemlerin sonucunu değiştirir."
      ],
      [
        "D",
        "Yalnızca kodun görünümünü düzenler."
      ],
      [
        "E",
        "Hangi komutların bir kod bloğuna ait olduğunu belirler."
      ]
    ],
    "correctKey": "E",
    "explanation": "Python'da süslü parantez yerine girintileme (indentation) kullanılır; kod bloklarının sınırlarını girintiler belirler."
  },
  {
    "number": 82,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "match-case yapısının temel kullanım amacı nedir?",
    "options": [
      [
        "A",
        "Bir işlemi belirli sayıda tekrarlamak"
      ],
      [
        "B",
        "Bir değeri farklı durumlarla eşleştirerek uygun işlemi gerçekleştirmek"
      ],
      [
        "C",
        "Bir listenin elemanlarını sıralamak"
      ],
      [
        "D",
        "Kullanıcıdan girdi almak"
      ],
      [
        "E",
        "Bir değişkenin veri tipini öğrenmek"
      ]
    ],
    "correctKey": "B",
    "explanation": "match-case yapısı bir ifadeyi birden fazla olasılıkla (case) eşleştirerek ilgili bloğu çalıştırır."
  },
  {
    "number": 83,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "match-case yapısında case _ hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Diğer durumlarla eşleşme olmadığında varsayılan işlemi gerçekleştirmek"
      ],
      [
        "B",
        "Tüm durumları aynı anda çalıştırmak"
      ],
      [
        "C",
        "Döngü oluşturmak"
      ],
      [
        "D",
        "Değişkenin değerini sıfırlamak"
      ],
      [
        "E",
        "Bir sonraki durumu atlamak"
      ]
    ],
    "correctKey": "A",
    "explanation": "case _ (joker desen) yukarıdaki case dallarından hiçbiri eşleşmediğinde çalışacak varsayılan durumu tanımlar."
  },
  {
    "number": 84,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da kullanılan iki temel döngü yapısı hangileridir?",
    "options": [
      [
        "A",
        "if ve else"
      ],
      [
        "B",
        "break ve continue"
      ],
      [
        "C",
        "match ve case"
      ],
      [
        "D",
        "for ve while"
      ],
      [
        "E",
        "input ve print"
      ]
    ],
    "correctKey": "D",
    "explanation": "Python'daki iki temel döngü yapısı for ve while döngüleridir."
  },
  {
    "number": 85,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "while döngüsünün temel çalışma mantığı nedir?",
    "options": [
      [
        "A",
        "Her zaman bir kez çalışması"
      ],
      [
        "B",
        "Bir listenin elemanlarını silmesi"
      ],
      [
        "C",
        "Belirtilen koşul doğru olduğu sürece tekrarlanması"
      ],
      [
        "D",
        "Yalnızca sayısal verilerle çalışması"
      ],
      [
        "E",
        "Koşul yanlış olduğunda çalışmaya başlaması"
      ]
    ],
    "correctKey": "C",
    "explanation": "while döngüsü başındaki koşul ifadesi True olduğu sürece gövdesindeki kodları tekrarlar."
  },
  {
    "number": 86,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "for döngüsü hangi durumda kullanıma daha uygundur?",
    "options": [
      [
        "A",
        "Bir değişkenin veri tipini değiştirmek gerektiğinde"
      ],
      [
        "B",
        "Bir koşulun sonucu yalnızca bir kez kontrol edileceğinde"
      ],
      [
        "C",
        "Kullanıcıdan tek bir veri alınacağında"
      ],
      [
        "D",
        "Programın sonlandırılması gerektiğinde"
      ],
      [
        "E",
        "Bir koleksiyonun elemanları üzerinde sırasıyla işlem yapılacağında"
      ]
    ],
    "correctKey": "E",
    "explanation": "for döngüsü liste, string veya range() gibi yinelenebilir koleksiyonların elemanları üzerinde sırayla gezmek için en uygun yapıdır."
  },
  {
    "number": 87,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da range() fonksiyonunun temel görevi nedir?",
    "options": [
      [
        "A",
        "Bir metni karakterlerine ayırmak"
      ],
      [
        "B",
        "Belirli bir aralıkta tam sayılar oluşturmak"
      ],
      [
        "C",
        "Bir listenin uzunluğunu bulmak"
      ],
      [
        "D",
        "Koşulun sonucunu tersine çevirmek"
      ],
      [
        "E",
        "Sayıları metne dönüştürmek"
      ]
    ],
    "correctKey": "B",
    "explanation": "range() fonksiyonu belirtilen başlangıç, bitiş ve adım değerlerine göre tam sayı dizisi üretir."
  },
  {
    "number": 88,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "range() fonksiyonunun bitiş değeriyle ilgili hangi ifade doğrudur?",
    "options": [
      [
        "A",
        "Bitiş değeri her zaman dahil edilir."
      ],
      [
        "B",
        "Bitiş değeri oluşturulan sayı dizisine dahil edilmez."
      ],
      [
        "C",
        "Bitiş değeri başlangıç değerine eşit olmak zorundadır."
      ],
      [
        "D",
        "Bitiş değeri yalnızca negatif olabilir."
      ],
      [
        "E",
        "Bitiş değeri döngünün veri tipini belirler."
      ]
    ],
    "correctKey": "B",
    "explanation": "range(baslangic, bitis) fonksiyonunda bitiş (stop) değeri üst sınır olarak kullanılır ve üretilen sayılara dahil edilmez."
  },
  {
    "number": 89,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "break komutunun görevi nedir?",
    "options": [
      [
        "A",
        "Döngüyü baştan başlatmak"
      ],
      [
        "B",
        "Döngünün yalnızca mevcut turunu atlamak"
      ],
      [
        "C",
        "Döngü değişkenini sıfırlamak"
      ],
      [
        "D",
        "Döngünün tekrar sayısını artırmak"
      ],
      [
        "E",
        "İçinde bulunduğu döngüyü sonlandırmak"
      ]
    ],
    "correctKey": "E",
    "explanation": "break komutu çalıştırıldığı anda içinde bulunduğu döngüyü tamamen sonlandırarak döngü dışına çıkar."
  },
  {
    "number": 90,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "continue komutunun görevi nedir?",
    "options": [
      [
        "A",
        "Programı tamamen sonlandırmak"
      ],
      [
        "B",
        "Döngüyü tamamen sonlandırmak"
      ],
      [
        "C",
        "Döngü koşulunu False yapmak"
      ],
      [
        "D",
        "Mevcut turun kalan işlemlerini atlayarak sonraki tura geçmek"
      ],
      [
        "E",
        "Döngü sayacını sıfırlamak"
      ]
    ],
    "correctKey": "D",
    "explanation": "continue komutu döngüyü bitirmez; yalnızca o turdaki kalan satırları atlayıp sonraki yinelemeye geçer."
  },
  {
    "number": 91,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Döngülerde sayaç değişkeni hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Değişkenin veri tipini saklamak"
      ],
      [
        "B",
        "Programın çıktısını gizlemek"
      ],
      [
        "C",
        "Tekrar veya gerçekleşme sayısını takip etmek"
      ],
      [
        "D",
        "Koşulları tamamen kaldırmak"
      ],
      [
        "E",
        "Kullanıcı girdilerini silmek"
      ]
    ],
    "correctKey": "C",
    "explanation": "Sayaç değişkeni döngünün kaç kez döndüğünü veya belirli bir olayın kaç defa gerçekleştiğini saymak için kullanılır."
  },
  {
    "number": 92,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Sonsuz döngü nedir?",
    "options": [
      [
        "A",
        "Sonlanma koşulu gerçekleşmediği için sürekli çalışan döngü"
      ],
      [
        "B",
        "Hiç çalışmayan döngü"
      ],
      [
        "C",
        "Yalnızca bir kez çalışan döngü"
      ],
      [
        "D",
        "İki farklı döngünün art arda kullanılması"
      ],
      [
        "E",
        "Başlangıç değeri sıfır olan döngü"
      ]
    ],
    "correctKey": "A",
    "explanation": "Sonlanma koşulu hiçbir zaman False olmayan (veya break ile çıkılmayan) döngüler sonsuz döngü oluşturur."
  },
  {
    "number": 93,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Koddaki değişkenlerin veri tipleri sırasıyla hangisidir?",
    "codeSnippet": "ogrenciAdi = \"Cemal\"\nvizeNotu = 85\nnotOrtalama = 80.5\ngecmeDurumu = True\n\nprint(type(ogrenciAdi))\nprint(type(vizeNotu))\nprint(type(notOrtalama))\nprint(type(gecmeDurumu))",
    "options": [
      [
        "A",
        "str, int, bool, float"
      ],
      [
        "B",
        "str, int, float, bool"
      ],
      [
        "C",
        "str, int, float, str"
      ],
      [
        "D",
        "str, float, int, bool"
      ],
      [
        "E",
        "int, str, float, bool"
      ]
    ],
    "correctKey": "B",
    "explanation": "\"Cemal\" str, 85 int, 80.5 float ve True bool veri tipindedir."
  },
  {
    "number": 94,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "vizeNotu = 85.0 olarak değiştirilirse type(vizeNotu) hangi veri tipini gösterir?",
    "codeSnippet": "ogrenciAdi = \"Cemal\"\nvizeNotu = 85\nnotOrtalama = 80.5\ngecmeDurumu = True\n\nprint(type(ogrenciAdi))\nprint(type(vizeNotu))\nprint(type(notOrtalama))\nprint(type(gecmeDurumu))",
    "options": [
      [
        "A",
        "bool"
      ],
      [
        "B",
        "float"
      ],
      [
        "C",
        "list"
      ],
      [
        "D",
        "int"
      ],
      [
        "E",
        "str"
      ]
    ],
    "correctKey": "B",
    "explanation": "85.0 ondalık nokta içerdiği için float veri tipinde saklanır."
  },
  {
    "number": 95,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kod çalıştırıldığında öğrenci not ortalaması hangi değerle yazdırılır?",
    "codeSnippet": "ogrenciAdi = \"Cemal\"\nvizeNotu = 85\nnotOrtalama = 80.5\ngecmeDurumu = True\n\nprint(\n    f\"Öğrenci Adı : {ogrenciAdi} \\n\"\n    f\"Öğrenci Vize Notu : {vizeNotu} \\n\"\n    f\"Öğrenci Not Ortalaması : {notOrtalama} \\n\"\n    f\"Öğrenci Geçme Durumu : {gecmeDurumu}\"\n)",
    "options": [
      [
        "A",
        "True"
      ],
      [
        "B",
        "85.0"
      ],
      [
        "C",
        "85"
      ],
      [
        "D",
        "80.5"
      ],
      [
        "E",
        "80"
      ]
    ],
    "correctKey": "D",
    "explanation": "notOrtalama değişkeninin değeri 80.5 olarak tanımlandığından çıktı 80.5 olur."
  },
  {
    "number": 96,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kodda kullanılan \\n ne işe yarar?",
    "codeSnippet": "ogrenciAdi = \"Cemal\"\nvizeNotu = 85\nnotOrtalama = 80.5\ngecmeDurumu = True\n\nprint(\n    f\"Öğrenci Adı : {ogrenciAdi} \\n\"\n    f\"Öğrenci Vize Notu : {vizeNotu} \\n\"\n    f\"Öğrenci Not Ortalaması : {notOrtalama} \\n\"\n    f\"Öğrenci Geçme Durumu : {gecmeDurumu}\"\n)",
    "options": [
      [
        "A",
        "Metni büyük harfe çevirir."
      ],
      [
        "B",
        "Yeni satıra geçilmesini sağlar."
      ],
      [
        "C",
        "Değişkeni tam sayıya dönüştürür."
      ],
      [
        "D",
        "Önceki satırı siler."
      ],
      [
        "E",
        "Bir boşluk karakteri ekler."
      ]
    ],
    "correctKey": "B",
    "explanation": "\\n kaçış karakteri (newline) metin çıktısında yeni satıra geçilmesini sağlar."
  },
  {
    "number": 97,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Yukarıdaki kodda metnin başında kullanılan f harfinin görevi nedir?",
    "codeSnippet": "ogrenciAdi = \"Cemal\"\nvizeNotu = 85\n\nprint(f\"Öğrenci Adı: {ogrenciAdi}, Vize Notu: {vizeNotu}\")",
    "options": [
      [
        "A",
        "Metni büyük harfe dönüştürmek."
      ],
      [
        "B",
        "Değişkenlerin değerlerini metin içerisinde kullanabilmek."
      ],
      [
        "C",
        "Değişkenlerin veri tiplerini değiştirmek."
      ],
      [
        "D",
        "Metin içerisinde boşluk oluşturmak."
      ],
      [
        "E",
        "Metni yeni bir satıra yazdırmak."
      ]
    ],
    "correctKey": "B",
    "explanation": "f-string öneki sayesinde süslü parantez içindeki değişken adları kendi değerleriyle değiştirilir."
  },
  {
    "number": 98,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Yukarıdaki kodda f harfi kaldırılırsa ekrana ne yazdırılır?",
    "codeSnippet": "ogrenciAdi = \"Cemal\"\nvizeNotu = 85\n\nprint(f\"Öğrenci Adı: {ogrenciAdi}, Vize Notu: {vizeNotu}\")",
    "options": [
      [
        "A",
        "Öğrenci Adı: Cemal, Vize Notu: 85"
      ],
      [
        "B",
        "Cemal, 85"
      ],
      [
        "C",
        "SyntaxError"
      ],
      [
        "D",
        "Öğrenci Adı: {ogrenciAdi}, Vize Notu: {vizeNotu}"
      ],
      [
        "E",
        "Öğrenci Adı: ogrenciAdi, Vize Notu: vizeNotu"
      ]
    ],
    "correctKey": "D",
    "explanation": "f öneki olmazsa string normal metin olarak yorumlanır ve süslü parantez içindeki ifadeler aynen yazdırılır."
  },
  {
    "number": 99,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı 20 girerse son print komutunda hangi mesaj yazdırılır?",
    "codeSnippet": "yas_metni = input(\"Yaşın kaç? \")\nprint(\"İlk tür:\", type(yas_metni))\nyas = int(yas_metni)\nprint(\"Dönüşümden sonra:\", type(yas))\nprint(\"Gelecek yıl yaşın:\", yas + 1)",
    "options": [
      [
        "A",
        "Gelecek yıl yaşın: 1"
      ],
      [
        "B",
        "Gelecek yıl yaşın: 21"
      ],
      [
        "C",
        "Gelecek yıl yaşın: 201"
      ],
      [
        "D",
        "Gelecek yıl yaşın: 20"
      ],
      [
        "E",
        "Gelecek yıl yaşın: 19"
      ]
    ],
    "correctKey": "B",
    "explanation": "yas değişkeni int(20) = 20 olur ve yas + 1 ifadesi 21 değerini yazdırır."
  },
  {
    "number": 100,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "int(yas_metni) kullanılmadan doğrudan yas_metni + 1 yazılırsa ne olur?",
    "codeSnippet": "yas_metni = input(\"Yaşın kaç? \")\nprint(\"İlk tür:\", type(yas_metni))\nyas = int(yas_metni)\nprint(\"Dönüşümden sonra:\", type(yas))\nprint(\"Gelecek yıl yaşın:\", yas + 1)",
    "options": [
      [
        "A",
        "TypeError oluşur."
      ],
      [
        "B",
        "20 sonucunu verir."
      ],
      [
        "C",
        "21 sonucunu verir."
      ],
      [
        "D",
        "201 sonucunu verir."
      ],
      [
        "E",
        "Değişken otomatik olarak float olur."
      ]
    ],
    "correctKey": "A",
    "explanation": "Python'da str ile int tipleri + operatörüyle doğrudan toplanamaz; TypeError hatası oluşur."
  },
  {
    "number": 101,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Bu programın çalışması için int() kullanılmasının temel amacı nedir?",
    "codeSnippet": "dogumYili = int(input(\"Doğum Yılını Girin \"))\nyas = 2026 - dogumYili\nprint(\"Yaşınız : \", yas)",
    "options": [
      [
        "A",
        "Metin olarak alınan doğum yılını aritmetik işlem yapılabilen tam sayıya dönüştürmek."
      ],
      [
        "B",
        "Doğum yılını otomatik olarak tahmin etmek."
      ],
      [
        "C",
        "Girdi alımını engellemek."
      ],
      [
        "D",
        "2026 sayısını metne çevirmek."
      ],
      [
        "E",
        "Çıktıyı metne çevirmek."
      ]
    ],
    "correctKey": "A",
    "explanation": "input() metin döndürdüğünden 2026 - dogumYili çıkarma işlemini yapabilmek için int() dönüşümü gerekir."
  },
  {
    "number": 102,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Sırasıyla sayi1 / sayi2, sayi1 // sayi2 ve sayi1 % sayi2 ifadelerinin çıktıları hangisidir?",
    "codeSnippet": "sayi1 = 51\nsayi2 = 10\n\nprint(sayi1 + sayi2)\nprint(sayi1 - sayi2)\nprint(sayi1 * sayi2)\nprint(sayi1 / sayi2)\nprint(sayi1 // sayi2)\nprint(sayi1 % sayi2)",
    "options": [
      [
        "A",
        "5, 5.1, 1"
      ],
      [
        "B",
        "5, 5, 0"
      ],
      [
        "C",
        "5.1, 1, 5"
      ],
      [
        "D",
        "5.1, 5, 1"
      ],
      [
        "E",
        "5.1, 5, 0"
      ]
    ],
    "correctKey": "D",
    "explanation": "51 / 10 = 5.1, 51 // 10 = 5 ve 51 % 10 = 1 olur."
  },
  {
    "number": 103,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Hangisi bölme işleminden kalan değeri verir?",
    "codeSnippet": "sayi1 = 51\nsayi2 = 10\n\nprint(sayi1 + sayi2)\nprint(sayi1 - sayi2)\nprint(sayi1 * sayi2)\nprint(sayi1 / sayi2)\nprint(sayi1 // sayi2)\nprint(sayi1 % sayi2)",
    "options": [
      [
        "A",
        "sayi1 / sayi2"
      ],
      [
        "B",
        "sayi1 % sayi2"
      ],
      [
        "C",
        "sayi1 - sayi2"
      ],
      [
        "D",
        "sayi1 * sayi2"
      ],
      [
        "E",
        "sayi1 // sayi2"
      ]
    ],
    "correctKey": "B",
    "explanation": "Mod (%) operatörü bölme işleminden kalanı döndürür."
  },
  {
    "number": 104,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kodun çıktısı kaçtır?",
    "codeSnippet": "a = 45\nb = 4\nprint(a - 5 * b + (b - 1))",
    "options": [
      [
        "A",
        "25"
      ],
      [
        "B",
        "28"
      ],
      [
        "C",
        "43"
      ],
      [
        "D",
        "163"
      ],
      [
        "E",
        "24"
      ]
    ],
    "correctKey": "B",
    "explanation": "İşlem önceliğine göre: (4 - 1) = 3, 5 * 4 = 20, ardından 45 - 20 + 3 = 28 olur."
  },
  {
    "number": 105,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kod değiştirilmeden çalıştırılırsa üç print komutunun çıktısı sırasıyla nedir?",
    "codeSnippet": "yas = 25\nprint(yas >= 18 and yas <= 65)\nprint(yas < 18 or yas < 65)\nprint(yas < 18 or yas > 65)",
    "options": [
      [
        "A",
        "True, True, False"
      ],
      [
        "B",
        "True, False, False"
      ],
      [
        "C",
        "False, False, True"
      ],
      [
        "D",
        "False, True, False"
      ],
      [
        "E",
        "True, False, True"
      ]
    ],
    "correctKey": "A",
    "explanation": "yas = 25 için: (25>=18 and 25<=65) True, (25<18 or 25<65) True, (25<18 or 25>65) False olur."
  },
  {
    "number": 106,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Yaşı 18 ile 65 arasında (sınırlar hariç) olan kişileri belirlemek için hangisi doğrudur?",
    "codeSnippet": "yas = 25\nprint(yas >= 18 and yas <= 65)\nprint(yas < 18 or yas < 65)\nprint(yas < 18 or yas > 65)",
    "options": [
      [
        "A",
        "yas < 18 and yas > 65"
      ],
      [
        "B",
        "yas <= 18 or yas >= 65"
      ],
      [
        "C",
        "yas < 18 or yas < 65"
      ],
      [
        "D",
        "yas < 18 or yas > 65"
      ],
      [
        "E",
        "yas > 18 and yas < 65"
      ]
    ],
    "correctKey": "E",
    "explanation": "Sınırlar hariç 18 ile 65 arası için hem 18’den büyük hem 65’ten küçük (yas > 18 and yas < 65) olmalıdır."
  },
  {
    "number": 107,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "İki print komutunun çıktısı sırasıyla nedir?",
    "codeSnippet": "yas = 28\nprint(yas >= 18 and yas <= 25 and yas % 2 == 0)\nprint(yas < 18 or yas > 65)",
    "options": [
      [
        "A",
        "28, 28"
      ],
      [
        "B",
        "True, False"
      ],
      [
        "C",
        "False, False"
      ],
      [
        "D",
        "True, True"
      ],
      [
        "E",
        "False, True"
      ]
    ],
    "correctKey": "C",
    "explanation": "yas = 28 için yas <= 25 yanlış olduğundan ilk ifade False; yas < 18 ve yas > 65 de yanlış olduğundan ikinci ifade False olur."
  },
  {
    "number": 108,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "İlk print komutunun True yazdırması için yas değişkeni hangi değeri almalıdır?",
    "codeSnippet": "yas = 28\nprint(yas >= 18 and yas <= 25 and yas % 2 == 0)\nprint(yas < 18 or yas > 65)",
    "options": [
      [
        "A",
        "19"
      ],
      [
        "B",
        "28"
      ],
      [
        "C",
        "25"
      ],
      [
        "D",
        "24"
      ],
      [
        "E",
        "17"
      ]
    ],
    "correctKey": "D",
    "explanation": "18 ile 25 arasında (dahil) ve çift (yas % 2 == 0) olan tek seçenek 24’tür."
  },
  {
    "number": 109,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kodun çıktısı nedir?",
    "codeSnippet": "puan = 40\nif puan >= 60:\n    print(\"Başarılı\")",
    "options": [
      [
        "A",
        "Hiçbir şey yazdırılmaz."
      ],
      [
        "B",
        "Başarılı"
      ],
      [
        "C",
        "40"
      ],
      [
        "D",
        "Başarısız"
      ],
      [
        "E",
        "False"
      ]
    ],
    "correctKey": "A",
    "explanation": "puan = 40 olduğundan 40 >= 60 koşulu False olur ve else bloğu olmadığı için ekrana hiçbir şey yazdırılmaz."
  },
  {
    "number": 110,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "puan = 60 olarak değiştirilirse ekrana Başarılı yazdırılır. (Doğru/Yanlış)",
    "codeSnippet": "puan = 40\nif puan >= 60:\n    print(\"Başarılı\")",
    "options": [
      [
        "A",
        "Doğru"
      ],
      [
        "B",
        "Yanlış"
      ]
    ],
    "correctKey": "A",
    "explanation": "60 >= 60 koşulu True olduğu için ekrana Başarılı yazdırılır."
  },
  {
    "number": 111,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Aşağıdaki koşullardan hangisi mevcut if koşuluyla eşdeğerdir?",
    "codeSnippet": "marketeGitmeDurumu = True\nif marketeGitmeDurumu:\n    print(\"Ekmek Al\")",
    "options": [
      [
        "A",
        "if False:"
      ],
      [
        "B",
        "if marketeGitmeDurumu == False:"
      ],
      [
        "C",
        "if not marketeGitmeDurumu:"
      ],
      [
        "D",
        "if marketeGitmeDurumu == 'True':"
      ],
      [
        "E",
        "if marketeGitmeDurumu == True:"
      ]
    ],
    "correctKey": "E",
    "explanation": "Boolean bir değişkenin if marketeGitmeDurumu: biçiminde yazılması if marketeGitmeDurumu == True: ile eşdeğerdir."
  },
  {
    "number": 112,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "marketeGitmeDurumu = False olarak değiştirilirse yine Ekmek Al yazdırılır. (Doğru/Yanlış)",
    "codeSnippet": "marketeGitmeDurumu = True\nif marketeGitmeDurumu:\n    print(\"Ekmek Al\")",
    "options": [
      [
        "A",
        "Doğru"
      ],
      [
        "B",
        "Yanlış"
      ]
    ],
    "correctKey": "B",
    "explanation": "Değişken False olduğunda if bloğu çalışmaz, dolayısıyla Ekmek Al yazdırılmaz."
  },
  {
    "number": 113,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Puan 60 iken kod ne yazdırır?",
    "codeSnippet": "puan = 60\n\nif puan == 100:\n    print(\"Waaoow\")\n\nif puan >= 50:\n    print(\"Geçti\")\nelse:\n    print(\"Kaldı\")",
    "options": [
      [
        "A",
        "Waaoow"
      ],
      [
        "B",
        "Geçti"
      ],
      [
        "C",
        "Waaoow ve Geçti"
      ],
      [
        "D",
        "Kaldı"
      ],
      [
        "E",
        "Hiçbir çıktı üretmez."
      ]
    ],
    "correctKey": "B",
    "explanation": "60 == 100 False olduğundan ilk if çalışmaz; 60 >= 50 True olduğundan Geçti yazdırılır."
  },
  {
    "number": 114,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Puan 100 olursa programın çıktısı ne olur?",
    "codeSnippet": "puan = 60\n\nif puan == 100:\n    print(\"Waaoow\")\n\nif puan >= 50:\n    print(\"Geçti\")\nelse:\n    print(\"Kaldı\")",
    "options": [
      [
        "A",
        "Hiçbir çıktı oluşmaz."
      ],
      [
        "B",
        "Sadece Waaoow"
      ],
      [
        "C",
        "Sadece Geçti"
      ],
      [
        "D",
        "Sadece Kaldı"
      ],
      [
        "E",
        "Sırasıyla Waaoow ve Geçti"
      ]
    ],
    "correctKey": "E",
    "explanation": "İki bağımsız if bloğu bulunduğu için 100 hem == 100 hem >= 50 koşulunu sağlar; sırasıyla Waaoow ve Geçti yazdırılır."
  },
  {
    "number": 115,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "havaDurumu = 'Karlı' olarak değiştirilirse program ne yazdırır?",
    "codeSnippet": "havaDurumu = \"Yağmurlu\"\nif havaDurumu == \"Yağmurlu\":\n    print(\"Bot Giy\")\nelse:\n    print(\"Spor Ayakkabı Giy\")",
    "options": [
      [
        "A",
        "Bot Giy"
      ],
      [
        "B",
        "Yağmurlu"
      ],
      [
        "C",
        "Spor Ayakkabı Giy"
      ],
      [
        "D",
        "Karlı"
      ],
      [
        "E",
        "Hiçbir çıktı oluşmaz."
      ]
    ],
    "correctKey": "C",
    "explanation": "\"Karlı\" == \"Yağmurlu\" False olduğundan else bloğu çalışır ve Spor Ayakkabı Giy yazdırılır."
  },
  {
    "number": 116,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı Karlı girerse hangi çıktı oluşur?",
    "codeSnippet": "havaDurumu = input(\"Hava Durumu Girin \")\nif havaDurumu == \"Güneşli\":\n    print(\"Sandalet Giy\")\nelif havaDurumu == \"Yağmurlu\":\n    print(\"Waterproof Ayakkabını Giy\")\nelif havaDurumu == \"Karlı\":\n    print(\"Bot Giy\")\nelse:\n    print(\"Spor Ayakkabı Giy\")",
    "options": [
      [
        "A",
        "Sandalet Giy"
      ],
      [
        "B",
        "Hiçbir çıktı oluşmaz."
      ],
      [
        "C",
        "Spor Ayakkabı Giy"
      ],
      [
        "D",
        "Bot Giy"
      ],
      [
        "E",
        "Waterproof Ayakkabını Giy"
      ]
    ],
    "correctKey": "D",
    "explanation": "elif havaDurumu == \"Karlı\": dalı eşleştiği için Bot Giy yazdırılır."
  },
  {
    "number": 117,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı küçük harfle güneş yazarsa hangi çıktı oluşur?",
    "codeSnippet": "havaDurumu = input(\"Hava Durumu Girin \")\nif havaDurumu == \"Güneşli\":\n    print(\"Sandalet Giy\")\nelif havaDurumu == \"Yağmurlu\":\n    print(\"Waterproof Ayakkabını Giy\")\nelif havaDurumu == \"Karlı\":\n    print(\"Bot Giy\")\nelse:\n    print(\"Spor Ayakkabı Giy\")",
    "options": [
      [
        "A",
        "Waterproof Ayakkabını Giy"
      ],
      [
        "B",
        "Spor Ayakkabı Giy"
      ],
      [
        "C",
        "Sandalet Giy"
      ],
      [
        "D",
        "Bot Giy"
      ],
      [
        "E",
        "Hiçbir çıktı oluşmaz."
      ]
    ],
    "correctKey": "B",
    "explanation": "Metin karşılaştırması büyük/küçük harfe ve tam eşleşmeye duyarlıdır; \"güneş\" hiçbir koşula uymadığından else çalışır."
  },
  {
    "number": 118,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı 18 girerse hangi çıktı oluşur?",
    "codeSnippet": "saat = int(input(\"Saat Aralığı Girin \"))\nif saat >= 8 and saat < 12:\n    print(\"Kahvaltı Zamanı\")\nelif saat >= 12 and saat < 15:\n    print(\"Öğle Yemeği Zamanı\")\nelif saat >= 15 and saat < 18:\n    print(\"Akşam Yemeği Zamanı\")\nelse:\n    print(\"Yemek Yeme Zamanı Değil\")",
    "options": [
      [
        "A",
        "Kahvaltı Zamanı"
      ],
      [
        "B",
        "Yemek Yeme Zamanı Değil"
      ],
      [
        "C",
        "Hiçbir çıktı oluşmaz."
      ],
      [
        "D",
        "Akşam Yemeği Zamanı"
      ],
      [
        "E",
        "Öğle Yemeği Zamanı"
      ]
    ],
    "correctKey": "B",
    "explanation": "Akşam yemeği koşulu saat < 18 olduğu için 18 değeri dahil değildir ve else bloğu çalışır."
  },
  {
    "number": 119,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Birinci sayı 12, ikinci sayı 5 ve işlem - olduğunda iki yöntemin çıktısı sırasıyla hangisidir?",
    "codeSnippet": "sayi1 = int(input(\"Birinci Sayıyı Girin \"))\nsayi2 = int(input(\"İkinci Sayıyı Girin \"))\nislem = input(\"İşlemi Giriniz (+ , - , * , /) \")\n\n# Yöntem 1\nmatch islem:\n    case \"+\":\n        print(sayi1 + sayi2)\n    case \"-\":\n        print(sayi1 - sayi2)\n    case \"*\":\n        print(sayi1 * sayi2)\n    case \"/\":\n        print(sayi1 / sayi2)\n    case _:\n        print(\"Geçersiz İşlem\")\n\n# Yöntem 2\nif islem == \"+\":\n    print(sayi1 + sayi2)\nelif islem == \"-\":\n    print(sayi1 - sayi2)\nelif islem == \"*\":\n    print(sayi1 * sayi2)\nelif islem == \"/\":\n    print(sayi1 / sayi2)\nelse:\n    print(\"Geçersiz İşlem\")",
    "options": [
      [
        "A",
        "7 ve 7"
      ],
      [
        "B",
        "12 ve 5"
      ],
      [
        "C",
        "7 ve -7"
      ],
      [
        "D",
        "60 ve 60"
      ],
      [
        "E",
        "17 ve 17"
      ]
    ],
    "correctKey": "A",
    "explanation": "Her iki yöntem de 12 - 5 = 7 işlemini gerçekleştirdiğinden sırasıyla 7 ve 7 yazdırılır."
  },
  {
    "number": 120,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "match-case içindeki case _: ne işe yarar?",
    "codeSnippet": "sayi1 = int(input(\"Birinci Sayıyı Girin \"))\nsayi2 = int(input(\"İkinci Sayıyı Girin \"))\nislem = input(\"İşlemi Giriniz (+ , - , * , /) \")\n\n# Yöntem 1\nmatch islem:\n    case \"+\":\n        print(sayi1 + sayi2)\n    case \"-\":\n        print(sayi1 - sayi2)\n    case \"*\":\n        print(sayi1 * sayi2)\n    case \"/\":\n        print(sayi1 / sayi2)\n    case _:\n        print(\"Geçersiz İşlem\")\n\n# Yöntem 2\nif islem == \"+\":\n    print(sayi1 + sayi2)\nelif islem == \"-\":\n    print(sayi1 - sayi2)\nelif islem == \"*\":\n    print(sayi1 * sayi2)\nelif islem == \"/\":\n    print(sayi1 / sayi2)\nelse:\n    print(\"Geçersiz İşlem\")",
    "options": [
      [
        "A",
        "İkinci sayıyı sıfıra eşitler."
      ],
      [
        "B",
        "Döngüyü durdurur."
      ],
      [
        "C",
        "Hiçbir önceki case eşleşmezse çalışır."
      ],
      [
        "D",
        "Yalnızca toplama işleminde çalışır."
      ],
      [
        "E",
        "Her durumda çalışır."
      ]
    ],
    "correctKey": "C",
    "explanation": "case _: if-elif-else yapısındaki else bloğu gibi, hiçbir önceki durum eşleşmediğinde çalışır."
  },
  {
    "number": 121,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Yukarıdaki case satırlarında kullanılan | işareti burada hangi anlama gelir?",
    "codeSnippet": "girilenGun = input(\"Gün Giriniz \")\nmatch girilenGun:\n    case \"Cumartesi\" | \"Pazar\":\n        print(\"Hafta sonu\")\n    case \"Pazartesi\" | \"Salı\" | \"Çarşamba\" | \"Perşembe\" | \"Cuma\":\n        print(\"Hafta içi\")\n    case _:\n        print(\"Bilinmeyen gün\")",
    "options": [
      [
        "A",
        "Belirtilen değerlerden herhangi biri eşleşebilir."
      ],
      [
        "B",
        "Program sonlanır."
      ],
      [
        "C",
        "Girdi tam sayıya dönüştürülür."
      ],
      [
        "D",
        "İki metin birleştirilir."
      ],
      [
        "E",
        "İki değerin aynı anda girilmesi gerekir."
      ]
    ],
    "correctKey": "A",
    "explanation": "match-case desenlerinde | (veya) işareti birden fazla olası değeri aynı case bloğunda eşleştirir."
  },
  {
    "number": 122,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı 6 girerse gunAdi değişkeninin değeri ve ekrana yazdırılan mesaj sırasıyla hangisidir?",
    "codeSnippet": "girilenGun = int(input(\"Gün Giriniz \"))\nmatch girilenGun:\n    case 1:\n        gunAdi = \"Pazartesi\"\n    case 2:\n        gunAdi = \"Salı\"\n    case 3:\n        gunAdi = \"Çarşamba\"\n    case 4:\n        gunAdi = \"Perşembe\"\n    case 5:\n        gunAdi = \"Cuma\"\n    case 6:\n        gunAdi = \"Cumartesi\"\n    case 7:\n        gunAdi = \"Pazar\"\n    case _:\n        gunAdi = \"Bilinmeyen Gün\"\n\nmatch gunAdi:\n    case \"Cumartesi\" | \"Pazar\":\n        print(\"Hafta Sonu\")\n    case \"Pazartesi\" | \"Salı\" | \"Çarşamba\" | \"Perşembe\" | \"Cuma\":\n        print(\"Hafta İçi\")",
    "options": [
      [
        "A",
        "Pazar / Hafta Sonu"
      ],
      [
        "B",
        "Cumartesi / Hafta Sonu"
      ],
      [
        "C",
        "Cumartesi / Hafta İçi"
      ],
      [
        "D",
        "6 / Bilinmeyen Gün"
      ],
      [
        "E",
        "Cuma / Hafta İçi"
      ]
    ],
    "correctKey": "B",
    "explanation": "case 6 ile gunAdi = \"Cumartesi\" olur, ikinci match bloğunda \"Hafta Sonu\" yazdırılır."
  },
  {
    "number": 123,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "A, B, C ve D döngüleri sırasıyla kaç kez çalışır?",
    "codeSnippet": "# A\nfor i in range(3):\n    print(i)\n\n# B\nfor i in range(1, 5):\n    print(i)\n\n# C\nfor sayi in range(6):\n    print(sayi)\n\n# D\nfor sayi in range(1, 6):\n    print(sayi)",
    "options": [
      [
        "A",
        "3, 5, 5, 6"
      ],
      [
        "B",
        "2, 4, 5, 5"
      ],
      [
        "C",
        "3, 4, 6, 5"
      ],
      [
        "D",
        "3, 5, 6, 6"
      ],
      [
        "E",
        "4, 4, 7, 5"
      ]
    ],
    "correctKey": "C",
    "explanation": "range(3)→3 kez (0,1,2), range(1,5)→4 kez (1..4), range(6)→6 kez (0..5), range(1,6)→5 kez (1..5)."
  },
  {
    "number": 124,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "1, 2, 3, 4, 5 sayılarını yazdıran range ifadesi hangisidir?",
    "codeSnippet": "# A\nfor i in range(3):\n    print(i)\n\n# B\nfor i in range(1, 5):\n    print(i)\n\n# C\nfor sayi in range(6):\n    print(sayi)\n\n# D\nfor sayi in range(1, 6):\n    print(sayi)",
    "options": [
      [
        "A",
        "range(1, 6)"
      ],
      [
        "B",
        "range(1, 5)"
      ],
      [
        "C",
        "range(2, 6)"
      ],
      [
        "D",
        "range(5)"
      ],
      [
        "E",
        "range(0, 6)"
      ]
    ],
    "correctKey": "A",
    "explanation": "range(1, 6) ifadesi 1’den başlayıp 6 hariç 1, 2, 3, 4, 5 sayılarını üretir."
  },
  {
    "number": 125,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "A ve C döngülerinde yazdırılan son sayılar sırasıyla hangisidir?",
    "codeSnippet": "# A\nfor i in range(1, 13, 3):\n    print(i)\n\n# B\nfor sayi in range(1, 30, 3):\n    print(sayi)\n\n# C\nfor i in range(10, 55, 5):\n    print(i)\n\n# D\nfor sayi in range(1, 7, 2):\n    print(sayi)",
    "options": [
      [
        "A",
        "13 ve 50"
      ],
      [
        "B",
        "10 ve 55"
      ],
      [
        "C",
        "12 ve 50"
      ],
      [
        "D",
        "10 ve 50"
      ],
      [
        "E",
        "13 ve 55"
      ]
    ],
    "correctKey": "D",
    "explanation": "A: 1, 4, 7, 10 (13 hariç) → son 10; C: 10, 15, ..., 50 (55 hariç) → son 50."
  },
  {
    "number": 126,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "D döngüsünün çıktıları hangisidir?",
    "codeSnippet": "# A\nfor i in range(1, 13, 3):\n    print(i)\n\n# B\nfor sayi in range(1, 30, 3):\n    print(sayi)\n\n# C\nfor i in range(10, 55, 5):\n    print(i)\n\n# D\nfor sayi in range(1, 7, 2):\n    print(sayi)",
    "options": [
      [
        "A",
        "2, 4, 6"
      ],
      [
        "B",
        "1, 3, 5, 7"
      ],
      [
        "C",
        "1, 2, 3, 4, 5, 6"
      ],
      [
        "D",
        "1, 3, 5"
      ],
      [
        "E",
        "0, 2, 4, 6"
      ]
    ],
    "correctKey": "D",
    "explanation": "range(1, 7, 2) ifadesi 1’den başlayıp 2’şer artarak 7’den küçük sayıları üretir: 1, 3, 5."
  },
  {
    "number": 127,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "A döngüsünde yazdırılan son sayı kaçtır?",
    "codeSnippet": "# A\nfor i in range(50, 10, -5):\n    print(i)\n\n# B\nfor sayi in range(50, 0, -2):\n    print(sayi)\n\n# C\nfor sayi in range(6, 1, -2):\n    print(sayi)\n\n# D\nfor i in range(30, 0, -3):\n    print(i)",
    "options": [
      [
        "A",
        "15"
      ],
      [
        "B",
        "50"
      ],
      [
        "C",
        "10"
      ],
      [
        "D",
        "20"
      ],
      [
        "E",
        "5"
      ]
    ],
    "correctKey": "A",
    "explanation": "range(50, 10, -5) dizisi 50, 45, 40, 35, 30, 25, 20, 15 üretir (bitiş değeri 10 dahil değildir)."
  },
  {
    "number": 128,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "C döngüsü hangi sayıları yazdırır?",
    "codeSnippet": "# A\nfor i in range(50, 10, -5):\n    print(i)\n\n# B\nfor sayi in range(50, 0, -2):\n    print(sayi)\n\n# C\nfor sayi in range(6, 1, -2):\n    print(sayi)\n\n# D\nfor i in range(30, 0, -3):\n    print(i)",
    "options": [
      [
        "A",
        "6, 4, 2"
      ],
      [
        "B",
        "6, 5, 4, 3, 2"
      ],
      [
        "C",
        "1, 3, 5"
      ],
      [
        "D",
        "6, 4"
      ],
      [
        "E",
        "6, 4, 2, 0"
      ]
    ],
    "correctKey": "A",
    "explanation": "range(6, 1, -2) ifadesi 6’dan geriye 2’şer azalarak 1’den büyük sayıları üretir: 6, 4, 2."
  },
  {
    "number": 129,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "BOM mesajının yazdırılma koşulu hangisidir?",
    "codeSnippet": "for i in range(1, 101):\n    if i % 3 == 0:\n        print(\"BOM\")\n    else:\n        print(i)",
    "options": [
      [
        "A",
        "Sayı 3'e tam bölünüyorsa."
      ],
      [
        "B",
        "Sayı 3'ten küçükse."
      ],
      [
        "C",
        "Sayı çift ise."
      ],
      [
        "D",
        "Sayı 100'e eşitse."
      ],
      [
        "E",
        "Sayı tek ise."
      ]
    ],
    "correctKey": "A",
    "explanation": "if i % 3 == 0: koşulu sayının 3’e bölümünden kalanın 0 olmasını yani 3’e tam bölünmesini kontrol eder."
  },
  {
    "number": 130,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "i değeri 5 olduğunda ne olur?",
    "codeSnippet": "for i in range(1, 100):\n    if i % 5 == 0:\n        print(\"Bom\")\n        continue\n    print(i)",
    "options": [
      [
        "A",
        "Yalnızca 5 yazdırılır."
      ],
      [
        "B",
        "Döngü tamamen sona erer."
      ],
      [
        "C",
        "i değeri 0 olur."
      ],
      [
        "D",
        "Bom yazdırılır ve 5 yazdırılmadan bir sonraki tura geçilir."
      ],
      [
        "E",
        "Bom yazdırılır, ardından 5 de yazdırılır."
      ]
    ],
    "correctKey": "D",
    "explanation": "5 % 5 == 0 olduğundan \"Bom\" yazdırılır ve continue nedeniyle print(i) atlanarak sonraki tura geçilir."
  },
  {
    "number": 131,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "continue kaldırılırsa i = 10 olan turda ekrana neler yazdırılır?",
    "codeSnippet": "for i in range(1, 100):\n    if i % 5 == 0:\n        print(\"Bom\")\n        continue\n    print(i)",
    "options": [
      [
        "A",
        "Sırasıyla Bom ve 10"
      ],
      [
        "B",
        "Yalnızca 10"
      ],
      [
        "C",
        "Sırasıyla 10 ve Bom"
      ],
      [
        "D",
        "Hiçbir şey yazdırılmaz."
      ],
      [
        "E",
        "Yalnızca Bom"
      ]
    ],
    "correctKey": "A",
    "explanation": "continue kaldırıldığında if içindeki print(\"Bom\") çalıştıktan sonra alttaki print(i) de çalışır ve 10 yazdırılır."
  },
  {
    "number": 132,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Bu döngü hangi durumda sona erer?",
    "codeSnippet": "sistemSifre = \"admin123\"\ngirilenSifre = \"\"\nwhile girilenSifre != sistemSifre:\n    girilenSifre = input(\"Şifre Girin \")",
    "options": [
      [
        "A",
        "Girilen şifre sistem şifresiyle eşleştiğinde."
      ],
      [
        "B",
        "Beş giriş yapıldığında."
      ],
      [
        "C",
        "İlk giriş yapıldığında."
      ],
      [
        "D",
        "Üç yanlış giriş yapıldığında."
      ],
      [
        "E",
        "Girilen şifre boş olmadığında."
      ]
    ],
    "correctKey": "A",
    "explanation": "while girilenSifre != sistemSifre koşulu, girilen şifre \"admin123\" ile eşleştiğinde False olur ve döngü biter."
  },
  {
    "number": 133,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Program hangi durumda döngüden çıkar?",
    "codeSnippet": "isim = \"ahmet\"\ngirilenIsim = \"\"\nhak = 3\n\nwhile girilenIsim != isim and hak > 0:\n    girilenIsim = input(\"İsim Giriniz \")\n    hak -= 1\n    if girilenIsim == isim:\n        break",
    "options": [
      [
        "A",
        "Doğru isim girildiğinde veya hak bittiğinde."
      ],
      [
        "B",
        "Yalnızca hak 0 olduğunda."
      ],
      [
        "C",
        "İlk yanlış isim girildiğinde."
      ],
      [
        "D",
        "Hiçbir zaman."
      ],
      [
        "E",
        "Yalnızca doğru isim girildiğinde."
      ]
    ],
    "correctKey": "A",
    "explanation": "Doğru isim girildiğinde break ile, 3 hatalı girişte ise hak == 0 olduğunda while koşulu False olarak döngü biter."
  },
  {
    "number": 134,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı ilk denemede doğru şifreyi girerse döngü kaç kez çalışır ve kalan hak kaçtır?",
    "codeSnippet": "sistemSifre = \"admin123\"\ngirilenSifre = \"\"\nhak = 3\n\nwhile girilenSifre != sistemSifre:\n    girilenSifre = input(\"Şifre Girin \")\n    hak -= 1\n    if hak == 0:\n        break",
    "options": [
      [
        "A",
        "1 kez, 2 hak"
      ],
      [
        "B",
        "0 kez, 3 hak"
      ],
      [
        "C",
        "3 kez, 0 hak"
      ],
      [
        "D",
        "1 kez, 3 hak"
      ],
      [
        "E",
        "2 kez, 1 hak"
      ]
    ],
    "correctKey": "A",
    "explanation": "Döngü 1 kez çalışır, hak -= 1 ile 2 olur ve sonraki koşul kontrolünde girilenSifre == sistemSifre olduğu için sonlanır."
  },
  {
    "number": 135,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Üç girişin tamamı hatalıysa hangi ifade doğrudur?",
    "codeSnippet": "sistemSifre = \"admin123\"\ngirilenSifre = \"\"\nhak = 3\n\nwhile girilenSifre != sistemSifre:\n    girilenSifre = input(\"Şifre Girin \")\n    hak -= 1\n    if hak == 0:\n        break",
    "options": [
      [
        "A",
        "Sistem şifresi değişir."
      ],
      [
        "B",
        "Döngü durmadan çalışır."
      ],
      [
        "C",
        "hak 0 olur ve döngü break ile sonlanır."
      ],
      [
        "D",
        "hak 3 olur."
      ],
      [
        "E",
        "Dördüncü kez şifre istenir."
      ]
    ],
    "correctKey": "C",
    "explanation": "Her hatalı girişte hak 1 azalır; 3. girişte hak == 0 olur ve if hak == 0: break ile döngüden çıkılır."
  },
  {
    "number": 136,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "İlk denemede yanlış, ikinci denemede doğru şifre girilirse hangi mesajlar sırasıyla yazdırılır?",
    "codeSnippet": "sifre = \"admin123\"\nfor hak in range(3):\n    girilenSifre = input(\"Şifre Girin \")\n    if girilenSifre == sifre:\n        print(\"Şifre Doğru\")\n        break\n    else:\n        print(\"Şifre Yanlış\")",
    "options": [
      [
        "A",
        "Yalnızca Şifre Doğru"
      ],
      [
        "B",
        "Şifre Yanlış / Şifre Yanlış / Şifre Doğru"
      ],
      [
        "C",
        "Şifre Yanlış / Şifre Doğru"
      ],
      [
        "D",
        "Yalnızca Şifre Yanlış"
      ],
      [
        "E",
        "Şifre Doğru / Şifre Yanlış"
      ]
    ],
    "correctKey": "C",
    "explanation": "İlk turda else dalı \"Şifre Yanlış\", ikinci turda if dalı \"Şifre Doğru\" yazdırır ve break ile döngü biter."
  },
  {
    "number": 137,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Doğru şifre girildiğinde break kullanılmasının amacı nedir?",
    "codeSnippet": "sifre = \"admin123\"\nfor hak in range(3):\n    girilenSifre = input(\"Şifre Girin \")\n    if girilenSifre == sifre:\n        print(\"Şifre Doğru\")\n        break\n    else:\n        print(\"Şifre Yanlış\")",
    "options": [
      [
        "A",
        "Karşılaştırmayı tersine çevirmek."
      ],
      [
        "B",
        "Giriş sayacını sıfırlamak."
      ],
      [
        "C",
        "Her zaman üç kez şifre istemek."
      ],
      [
        "D",
        "Tüm programı kapatmak."
      ],
      [
        "E",
        "Kalan denemeleri yapmadan döngüden çıkmak."
      ]
    ],
    "correctKey": "E",
    "explanation": "Doğru şifre bulunduğunda kalan hakları tüketmemek için break ile for döngüsü hemen sonlandırılır."
  },
  {
    "number": 138,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Üç girişin tamamı yanlış olduğunda girisDurumu değişkeninin son değeri ve son mesaj hangisidir?",
    "codeSnippet": "isim = \"ahmet\"\ngirilenIsim = \"\"\ngirisDurumu = False\n\nfor hak in range(3):\n    girilenIsim = input(\"İsim Giriniz \")\n    if girilenIsim == isim:\n        girisDurumu = True\n        break\n    else:\n        print(\"Hatalı Giriş\")\n\nif girisDurumu == True:\n    print(\"Giriş Başarılı\")\nelse:\n    print(\"Giriş Başarısız\")",
    "options": [
      [
        "A",
        "False / Giriş Başarılı"
      ],
      [
        "B",
        "True / Giriş Başarısız"
      ],
      [
        "C",
        "False / Giriş Başarısız"
      ],
      [
        "D",
        "0 / Hatalı Giriş"
      ],
      [
        "E",
        "True / Giriş Başarılı"
      ]
    ],
    "correctKey": "C",
    "explanation": "Doğru giriş olmadığı için girisDurumu False kalır ve döngü sonrasındaki else bloğu \"Giriş Başarısız\" yazdırır."
  },
  {
    "number": 139,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "girisDurumu değişkeninin görevi nedir?",
    "codeSnippet": "isim = \"ahmet\"\ngirilenIsim = \"\"\ngirisDurumu = False\n\nfor hak in range(3):\n    girilenIsim = input(\"İsim Giriniz \")\n    if girilenIsim == isim:\n        girisDurumu = True\n        break\n    else:\n        print(\"Hatalı Giriş\")\n\nif girisDurumu == True:\n    print(\"Giriş Başarılı\")\nelse:\n    print(\"Giriş Başarısız\")",
    "options": [
      [
        "A",
        "Başarılı giriş yapılıp yapılmadığını döngü dışında da kontrol etmek."
      ],
      [
        "B",
        "Girilen ismi saklamak."
      ],
      [
        "C",
        "Döngünün başlangıç değerini belirlemek."
      ],
      [
        "D",
        "Her denemede hakkı azaltmak."
      ],
      [
        "E",
        "İsmi tam sayıya çevirmek."
      ]
    ],
    "correctKey": "A",
    "explanation": "girisDurumu bir bayrak (flag) değişkenidir; döngü tamamlandıktan sonra girişin başarılı olup olmadığını kontrol etmek için kullanılır."
  },
  {
    "number": 140,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Aşağıdaki değişikliklerden hangisi aynı bloke kontrolünü sağlar?",
    "codeSnippet": "sistemSifre = \"3434\"\neslesmeDurumu = False\n\nfor tur in range(3):\n    girilenSifre = input(\"Şifre Girin \")\n    if girilenSifre == sistemSifre:\n        print(\"Giriş Başarılı\")\n        eslesmeDurumu = True\n        break\n    else:\n        print(\"Hatalı Giriş\")\n\nif eslesmeDurumu == False:\n    print(\"Pin Kodu Bloke Oldu\")",
    "options": [
      [
        "A",
        "if tur == 0:"
      ],
      [
        "B",
        "if eslesmeDurumu == True:"
      ],
      [
        "C",
        "if sistemSifre == False:"
      ],
      [
        "D",
        "if not eslesmeDurumu:"
      ],
      [
        "E",
        "if eslesmeDurumu:"
      ]
    ],
    "correctKey": "D",
    "explanation": "if eslesmeDurumu == False: ifadesi mantıksal olarak if not eslesmeDurumu: ile tamamen eşdeğerdir."
  },
  {
    "number": 141,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı ikinci denemede doğru PIN kodunu girerse Pin Kodu Bloke Oldu mesajı yazdırılmaz. (Doğru/Yanlış)",
    "codeSnippet": "sistemSifre = \"3434\"\neslesmeDurumu = False\n\nfor tur in range(3):\n    girilenSifre = input(\"Şifre Girin \")\n    if girilenSifre == sistemSifre:\n        print(\"Giriş Başarılı\")\n        eslesmeDurumu = True\n        break\n    else:\n        print(\"Hatalı Giriş\")\n\nif eslesmeDurumu == False:\n    print(\"Pin Kodu Bloke Oldu\")",
    "options": [
      [
        "A",
        "Doğru"
      ],
      [
        "B",
        "Yanlış"
      ]
    ],
    "correctKey": "A",
    "explanation": "Doğru PIN girildiğinde eslesmeDurumu True yapılır ve break ile çıkılır; dolayısıyla bloke mesajı yazdırılmaz."
  },
  {
    "number": 142,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "İlk print komutunun çıktısı nedir?",
    "codeSnippet": "ogrenciler = [\"Ece\", \"Gökçe\", \"Şirin\"]\nprint(ogrenciler[1])\nprint(ogrenciler[2])",
    "options": [
      [
        "A",
        "Ece"
      ],
      [
        "B",
        "Gökçe"
      ],
      [
        "C",
        "1"
      ],
      [
        "D",
        "Şirin"
      ],
      [
        "E",
        "IndexError"
      ]
    ],
    "correctKey": "B",
    "explanation": "Liste indeksleri 0’dan başlar: ogrenciler[0] = \"Ece\", ogrenciler[1] = \"Gökçe\" olur."
  },
  {
    "number": 143,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "A döngüsünün sonucunda ekrana ne yazılır?",
    "codeSnippet": "ogrenciler = [\"Yiğit\", \"Kaan\", \"Ömür\"]\n\n# A\nfor i in ogrenciler:\n    print(i)\n\n# B\nfor i in range(len(ogrenciler)):\n    print(ogrenciler[i])",
    "options": [
      [
        "A",
        "Yiğit ve 0"
      ],
      [
        "B",
        "Yiğit ve Yiğit"
      ],
      [
        "C",
        "Kaan Ömür"
      ],
      [
        "D",
        "1 ve Yiğit"
      ],
      [
        "E",
        "Yiğit Kaan Ömür"
      ]
    ],
    "correctKey": "E",
    "explanation": "for i in ogrenciler: döngüsü listenin tüm elemanlarını sırasıyla (Yiğit, Kaan, Ömür) yazdırır."
  },
  {
    "number": 144,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kod çalıştırıldığında hangi çıktı oluşur?",
    "codeSnippet": "ogrenciler = [\"Yiğit\", \"Kaan\", \"Ömür\"]\n\nfor i in range(3):\n    print(ogrenciler[2])",
    "options": [
      [
        "A",
        "Ömür üç kez"
      ],
      [
        "B",
        "IndexError"
      ],
      [
        "C",
        "Kaan üç kez"
      ],
      [
        "D",
        "2 üç kez"
      ],
      [
        "E",
        "Yiğit, Kaan, Ömür"
      ]
    ],
    "correctKey": "A",
    "explanation": "Döngü 3 kez çalışır ve her turda sabit olarak ogrenciler[2] yani \"Ömür\" yazdırılır."
  },
  {
    "number": 145,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Tüm liste elemanlarının sırasıyla yazdırılması için print satırı nasıl değiştirilmelidir?",
    "codeSnippet": "ogrenciler = [\"Yiğit\", \"Kaan\", \"Ömür\"]\n\nfor i in range(3):\n    print(ogrenciler[2])",
    "options": [
      [
        "A",
        "print(ogrenciler[i])"
      ],
      [
        "B",
        "print(ogrenciler[0])"
      ],
      [
        "C",
        "print(len(ogrenciler))"
      ],
      [
        "D",
        "print(i)"
      ],
      [
        "E",
        "print(ogrenciler[3])"
      ]
    ],
    "correctKey": "A",
    "explanation": "Sabit 2 yerine döngü değişkeni i kullanılarak print(ogrenciler[i]) yazılırsa tüm elemanlar sırayla yazdırılır."
  },
  {
    "number": 146,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "İlk for döngüsünde hangi öğrenci ekrana yazdırılmaz?",
    "codeSnippet": "ogrenciler = [\"Yağmur\", \"Mert\", \"Samet\", \"İrem\"]\n\nprint(ogrenciler[2])\n\nfor i in range(3):\n    print(ogrenciler[i])\n\nelemanSayisi = len(ogrenciler)\nfor i in range(elemanSayisi):\n    print(ogrenciler[i])",
    "options": [
      [
        "A",
        "İrem"
      ],
      [
        "B",
        "Yağmur"
      ],
      [
        "C",
        "Mert"
      ],
      [
        "D",
        "Hepsi yazdırılır."
      ],
      [
        "E",
        "Samet"
      ]
    ],
    "correctKey": "A",
    "explanation": "range(3) yalnızca 0, 1, 2 indekslerini üretir; 3. indeksteki \"İrem\" ilk for döngüsünde yazdırılmaz."
  },
  {
    "number": 147,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Beş elemanlı ogrenciler = ['Yiğit', 'Kaan', 'Ömür', 'Semih', 'Muhammet'] listesinde print(ogrenciler[5]) çalıştırılırsa ne olur?",
    "options": [
      [
        "A",
        "Muhammet yazdırılır."
      ],
      [
        "B",
        "Boş satır yazdırılır."
      ],
      [
        "C",
        "Semih yazdırılır."
      ],
      [
        "D",
        "5 yazdırılır."
      ],
      [
        "E",
        "IndexError oluşur."
      ]
    ],
    "correctKey": "E",
    "explanation": "5 elemanlı bir listenin geçerli indeksleri 0..4 aralığındadır; 5. indekse erişmek IndexError verir."
  },
  {
    "number": 148,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Bu döngünün ilk ve son i değerleri nelerdir?",
    "codeSnippet": "isim = \"hazal\"\nfor i in range(len(isim)):\n    print(isim[i])",
    "options": [
      [
        "A",
        "h ve l"
      ],
      [
        "B",
        "1 ve 5"
      ],
      [
        "C",
        "1 ve 4"
      ],
      [
        "D",
        "0 ve 4"
      ],
      [
        "E",
        "0 ve 5"
      ]
    ],
    "correctKey": "D",
    "explanation": "len(\"hazal\") = 5 olduğundan range(5) 0, 1, 2, 3, 4 değerlerini üretir; ilk değer 0, son değer 4’tür."
  },
  {
    "number": 149,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "len(isim) ve isim[2] ifadelerinin değerleri sırasıyla nedir?",
    "codeSnippet": "isim = \"hazal\"\nfor i in range(len(isim)):\n    print(isim[i])",
    "options": [
      [
        "A",
        "5 ve 'a'"
      ],
      [
        "B",
        "4 ve 'z'"
      ],
      [
        "C",
        "5 ve 'z'"
      ],
      [
        "D",
        "4 ve 'a'"
      ],
      [
        "E",
        "6 ve 'l'"
      ]
    ],
    "correctKey": "C",
    "explanation": "\"hazal\" metninin uzunluğu 5’tir ve 0-tabanlı indekslemede isim[2] karakteri 'z' harfidir."
  },
  {
    "number": 150,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kullanıcı Hazal Hoca girerse, her satırda bir karakter olacak şekilde hangi karakterler yazdırılır?",
    "codeSnippet": "metin = input(\"Bir Metin Girin \")\nfor i in range(len(metin)):\n    if metin[i] == \" \":\n        break\n    print(metin[i])",
    "options": [
      [
        "A",
        "H, a, z, a, l, H, o, c, a"
      ],
      [
        "B",
        "H, a, z, a"
      ],
      [
        "C",
        "H, a, z, a, l"
      ],
      [
        "D",
        "H, o, c, a"
      ],
      [
        "E",
        "Boşluk karakteri"
      ]
    ],
    "correctKey": "C",
    "explanation": "İlk boşluk karakterine gelindiğinde break döngüyü sonlandırır; dolayısıyla sadece H, a, z, a, l yazdırılır."
  },
  {
    "number": 151,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Kodun çalışma amacı hangisidir?",
    "codeSnippet": "metin = input(\"Bir Metin Girin \")\nfor i in range(len(metin)):\n    if metin[i] == \" \":\n        break\n    print(metin[i])",
    "options": [
      [
        "A",
        "Metnin son kelimesini yazdırmak."
      ],
      [
        "B",
        "Metnin tamamını büyük harfe çevirmek."
      ],
      [
        "C",
        "Yalnızca boşlukları yazdırmak."
      ],
      [
        "D",
        "İlk boşluğa kadar karakterleri yazdırmak."
      ],
      [
        "E",
        "Metindeki boşlukları saymak."
      ]
    ],
    "correctKey": "D",
    "explanation": "Boşluk görüldüğünde break çalıştığı için program yalnızca ilk boşluğa kadar olan karakterleri yazdırır."
  },
  {
    "number": 152,
    "subtopicId": "algo-final-uygulama",
    "type": "mcq",
    "text": "Aşağıdaki ifadelerden hangisi yanlıştır?",
    "codeSnippet": "boslukSayisi = 0\nmetin = input(\"Bir Metin Girin \")\n\nfor i in range(len(metin)):\n    if metin[i] == \" \":\n        boslukSayisi += 1\n\nprint(f\"Bu metinde {boslukSayisi} adet boşluk vardır\")",
    "options": [
      [
        "A",
        "Sayaç başlangıçta 0'dır."
      ],
      [
        "B",
        "Her boşluk bulunduğunda sayaç 1 artar."
      ],
      [
        "C",
        "Sonuç döngü bittikten sonra yazdırılır."
      ],
      [
        "D",
        "Metnin her karakteri kontrol edilir."
      ],
      [
        "E",
        "İlk boşluk bulunduğunda döngü sona erer."
      ]
    ],
    "correctKey": "E",
    "explanation": "Kodda break yoktur; döngü metnin sonuna kadar tüm karakterleri tarayarak toplam boşluk sayısını bulur."
  },
  {
    "number": 153,
    "subtopicId": "algo-ipynb",
    "type": "open",
    "text": "Kullanıcı doğum yılı olarak 2004 girerse yas değişkeninin değeri ______ olur. (Boşluğa bir tam sayı yazınız.)",
    "codeSnippet": "dogumYili = int(input(\"Doğum Yılını Girin \"))\nyas = 2026 - dogumYili\nprint(\"Yaşınız : \", yas)",
    "hint": "2026 değerinden girilen doğum yılını (2004) çıkararak sonucu hesaplayın.",
    "openTaskLabel": "Boşluğu Doldurun (Tam Sayı)",
    "openPlaceholder": "Örn: 22",
    "options": [],
    "modelAnswer": "22",
    "modelAnswerIsCode": false,
    "explanation": "2026 - 2004 = 22."
  },
  {
    "number": 154,
    "subtopicId": "algo-ipynb",
    "type": "open",
    "text": "Program 1 ile 100 arasında toplam ______ kez BOM yazdırır. (Boşluğa bir tam sayı yazınız.)",
    "codeSnippet": "for i in range(1, 101):\n    if i % 3 == 0:\n        print(\"BOM\")\n    else:\n        print(i)",
    "hint": "1 ile 100 arasında 3'e tam bölünen (3, 6, 9, ..., 99) kaç tam sayı olduğunu 100 // 3 işlemiyle bulun.",
    "openTaskLabel": "Boşluğu Doldurun (Tam Sayı)",
    "openPlaceholder": "Örn: 33",
    "options": [],
    "modelAnswer": "33",
    "modelAnswerIsCode": false,
    "explanation": "1 ile 100 arasındaki 3'ün katları 3, 6, …, 99'dur. Bunların sayısı 100 // 3 = 33 olur."
  },
  {
    "number": 155,
    "subtopicId": "algo-ipynb",
    "type": "open",
    "text": "Kullanıcı sırasıyla ali, ahmet girerse döngü sona erdiğinde hak değeri ______ olur. (Boşluğa bir tam sayı yazınız.)",
    "codeSnippet": "isim = \"ahmet\"\ngirilenIsim = \"\"\nhak = 3\n\nwhile girilenIsim != isim and hak > 0:\n    girilenIsim = input(\"İsim Giriniz \")\n    hak -= 1\n    if girilenIsim == isim:\n        break",
    "hint": "hak değişkeni 3'ten başlar ve her girişte 1 azalır; iki giriş yapıldığında kalan hakkı hesaplayın.",
    "openTaskLabel": "Boşluğu Doldurun (Tam Sayı)",
    "openPlaceholder": "Örn: 1",
    "options": [],
    "modelAnswer": "1",
    "modelAnswerIsCode": false,
    "explanation": "Başlangıçta 3 hak vardır. İki girişte sayaç birer azalır; doğru isim girildiğinde 1 hak kalır."
  },
  {
    "number": 156,
    "subtopicId": "algo-ipynb",
    "type": "open",
    "text": "Kullanıcı Python ile kod yaz girerse boslukSayisi değişkeninin son değeri ______ olur. (Boşluğa bir tam sayı yazınız.)",
    "codeSnippet": "boslukSayisi = 0\nmetin = input(\"Bir Metin Girin \")\n\nfor i in range(len(metin)):\n    if metin[i] == \" \":\n        boslukSayisi += 1\n\nprint(f\"Bu metinde {boslukSayisi} adet boşluk vardır\")",
    "hint": "'Python ile kod yaz' ifadesindeki kelimeler arasında kaç adet boşluk karakteri olduğunu sayın.",
    "openTaskLabel": "Boşluğu Doldurun (Tam Sayı)",
    "openPlaceholder": "Örn: 3",
    "options": [],
    "modelAnswer": "3",
    "modelAnswerIsCode": false,
    "explanation": "Python, ile, kod ve yaz kelimeleri arasında üç boşluk bulunur. Sayaç her boşluk için 1 artar."
  },
  {
    "number": 157,
    "subtopicId": "algo-ipynb",
    "type": "mcq",
    "text": "Kullanıcı bir tahmin turunda k girerse eşleşen harfin konumu kaçıncı sıradır?",
    "codeSnippet": "kelime = \"okul\"\nharfSayisi = len(kelime)\nwhile True:\n    harfTahmini = input(\"Tahmin Gir \")\n    for i in range(harfSayisi):\n        if harfTahmini == kelime[i]:\n            print(\"Harf Bulundu\")\n            print(f\"Kelimenin {i+1}. harfi eşleşti\")\n            continue\n        print(f\"Kelimenin {i+1}. harfi eşleşmedi\")",
    "options": [
      [
        "A",
        "4. harf"
      ],
      [
        "B",
        "2. harf"
      ],
      [
        "C",
        "3. harf"
      ],
      [
        "D",
        "1. harf"
      ],
      [
        "E",
        "Hiçbir harf eşleşmez."
      ]
    ],
    "correctKey": "B",
    "explanation": "\"okul\" kelimesinde 'k' harfi 1. indekstedir; i + 1 hesaplandığında 2. harf olarak yazdırılır."
  },
  {
    "number": 158,
    "subtopicId": "algo-ipynb",
    "type": "mcq",
    "text": "continue komutu burada hangi işlemi yapar?",
    "codeSnippet": "kelime = \"okul\"\nharfSayisi = len(kelime)\nwhile True:\n    harfTahmini = input(\"Tahmin Gir \")\n    for i in range(harfSayisi):\n        if harfTahmini == kelime[i]:\n            print(\"Harf Bulundu\")\n            print(f\"Kelimenin {i+1}. harfi eşleşti\")\n            continue\n        print(f\"Kelimenin {i+1}. harfi eşleşmedi\")",
    "options": [
      [
        "A",
        "while döngüsünü sonlandırır."
      ],
      [
        "B",
        "İç for döngüsünde mevcut turun kalan kısmını atlar ve sonraki tura geçer."
      ],
      [
        "C",
        "Programı kapatır."
      ],
      [
        "D",
        "Kelimeyi değiştirir."
      ],
      [
        "E",
        "for döngüsünü tamamen sonlandırır."
      ]
    ],
    "correctKey": "B",
    "explanation": "continue komutu harf eşleştiğinde alttaki \"eşleşmedi\" print satırını atlayarak iç for döngüsünün sonraki harfine geçer."
  },
  {
    "number": 1001,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Programlamada değişkenlerin temel kullanım amacı nedir?",
    "options": [
      [
        "A",
        "Programın çalışma hızını artırmak"
      ],
      [
        "B",
        "Verileri saklamak ve gerektiğinde kullanmak"
      ],
      [
        "C",
        "Programdaki hataları otomatik düzeltmek"
      ],
      [
        "D",
        "Döngülerin çalışmasını engellemek"
      ],
      [
        "E",
        "Programı sonlandırmak"
      ]
    ],
    "correctKey": "B",
    "explanation": "Değişkenler program boyunca verileri bellekte saklamak ve gerektiğinde yeniden kullanmak için tanımlanır."
  },
  {
    "number": 1002,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'un dinamik veri tipi özelliği ne anlama gelir?",
    "options": [
      [
        "A",
        "Bütün değişkenlerin tam sayı olması"
      ],
      [
        "B",
        "Değişkenlerin değerlerinin değiştirilememesi"
      ],
      [
        "C",
        "Her değişkenin veri tipinin önceden belirtilmesi"
      ],
      [
        "D",
        "Değişkenin veri tipinin atanan değere göre belirlenmesi"
      ],
      [
        "E",
        "Değişkenlerin yalnızca metin saklayabilmesi"
      ]
    ],
    "correctKey": "D",
    "explanation": "Python'da değişkenin veri tipi önceden bildirilmez; atanan değere göre çalışma zamanında otomatik belirlenir."
  },
  {
    "number": 1003,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da tam sayıları temsil etmek için hangi veri tipi kullanılır?",
    "options": [
      [
        "A",
        "int"
      ],
      [
        "B",
        "str"
      ],
      [
        "C",
        "float"
      ],
      [
        "D",
        "bool"
      ],
      [
        "E",
        "list"
      ]
    ],
    "correctKey": "A",
    "explanation": "Tam sayılar Python dilinde int (integer) veri tipiyle temsil edilir."
  },
  {
    "number": 1004,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "True ve False değerlerini saklamak için hangi veri tipi kullanılır?",
    "options": [
      [
        "A",
        "float"
      ],
      [
        "B",
        "int"
      ],
      [
        "C",
        "bool"
      ],
      [
        "D",
        "str"
      ],
      [
        "E",
        "tuple"
      ]
    ],
    "correctKey": "C",
    "explanation": "Mantıksal True ve False değerleri bool (boolean) veri tipinde tutulur."
  },
  {
    "number": 1005,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da input() fonksiyonu kullanıcıdan aldığı veriyi varsayılan olarak hangi veri tipinde döndürür?",
    "options": [
      [
        "A",
        "int"
      ],
      [
        "B",
        "float"
      ],
      [
        "C",
        "bool"
      ],
      [
        "D",
        "list"
      ],
      [
        "E",
        "str"
      ]
    ],
    "correctKey": "E",
    "explanation": "input() fonksiyonu kullanıcıdan alınan her girdiyi varsayılan olarak metin (str) tipinde döndürür."
  },
  {
    "number": 1006,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "print() fonksiyonunun temel görevi nedir?",
    "options": [
      [
        "A",
        "Kullanıcıdan veri almak"
      ],
      [
        "B",
        "Veri tipini değiştirmek"
      ],
      [
        "C",
        "Ekrana çıktı vermek"
      ],
      [
        "D",
        "Değişken oluşturmak"
      ],
      [
        "E",
        "Koşul kontrolü yapmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "print() fonksiyonu parametre olarak verilen değerleri ekrana (standart çıktıya) yazdırır."
  },
  {
    "number": 1007,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Bir değişkenin veri tipini öğrenmek için hangi fonksiyon kullanılır?",
    "options": [
      [
        "A",
        "type()"
      ],
      [
        "B",
        "print()"
      ],
      [
        "C",
        "input()"
      ],
      [
        "D",
        "len()"
      ],
      [
        "E",
        "range()"
      ]
    ],
    "correctKey": "A",
    "explanation": "type() fonksiyonu içine verilen değişken veya değerin veri tipini döndürür."
  },
  {
    "number": 1008,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da f-string kullanımının temel amacı nedir?",
    "options": [
      [
        "A",
        "Metindeki boşlukları silmek"
      ],
      [
        "B",
        "Metni tam sayıya dönüştürmek"
      ],
      [
        "C",
        "Metnin uzunluğunu hesaplamak"
      ],
      [
        "D",
        "Değişkenlerin değerlerini metin içerisinde kullanmak"
      ],
      [
        "E",
        "Metindeki karakterleri sıralamak"
      ]
    ],
    "correctKey": "D",
    "explanation": "f-string yapısı süslü parantezler ({}) yardımıyla değişken değerlerini ve ifadeleri doğrudan metin içine yerleştirmeyi sağlar."
  },
  {
    "number": 1009,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da = operatörü hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Eşitlik kontrolü yapmak"
      ],
      [
        "B",
        "Değişkene değer atamak"
      ],
      [
        "C",
        "Veri tiplerini karşılaştırmak"
      ],
      [
        "D",
        "Bölme işlemi yapmak"
      ],
      [
        "E",
        "Mantıksal işlem yapmak"
      ]
    ],
    "correctKey": "B",
    "explanation": "Tek eşittir (=) atama operatörüdür; sağdaki değeri soldaki değişkene atar."
  },
  {
    "number": 1010,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "İki değerin birbirine eşit olup olmadığını kontrol etmek için hangi operatör kullanılır?",
    "options": [
      [
        "A",
        "="
      ],
      [
        "B",
        "!="
      ],
      [
        "C",
        ">="
      ],
      [
        "D",
        "%"
      ],
      [
        "E",
        "=="
      ]
    ],
    "correctKey": "E",
    "explanation": "İki değerin eşitliğini sınamak için == karşılaştırma operatörü kullanılır."
  },
  {
    "number": 1011,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Mod alma operatörünün (%) görevi nedir?",
    "options": [
      [
        "A",
        "Bir sayının yüzdesini hesaplamak"
      ],
      [
        "B",
        "İki sayıyı çarpmak"
      ],
      [
        "C",
        "İki sayıyı karşılaştırmak"
      ],
      [
        "D",
        "Bölme işleminin bölümünü bulmak"
      ],
      [
        "E",
        "Bölme işleminden kalan değeri bulmak"
      ]
    ],
    "correctKey": "E",
    "explanation": "Mod (%) operatörü bir bölme işleminden elde edilen kalan değeri verir."
  },
  {
    "number": 1012,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da // operatörü hangi işlemi gerçekleştirir?",
    "options": [
      [
        "A",
        "Mod alma"
      ],
      [
        "B",
        "Taban bölmesi (Tam bölme)"
      ],
      [
        "C",
        "Üs alma"
      ],
      [
        "D",
        "Normal bölme"
      ],
      [
        "E",
        "Çarpma"
      ]
    ],
    "correctKey": "B",
    "explanation": "// operatörü bölme işleminin ondalık kısmını atarak tam (taban) bölümü döndürür."
  },
  {
    "number": 1013,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "and mantıksal operatörüyle birleştirilen iki koşulun sonucunun True olması için hangi durum gereklidir?",
    "options": [
      [
        "A",
        "En az bir koşulun doğru olması"
      ],
      [
        "B",
        "İki koşulun da yanlış olması"
      ],
      [
        "C",
        "Koşullardan yalnızca birinin doğru olması"
      ],
      [
        "D",
        "İki koşulun da doğru olması"
      ],
      [
        "E",
        "İlk koşulun yanlış olması"
      ]
    ],
    "correctKey": "D",
    "explanation": "and operatörü yalnızca birleştirdiği tüm koşullar True olduğunda True sonucunu üretir."
  },
  {
    "number": 1014,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "or mantıksal operatörünün sonucu hangi durumda True olur?",
    "options": [
      [
        "A",
        "Koşullardan en az biri doğru olduğunda"
      ],
      [
        "B",
        "Yalnızca iki koşul da yanlış olduğunda"
      ],
      [
        "C",
        "Yalnızca ilk koşul doğru olduğunda"
      ],
      [
        "D",
        "Yalnızca ikinci koşul doğru olduğunda"
      ],
      [
        "E",
        "İki koşulun veri tipi aynı olduğunda"
      ]
    ],
    "correctKey": "A",
    "explanation": "or operatörü koşullardan en az biri True olduğunda True sonucunu verir."
  },
  {
    "number": 1015,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "not operatörünün görevi nedir?",
    "options": [
      [
        "A",
        "İki koşulu birleştirmek"
      ],
      [
        "B",
        "İki sayıyı karşılaştırmak"
      ],
      [
        "C",
        "Mantıksal değeri tersine çevirmek"
      ],
      [
        "D",
        "Değişkenin değerini silmek"
      ],
      [
        "E",
        "Programı durdurmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "not operatörü True değerini False, False değerini ise True yaparak mantıksal sonucu tersine çevirir."
  },
  {
    "number": 1016,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "if yapısı hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Bir işlemi sürekli tekrarlamak"
      ],
      [
        "B",
        "Kullanıcıdan veri almak"
      ],
      [
        "C",
        "Bir liste oluşturmak"
      ],
      [
        "D",
        "Belirli bir koşula göre işlem gerçekleştirmek"
      ],
      [
        "E",
        "Değişkenin veri tipini değiştirmek"
      ]
    ],
    "correctKey": "D",
    "explanation": "if karar yapısı belirtilen koşul True olduğunda ilgili kod bloğunun çalışmasını sağlar."
  },
  {
    "number": 1017,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "elif ifadesinin kullanım amacı nedir?",
    "options": [
      [
        "A",
        "Döngüden çıkmak"
      ],
      [
        "B",
        "İlk koşulu tekrar çalıştırmak"
      ],
      [
        "C",
        "Önceki koşullar sağlanmadığında alternatif bir koşulu kontrol etmek"
      ],
      [
        "D",
        "Tüm koşulları aynı anda çalıştırmak"
      ],
      [
        "E",
        "Programı baştan başlatmak"
      ]
    ],
    "correctKey": "C",
    "explanation": "elif (else if) ifadesi önceki if veya elif koşulları False olduğunda yeni bir alternatif koşulu kontrol eder."
  },
  {
    "number": 1018,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Bir if-elif-else yapısında else bloğu ne zaman çalışır?",
    "options": [
      [
        "A",
        "Önceki koşulların hiçbiri sağlanmadığında"
      ],
      [
        "B",
        "İlk koşul doğru olduğunda"
      ],
      [
        "C",
        "Her durumda"
      ],
      [
        "D",
        "Program başlatıldığında"
      ],
      [
        "E",
        "Bütün koşullar doğru olduğunda"
      ]
    ],
    "correctKey": "A",
    "explanation": "else bloğu kendisinden önceki if ve tüm elif koşulları sağlanmadığında varsayılan dal olarak çalışır."
  },
  {
    "number": 1019,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da girintilerin (indentation) önemi nedir?",
    "options": [
      [
        "A",
        "Değişkenlerin veri tipini belirler."
      ],
      [
        "B",
        "Programdaki yorum satırlarını oluşturur."
      ],
      [
        "C",
        "Matematiksel işlemlerin sonucunu değiştirir."
      ],
      [
        "D",
        "Yalnızca kodun görünümünü düzenler."
      ],
      [
        "E",
        "Hangi komutların bir kod bloğuna ait olduğunu belirler."
      ]
    ],
    "correctKey": "E",
    "explanation": "Python'da süslü parantez yerine girintileme (indentation) kullanılır; kod bloklarının sınırlarını girintiler belirler."
  },
  {
    "number": 1020,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "match-case yapısının temel kullanım amacı nedir?",
    "options": [
      [
        "A",
        "Bir işlemi belirli sayıda tekrarlamak"
      ],
      [
        "B",
        "Bir değeri farklı durumlarla eşleştirerek uygun işlemi gerçekleştirmek"
      ],
      [
        "C",
        "Bir listenin elemanlarını sıralamak"
      ],
      [
        "D",
        "Kullanıcıdan girdi almak"
      ],
      [
        "E",
        "Bir değişkenin veri tipini öğrenmek"
      ]
    ],
    "correctKey": "B",
    "explanation": "match-case yapısı bir ifadeyi birden fazla olasılıkla (case) eşleştirerek ilgili bloğu çalıştırır."
  },
  {
    "number": 1021,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "match-case yapısında case _ hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Diğer durumlarla eşleşme olmadığında varsayılan işlemi gerçekleştirmek"
      ],
      [
        "B",
        "Tüm durumları aynı anda çalıştırmak"
      ],
      [
        "C",
        "Döngü oluşturmak"
      ],
      [
        "D",
        "Değişkenin değerini sıfırlamak"
      ],
      [
        "E",
        "Bir sonraki durumu atlamak"
      ]
    ],
    "correctKey": "A",
    "explanation": "case _ (joker desen) yukarıdaki case dallarından hiçbiri eşleşmediğinde çalışacak varsayılan durumu tanımlar."
  },
  {
    "number": 1022,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da kullanılan iki temel döngü yapısı hangileridir?",
    "options": [
      [
        "A",
        "if ve else"
      ],
      [
        "B",
        "break ve continue"
      ],
      [
        "C",
        "match ve case"
      ],
      [
        "D",
        "for ve while"
      ],
      [
        "E",
        "input ve print"
      ]
    ],
    "correctKey": "D",
    "explanation": "Python'daki iki temel döngü yapısı for ve while döngüleridir."
  },
  {
    "number": 1023,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "while döngüsünün temel çalışma mantığı nedir?",
    "options": [
      [
        "A",
        "Her zaman bir kez çalışması"
      ],
      [
        "B",
        "Bir listenin elemanlarını silmesi"
      ],
      [
        "C",
        "Belirtilen koşul doğru olduğu sürece tekrarlanması"
      ],
      [
        "D",
        "Yalnızca sayısal verilerle çalışması"
      ],
      [
        "E",
        "Koşul yanlış olduğunda çalışmaya başlaması"
      ]
    ],
    "correctKey": "C",
    "explanation": "while döngüsü başındaki koşul ifadesi True olduğu sürece gövdesindeki kodları tekrarlar."
  },
  {
    "number": 1024,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "for döngüsü hangi durumda kullanıma daha uygundur?",
    "options": [
      [
        "A",
        "Bir değişkenin veri tipini değiştirmek gerektiğinde"
      ],
      [
        "B",
        "Bir koşulun sonucu yalnızca bir kez kontrol edileceğinde"
      ],
      [
        "C",
        "Kullanıcıdan tek bir veri alınacağında"
      ],
      [
        "D",
        "Programın sonlandırılması gerektiğinde"
      ],
      [
        "E",
        "Bir koleksiyonun elemanları üzerinde sırasıyla işlem yapılacağında"
      ]
    ],
    "correctKey": "E",
    "explanation": "for döngüsü liste, string veya range() gibi yinelenebilir koleksiyonların elemanları üzerinde sırayla gezmek için en uygun yapıdır."
  },
  {
    "number": 1025,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Python'da range() fonksiyonunun temel görevi nedir?",
    "options": [
      [
        "A",
        "Bir metni karakterlerine ayırmak"
      ],
      [
        "B",
        "Belirli bir aralıkta tam sayılar oluşturmak"
      ],
      [
        "C",
        "Bir listenin uzunluğunu bulmak"
      ],
      [
        "D",
        "Koşulun sonucunu tersine çevirmek"
      ],
      [
        "E",
        "Sayıları metne dönüştürmek"
      ]
    ],
    "correctKey": "B",
    "explanation": "range() fonksiyonu belirtilen başlangıç, bitiş ve adım değerlerine göre tam sayı dizisi üretir."
  },
  {
    "number": 1026,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "range() fonksiyonunun bitiş değeriyle ilgili hangi ifade doğrudur?",
    "options": [
      [
        "A",
        "Bitiş değeri her zaman dahil edilir."
      ],
      [
        "B",
        "Bitiş değeri oluşturulan sayı dizisine dahil edilmez."
      ],
      [
        "C",
        "Bitiş değeri başlangıç değerine eşit olmak zorundadır."
      ],
      [
        "D",
        "Bitiş değeri yalnızca negatif olabilir."
      ],
      [
        "E",
        "Bitiş değeri döngünün veri tipini belirler."
      ]
    ],
    "correctKey": "B",
    "explanation": "range(baslangic, bitis) fonksiyonunda bitiş (stop) değeri üst sınır olarak kullanılır ve üretilen sayılara dahil edilmez."
  },
  {
    "number": 1027,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "break komutunun görevi nedir?",
    "options": [
      [
        "A",
        "Döngüyü baştan başlatmak"
      ],
      [
        "B",
        "Döngünün yalnızca mevcut turunu atlamak"
      ],
      [
        "C",
        "Döngü değişkenini sıfırlamak"
      ],
      [
        "D",
        "Döngünün tekrar sayısını artırmak"
      ],
      [
        "E",
        "İçinde bulunduğu döngüyü sonlandırmak"
      ]
    ],
    "correctKey": "E",
    "explanation": "break komutu çalıştırıldığı anda içinde bulunduğu döngüyü tamamen sonlandırarak döngü dışına çıkar."
  },
  {
    "number": 1028,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "continue komutunun görevi nedir?",
    "options": [
      [
        "A",
        "Programı tamamen sonlandırmak"
      ],
      [
        "B",
        "Döngüyü tamamen sonlandırmak"
      ],
      [
        "C",
        "Döngü koşulunu False yapmak"
      ],
      [
        "D",
        "Mevcut turun kalan işlemlerini atlayarak sonraki tura geçmek"
      ],
      [
        "E",
        "Döngü sayacını sıfırlamak"
      ]
    ],
    "correctKey": "D",
    "explanation": "continue komutu döngüyü bitirmez; yalnızca o turdaki kalan satırları atlayıp sonraki yinelemeye geçer."
  },
  {
    "number": 1029,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Döngülerde sayaç değişkeni hangi amaçla kullanılır?",
    "options": [
      [
        "A",
        "Değişkenin veri tipini saklamak"
      ],
      [
        "B",
        "Programın çıktısını gizlemek"
      ],
      [
        "C",
        "Tekrar veya gerçekleşme sayısını takip etmek"
      ],
      [
        "D",
        "Koşulları tamamen kaldırmak"
      ],
      [
        "E",
        "Kullanıcı girdilerini silmek"
      ]
    ],
    "correctKey": "C",
    "explanation": "Sayaç değişkeni döngünün kaç kez döndüğünü veya belirli bir olayın kaç defa gerçekleştiğini saymak için kullanılır."
  },
  {
    "number": 1030,
    "subtopicId": "algo-final-teorik",
    "type": "mcq",
    "text": "Sonsuz döngü nedir?",
    "options": [
      [
        "A",
        "Sonlanma koşulu gerçekleşmediği için sürekli çalışan döngü"
      ],
      [
        "B",
        "Hiç çalışmayan döngü"
      ],
      [
        "C",
        "Yalnızca bir kez çalışan döngü"
      ],
      [
        "D",
        "İki farklı döngünün art arda kullanılması"
      ],
      [
        "E",
        "Başlangıç değeri sıfır olan döngü"
      ]
    ],
    "correctKey": "A",
    "explanation": "Sonlanma koşulu hiçbir zaman False olmayan (veya break ile çıkılmayan) döngüler sonsuz döngü oluşturur."
  }
];

const algoVizeSubtopicTitleById = new Map(
  algoVizeSubtopicDefs.map((subtopic) => [subtopic.id, subtopic.title])
);

const algoFinalSubtopicTitleById = new Map(
  algoFinalSubtopicDefs.map((subtopic) => [subtopic.id, subtopic.title])
);

function resolveVizeSubtopicId(text: string): string {
  const match = text.match(/^\(Not\s*([1-4])\)/i);
  return match ? `algo-vize-not${match[1]}` : 'algo-vize-not1';
}

function buildSubtopicsWithRanges(
  defs: SubtopicMeta[],
  questions: StudyQuestion[]
): SubtopicDefinition[] {
  return defs.reduce<SubtopicDefinition[]>((acc, def) => {
    const matching = questions.filter((q) => q.subtopicId === def.id);
    if (matching.length === 0) return acc;
    const numbers = matching.map((q) => q.number);
    acc.push({
      id: def.id,
      title: def.title,
      startNumber: Math.min(...numbers),
      endNumber: Math.max(...numbers),
    });
    return acc;
  }, []);
}

function mapRawAlgoQuestion(
  q: RawAlgoQuestion,
  subtopicId: string,
  subtopicTitle: string,
  idPrefix: string
): StudyQuestion {
  return {
    id: `${idPrefix}-q${q.number}`,
    number: q.number,
    type: q.type,
    text: q.text,
    ...(q.codeSnippet ? { codeSnippet: q.codeSnippet } : {}),
    ...(q.flowchartShape ? { flowchartShape: q.flowchartShape } : {}),
    ...(q.hint ? { hint: q.hint } : {}),
    ...(q.openTaskLabel ? { openTaskLabel: q.openTaskLabel } : {}),
    ...(q.openPlaceholder ? { openPlaceholder: q.openPlaceholder } : {}),
    options: q.options.map(([key, text]) => ({ key, text })),
    ...(q.correctKey ? { correctKey: q.correctKey } : {}),
    ...(q.explanation ? { explanation: q.explanation } : {}),
    ...(q.modelAnswer !== undefined ? { modelAnswer: q.modelAnswer } : {}),
    ...(q.modelAnswerIsCode !== undefined ? { modelAnswerIsCode: q.modelAnswerIsCode } : {}),
    subtopicId,
    subtopicTitle,
  };
}

const rawAlgoVizeQuestions: StudyQuestion[] = RAW_ALGO_QUESTIONS.filter(
  (q) => q.subtopicId === 'algo-vize'
).map((q) => {
  const subtopicId = resolveVizeSubtopicId(q.text);
  const subtopicTitle =
    algoVizeSubtopicTitleById.get(subtopicId) ?? '1. Vize (Vize Hocam)';
  return mapRawAlgoQuestion(q, subtopicId, subtopicTitle, 'algo-vize');
});

const { questions: dedupedVizeQuestions, report: algoVizeDedupReport } =
  deduplicateExactQuestions(rawAlgoVizeQuestions);

const algoVizeQuestions: StudyQuestion[] = dedupedVizeQuestions.map((q) => ({
  ...q,
  id: `algo-vize-q${q.number}`,
}));

const algoVizeSubtopics = buildSubtopicsWithRanges(
  algoVizeSubtopicDefs,
  algoVizeQuestions
);

const rawAlgoFinalQuestions: StudyQuestion[] = RAW_ALGO_QUESTIONS.filter(
  (q) => q.subtopicId !== 'algo-vize'
).map((q) => {
  const subtopicTitle =
    algoFinalSubtopicTitleById.get(q.subtopicId) ?? 'Programlama ve Algoritma — Final';
  return mapRawAlgoQuestion(q, q.subtopicId, subtopicTitle, 'algo-final');
});

const { questions: dedupedFinalQuestions, report: algoFinalDedupReport } =
  deduplicateExactQuestions(rawAlgoFinalQuestions);

const algoFinalQuestions: StudyQuestion[] = dedupedFinalQuestions.map((q) => ({
  ...q,
  id: `algo-final-q${q.number}`,
}));

const algoFinalSubtopics = buildSubtopicsWithRanges(
  algoFinalSubtopicDefs,
  algoFinalQuestions
);

export const programlamaAlgoritmaVizeTopic: StudyTopic = {
  id: 'programlama-ve-algoritma-vize',
  title: 'Programlama ve Algoritma — 1. Vize',
  subtitle: `Vize Hocam 1. Vize Soru Bankası (${algoVizeQuestions.length} Soru)`,
  description:
    'Vize Hocam 1. vize çalışma soruları (Not 1–4): algoritma temelleri, veri ve bellek kavramları, akış mantığı ve temel programlama.',
  createdAt: '2026-12-27',
  referenceTitle: 'Algoritma ve Akış Şeması Özeti',
  referenceShortLabel: 'Özet',
  referenceSchemas: algoReferenceSchemas,
  deduplicationReport: algoVizeDedupReport,
  subtopics: algoVizeSubtopics,
  questions: algoVizeQuestions,
};

export const programlamaAlgoritmaFinalTopic: StudyTopic = {
  id: 'programlama-ve-algoritma-final',
  title: 'Programlama ve Algoritma — Final',
  subtitle: `Akış Şeması + Final Soru Bankası (${algoFinalQuestions.length} Soru)`,
  description:
    '11 akış şeması sembolü, Python teorik ve uygulamalı final soruları ile etkileşimli defter alıştırmaları.',
  createdAt: '2026-12-27',
  referenceTitle: 'Python ve Akış Şeması Özeti',
  referenceShortLabel: 'Özet',
  referenceSchemas: algoReferenceSchemas,
  deduplicationReport: algoFinalDedupReport,
  subtopics: algoFinalSubtopics,
  questions: algoFinalQuestions,
};
