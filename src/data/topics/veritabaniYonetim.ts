import type {
  OptionKey,
  QuestionOption,
  ReferenceSchema,
  StudyQuestion,
  StudyTopic,
  SubtopicDefinition,
} from '../../types/study';
import { deduplicateExactQuestions } from '../../utils/deduplicateQuestions';

const vtysReferenceSchemas: ReferenceSchema[] = [
  {
    name: '1. ÖBS Veritabanı',
    definition:
      'program(program_id, program_adi)\n' +
      'bolum(bolum_id, bolum_adi, program_id)\n' +
      'ogretim_elemani(ogretim_id, ad_soyad, unvan, bolum_id)\n' +
      'ogrenci(ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, bolum_id, kayit_yili)\n' +
      'ders(ders_id, ders_kodu, ders_adi, kredi, bolum_id, ogretim_id)\n' +
      'donem(donem_id, donem_adi)\n' +
      'harf_notu(harf_kodu, katsayi)\n' +
      'ders_kayit(kayit_id, ogrenci_id, ders_id, donem_id, vize, final, basari_notu, harf_kodu)',
  },
  {
    name: '2. Hastane Veritabanı',
    definition:
      'bolumler(bolum_id, bolum_adi)\n' +
      'doktorlar(doktor_id, ad, soyad, uzmanlik, bolum_id, telefon, email)\n' +
      'hastalar(hasta_id, tc_no, ad, soyad, dogum_tarihi, cinsiyet, telefon, adres)\n' +
      'randevular(randevu_id, hasta_id, doktor_id, randevu_tarihi, durum)\n' +
      'muayeneler(muayene_id, hasta_id, doktor_id, randevu_id, muayene_tarihi, notlar)\n' +
      'teshisler(teshis_id, muayene_id, teshis_adi, aciklama)\n' +
      'receteler(recete_id, muayene_id, ilac_adi, doz, kullanim_sekli, sure_gun)',
  },
  {
    name: '3. Kütüphane Veritabanı',
    definition:
      'ogrenci(ogrno, ograd, ogrsoyad, cinsiyet, dtarih, sinif)\n' +
      'yazar(yazarno, yazarad, yazarsoyad)\n' +
      'tur(turno, turadi)\n' +
      'kitap(kitapno, isbnno, kitapadi, yazarno, turno, sayfasayisi, puan)\n' +
      'islem(islemno, ogrno, kitapno, atarih, vtarih)',
  },
  {
    name: '4. Uçuş Veritabanı',
    definition:
      'yolcu(yolcu_id, ad, soyad)\n' +
      'ucak(ucak_id, model, kapasite)\n' +
      'ucus(ucus_id, ucak_id, kalkis, varis, tarih)\n' +
      'bilet(bilet_id, yolcu_id, ucus_id, koltuk_no)',
  },
  {
    name: '5. E-Ticaret Veritabanı (Açık Uçlu Sorular)',
    definition:
      'kullanicilar(id, ad, email, telefon, sehir, yas)\n' +
      'urunler(id, urun_adi, kategori, fiyat, stok_adedi)\n' +
      'siparisler(siparis_id, kullanici_id, siparis_tarihi, teslim_tarihi, durum, teslim_durumu)\n' +
      'siparis_detaylari(id, siparis_id, urun_id, urun_fiyati, adet)',
  },
];

const vtysSubtopics: SubtopicDefinition[] = [
  {
    id: 'vtys-acik-uclu',
    title: 'Bölüm 1: Açık Uçlu SQL Uygulamaları (49 Soru)',
    startNumber: 1,
    endNumber: 49,
  },
  {
    id: 'vtys-dml',
    title: 'Bölüm 2: Veri İşleme Dili (DML)',
    startNumber: 50,
    endNumber: 55,
  },
  {
    id: 'vtys-sorgu',
    title: 'Bölüm 3: Temel Veri Sorgulama',
    startNumber: 56,
    endNumber: 69,
  },
  {
    id: 'vtys-kumeleme',
    title: 'Bölüm 4: Kümeleme Fonksiyonları ve Gruplama',
    startNumber: 70,
    endNumber: 83,
  },
  {
    id: 'vtys-join',
    title: 'Bölüm 5: Tablo Birleştirmeler (JOIN)',
    startNumber: 84,
    endNumber: 99,
  },
  {
    id: 'vtys-altsorgu',
    title: 'Bölüm 6: Alt Sorgular ve Koşullu İfadeler',
    startNumber: 100,
    endNumber: 109,
  },
];

const subtopicTitleById = Object.fromEntries(
  vtysSubtopics.map((s) => [s.id, s.title])
);

interface RawOpenItem {
  number: number;
  kind: 'write' | 'explain';
  text: string;
  codeSnippet?: string;
  hint: string;
  modelAnswer: string;
  explanation?: string;
}

const RAW_OPEN_ITEMS: RawOpenItem[] = [
  {
    number: 1,
    kind: 'write',
    text: 'kullanicilar tablosundaki tüm sütun ve satırları listeleyen sorguyu yazınız.',
    hint: 'Tüm sütunları seçmek için SELECT * ve tablo adını belirtmek için FROM kullanın.',
    modelAnswer: 'SELECT * FROM kullanicilar;',
    explanation: 'Yıldız (*) karakteri tablodaki tüm sütunları getirir; WHERE koşulu olmadığı için tüm satırlar listelenir.',
  },
  {
    number: 2,
    kind: 'write',
    text: 'kullanicilar tablosunda sadece ad ve email sütunlarını görüntüleyen sorguyu yazınız.',
    hint: 'SELECT ifadesinden sonra görmek istediğiniz sütun adlarını virgülle ayırarak yazın.',
    modelAnswer: 'SELECT ad, email FROM kullanicilar;',
    explanation: 'Sadece istenen sütun adlarını SELECT listesine yazmak gereksiz veri transferini önler.',
  },
  {
    number: 3,
    kind: 'write',
    text: 'kullanicilar tablosundaki tekrarlayan şehirleri filtreleyerek yalnızca benzersiz şehir isimlerini gösteren sorguyu yazınız.',
    hint: 'Tekrarlanan değerleri kaldırmak için SELECT sonrasında DISTINCT anahtar sözcüğünü kullanın.',
    modelAnswer: 'SELECT DISTINCT sehir FROM kullanicilar;',
    explanation: 'DISTINCT anahtar sözcüğü, sehir sütunundaki aynı değerleri tekilleştirerek her şehri bir kez döndürür.',
  },
  {
    number: 4,
    kind: 'write',
    text: 'kullanicilar tablosunda sehir sütunu "İstanbul" olan kayıtları getiren sorguyu yazınız.',
    hint: 'Satır filtrelemek için WHERE kullanın ve metin değerini tek tırnak içinde yazın.',
    modelAnswer: "SELECT * FROM kullanicilar WHERE sehir = 'İstanbul';",
    explanation: "WHERE sehir = 'İstanbul' koşulu yalnızca şehir değeri tam olarak İstanbul olan satırları döndürür.",
  },
  {
    number: 5,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: 'SELECT * FROM kullanicilar WHERE yas > 30;',
    hint: 'SELECT * tüm sütunları, WHERE yas > 30 ise sayısal büyüktür filtresini ifade eder (30 dahil değildir).',
    modelAnswer:
      "kullanicilar tablosunda yaşı 30'dan büyük olan kullanıcıların tüm sütun ve kayıtlarını listeler.",
  },
  {
    number: 6,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: "SELECT * FROM kullanicilar WHERE ad = 'Ali';",
    hint: 'WHERE bloğundaki eşittir (=) koşulunun hangi sütuna ve hangi metin değerine uygulandığına bakın.',
    modelAnswer:
      "kullanicilar tablosunda ad sütunu 'Ali' olan tüm kullanıcı kayıtlarını listeler.",
  },
  {
    number: 7,
    kind: 'write',
    text: 'kullanicilar tablosundaki kayıtları yas sütununa göre artan sırada sıralayan sorguyu yazınız.',
    hint: 'Sıralama için ORDER BY sütun_adı ASC (ASC varsayılan artan yöndür) yapısını kullanın.',
    modelAnswer: 'SELECT * FROM kullanicilar ORDER BY yas ASC;',
    explanation: 'ORDER BY yas ASC (veya sadece ORDER BY yas) kayıtları küçükten büyüğe sıralar.',
  },
  {
    number: 8,
    kind: 'write',
    text: 'kullanicilar tablosundaki ilk 5 kaydı listeleyen sorguyu yazınız.',
    hint: 'Dönen satır sayısını sınırlandırmak için sorgunun sonuna LIMIT 5 ekleyin.',
    modelAnswer: 'SELECT * FROM kullanicilar LIMIT 5;',
    explanation: 'LIMIT 5 ifadesi sonuç kümesinden yalnızca ilk 5 satırı döndürür.',
  },
  {
    number: 9,
    kind: 'write',
    text: 'kullanicilar tablosunda telefon sütunu boş olan kayıtları getiren sorguyu yazınız.',
    hint: 'SQL’de NULL kontrolü = NULL ile değil, IS NULL operatörü ile yapılır.',
    modelAnswer: 'SELECT * FROM kullanicilar WHERE telefon IS NULL;',
    explanation: 'Boş/tanımsız değerleri kontrol etmek için standart SQL’de IS NULL kullanılır.',
  },
  {
    number: 10,
    kind: 'write',
    text: 'Hem ad sütunu "Ali" olan hem de yas sütunu 30\'dan büyük olan kullanıcıları seçen sorguyu yazınız.',
    hint: 'İki koşulun aynı anda sağlanması için WHERE içinde AND mantıksal operatörünü kullanın.',
    modelAnswer: "SELECT * FROM kullanicilar WHERE ad = 'Ali' AND yas > 30;",
    explanation: 'AND operatörü her iki koşulu da aynı anda sağlayan satırları seçer.',
  },
  {
    number: 11,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: 'SELECT * FROM kullanicilar ORDER BY sehir, yas DESC;',
    hint: 'sehir yanında yön yazılmadığı için varsayılan ASC (artan), yas yanında ise DESC (azalan) sıralama uygulanır.',
    modelAnswer:
      "kullanicilar tablosundaki tüm kayıtları önce sehir sütununa göre artan (A'dan Z'ye), aynı şehirdeki kullanıcıları ise yas sütununa göre azalan (büyükten küçüğe) sıralar.",
  },
  {
    number: 12,
    kind: 'write',
    text: 'yas sütunu 20 ile 30 arasında olan kullanıcıları seçen sorguyu yazınız.',
    hint: 'Sınırlar dahil aralık kontrolü için WHERE yas BETWEEN 20 AND 30 kullanabilirsiniz.',
    modelAnswer: 'SELECT * FROM kullanicilar WHERE yas BETWEEN 20 AND 30;',
    explanation: 'BETWEEN 20 AND 30 ifadesi 20 <= yas AND yas <= 30 koşuluyla eşdeğerdir.',
  },
  {
    number: 13,
    kind: 'write',
    text: 'email sütunu ".com" ile biten kullanıcıları getiren sorguyu yazınız.',
    hint: 'Desen aramak için LIKE operatörünü ve herhangi bir karakter dizisini temsil eden % joker karakterini başa koyarak kullanın.',
    modelAnswer: "SELECT * FROM kullanicilar WHERE email LIKE '%.com';",
    explanation: "'%.com' deseni, öncesinde ne olursa olsun '.com' ile biten tüm e-posta adreslerini eşleştirir.",
  },
  {
    number: 14,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: "SELECT * FROM kullanicilar WHERE sehir IN ('İstanbul', 'Ankara', 'İzmir');",
    hint: 'IN operatörü birden fazla OR eşitlik koşulunun kısa yazımıdır.',
    modelAnswer:
      "kullanicilar tablosunda şehri 'İstanbul', 'Ankara' veya 'İzmir' olan kullanıcıların tüm bilgilerini listeler.",
  },
  {
    number: 15,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: 'SELECT COUNT(*) FROM kullanicilar;',
    hint: 'COUNT(*) kümeleme fonksiyonu NULL değerler dahil tablodaki tüm satırları sayar.',
    modelAnswer:
      'kullanicilar tablosundaki toplam kullanıcı (satır) sayısını döndürür.',
  },
  {
    number: 16,
    kind: 'write',
    text: 'Kullanıcıları şehir bazında gruplar ve her grubun toplam sayısını veren sorguyu yazınız.',
    hint: 'SELECT listesinde sehir ve COUNT(*) kullanın; ardından GROUP BY sehir ile gruplama yapın.',
    modelAnswer: 'SELECT sehir, COUNT(*) AS kullanici_sayisi FROM kullanicilar GROUP BY sehir;',
    explanation: 'GROUP BY sehir aynı şehre sahip kayıtları gruplar, COUNT(*) ise her şehirdeki kullanıcı sayısını hesaplar.',
  },
  {
    number: 17,
    kind: 'write',
    text: 'yas sütunundaki en büyük değeri döndüren sorguyu yazınız.',
    hint: 'Bir sütundaki en yüksek değeri bulmak için MAX() kümeleme fonksiyonunu kullanın.',
    modelAnswer: 'SELECT MAX(yas) FROM kullanicilar;',
    explanation: 'MAX(yas) fonksiyonu kullanicilar tablosundaki en yüksek yaş değerini döndürür.',
  },
  {
    number: 18,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: 'SELECT MIN(yas) FROM kullanicilar;',
    hint: 'MIN() kümeleme fonksiyonu belirtilen sütundaki en küçük değeri bulur.',
    modelAnswer:
      'kullanicilar tablosundaki yas sütununun en küçük (minimum) değerini döndürür.',
  },
  {
    number: 19,
    kind: 'write',
    text: 'yas sütunundaki değerlerin ortalamasını hesaplayan sorguyu yazınız.',
    hint: 'Aritmetik ortalama hesaplamak için AVG() kümeleme fonksiyonunu kullanın.',
    modelAnswer: 'SELECT AVG(yas) FROM kullanicilar;',
    explanation: 'AVG(yas) fonksiyonu NULL olmayan yaş değerlerinin aritmetik ortalamasını döndürür.',
  },
  {
    number: 20,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: 'SELECT SUM(yas) FROM kullanicilar;',
    hint: 'SUM() kümeleme fonksiyonu belirtilen sayısal sütundaki tüm değerleri toplar.',
    modelAnswer:
      'kullanicilar tablosundaki tüm kullanıcıların yaş değerlerinin toplamını hesaplar.',
  },
  {
    number: 21,
    kind: 'write',
    text: 'Kullanıcıları şehir bazında gruplar, kullanıcı sayısına göre azalan sırada sıralar ve en fazla kullanıcıya sahip şehri gösteren sorguyu yazınız.',
    hint: 'GROUP BY sehir ile gruplayıp COUNT(*) değerine göre ORDER BY ... DESC yapın ve tek sonuç için LIMIT 1 ekleyin.',
    modelAnswer:
      'SELECT sehir, COUNT(*) AS kullanici_sayisi\nFROM kullanicilar\nGROUP BY sehir\nORDER BY kullanici_sayisi DESC\nLIMIT 1;',
    explanation: 'Şehirleri kullanıcı sayısına göre büyükten küçüğe sıralayıp LIMIT 1 ile ilk sıradaki şehri alır.',
  },
  {
    number: 22,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: 'SELECT * FROM siparisler;',
    hint: 'Tablo adına ve yıldız (*) seçimine dikkat edin.',
    modelAnswer:
      'siparisler tablosundaki tüm sütunları ve tüm sipariş kayıtlarını listeler.',
  },
  {
    number: 23,
    kind: 'write',
    text: 'kullanici_id sütunu 1 olan tüm siparişleri listeleyen sorguyu yazınız.',
    hint: 'siparisler tablosundan WHERE kullanici_id = 1 koşuluyla filtreleme yapın.',
    modelAnswer: 'SELECT * FROM siparisler WHERE kullanici_id = 1;',
    explanation: 'Yalnızca kullanici_id değeri 1 olan sipariş satırlarını getirir.',
  },
  {
    number: 24,
    kind: 'write',
    text: 'kullanicilar ve siparisler tablolarını id ve kullanici_id üzerinden birleştirir ve her siparişin kullanıcı adını gösteren sorguyu yazınız.',
    hint: 'INNER JOIN (veya JOIN) ile siparisler ve kullanicilar tablolarını ON s.kullanici_id = k.id koşuluyla bağlayın.',
    modelAnswer:
      'SELECT s.siparis_id, k.ad\nFROM siparisler s\nINNER JOIN kullanicilar k ON s.kullanici_id = k.id;',
    explanation: 'İki tabloyu ortak anahtar (kullanicilar.id = siparisler.kullanici_id) üzerinden birleştirerek her siparişin sahibini getirir.',
  },
  {
    number: 25,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT siparis_id, SUM(urun_fiyati * adet) AS toplam_tutar\nFROM siparis_detaylari\nGROUP BY siparis_id;',
    hint: 'GROUP BY siparis_id her sipariş için ayrı grup oluşturur; SUM(urun_fiyati * adet) kalem tutarlarını toplar.',
    modelAnswer:
      'siparis_detaylari tablosunu siparis_id sütununa göre gruplar ve her sipariş için (ürün fiyatı × adet) çarpımlarının toplamını toplam_tutar adıyla hesaplar.',
  },
  {
    number: 26,
    kind: 'write',
    text: 'siparis_detaylari tablosunda toplam tutarı en yüksek olan siparişi bulan sorguyu yazınız.',
    hint: 'GROUP BY siparis_id ile SUM(urun_fiyati * adet) hesaplayıp ORDER BY toplam_tutar DESC LIMIT 1 ile en yükseğini seçin.',
    modelAnswer:
      'SELECT siparis_id, SUM(urun_fiyati * adet) AS toplam_tutar\nFROM siparis_detaylari\nGROUP BY siparis_id\nORDER BY toplam_tutar DESC\nLIMIT 1;',
    explanation: 'Her siparişin toplam tutarını hesaplayıp azalan sıraya koyar ve en üstteki tek kaydı döndürür.',
  },
  {
    number: 27,
    kind: 'write',
    text: 'Her kullanıcı için en son sipariş tarihini gösteren sorguyu yazınız.',
    hint: 'siparisler tablosunu kullanici_id alanına göre gruplayıp en güncel tarih için MAX(siparis_tarihi) kullanın.',
    modelAnswer:
      'SELECT kullanici_id, MAX(siparis_tarihi) AS son_siparis_tarihi\nFROM siparisler\nGROUP BY kullanici_id;',
    explanation: 'Tarih sütunlarında MAX() fonksiyonu en yeni (en son) tarihi döndürür.',
  },
  {
    number: 28,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT k.sehir, COUNT(s.siparis_id) AS toplam_siparis\nFROM kullanicilar k\nJOIN siparisler s ON k.id = s.kullanici_id\nGROUP BY k.sehir;',
    hint: 'JOIN ile kullanıcılar ve siparişler birleştirilip k.sehir alanına göre gruplanıyor.',
    modelAnswer:
      'kullanicilar ve siparisler tablolarını kullanıcı kimliği üzerinden birleştirerek her şehirden verilen toplam sipariş sayısını hesaplar.',
  },
  {
    number: 29,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: "SELECT * FROM siparisler\nWHERE siparis_tarihi > '2024-01-01';",
    hint: "Tarih karşılaştırmasında '>' operatörü belirtilen tarihten sonraki günleri seçer (2024-01-01 dahil değildir).",
    modelAnswer:
      "siparisler tablosunda sipariş tarihi 1 Ocak 2024'ten (2024-01-01) sonra olan tüm sipariş kayıtlarını listeler.",
  },
  {
    number: 30,
    kind: 'write',
    text: 'urunler tablosundaki stok adedi 0 olan ürünleri gösteren sorguyu yazınız.',
    hint: 'urunler tablosunda WHERE stok_adedi = 0 koşulunu kullanın.',
    modelAnswer: 'SELECT * FROM urunler WHERE stok_adedi = 0;',
    explanation: 'Stoğu tükenmiş (stok_adedi = 0) tüm ürün satırlarını döndürür.',
  },
  {
    number: 31,
    kind: 'write',
    text: "Fiyatı 100 TL'den fazla olan ürünlerin isimlerini ve fiyatlarını getiren sorguyu yazınız.",
    hint: 'Sadece urun_adi ve fiyat sütunlarını seçip WHERE fiyat > 100 koşulunu ekleyin.',
    modelAnswer: 'SELECT urun_adi, fiyat FROM urunler WHERE fiyat > 100;',
    explanation: 'Yalnızca istenen iki sütunu seçer ve fiyatı 100’den büyük olan ürünleri filtreler.',
  },
  {
    number: 32,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT k.ad, SUM(sd.urun_fiyati * sd.adet) AS toplam_harcama\nFROM kullanicilar k\nJOIN siparisler s ON k.id = s.kullanici_id\nJOIN siparis_detaylari sd ON s.siparis_id = sd.siparis_id\nGROUP BY k.ad;',
    hint: 'Üç tablo (kullanicilar -> siparisler -> siparis_detaylari) birleştirilip kullanıcı adına göre toplam tutar hesaplanıyor.',
    modelAnswer:
      'kullanicilar, siparisler ve siparis_detaylari tablolarını birleştirerek her kullanıcının yaptığı toplam harcama tutarını hesaplar.',
  },
  {
    number: 33,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT k.ad, COUNT(s.siparis_id) AS siparis_sayisi\nFROM kullanicilar k\nJOIN siparisler s ON k.id = s.kullanici_id\nGROUP BY k.ad\nORDER BY siparis_sayisi DESC\nLIMIT 1;',
    hint: 'Gruplama, azalan sıralama (DESC) ve LIMIT 1 kombinasyonu en yüksek değere sahip tek kaydı verir.',
    modelAnswer:
      'Her kullanıcının verdiği toplam sipariş sayısını hesaplar, çoktan aza sıralar ve en fazla sipariş veren kullanıcıyı (adı ve sipariş sayısıyla) listeler.',
  },
  {
    number: 34,
    kind: 'write',
    text: 'urunler tablosunda ürünleri kategori bazında gruplar ve her kategorideki ürün sayısını gösteren sorguyu yazınız.',
    hint: 'SELECT kategori, COUNT(*) ... GROUP BY kategori yapısını kullanın.',
    modelAnswer: 'SELECT kategori, COUNT(*) AS urun_sayisi FROM urunler GROUP BY kategori;',
    explanation: 'Her kategori için kaç adet ürün bulunduğunu ayrı satırlarda döndürür.',
  },
  {
    number: 35,
    kind: 'write',
    text: '2024 yılı içerisindeki tüm siparişleri listeleyen sorguyu yazınız.',
    hint: "BETWEEN '2024-01-01' AND '2024-12-31' veya YEAR(siparis_tarihi) = 2024 koşulunu kullanabilirsiniz.",
    modelAnswer:
      "SELECT * FROM siparisler\nWHERE siparis_tarihi BETWEEN '2024-01-01' AND '2024-12-31';",
    explanation: 'Alternatif olarak MySQL’de WHERE YEAR(siparis_tarihi) = 2024; ifadesi de aynı sonucu verir.',
  },
  {
    number: 36,
    kind: 'write',
    text: 'siparis_detaylari ve urunler tablolarını birleştirerek en çok satın alınan ürünü bulan sorguyu yazınız.',
    hint: 'İki tabloyu urun_id = u.id üzerinden birleştirip SUM(sd.adet) ile toplam adedi hesaplayın, azalan sıralayıp LIMIT 1 kullanın.',
    modelAnswer:
      'SELECT u.urun_adi, SUM(sd.adet) AS toplam_adet\nFROM siparis_detaylari sd\nINNER JOIN urunler u ON sd.urun_id = u.id\nGROUP BY u.id, u.urun_adi\nORDER BY toplam_adet DESC\nLIMIT 1;',
    explanation: 'Her ürünün satılan toplam adedini hesaplar ve en yüksek satış adedine sahip ürünü döndürür.',
  },
  {
    number: 37,
    kind: 'write',
    text: 'Tüm siparişlerdeki ürün fiyatları ve adetlerini çarparak toplam tutarı hesaplayan sorguyu yazınız.',
    hint: 'GROUP BY kullanmadan tüm tablo üzerinden SUM(urun_fiyati * adet) hesaplayın.',
    modelAnswer: 'SELECT SUM(urun_fiyati * adet) AS toplam_tutar FROM siparis_detaylari;',
    explanation: 'siparis_detaylari tablosundaki tüm satırlar için fiyat × adet çarpımlarının genel toplamını döndürür.',
  },
  {
    number: 38,
    kind: 'write',
    text: 'urunler tablosundaki en yüksek fiyatlı ürünü gösteren sorguyu yazınız.',
    hint: 'Ürünleri fiyata göre azalan sıralayıp (ORDER BY fiyat DESC) LIMIT 1 kullanabilir veya MAX(fiyat) alt sorgusu yazabilirsiniz.',
    modelAnswer: 'SELECT * FROM urunler ORDER BY fiyat DESC LIMIT 1;',
    explanation: 'Alternatif olarak WHERE fiyat = (SELECT MAX(fiyat) FROM urunler) ifadesi en yüksek fiyata sahip tüm ürünleri getirir.',
  },
  {
    number: 39,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT ad, (SELECT SUM(sd.urun_fiyati * sd.adet)\nFROM siparisler s\nJOIN siparis_detaylari sd ON s.siparis_id = sd.siparis_id\nWHERE s.kullanici_id = k.id) AS toplam_harcama\nFROM kullanicilar k;',
    hint: 'SELECT listesi içinde dış sorgudaki k.id alanına bağlanan ilişkili (correlated) bir alt sorgu yer alıyor.',
    modelAnswer:
      'İlişkili bir alt sorgu kullanarak kullanicilar tablosundaki her kullanıcının adını ve sipariş detaylarından hesaplanan toplam harcamasını listeler (siparişi olmayan kullanıcıların toplam_harcama değeri NULL görünür).',
  },
  {
    number: 40,
    kind: 'write',
    text: 'Siparişleri tarih bazında gruplar ve günlük sipariş sayısını bulan sorguyu yazınız.',
    hint: 'siparis_tarihi sütununa göre GROUP BY yapıp COUNT(*) ile o tarihteki siparişleri sayın.',
    modelAnswer:
      'SELECT siparis_tarihi, COUNT(*) AS gunluk_siparis_sayisi\nFROM siparisler\nGROUP BY siparis_tarihi;',
    explanation: 'Tarih sütununda saat bilgisi varsa DATE(siparis_tarihi) ile gün bazında gruplama yapılabilir.',
  },
  {
    number: 41,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT k.ad, u.urun_adi, COUNT(sd.urun_id) AS toplam\nFROM kullanicilar k\nJOIN siparisler s ON k.id = s.kullanici_id\nJOIN siparis_detaylari sd ON s.siparis_id = sd.siparis_id\nJOIN urunler u ON sd.urun_id = u.id\nGROUP BY k.ad, u.urun_adi\nORDER BY toplam DESC;',
    hint: 'Dört tablo birleştirilmiş; GROUP BY hem kullanıcı adını hem ürün adını birlikte grupluyor.',
    modelAnswer:
      'Her kullanıcının hangi ürünü kaç kez (kaç sipariş kaleminde) satın aldığını hesaplar ve en çoktan en aza doğru sıralar.',
  },
  {
    number: 42,
    kind: 'write',
    text: 'Siparişleri durumlarına (ör. "Hazırlanıyor", "Teslim Edildi") göre gruplar ve sayılarını veren sorguyu yazınız.',
    hint: 'siparisler tablosunu durum sütununa göre gruplayıp COUNT(*) kullanın.',
    modelAnswer: 'SELECT durum, COUNT(*) AS siparis_sayisi FROM siparisler GROUP BY durum;',
    explanation: 'Her bir sipariş durumundan kaç adet kayıt olduğunu ayrı ayrı listeler.',
  },
  {
    number: 43,
    kind: 'write',
    text: 'Teslim süresi en uzun olan siparişi bulan sorguyu yazınız.',
    hint: 'İki tarih arasındaki gün farkını DATEDIFF(teslim_tarihi, siparis_tarihi) ile hesaplayıp DESC LIMIT 1 ile en büyüğünü seçin.',
    modelAnswer:
      'SELECT *, DATEDIFF(teslim_tarihi, siparis_tarihi) AS teslim_suresi\nFROM siparisler\nORDER BY teslim_suresi DESC\nLIMIT 1;',
    explanation: 'DATEDIFF(teslim_tarihi, siparis_tarihi) teslim süresini gün cinsinden hesaplar; azalan sıralama ile en uzun süreli sipariş bulunur.',
  },
  {
    number: 44,
    kind: 'write',
    text: 'Kullanıcı başına siparişlerin ortalama tutarını hesaplayan sorguyu yazınız.',
    hint: 'Önce her siparişin toplam tutarını alt sorguda SUM(urun_fiyati * adet) ile hesaplayın, sonra dış sorguda kullanici_id bazında AVG() alın.',
    modelAnswer:
      'SELECT t.kullanici_id, AVG(t.siparis_tutari) AS ortalama_tutar\nFROM (\n  SELECT s.kullanici_id, s.siparis_id, SUM(sd.urun_fiyati * sd.adet) AS siparis_tutari\n  FROM siparisler s\n  INNER JOIN siparis_detaylari sd ON s.siparis_id = sd.siparis_id\n  GROUP BY s.kullanici_id, s.siparis_id\n) AS t\nGROUP BY t.kullanici_id;',
    explanation: 'Doğrudan satır bazında AVG() almak kalem ortalamasını verir; sipariş bazında ortalama için önce sipariş tutarı toplanmalıdır.',
  },
  {
    number: 45,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT u.urun_adi, COUNT(sd.urun_id) AS toplam\nFROM siparisler s\nJOIN siparis_detaylari sd ON s.siparis_id = sd.siparis_id\nJOIN urunler u ON sd.urun_id = u.id\nWHERE s.siparis_tarihi >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)\nGROUP BY sd.urun_id\nORDER BY toplam DESC;',
    hint: 'DATE_SUB(CURDATE(), INTERVAL 1 MONTH) bugünden 1 ay öncesini hesaplar; WHERE bu tarihten sonraki siparişleri seçer.',
    modelAnswer:
      'Son 1 ay içinde verilen siparişlerde yer alan ürünleri sipariş edilme sayısına göre gruplar ve en çok sipariş edilenden en aza doğru sıralar.',
  },
  {
    number: 46,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet: "SELECT * FROM siparisler WHERE teslim_durumu = 'Teslim Edilmedi';",
    hint: 'WHERE koşulundaki sütun ve metin değerine bakın.',
    modelAnswer:
      "siparisler tablosunda teslim_durumu alanı 'Teslim Edilmedi' olan tüm sipariş kayıtlarını listeler.",
  },
  {
    number: 47,
    kind: 'explain',
    text: 'Aşağıdaki SQL sorgusunun ne yaptığını açıklayınız.',
    codeSnippet:
      'SELECT k.sehir, SUM(sd.urun_fiyati * sd.adet) AS toplam_satis\nFROM kullanicilar k\nJOIN siparisler s ON k.id = s.kullanici_id\nJOIN siparis_detaylari sd ON s.siparis_id = sd.siparis_id\nGROUP BY k.sehir;',
    hint: 'Üç tablo birleştirildikten sonra şehir bazında toplam satış tutarı hesaplanıyor.',
    modelAnswer:
      'kullanicilar, siparisler ve siparis_detaylari tablolarını birleştirerek her şehir için toplam satış tutarını (ürün fiyatı × adet toplamı) hesaplar.',
  },
  {
    number: 48,
    kind: 'write',
    text: 'siparisler tablosunda kullanicilar tablosunda olmayan kullanıcı kimliklerine sahip kayıtları bulan sorguyu yazınız.',
    hint: 'LEFT JOIN + WHERE k.id IS NULL veya NOT IN / NOT EXISTS alt sorgusu kullanabilirsiniz.',
    modelAnswer:
      'SELECT s.*\nFROM siparisler s\nLEFT JOIN kullanicilar k ON s.kullanici_id = k.id\nWHERE k.id IS NULL;',
    explanation: 'LEFT JOIN eşleşmeyen kullanıcı kayıtları için k.id alanını NULL getirir; WHERE k.id IS NULL yetim siparişleri yakalar.',
  },
  {
    number: 49,
    kind: 'write',
    text: 'Ürünlerin kategorisine göre toplam gelir hesaplanır ve en çok gelir getiren kategoriyi bulan sorguyu yazınız.',
    hint: 'siparis_detaylari ve urunler tablolarını birleştirip GROUP BY u.kategori ile SUM(sd.urun_fiyati * sd.adet) hesaplayın, DESC LIMIT 1 ekleyin.',
    modelAnswer:
      'SELECT u.kategori, SUM(sd.urun_fiyati * sd.adet) AS toplam_gelir\nFROM siparis_detaylari sd\nINNER JOIN urunler u ON sd.urun_id = u.id\nGROUP BY u.kategori\nORDER BY toplam_gelir DESC\nLIMIT 1;',
    explanation: 'Kategori bazında toplam satış gelirini hesaplar, azalan sırada sıralar ve en yüksek gelirli kategoriyi getirir.',
  },
];

type RawMcqTuple = [
  number, // app question number (50..109)
  string, // subtopicId
  string, // text
  [OptionKey, string][],
  OptionKey, // correctKey
  string, // explanation
  string? // optional codeSnippet
];

const RAW_MCQ_ITEMS: RawMcqTuple[] = [
  [
    50,
    'vtys-dml',
    'Aşağıdaki SQL komutlarından hangisi mevcut bir tablodaki kayıtların sütun değerlerini değiştirmek için kullanılır?',
    [
      ['A', 'INSERT INTO'],
      ['B', 'UPDATE'],
      ['C', 'ALTER TABLE'],
      ['D', 'SELECT'],
      ['E', 'CREATE'],
    ],
    'B',
    'UPDATE komutu mevcut satırların sütun değerlerini günceller; ALTER TABLE tablo yapısını değiştirir.',
  ],
  [
    51,
    'vtys-dml',
    "Sütunları (donem_id, donem_adi) olan donem tablosuna ID değeri 4 ve adı '2024-Bahar' olan yeni bir kayıt eklemek için doğru SQL ifadesi hangisidir?",
    [
      ['A', "INSERT INTO donem VALUES (4, '2024-Bahar');"],
      ['B', "ADD INTO donem (donem_id, donem_adi) VALUES (4, '2024-Bahar');"],
      ['C', "UPDATE donem SET donem_id = 4, donem_adi = '2024-Bahar';"],
      ['D', "INSERT donem TABLE (4, '2024-Bahar');"],
      ['E', "INSERT donem VALUES (4, '2024-Bahar');"],
    ],
    'A',
    'Yeni satır ekleme sözdizimi INSERT INTO tablo_adi VALUES (...); biçimindedir.',
  ],
  [
    52,
    'vtys-dml',
    "Sütunları (randevu_id, hasta_id, doktor_id, randevu_tarihi, durum) olan randevular tablosunda, randevu_id değeri 15 olan kaydın durumunu 'Iptal' yapmak için hangi sorgu çalıştırılmalıdır?",
    [
      ['A', "UPDATE randevular WHERE randevu_id = 15 SET durum = 'Iptal';"],
      ['B', "MODIFY randevular SET durum = 'Iptal' WHERE randevu_id = 15;"],
      ['C', "UPDATE randevular SET durum = 'Iptal' WHERE randevu_id = 15;"],
      ['D', "INSERT INTO randevular (durum) VALUES ('Iptal') WHERE randevu_id = 15;"],
      ['E', "DELETE FROM randevular SET durum = 'Iptal' WHERE randevu_id = 15;"],
    ],
    'C',
    'UPDATE sözdiziminde SET ifadesi WHERE koşulundan önce gelir: UPDATE tablo SET sütun = değer WHERE koşul.',
  ],
  [
    53,
    'vtys-dml',
    'Sütunları (kayit_id, ogrenci_id, ders_id, vize, final, basari_notu) olan ders_kayit tablosunda aşağıdaki sorgu çalıştırılırsa ne gerçekleşir?',
    [
      ['A', 'Sadece basari_notu NULL olan satırlar silinir.'],
      ['B', 'Tablonun yapısı ve sütunları veritabanından tamamen kaldırılır.'],
      ['C', 'Tablodaki en son eklenen kayıt silinir.'],
      ['D', 'WHERE koşulu belirtilmediği için tablodaki tüm kayıtlar silinir.'],
      ['E', 'Sorgu sözdizimi hatası verir ve hiçbir işlem yapmaz.'],
    ],
    'D',
    'DELETE FROM tablo_adi; sorgusu WHERE koşulu içermediğinde tablodaki tüm satırları siler, tablo yapısı korunur.',
    'DELETE FROM ders_kayit;',
  ],
  [
    54,
    'vtys-dml',
    "Aşağıdaki UPDATE sorgularından hangisi sütunları (kitapno, kitapadi, sayfasayisi, puan) olan kitap tablosunda sayfa sayısı 400'den fazla olan kitapların puanını 0.25 puan artırır?",
    [
      ['A', 'UPDATE kitap SET puan + 0.25 WHERE sayfasayisi > 400;'],
      ['B', 'UPDATE kitap SET puan = 0.25 WHERE sayfasayisi > 400;'],
      ['C', 'UPDATE kitap SET puan = puan + 0.25 HAVING sayfasayisi > 400;'],
      ['D', 'UPDATE kitap SET puan = puan + 0.25 WHERE sayfasayisi >= 400;'],
      ['E', 'UPDATE kitap SET puan = puan + 0.25 WHERE sayfasayisi > 400;'],
    ],
    'E',
    'Mevcut değeri artırmak için puan = puan + 0.25 ve "400\'den fazla" koşulu için > 400 kullanılır.',
  ],
  [
    55,
    'vtys-dml',
    "bolumler(bolum_id, bolum_adi) ve doktorlar(doktor_id, ad, soyad, bolum_id) tabloları arasında Foreign Key ilişkisi vardır ve ON DELETE CASCADE tanımlı değildir. İçinde aktif doktor kayıtları bulunan 2 numaralı bölümü silmek için 'DELETE FROM bolumler WHERE bolum_id = 2;' çalıştırıldığında hangi durum oluşur?",
    [
      ['A', 'Önce 2 numaralı bölüm silinir, doktorların bolum_id alanı otomatik NULL olur.'],
      ['B', 'Referans bütünlüğü kısıtlaması (Foreign Key) nedeniyle silme işlemi engellenir ve hata verir.'],
      ['C', '2 numaralı bölüm ve o bölüme bağlı tüm doktorlar otomatik olarak silinir.'],
      ['D', 'Sorgu hata vermez ancak etkilenen satır sayısı 0 olarak döner.'],
      ['E', 'Doktorlar tablosundaki ilgili kayıtlar otomatik olarak 1 numaralı bölüme aktarılır.'],
    ],
    'B',
    'ON DELETE CASCADE tanımlı değilse alt tabloda referans verilen ana kayıt silinemez ve Foreign Key hatası oluşur.',
  ],
  [
    56,
    'vtys-sorgu',
    "SQL'de bir sütundaki değerin tanımsız/boş (NULL) olup olmadığını kontrol etmek için doğru ifade hangisidir?",
    [
      ['A', 'WHERE ogretim_id = NULL'],
      ['B', 'WHERE ogretim_id == NULL'],
      ['C', 'WHERE ogretim_id IS NULL'],
      ['D', 'WHERE ogretim_id LIKE NULL'],
      ['E', 'WHERE ogretim_id IN (NULL)'],
    ],
    'C',
    'NULL bir değer değil bilinmezlik durumu olduğundan = yerine IS NULL operatörü kullanılır.',
  ],
  [
    57,
    'vtys-sorgu',
    'Sütunları (ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, bolum_id, kayit_yili) olan ogrenci tablosunda kayıt yıllarını tekrar etmeden (tekil olarak) listeleyen sorgu hangisidir?',
    [
      ['A', 'SELECT UNIQUE kayit_yili FROM ogrenci;'],
      ['B', 'SELECT DISTINCT kayit_yili FROM ogrenci;'],
      ['C', 'SELECT kayit_yili FROM ogrenci GROUP BY ogrenci_id;'],
      ['D', 'SELECT SINGLE kayit_yili FROM ogrenci;'],
      ['E', 'SELECT ONLY kayit_yili FROM ogrenci;'],
    ],
    'B',
    'Tekrarlayan değerleri kaldırmak için standart SQL’de SELECT DISTINCT kullanılır.',
  ],
  [
    58,
    'vtys-sorgu',
    "Sütunları (hasta_id, tc_no, ad, soyad, dogum_tarihi, cinsiyet, adres) olan hastalar tablosunda, adı 'A' harfi ile başlayan hastaları listeleyen sorgu hangisidir?",
    [
      ['A', "SELECT * FROM hastalar WHERE ad LIKE '%A';"],
      ['B', "SELECT * FROM hastalar WHERE ad = 'A%';"],
      ['C', "SELECT * FROM hastalar WHERE ad LIKE '_A%';"],
      ['D', "SELECT * FROM hastalar WHERE ad LIKE 'A%';"],
      ['E', "SELECT * FROM hastalar WHERE ad IN ('A%');"],
    ],
    'D',
    "LIKE 'A%' ifadesi A ile başlayıp ardından sıfır veya daha fazla karakter gelen kayıtları eşleştirir.",
  ],
  [
    59,
    'vtys-sorgu',
    'Sütunları (recete_id, muayene_id, ilac_adi, doz, sure_gun) olan receteler tablosunda kullanım süresi (sure_gun) 7 ile 14 gün arasında (sınırlar dâhil) olan kayıtları getiren sorgu hangisidir?',
    [
      ['A', 'SELECT * FROM receteler WHERE sure_gun BETWEEN 7 AND 14;'],
      ['B', 'SELECT * FROM receteler WHERE sure_gun IN (7, 14);'],
      ['C', 'SELECT * FROM receteler WHERE sure_gun > 7 AND sure_gun < 14;'],
      ['D', 'SELECT * FROM receteler WHERE sure_gun BETWEEN 7 TO 14;'],
      ['E', 'SELECT * FROM receteler WHERE sure_gun = 7 OR 14;'],
    ],
    'A',
    'BETWEEN alt AND üst operatörü her iki sınır değeri de kapsar.',
  ],
  [
    60,
    'vtys-sorgu',
    'Sütunları (ders_id, ders_kodu, ders_adi, kredi, bolum_id, ogretim_id) olan ders tablosunda henüz öğretim elemanı atanmamış dersleri listeleyen sorgu hangisidir?',
    [
      ['A', 'SELECT ders_kodu, ders_adi FROM ders WHERE ogretim_id = 0;'],
      ['B', "SELECT ders_kodu, ders_adi FROM ders WHERE ogretim_id = '';"],
      ['C', 'SELECT ders_kodu, ders_adi FROM ders WHERE ogretim_id IS NOT NULL;'],
      ['D', 'SELECT ders_kodu, ders_adi FROM ders WHERE ogretim_id != NULL;'],
      ['E', 'SELECT ders_kodu, ders_adi FROM ders WHERE ogretim_id IS NULL;'],
    ],
    'E',
    'Henüz atama yapılmamış yabancı anahtar sütunu NULL olur ve IS NULL ile sorgulanır.',
  ],
  [
    61,
    'vtys-sorgu',
    'Sütunları (kitapno, isbnno, kitapadi, yazarno, turno, sayfasayisi, puan) olan kitap tablosunda aşağıdaki sorgunun işlevi nedir?',
    [
      ['A', "Sayfa sayısı 3'ten büyük olan kitapları alfabetik sıralar."],
      ['B', 'Sayfa sayısı en az olan ilk 3 kitabı listeler.'],
      ['C', 'Sayfa sayısı en fazla olan ilk 3 kitabı büyükten küçüğe sıralayarak listeler.'],
      ['D', 'Tablodaki ilk 3 kitabı eklenme sırasına göre getirir.'],
      ['E', "Sayfa sayısı 3'e eşit olan kitapları azalan sırada getirir."],
    ],
    'C',
    'ORDER BY sayfasayisi DESC büyükten küçüğe sıralar, LIMIT 3 ilk 3 kaydı getirir.',
    'SELECT kitapadi, sayfasayisi FROM kitap ORDER BY sayfasayisi DESC LIMIT 3;',
  ],
  [
    62,
    'vtys-sorgu',
    'Sütunları (ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, bolum_id, kayit_yili) olan ogrenci tablosunda, 1 numaralı bölümde okuyan ve kayıt yılı 2023 veya 2024 olan öğrencileri doğru listeleyen sorgu hangisidir?',
    [
      ['A', 'SELECT * FROM ogrenci WHERE bolum_id = 1 AND kayit_yili = 2023 OR kayit_yili = 2024;'],
      ['B', 'SELECT * FROM ogrenci WHERE bolum_id = 1 AND (kayit_yili = 2023 OR kayit_yili = 2024);'],
      ['C', 'SELECT * FROM ogrenci WHERE bolum_id = 1 OR kayit_yili IN (2023, 2024);'],
      ['D', 'SELECT * FROM ogrenci WHERE (bolum_id = 1 AND kayit_yili = 2023) AND kayit_yili = 2024;'],
      ['E', 'SELECT * FROM ogrenci WHERE bolum_id IN (1, 2023, 2024);'],
    ],
    'B',
    'AND operatörü OR’dan öncelikli olduğu için OR koşulu mutlaka parantez içine alınmalıdır.',
  ],
  [
    63,
    'vtys-sorgu',
    "Sütunları (ucus_id, ucak_id, kalkis, varis, tarih) olan ucus tablosunda kalkış yeri 'Istanbul', 'Ankara' veya 'Izmir' olan uçuşları en kısa ve standart biçimde filtreleyen ifade hangisidir?",
    [
      ['A', "WHERE kalkis LIKE ('Istanbul', 'Ankara', 'Izmir')"],
      ['B', "WHERE kalkis BETWEEN 'Istanbul' AND 'Izmir'"],
      ['C', "WHERE kalkis = 'Istanbul' AND kalkis = 'Ankara' AND kalkis = 'Izmir'"],
      ['D', "WHERE kalkis IN ('Istanbul', 'Ankara', 'Izmir')"],
      ['E', "WHERE kalkis HAS ('Istanbul', 'Ankara', 'Izmir')"],
    ],
    'D',
    'IN operatörü bir değerin verilen listedeki herhangi bir öğeyle eşleşip eşleşmediğini kontrol eder.',
  ],
  [
    64,
    'vtys-sorgu',
    "Sütunları (ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, bolum_id, kayit_yili) olan ogrenci tablosunda 'WHERE ogrenci_no LIKE '240100_'' koşulu hangi kayıtları döndürür?",
    [
      ['A', "Öğrenci numarası '240100' ile başlayan ve ardından tam olarak 1 karakter gelen kayıtları"],
      ['B', "Öğrenci numarası '240100' ile başlayan ve ardından sıfır veya daha fazla karakter gelen kayıtları"],
      ['C', "Öğrenci numarası sadece '240100_' metnine eşit olan kayıtları"],
      ['D', "Öğrenci numarası içinde herhangi bir yerde '240100' geçen tüm kayıtları"],
      ['E', "Öğrenci numarası '240100' ile biten tüm kayıtları"],
    ],
    'A',
    'LIKE deseninde alt çizgi (_) joker karakteri tam olarak tek bir karakteri temsil eder.',
  ],
  [
    65,
    'vtys-sorgu',
    'Sütunları (kayit_id, ogrenci_id, ders_id, donem_id, vize, final, basari_notu) olan ders_kayit tablosunda aşağıdaki sorgu nasıl bir sıralama üretir?',
    [
      ['A', 'Tüm kayıtları önce başarı notuna göre azalan, sonra dönem numarasına göre artan sıralar.'],
      ['B', 'Sadece en yüksek başarı notuna sahip dönemi getirir.'],
      ['C', 'Kayıtları dönem numarasına göre küçükten büyüğe sıralar; aynı dönemdeki kayıtları kendi içinde başarı notuna göre büyükten küçüğe sıralar.'],
      ['D', 'Dönem numarası ile başarı notunu toplayarak büyükten küçüğe sıralar.'],
      ['E', 'İki farklı sıralama yönü (ASC ve DESC) aynı sorguda kullanılamayacağı için hata verir.'],
    ],
    'C',
    'ORDER BY soldan sağa önceliklidir: önce donem_id artan, eşit olanlar kendi içinde basari_notu azalan sıralanır.',
    'SELECT donem_id, ogrenci_id, basari_notu FROM ders_kayit ORDER BY donem_id ASC, basari_notu DESC;',
  ],
  [
    66,
    'vtys-sorgu',
    'Sütunları (ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, kayit_yili) olan ogrenci tablosunda aşağıdaki sorgu çalıştırıldığında ne olur?',
    [
      ['A', 'kayit_yili sütunu SELECT listesinde yer almadığı için sözdizimi hatası verir.'],
      ['B', 'kayit_yili sütunu ekranda gösterilmez ancak kayıtlar kayıt yılına göre yeniden eskiye sıralanmış olarak gelir.'],
      ['C', 'Sorgu çalışır fakat ORDER BY kayit_yili ifadesi yok sayılır ve sıralama yapılmaz.'],
      ['D', 'kayit_yili sütunu otomatik olarak sonuç tablosunun en sağına eklenir.'],
      ['E', 'Sadece 2024 yılında kayıt olan öğrencileri getirir.'],
    ],
    'B',
    'ORDER BY ifadesinde kullanılan sütunun SELECT listesinde bulunması zorunlu değildir.',
    'SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci ORDER BY kayit_yili DESC;',
  ],
  [
    67,
    'vtys-sorgu',
    'Sütunları (ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad) olan ogrenci tablosunda ID sırasına göre ilk 5 öğrenciyi atlayıp sonraki 5 öğrenciyi (6-10. sıralardaki kayıtları) getiren sorgu hangisidir?',
    [
      ['A', 'SELECT * FROM ogrenci ORDER BY ogrenci_id ASC LIMIT 5, 10;'],
      ['B', 'SELECT * FROM ogrenci ORDER BY ogrenci_id ASC SKIP 5 TAKE 5;'],
      ['C', 'SELECT * FROM ogrenci ORDER BY ogrenci_id ASC OFFSET 5;'],
      ['D', 'SELECT * FROM ogrenci ORDER BY ogrenci_id ASC LIMIT 10 WHERE ogrenci_id > 5;'],
      ['E', 'SELECT * FROM ogrenci ORDER BY ogrenci_id ASC LIMIT 5 OFFSET 5;'],
    ],
    'E',
    'LIMIT 5 OFFSET 5 ifadesi ilk 5 kaydı atlar ve ardından 5 kayıt getirir.',
  ],
  [
    68,
    'vtys-sorgu',
    "Sütunları (hasta_id, ad, soyad, adres) olan hastalar tablosunda adresi 'Istanbul Kadikoy' veya 'Istanbul Uskudar' olan hastaları filtrelemek isteyen bir öğrenci 'WHERE adres LIKE '%Kadikoy%' OR adres LIKE '%Uskudar%'' yerine 'WHERE adres IN ('Kadikoy', 'Uskudar')' yazarsa nasıl bir sonuç alır?",
    [
      ['A', 'Tam olarak aynı kayıtları getirir çünkü IN operatörü metin içinde arama yapar.'],
      ['B', 'Sorgu sözdizimi hatası verir çünkü IN operatörü yalnızca sayısal alanlarda kullanılır.'],
      ['C', "Sadece adres alanı 'Kadikoy' ile başlayan kayıtları getirir."],
      ['D', "Adres sütununda tam eşleşme ('Kadikoy' veya 'Uskudar') aradığı için 'Istanbul Kadikoy' kayıtlarını bulamaz ve boş sonuç döndürür."],
      ['E', 'Tüm hastalar tablosunu filtresiz olarak döndürür.'],
    ],
    'D',
    'IN operatörü kısmi desen araması değil tam eşitlik (=) karşılaştırması yapar.',
  ],
  [
    69,
    'vtys-sorgu',
    "Sütunları (kayit_id, ogrenci_id, ders_id, vize, final) olan ders_kayit tablosunda vize değeri 60 ve final değeri NULL olan bir satır için 'SELECT (vize * 0.4 + final * 0.6) AS sonuc FROM ders_kayit;' sorgusu çalıştırıldığında bu satırın sonuc değeri ne olur?",
    [
      ['A', 'NULL'],
      ['B', '24'],
      ['C', '60'],
      ['D', '0'],
      ['E', 'Hata verir'],
    ],
    'A',
    'SQL’de NULL ile yapılan herhangi bir aritmetik işlemin sonucu her zaman NULL olur.',
  ],
  [
    70,
    'vtys-kumeleme',
    "SQL'de bir tablodaki belirtilen sayısal sütunun değerlerinin toplamını hesaplayan kümeleme fonksiyonu hangisidir?",
    [
      ['A', 'COUNT()'],
      ['B', 'SUM()'],
      ['C', 'AVG()'],
      ['D', 'MAX()'],
      ['E', 'TOTAL()'],
    ],
    'B',
    'SUM() sayısal sütundaki değerlerin toplamını hesaplar.',
  ],
  [
    71,
    'vtys-kumeleme',
    'Sütunları (ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, bolum_id, kayit_yili) olan ogrenci tablosunda toplam öğrenci sayısını döndüren sorgu hangisidir?',
    [
      ['A', 'SELECT SUM(*) FROM ogrenci;'],
      ['B', 'SELECT COUNT(ogrenci) FROM ogrenci;'],
      ['C', 'SELECT COUNT(*) FROM ogrenci;'],
      ['D', 'SELECT AVG(*) FROM ogrenci;'],
      ['E', 'SELECT MAX(ogrenci_id) FROM ogrenci;'],
    ],
    'C',
    'COUNT(*) tablodaki toplam satır sayısını verir.',
  ],
  [
    72,
    'vtys-kumeleme',
    'Sütunları (recete_id, muayene_id, ilac_adi, doz, sure_gun) olan receteler tablosunda ilaçların ortalama kullanım süresini hesaplayan sorgu hangisidir?',
    [
      ['A', 'SELECT AVG(sure_gun) FROM receteler;'],
      ['B', 'SELECT SUM(sure_gun) FROM receteler;'],
      ['C', 'SELECT COUNT(sure_gun) FROM receteler;'],
      ['D', 'SELECT MIN(sure_gun) FROM receteler;'],
      ['E', 'SELECT MEDIAN(sure_gun) FROM receteler;'],
    ],
    'A',
    'AVG() fonksiyonu bir sütunun aritmetik ortalamasını hesaplar.',
  ],
  [
    73,
    'vtys-kumeleme',
    "SQL'de GROUP BY ifadesiyle oluşturulmuş gruplar üzerinde kümeleme fonksiyonlarına dayalı koşul (filtreleme) uygulamak için hangi anahtar sözcük kullanılır?",
    [
      ['A', 'WHERE'],
      ['B', 'ORDER BY'],
      ['C', 'DISTINCT'],
      ['D', 'HAVING'],
      ['E', 'BETWEEN'],
    ],
    'D',
    'WHERE satırları, HAVING ise GROUP BY sonrası oluşan grupları filtreler.',
  ],
  [
    74,
    'vtys-kumeleme',
    'Sütunları (randevu_id, hasta_id, doktor_id, randevu_tarihi, durum) olan randevular tablosunda aşağıdaki sorgu neyi hesaplar?',
    [
      ['A', 'Sistemdeki toplam randevu sayısını tek satırda verir.'],
      ['B', "Sadece durumu 'Geldi' olan randevuları listeler."],
      ['C', 'Her bir doktorun toplam randevu sayısını listeler.'],
      ['D', 'Randevuları tarih sırasına göre gruplar.'],
      ['E', "Her bir randevu durumundan ('Geldi', 'Iptal', 'Gelmedi') kaç adet kayıt olduğunu ayrı ayrı hesaplar."],
    ],
    'E',
    'GROUP BY durum her farklı durum değeri için ayrı grup oluşturur ve COUNT(*) o gruptaki kayıt sayısını verir.',
    'SELECT durum, COUNT(*) AS randevu_sayisi FROM randevular GROUP BY durum;',
  ],
  [
    75,
    'vtys-kumeleme',
    "Sütunları (kayit_id, ogrenci_id, ders_id, vize, final, basari_notu) olan ders_kayit tablosunda toplam 20 satır vardır ve bu satırlardan 4 tanesinde final sütunu NULL değerindedir. 'SELECT COUNT(*), COUNT(final) FROM ders_kayit;' sorgusunun çıktısı sırasıyla ne olur?",
    [
      ['A', '20 ve 20'],
      ['B', '20 ve 16'],
      ['C', '16 ve 20'],
      ['D', '16 ve 16'],
      ['E', '20 ve 4'],
    ],
    'B',
    'COUNT(*) tüm 20 satırı sayar; COUNT(final) ise NULL olan 4 satırı hariç tutarak 16 döndürür.',
  ],
  [
    76,
    'vtys-kumeleme',
    'Sütunları (doktor_id, ad, soyad, uzmanlik, bolum_id) olan doktorlar tablosunda her bölümde (bolum_id) kaç doktor görev yaptığını listeleyen sorgu hangisidir?',
    [
      ['A', 'SELECT bolum_id, COUNT(*) FROM doktorlar;'],
      ['B', 'SELECT bolum_id, SUM(doktor_id) FROM doktorlar GROUP BY bolum_id;'],
      ['C', 'SELECT bolum_id, COUNT(*) FROM doktorlar GROUP BY bolum_id;'],
      ['D', 'SELECT COUNT(bolum_id) FROM doktorlar ORDER BY bolum_id;'],
      ['E', 'SELECT bolum_id, COUNT(*) FROM doktorlar HAVING bolum_id;'],
    ],
    'C',
    'Her bölüm için doktor sayısını bulmak için GROUP BY bolum_id ile COUNT(*) kullanılır.',
  ],
  [
    77,
    'vtys-kumeleme',
    'Sütunları (kayit_id, ogrenci_id, ders_id, vize, final, basari_notu) olan ders_kayit tablosunda her dersin en yüksek ve en düşük final notunu listeleyen sorgu hangisidir?',
    [
      ['A', 'SELECT ders_id, MAX(final), MIN(final) FROM ders_kayit GROUP BY ders_id;'],
      ['B', 'SELECT ders_id, TOP(final), BOTTOM(final) FROM ders_kayit GROUP BY ders_id;'],
      ['C', 'SELECT MAX(final), MIN(final) FROM ders_kayit ORDER BY ders_id;'],
      ['D', 'SELECT ders_id, AVG(final), SUM(final) FROM ders_kayit GROUP BY ders_id;'],
      ['E', 'SELECT ders_id, MAX(final), MIN(final) FROM ders_kayit HAVING ders_id;'],
    ],
    'A',
    'En yüksek ve en düşük değerler için MAX() ve MIN() fonksiyonları GROUP BY ders_id ile birlikte kullanılır.',
  ],
  [
    78,
    'vtys-kumeleme',
    "Sütunları (ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, bolum_id, kayit_yili) olan ogrenci tablosunda 3'ten fazla öğrencisi bulunan bölümlerin bolum_id ve öğrenci sayısını getiren doğru sorgu hangisidir?",
    [
      ['A', 'SELECT bolum_id, COUNT(*) FROM ogrenci WHERE COUNT(*) > 3 GROUP BY bolum_id;'],
      ['B', 'SELECT bolum_id, COUNT(*) FROM ogrenci HAVING COUNT(*) > 3;'],
      ['C', 'SELECT bolum_id, COUNT(*) FROM ogrenci GROUP BY bolum_id ORDER BY COUNT(*) > 3;'],
      ['D', 'SELECT bolum_id, COUNT(*) FROM ogrenci GROUP BY bolum_id HAVING COUNT(*) > 3;'],
      ['E', 'SELECT bolum_id, SUM(*) FROM ogrenci GROUP BY bolum_id HAVING SUM(*) > 3;'],
    ],
    'D',
    'Kümeleme fonksiyonu koşulu (COUNT(*) > 3) GROUP BY sonrasında HAVING ile yazılır.',
  ],
  [
    79,
    'vtys-kumeleme',
    'Sütunları (islemno, ogrno, kitapno, atarih, vtarih) olan islem tablosunda en az 5 kez ödünç alınmış kitapların kitapno bilgisini ve ödünç alınma sayısını veren sorgu hangisidir?',
    [
      ['A', 'SELECT kitapno, COUNT(*) FROM islem WHERE COUNT(*) >= 5 GROUP BY kitapno;'],
      ['B', 'SELECT kitapno, COUNT(*) FROM islem GROUP BY kitapno HAVING COUNT(*) > 5;'],
      ['C', 'SELECT kitapno, COUNT(*) FROM islem GROUP BY ogrno HAVING COUNT(*) >= 5;'],
      ['D', 'SELECT kitapno, SUM(islemno) FROM islem GROUP BY kitapno HAVING COUNT(*) >= 5;'],
      ['E', 'SELECT kitapno, COUNT(*) FROM islem GROUP BY kitapno HAVING COUNT(*) >= 5;'],
    ],
    'E',
    '"En az 5 kez" koşulu >= 5 anlamına gelir ve kitap bazında gruplama için GROUP BY kitapno kullanılır.',
  ],
  [
    80,
    'vtys-kumeleme',
    'Bir SQL sorgusunda WHERE ve HAVING ifadeleri birlikte kullanıldığında veritabanı motorunun mantıksal çalışma sırası nasıl işler?',
    [
      ['A', 'Önce HAVING ile gruplar filtrelenir, sonra WHERE ile tekil satırlar elenir.'],
      ['B', 'Önce WHERE ile satırlar filtrelenir, ardından GROUP BY ile gruplanır ve son olarak HAVING ile gruplar filtrelenir.'],
      ['C', 'Önce GROUP BY çalışır, sonra ORDER BY, ardından WHERE ve HAVING aynı anda çalışır.'],
      ['D', 'WHERE ve HAVING birbirinin tamamen aynısıdır; hangisi önce yazılırsa o çalışır.'],
      ['E', 'SELECT listesi hesaplandıktan sonra WHERE ve HAVING en son adımda çalıştırılır.'],
    ],
    'B',
    'Mantıksal yürütme sırası: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.',
  ],
  [
    81,
    'vtys-kumeleme',
    'Sütunları (kayit_id, ogrenci_id, ders_id, donem_id, basari_notu) olan ders_kayit tablosunda aşağıdaki sorgu çalıştırıldığında neden hata alınır?',
    [
      ['A', 'AVG(basari_notu) fonksiyonu GROUP BY ile birlikte kullanılamaz.'],
      ['B', 'donem_id alanı sayısal olduğu için gruplama yapılamaz.'],
      ['C', 'SELECT listesinde yer alan ve kümeleme fonksiyonu içinde olmayan ogrenci_id sütunu GROUP BY ifadesinde yer almamaktadır.'],
      ['D', 'Sorguda HAVING ifadesi eksik olduğu için sözdizimi hatası oluşur.'],
      ['E', 'FROM ders_kayit ifadesinden sonra WHERE yazılması zorunludur.'],
    ],
    'C',
    'GROUP BY kuralına göre SELECT listesindeki kümeleme dışı her sütun GROUP BY listesinde de yer almalıdır.',
    'SELECT donem_id, ogrenci_id, AVG(basari_notu) FROM ders_kayit GROUP BY donem_id;',
  ],
  [
    82,
    'vtys-kumeleme',
    'Sütunları (bilet_id, yolcu_id, ucus_id, koltuk_no) olan bilet tablosunda aynı uçuşta birden fazla bileti olan yolcuları tespit etmek için doğru GROUP BY ve HAVING yapısı hangisidir?',
    [
      ['A', 'SELECT yolcu_id, ucus_id, COUNT(*) FROM bilet GROUP BY yolcu_id, ucus_id HAVING COUNT(*) > 1;'],
      ['B', 'SELECT yolcu_id, COUNT(*) FROM bilet GROUP BY yolcu_id HAVING COUNT(*) > 1;'],
      ['C', 'SELECT ucus_id, COUNT(*) FROM bilet GROUP BY ucus_id HAVING COUNT(*) > 1;'],
      ['D', 'SELECT yolcu_id, ucus_id FROM bilet WHERE COUNT(bilet_id) > 1;'],
      ['E', 'SELECT DISTINCT yolcu_id, ucus_id FROM bilet HAVING COUNT(*) > 1;'],
    ],
    'A',
    'Aynı yolcu-uçuş çiftinde birden fazla kayıt yakalamak için her iki sütunla gruplama yapılır: GROUP BY yolcu_id, ucus_id.',
  ],
  [
    83,
    'vtys-kumeleme',
    "Sütunları (kayit_id, ogrenci_id, ders_id, donem_id, basari_notu) olan ders_kayit tablosunda, sadece 3 numaralı döneme ait kayıtlar içinden başarı notu ortalaması 70'in üzerinde olan dersleri getiren en verimli ve doğru sorgu hangisidir?",
    [
      ['A', 'SELECT ders_id, AVG(basari_notu) FROM ders_kayit GROUP BY ders_id HAVING AVG(basari_notu) > 70 AND donem_id = 3;'],
      ['B', 'SELECT ders_id, AVG(basari_notu) FROM ders_kayit WHERE donem_id = 3 AND AVG(basari_notu) > 70 GROUP BY ders_id;'],
      ['C', 'SELECT ders_id, AVG(basari_notu) FROM ders_kayit GROUP BY ders_id, donem_id WHERE donem_id = 3 HAVING AVG(basari_notu) > 70;'],
      ['D', 'SELECT ders_id, AVG(basari_notu) FROM ders_kayit WHERE donem_id = 3 GROUP BY ders_id HAVING AVG(basari_notu) > 70;'],
      ['E', 'SELECT ders_id, AVG(basari_notu) FROM ders_kayit HAVING donem_id = 3 AND AVG(basari_notu) > 70;'],
    ],
    'D',
    'Satır koşulu (donem_id = 3) gruplamadan önce WHERE ile, kümeleme koşulu (AVG > 70) gruplamadan sonra HAVING ile filtrelenir.',
  ],
  [
    84,
    'vtys-join',
    'İki tabloyu birleştirirken yalnızca her iki tabloda da eşleşme koşulunu (ON) sağlayan kayıtları sonuç kümesine dâhil eden birleştirme türü hangisidir?',
    [
      ['A', 'LEFT JOIN'],
      ['B', 'RIGHT JOIN'],
      ['C', 'INNER JOIN'],
      ['D', 'FULL OUTER JOIN'],
      ['E', 'CROSS JOIN'],
    ],
    'C',
    'INNER JOIN yalnızca iki tabloda eşleşen kayıtların kesişimini döndürür.',
  ],
  [
    85,
    'vtys-join',
    'Sütunları ogrenci(ogrenci_id, ogrenci_ad, bolum_id) ve bolum(bolum_id, bolum_adi) olan iki tabloyu bölüm numaraları üzerinden birleştiren doğru ifade hangisidir?',
    [
      ['A', 'FROM ogrenci o INNER JOIN bolum b ON o.bolum_id = b.bolum_id'],
      ['B', 'FROM ogrenci o INNER JOIN bolum b WHERE o.ogrenci_id = b.bolum_id'],
      ['C', 'FROM ogrenci o INNER JOIN bolum b GROUP BY o.bolum_id = b.bolum_id'],
      ['D', 'FROM ogrenci o JOIN bolum b HAVING o.bolum_id = b.bolum_id'],
      ['E', 'FROM ogrenci o MERGE bolum b ON o.bolum_id = b.bolum_id'],
    ],
    'A',
    'JOIN birleştirme koşulu ON anahtar sözcüğü ile ilgili anahtar sütunlar üzerinden yazılır.',
  ],
  [
    86,
    'vtys-join',
    "A Tablosu ile B Tablosu arasında 'SELECT * FROM A LEFT JOIN B ON A.id = B.a_id;' sorgusu çalıştırıldığında aşağıdakilerden hangisi kesinlikle doğrudur?",
    [
      ['A', 'Yalnızca B tablosunda karşılığı bulunan A kayıtları gelir.'],
      ['B', 'B tablosundaki tüm kayıtlar gelir, A tablosunda karşılığı olmayanlar NULL görünür.'],
      ['C', 'Her iki tablodaki eşleşmeyen tüm kayıtlar elenir.'],
      ['D', 'A tablosundaki tüm kayıtlar gelir; B tablosunda eşleşmesi olmayan satırların B sütunları NULL olarak döner.'],
      ['E', 'Sonuç kümesindeki satır sayısı A tablosunun satır sayısından her zaman az olur.'],
    ],
    'D',
    'LEFT JOIN sol tablodaki (A) tüm kayıtları korur; sağ tabloda (B) eşleşmeyen alanlara NULL yerleştirir.',
  ],
  [
    87,
    'vtys-join',
    'Sütunları ders(ders_id, ders_kodu, ders_adi, ogretim_id) ve ogretim_elemani(ogretim_id, ad_soyad) olan tablolarda, henüz öğretim elemanı atanmamış (ogretim_id IS NULL) dersler dâhil tüm dersleri ve varsa hocalarını listeleyen sorgu hangisidir?',
    [
      ['A', 'SELECT d.ders_kodu, d.ders_adi, oe.ad_soyad FROM ders d INNER JOIN ogretim_elemani oe ON d.ogretim_id = oe.ogretim_id;'],
      ['B', 'SELECT d.ders_kodu, d.ders_adi, oe.ad_soyad FROM ders d LEFT JOIN ogretim_elemani oe ON d.ogretim_id = oe.ogretim_id;'],
      ['C', 'SELECT d.ders_kodu, d.ders_adi, oe.ad_soyad FROM ders d RIGHT JOIN ogretim_elemani oe ON d.ogretim_id = oe.ogretim_id;'],
      ['D', 'SELECT d.ders_kodu, d.ders_adi, oe.ad_soyad FROM ogretim_elemani oe LEFT JOIN ders d ON d.ogretim_id = oe.ogretim_id;'],
      ['E', 'SELECT d.ders_kodu, d.ders_adi, oe.ad_soyad FROM ders d INNER JOIN ogretim_elemani oe ON d.ders_id = oe.ogretim_id;'],
    ],
    'B',
    'Tüm derslerin (hocası olmayanlar dahil) gelmesi için sol tablo ders olacak şekilde LEFT JOIN kullanılır.',
  ],
  [
    88,
    'vtys-join',
    'Sütunları hastalar(hasta_id, tc_no, ad, soyad) ve muayeneler(muayene_id, hasta_id, doktor_id, muayene_tarihi) olan tablolarda bugüne kadar hiç muayene olmamış hastaları listeleyen sorgu hangisidir?',
    [
      ['A', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h INNER JOIN muayeneler m ON h.hasta_id = m.hasta_id WHERE m.muayene_id IS NULL;'],
      ['B', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h LEFT JOIN muayeneler m ON h.hasta_id = m.hasta_id WHERE m.muayene_id IS NOT NULL;'],
      ['C', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h RIGHT JOIN muayeneler m ON h.hasta_id = m.hasta_id WHERE m.muayene_id IS NULL;'],
      ['D', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h LEFT JOIN muayeneler m ON h.hasta_id = m.hasta_id WHERE h.hasta_id IS NULL;'],
      ['E', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h LEFT JOIN muayeneler m ON h.hasta_id = m.hasta_id WHERE m.muayene_id IS NULL;'],
    ],
    'E',
    'Eşleşmeyen kayıtları bulma (anti-join) kalıbı: LEFT JOIN sonrasında sağ tablonun birincil anahtarı IS NULL kontrol edilir.',
  ],
  [
    89,
    'vtys-join',
    'Sütunları ucus(ucus_id, ucak_id, kalkis, varis) ve bilet(bilet_id, yolcu_id, ucus_id, koltuk_no) olan tablolarda aşağıdaki sorgu neyi döndürür?',
    [
      ['A', 'En az bir bileti satılmış uçuşları listeler.'],
      ['B', 'Tüm uçuşları ve satılan bilet numaralarını listeler.'],
      ['C', 'Henüz hiç bileti satılmamış uçuşları listeler.'],
      ['D', 'Bileti olup uçuş kaydı silinmiş yolcuları listeler.'],
      ['E', 'Koltuk numarası atanmamış biletleri listeler.'],
    ],
    'C',
    'ucus LEFT JOIN bilet ... WHERE b.bilet_id IS NULL ifadesi bilet tablosunda hiç karşılığı olmayan uçuşları verir.',
    'SELECT u.ucus_id, u.kalkis, u.varis FROM ucus u LEFT JOIN bilet b ON u.ucus_id = b.ucus_id WHERE b.bilet_id IS NULL;',
  ],
  [
    90,
    'vtys-join',
    'Sütunları ogrenci(ogrenci_id, ogrenci_ad, bolum_id), bolum(bolum_id, bolum_adi, program_id) ve program(program_id, program_adi) olan üç tabloyu birleştirerek öğrencinin adını, bölüm adını ve program adını (Önlisans/Lisans) getiren sorgu hangisidir?',
    [
      ['A', 'SELECT o.ogrenci_ad, b.bolum_adi, p.program_adi FROM ogrenci o INNER JOIN bolum b ON o.bolum_id = b.bolum_id INNER JOIN program p ON b.program_id = p.program_id;'],
      ['B', 'SELECT o.ogrenci_ad, b.bolum_adi, p.program_adi FROM ogrenci o INNER JOIN bolum b ON o.bolum_id = b.bolum_id INNER JOIN program p ON o.ogrenci_id = p.program_id;'],
      ['C', 'SELECT o.ogrenci_ad, b.bolum_adi, p.program_adi FROM ogrenci o INNER JOIN program p ON o.bolum_id = p.program_id;'],
      ['D', 'SELECT o.ogrenci_ad, o.bolum_adi, b.program_adi FROM ogrenci o INNER JOIN bolum b ON o.bolum_id = b.bolum_id INNER JOIN program p ON b.program_id = p.program_id;'],
      ['E', 'SELECT o.ogrenci_ad, b.bolum_adi, p.program_adi FROM bolum b INNER JOIN program p ON o.bolum_id = b.bolum_id;'],
    ],
    'A',
    'ogrenci → bolum (bolum_id) ve bolum → program (program_id) zinciri doğru anahtarlar ve doğru tablo takma adlarıyla kurulmuştur.',
  ],
  [
    91,
    'vtys-join',
    'Sütunları doktorlar(doktor_id, ad, soyad, bolum_id) ve bolumler(bolum_id, bolum_adi) olan tablolarda her bölümün adını ve o bölümdeki toplam doktor sayısını (doktoru olmayan yeni bölümler 0 görünecek şekilde) getiren sorgu hangisidir?',
    [
      ['A', 'SELECT b.bolum_adi, COUNT(*) FROM bolumler b INNER JOIN doktorlar d ON b.bolum_id = d.bolum_id GROUP BY b.bolum_adi;'],
      ['B', 'SELECT b.bolum_adi, COUNT(d.doktor_id) FROM bolumler b LEFT JOIN doktorlar d ON b.bolum_id = d.bolum_id GROUP BY b.bolum_id, b.bolum_adi;'],
      ['C', 'SELECT b.bolum_adi, COUNT(*) FROM bolumler b LEFT JOIN doktorlar d ON b.bolum_id = d.bolum_id GROUP BY b.bolum_adi;'],
      ['D', 'SELECT b.bolum_adi, COUNT(d.doktor_id) FROM bolumler b RIGHT JOIN doktorlar d ON b.bolum_id = d.bolum_id GROUP BY b.bolum_adi;'],
      ['E', 'SELECT b.bolum_adi, SUM(d.doktor_id) FROM bolumler b LEFT JOIN doktorlar d ON b.bolum_id = d.bolum_id GROUP BY b.bolum_adi;'],
    ],
    'B',
    'LEFT JOIN ile COUNT(*) doktoru olmayan bölümü 1 sayar; 0 dönmesi için NULL’ları saymayan COUNT(d.doktor_id) kullanılmalıdır.',
  ],
  [
    92,
    'vtys-join',
    'Sütunları ders(ders_id, ders_kodu, ders_adi, kredi) ve ders_kayit(kayit_id, ogrenci_id, ders_id) olan tablolarda, ogrenci_id = 5 olan öğrencinin aldığı derslerin toplam kredisini hesaplayan sorgu hangisidir?',
    [
      ['A', 'SELECT COUNT(d.kredi) FROM ders d INNER JOIN ders_kayit dk ON d.ders_id = dk.ders_id WHERE dk.ogrenci_id = 5;'],
      ['B', 'SELECT SUM(d.kredi) FROM ders d LEFT JOIN ders_kayit dk ON d.ders_id = dk.ders_id GROUP BY d.ders_id;'],
      ['C', 'SELECT AVG(d.kredi) FROM ders d INNER JOIN ders_kayit dk ON d.ders_id = dk.ders_id WHERE dk.ogrenci_id = 5;'],
      ['D', 'SELECT SUM(d.kredi) FROM ders d INNER JOIN ders_kayit dk ON d.ders_id = dk.ders_id WHERE dk.ogrenci_id = 5;'],
      ['E', 'SELECT SUM(dk.ders_id) FROM ders_kayit dk WHERE dk.ogrenci_id = 5;'],
    ],
    'D',
    'ders ve ders_kayit tabloları ders_id üzerinden birleştirilir, dk.ogrenci_id = 5 ile filtrelenir ve SUM(d.kredi) ile toplanır.',
  ],
  [
    93,
    'vtys-join',
    'Sütunları kitap(kitapno, kitapadi, yazarno), yazar(yazarno, yazarad, yazarsoyad) ve islem(islemno, ogrno, kitapno) olan tablolarda hiç ödünç alınmamış kitapların adını ve yazarının adını-soyadını getiren sorgu hangisidir?',
    [
      ['A', 'SELECT k.kitapadi, y.yazarad, y.yazarsoyad FROM kitap k INNER JOIN yazar y ON k.yazarno = y.yazarno INNER JOIN islem i ON k.kitapno = i.kitapno WHERE i.islemno IS NULL;'],
      ['B', 'SELECT k.kitapadi, y.yazarad, y.yazarsoyad FROM kitap k LEFT JOIN islem i ON k.kitapno = i.kitapno LEFT JOIN yazar y ON k.yazarno = y.yazarno WHERE i.islemno IS NOT NULL;'],
      ['C', 'SELECT k.kitapadi, y.yazarad, y.yazarsoyad FROM kitap k INNER JOIN yazar y ON k.yazarno = y.yazarno LEFT JOIN islem i ON k.kitapno = i.kitapno WHERE i.islemno IS NULL;'],
      ['D', 'SELECT k.kitapadi, y.yazarad, y.yazarsoyad FROM islem i LEFT JOIN kitap k ON i.kitapno = k.kitapno INNER JOIN yazar y ON k.yazarno = y.yazarno WHERE i.islemno IS NULL;'],
      ['E', 'SELECT k.kitapadi, y.yazarad, y.yazarsoyad FROM yazar y RIGHT JOIN kitap k ON y.yazarno = k.yazarno WHERE k.kitapno IS NULL;'],
    ],
    'C',
    'kitap ile yazar INNER JOIN yapılır, ardından islem tablosu LEFT JOIN ile bağlanıp WHERE i.islemno IS NULL filtrelenir.',
  ],
  [
    94,
    'vtys-join',
    "Hastane veritabanında hastalar(hasta_id, ad, soyad) tablosunda 20 kayıt, randevular(randevu_id, hasta_id, doktor_id) tablosunda ise 15 hastaya ait 30 randevu vardır. 'SELECT h.ad, r.randevu_id FROM randevular r RIGHT JOIN hastalar h ON r.hasta_id = h.hasta_id;' sorgusu hangi sorgu ile mantıksal olarak tamamen aynı sonucu üretir?",
    [
      ['A', 'SELECT h.ad, r.randevu_id FROM hastalar h INNER JOIN randevular r ON h.hasta_id = r.hasta_id;'],
      ['B', 'SELECT h.ad, r.randevu_id FROM randevular r LEFT JOIN hastalar h ON r.hasta_id = h.hasta_id;'],
      ['C', 'SELECT h.ad, r.randevu_id FROM hastalar h RIGHT JOIN randevular r ON h.hasta_id = r.hasta_id;'],
      ['D', 'SELECT h.ad, r.randevu_id FROM hastalar h CROSS JOIN randevular r;'],
      ['E', 'SELECT h.ad, r.randevu_id FROM hastalar h LEFT JOIN randevular r ON h.hasta_id = r.hasta_id;'],
    ],
    'E',
    'A RIGHT JOIN B ifadesi tablo sırası ters çevrildiğinde B LEFT JOIN A ile birebir aynı sonucu üretir.',
  ],
  [
    95,
    'vtys-join',
    'Hastane veritabanında muayeneler(muayene_id, randevu_id, hasta_id, doktor_id) ve randevular(randevu_id, hasta_id, doktor_id, durum) tabloları vardır. Bir randevuya bağlı olarak açılmış muayenelerde, randevudaki hasta ile muayenedeki hasta bilgisinin birbirinden farklı olduğu veri tutarsızlığı kayıtlarını bulan sorgu hangisidir?',
    [
      ['A', 'SELECT m.muayene_id, r.randevu_id FROM muayeneler m INNER JOIN randevular r ON m.randevu_id = r.randevu_id WHERE r.hasta_id = m.hasta_id;'],
      ['B', 'SELECT m.muayene_id, r.randevu_id FROM muayeneler m LEFT JOIN randevular r ON m.hasta_id = r.hasta_id WHERE m.randevu_id IS NULL;'],
      ['C', 'SELECT m.muayene_id, r.randevu_id FROM muayeneler m INNER JOIN randevular r ON m.randevu_id = r.randevu_id WHERE r.doktor_id <> m.doktor_id;'],
      ['D', 'SELECT m.muayene_id, r.randevu_id FROM muayeneler m RIGHT JOIN randevular r ON m.randevu_id = r.randevu_id WHERE r.hasta_id IS NULL;'],
      ['E', 'SELECT m.muayene_id, r.randevu_id FROM muayeneler m INNER JOIN randevular r ON m.randevu_id = r.randevu_id WHERE r.hasta_id <> m.hasta_id;'],
    ],
    'E',
    'randevu_id üzerinden eşleştirilen kayıtlar içinde r.hasta_id <> m.hasta_id koşulu hasta uyuşmazlığını yakalar.',
  ],
  [
    96,
    'vtys-join',
    "Hastane veritabanında receteler(recete_id, muayene_id) tablosundaki muayene_id alanı NOT NULL (zorunlu) olarak tanımlanmıştır. Bu durumda 'SELECT m.muayene_id, r.recete_id FROM muayeneler m RIGHT JOIN receteler r ON m.muayene_id = r.muayene_id;' sorgusu için aşağıdakilerden hangisi doğrudur?",
    [
      ['A', 'Her reçete zorunlu olarak bir muayeneye bağlı olduğu için INNER JOIN ile birebir aynı sonucu verir.'],
      ['B', 'İlaç yazılmamış muayeneleri de recete_id = NULL olarak listeler.'],
      ['C', 'Muayeneler tablosundaki tüm kayıtları eksiksiz getirir.'],
      ['D', 'Sözdizimi hatası verir çünkü NOT NULL sütunlarda RIGHT JOIN kullanılamaz.'],
      ['E', 'Sadece birden fazla ilacı olan muayeneleri getirir.'],
    ],
    'A',
    'Sağ tablo olan receteler’deki her satırın geçerli bir muayene_id değeri olduğundan eşleşmeyen sağ satır bulunmaz; sonuç INNER JOIN ile aynı olur.',
  ],
  [
    97,
    'vtys-join',
    "Sütunları ucus(ucus_id, ucak_id, kalkis, varis), ucak(ucak_id, model, kapasite) ve bilet(bilet_id, yolcu_id, ucus_id) olan tablolarda satılan bilet sayısı uçak kapasitesinin %80'inden fazla olan uçuşları listeleyen doğru HAVING koşulu hangisidir?",
    [
      ['A', 'HAVING COUNT(b.bilet_id) > 80'],
      ['B', 'HAVING SUM(b.bilet_id) > u.kapasite * 0.8'],
      ['C', 'HAVING (COUNT(b.bilet_id) * 100.0 / uc.kapasite) > 80'],
      ['D', 'HAVING COUNT(*) / uc.kapasite > 80'],
      ['E', 'HAVING AVG(b.bilet_id) > uc.kapasite * 0.80'],
    ],
    'C',
    'Satılan bilet sayısının kapasiteye oranı 100.0 ile çarpılarak (tam sayı bölmesinden kaçınılarak) yüzde olarak hesaplanır ve > 80 ile karşılaştırılır.',
  ],
  [
    98,
    'vtys-join',
    'Sütunları bolumler(bolum_id, bolum_adi), doktorlar(doktor_id, bolum_id) ve randevular(randevu_id, doktor_id) olan üç tabloyu birleştirerek her bölümün adını ve o bölüme bağlı doktorlara alınan toplam randevu sayısını en çoktan en aza sıralayan sorgu hangisidir?',
    [
      ['A', 'SELECT b.bolum_adi, COUNT(r.randevu_id) AS toplam FROM bolumler b INNER JOIN doktorlar d ON b.bolum_id = d.bolum_id INNER JOIN randevular r ON d.doktor_id = r.doktor_id GROUP BY b.bolum_id, b.bolum_adi ORDER BY toplam DESC;'],
      ['B', 'SELECT b.bolum_adi, COUNT(r.randevu_id) AS toplam FROM bolumler b INNER JOIN randevular r ON b.bolum_id = r.doktor_id GROUP BY b.bolum_adi ORDER BY toplam DESC;'],
      ['C', 'SELECT b.bolum_adi, SUM(r.randevu_id) AS toplam FROM bolumler b INNER JOIN doktorlar d ON b.bolum_id = d.bolum_id INNER JOIN randevular r ON d.doktor_id = r.doktor_id GROUP BY b.bolum_adi ORDER BY toplam ASC;'],
      ['D', 'SELECT b.bolum_adi, COUNT(r.randevu_id) AS toplam FROM bolumler b INNER JOIN doktorlar d ON b.bolum_id = d.bolum_id INNER JOIN randevular r ON d.doktor_id = r.doktor_id ORDER BY toplam DESC;'],
      ['E', 'SELECT b.bolum_adi, COUNT(d.doktor_id) AS toplam FROM bolumler b INNER JOIN doktorlar d ON b.bolum_id = d.bolum_id GROUP BY b.bolum_adi ORDER BY toplam DESC;'],
    ],
    'A',
    'bolumler → doktorlar → randevular doğru anahtarlarla birleştirilir, bölüm bazında gruplanır ve COUNT(r.randevu_id) azalan sıralanır.',
  ],
  [
    99,
    'vtys-join',
    'Hastane veritabanında hastalar(hasta_id, ad, soyad), muayeneler(muayene_id, hasta_id, doktor_id) ve doktorlar(doktor_id, uzmanlik) tabloları vardır. En az 3 farklı doktora muayene olmuş hastaların hasta_id, ad ve soyad bilgilerini getiren doğru sorgu hangisidir?',
    [
      ['A', 'SELECT h.hasta_id, h.ad, h.soyad FROM hastalar h INNER JOIN muayeneler m ON h.hasta_id = m.hasta_id GROUP BY h.hasta_id, h.ad, h.soyad HAVING COUNT(*) >= 3;'],
      ['B', 'SELECT h.hasta_id, h.ad, h.soyad FROM hastalar h INNER JOIN muayeneler m ON h.hasta_id = m.hasta_id WHERE COUNT(DISTINCT m.doktor_id) >= 3 GROUP BY h.hasta_id, h.ad, h.soyad;'],
      ['C', 'SELECT h.hasta_id, h.ad, h.soyad FROM hastalar h LEFT JOIN muayeneler m ON h.hasta_id = m.hasta_id GROUP BY h.hasta_id HAVING COUNT(m.muayene_id) > 3;'],
      ['D', 'SELECT h.hasta_id, h.ad, h.soyad FROM hastalar h INNER JOIN muayeneler m ON h.hasta_id = m.hasta_id GROUP BY h.hasta_id, h.ad, h.soyad HAVING COUNT(DISTINCT m.doktor_id) >= 3;'],
      ['E', 'SELECT DISTINCT h.hasta_id, h.ad, h.soyad FROM hastalar h INNER JOIN muayeneler m ON h.hasta_id = m.hasta_id HAVING COUNT(m.doktor_id) >= 3;'],
    ],
    'D',
    'Farklı doktor sayısını bulmak için HAVING içinde COUNT(DISTINCT m.doktor_id) >= 3 kullanılır.',
  ],
  [
    100,
    'vtys-altsorgu',
    'Sütunları ogrenci(ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad) ve ders_kayit(kayit_id, ogrenci_id, ders_id) olan tablolarda hiç ders kaydı bulunmayan öğrencileri alt sorgu (Subquery) ile listeleyen doğru SQL ifadesi hangisidir?',
    [
      ['A', 'SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci WHERE ogrenci_id IN (SELECT ogrenci_id FROM ders_kayit);'],
      ['B', 'SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci WHERE ogrenci_id NOT IN (SELECT ogrenci_id FROM ders_kayit WHERE ogrenci_id IS NOT NULL);'],
      ['C', 'SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci WHERE ogrenci_id <> (SELECT ogrenci_id FROM ders_kayit);'],
      ['D', 'SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci WHERE NOT EXISTS (SELECT * FROM ogrenci);'],
      ['E', 'SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ders_kayit WHERE ogrenci_id NOT IN (SELECT ogrenci_id FROM ogrenci);'],
    ],
    'B',
    'NOT IN alt sorgusunda NULL güvenliği için IS NOT NULL filtresiyle ders_kayit’taki öğrenci ID’leri hariç tutulur.',
  ],
  [
    101,
    'vtys-altsorgu',
    "SQL'de ilişkili bir alt sorguda (Correlated Subquery) kullanılan EXISTS operatörünün temel çalışma mantığı aşağıdakilerden hangisidir?",
    [
      ['A', 'Alt sorgunun döndürdüğü sayısal değerlerin aritmetik ortalamasını dış sorguyla karşılaştırır.'],
      ['B', 'Alt sorguda NULL değer varsa dış sorgunun tüm satırlarını otomatik olarak eler.'],
      ['C', 'Alt sorgu en az bir satır döndürüyorsa TRUE (doğru), hiç satır döndürmüyorsa FALSE (yanlış) sonucu üretir.'],
      ['D', 'Alt sorgunun döndürdüğü sütun sayısının dış sorguyla eşit olmasını zorunlu kılar.'],
      ['E', 'Yalnızca tek satır ve tek sütun döndüren skaler alt sorgularla birlikte kullanılabilir.'],
    ],
    'C',
    'EXISTS, alt sorgunun döndürdüğü sütun değerlerine değil yalnızca en az bir satır döndürüp döndürmediğine bakar.',
  ],
  [
    102,
    'vtys-altsorgu',
    'Sütunları kayit_id, ogrenci_id, ders_id, basari_notu olan ders_kayit tablosunda genel başarı notu ortalamasının üzerinde not alan ders kayıtlarını alt sorgu (Subquery) ile getiren sorgu hangisidir?',
    [
      ['A', 'SELECT ogrenci_id, ders_id, basari_notu FROM ders_kayit WHERE basari_notu > AVG(basari_notu);'],
      ['B', 'SELECT ogrenci_id, ders_id, basari_notu FROM ders_kayit HAVING basari_notu > (SELECT AVG(basari_notu) FROM ders_kayit);'],
      ['C', 'SELECT ogrenci_id, ders_id, basari_notu FROM ders_kayit WHERE basari_notu IN (SELECT AVG(basari_notu) FROM ders_kayit);'],
      ['D', 'SELECT ogrenci_id, ders_id, basari_notu FROM ders_kayit WHERE (SELECT AVG(basari_notu)) > basari_notu;'],
      ['E', 'SELECT ogrenci_id, ders_id, basari_notu FROM ders_kayit WHERE basari_notu > (SELECT AVG(basari_notu) FROM ders_kayit);'],
    ],
    'E',
    'WHERE içinde doğrudan AVG() yazılamaz; genel ortalama skaler alt sorgu ile hesaplanıp > ile karşılaştırılır.',
  ],
  [
    103,
    'vtys-altsorgu',
    "Sütunları ogrenci(ogrenci_id, ogrenci_no, ogrenci_ad, ogrenci_soyad, bolum_id) ve bolum(bolum_id, bolum_adi) olan tablolarda JOIN kullanmadan yalnızca 'Bilgisayar Programcılığı' bölümünde okuyan öğrencileri getiren alt sorgu hangisidir?",
    [
      ['A', "SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci WHERE bolum_id IN (SELECT bolum_adi FROM bolum WHERE bolum_adi = 'Bilgisayar Programcılığı');"],
      ['B', "SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM bolum WHERE bolum_id = (SELECT bolum_id FROM ogrenci WHERE bolum_adi = 'Bilgisayar Programcılığı');"],
      ['C', "SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci WHERE bolum_id = (SELECT bolum_id FROM bolum WHERE bolum_adi = 'Bilgisayar Programcılığı');"],
      ['D', "SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci WHERE bolum_adi = (SELECT bolum_id FROM bolum WHERE bolum_adi = 'Bilgisayar Programcılığı');"],
      ['E', "SELECT ogrenci_no, ogrenci_ad, ogrenci_soyad FROM ogrenci HAVING bolum_id = (SELECT bolum_id FROM bolum WHERE bolum_adi = 'Bilgisayar Programcılığı');"],
    ],
    'C',
    'Alt sorgu bolum tablosundan ilgili bölümün bolum_id değerini döndürür, dış sorgu ogrenci.bolum_id ile eşleştirir.',
  ],
  [
    104,
    'vtys-altsorgu',
    "Sütunları ders_id, ders_kodu, ders_adi, kredi olan ders tablosunda kredisi 4 ve üzeri olan dersleri 'Yüksek Kredili', diğerlerini 'Normal Kredili' olarak etiketleyen CASE WHEN ifadesi hangisidir?",
    [
      ['A', "SELECT ders_adi, IF(kredi >= 4 THEN 'Yüksek Kredili' ELSE 'Normal Kredili') FROM ders;"],
      ['B', "SELECT ders_adi, CASE kredi >= 4 WHEN 'Yüksek Kredili' ELSE 'Normal Kredili' END FROM ders;"],
      ['C', "SELECT ders_adi, CASE WHEN kredi >= 4 THEN 'Yüksek Kredili' ELSE 'Normal Kredili' FROM ders;"],
      ['D', "SELECT ders_adi, CASE WHEN kredi >= 4 THEN 'Yüksek Kredili' ELSE 'Normal Kredili' END AS kredi_turu FROM ders;"],
      ['E', "SELECT ders_adi, SWITCH WHEN kredi >= 4 THEN 'Yüksek Kredili' DEFAULT 'Normal Kredili' END FROM ders;"],
    ],
    'D',
    'Standart CASE sözdizimi CASE WHEN koşul THEN sonuç ELSE varsayılan END şeklindedir.',
  ],
  [
    105,
    'vtys-altsorgu',
    'Sütunları kayit_id, ogrenci_id, ders_id, basari_notu olan ders_kayit tablosunda aşağıdaki CASE WHEN bloğunda basari_notu = NULL olan bir kayıt için hangi sonuç üretilir?',
    [
      ['A', "'Geçti'"],
      ['B', "'Kaldı'"],
      ['C', 'NULL'],
      ['D', 'Sözdizimi hatası verir'],
      ['E', "'Not Girilmedi'"],
    ],
    'E',
    "NULL değer >= 50 ve < 50 koşullarının ikisini de sağlamadığı için ELSE dalı çalışır ve 'Not Girilmedi' döner.",
    "CASE WHEN basari_notu >= 50 THEN 'Geçti' WHEN basari_notu < 50 THEN 'Kaldı' ELSE 'Not Girilmedi' END",
  ],
  [
    106,
    'vtys-altsorgu',
    'Bir WHERE koşulunda tek değer karşılaştırma operatörü (=) ile birlikte kullanılan bir alt sorgu birden fazla satır döndürürse ne gerçekleşir?',
    [
      ['A', 'Veritabanı motoru alt sorgunun döndürdüğü ilk satırı otomatik seçer ve sorguyu çalıştırır.'],
      ['B', 'Veritabanı motoru alt sorgudan dönen birden fazla satır nedeniyle çalışma zamanı hatası (Subquery returns more than 1 row) verir.'],
      ['C', 'Operatör otomatik olarak IN operatörüne dönüştürülür.'],
      ['D', 'Sorgu hata vermez ancak boş sonuç kümesi döndürür.'],
      ['E', 'Alt sorgudaki değerlerin ortalaması alınarak karşılaştırma yapılır.'],
    ],
    'B',
    '= operatörü skaler (tek değerli) sonuç bekler; çoklu satır için IN / ANY / ALL kullanılmalıdır.',
  ],
  [
    107,
    'vtys-altsorgu',
    "Sütunları doktorlar(doktor_id, ad, soyad) ve randevular(randevu_id, doktor_id, durum) olan tablolarda tüm doktorların adını, soyadını ve yalnızca durumu 'Geldi' olan randevu sayısını (hiç gerçekleşen randevusu olmayan doktorlar 0 görünecek şekilde) tek sorguda getiren ifade hangisidir?",
    [
      ['A', "SELECT d.ad, d.soyad, SUM(CASE WHEN r.durum = 'Geldi' THEN 1 ELSE 0 END) AS gelen_sayisi FROM doktorlar d LEFT JOIN randevular r ON d.doktor_id = r.doktor_id GROUP BY d.doktor_id, d.ad, d.soyad;"],
      ['B', "SELECT d.ad, d.soyad, COUNT(CASE WHEN r.durum = 'Geldi' THEN 1 ELSE 0 END) AS gelen_sayisi FROM doktorlar d LEFT JOIN randevular r ON d.doktor_id = r.doktor_id GROUP BY d.doktor_id, d.ad, d.soyad;"],
      ['C', "SELECT d.ad, d.soyad, SUM(CASE WHEN r.durum = 'Geldi' THEN 1 ELSE 0 END) AS gelen_sayisi FROM doktorlar d INNER JOIN randevular r ON d.doktor_id = r.doktor_id WHERE r.durum = 'Geldi' GROUP BY d.doktor_id;"],
      ['D', 'SELECT d.ad, d.soyad, COUNT(*) AS gelen_sayisi FROM doktorlar d LEFT JOIN randevular r ON d.doktor_id = r.doktor_id GROUP BY d.doktor_id, d.ad, d.soyad;'],
      ['E', "SELECT d.ad, d.soyad, SUM(r.durum = 'Geldi') FROM doktorlar d RIGHT JOIN randevular r ON d.doktor_id = r.doktor_id GROUP BY d.doktor_id;"],
    ],
    'A',
    'Koşullu toplama (SUM(CASE WHEN ... THEN 1 ELSE 0 END)) + LEFT JOIN tüm doktorları korur ve eşleşmeyenleri 0 olarak hesaplar.',
  ],
  [
    108,
    'vtys-altsorgu',
    'Sütunları kitap(kitapno, kitapadi, sayfasayisi, turno) olan kitap tablosunda aşağıdaki ilişkili alt sorgu (Correlated Subquery) neyi listeler?',
    [
      ['A', 'Tüm kütüphanedeki kitapların genel sayfa ortalamasından kalın olan kitapları'],
      ['B', 'Her türdeki en kalın tek bir kitabı'],
      ['C', 'Hiçbir türe atanmamış kitapları'],
      ['D', 'Sayfa sayısı tüm türlerin en düşük ortalamasından küçük olan kitapları'],
      ['E', 'Sayfa sayısı kendi türündeki kitapların ortalama sayfa sayısından fazla olan kitapları'],
    ],
    'E',
    'Alt sorgu WHERE k2.turno = k1.turno ile her kitabın kendi türündeki ortalama sayfa sayısını hesaplayıp karşılaştırır.',
    'SELECT k1.kitapadi, k1.turno, k1.sayfasayisi FROM kitap k1 WHERE k1.sayfasayisi > (SELECT AVG(k2.sayfasayisi) FROM kitap k2 WHERE k2.turno = k1.turno);',
  ],
  [
    109,
    'vtys-altsorgu',
    'Sütunları hastalar(hasta_id, tc_no, ad, soyad) ve muayeneler(muayene_id, hasta_id) olan tablolarda en az bir muayenesi bulunan hastaları EXISTS ile getiren doğru sorgu hangisidir?',
    [
      ['A', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h WHERE EXISTS (SELECT 1 FROM muayeneler m);'],
      ['B', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h WHERE NOT EXISTS (SELECT 1 FROM muayeneler m WHERE m.hasta_id = h.hasta_id);'],
      ['C', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h WHERE EXISTS (SELECT 1 FROM muayeneler m WHERE m.hasta_id <> h.hasta_id);'],
      ['D', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h WHERE EXISTS (SELECT 1 FROM muayeneler m WHERE m.hasta_id = h.hasta_id);'],
      ['E', 'SELECT h.tc_no, h.ad, h.soyad FROM hastalar h WHERE h.hasta_id EXISTS (SELECT m.hasta_id FROM muayeneler m);'],
    ],
    'D',
    'İlişkili EXISTS alt sorgusunda m.hasta_id = h.hasta_id eşleşmesi en az bir muayenesi olan hastaları döndürür.',
  ],
];

const openQuestions: StudyQuestion[] = RAW_OPEN_ITEMS.map((item) => ({
  id: `vtys-${item.number}`,
  number: item.number,
  type: 'open',
  text: item.text,
  codeSnippet: item.codeSnippet,
  hint: item.hint,
  openTaskLabel: item.kind === 'write' ? 'SQL Sorgusu Yaz' : 'Sorgunun Yaptığını Açıkla',
  openPlaceholder:
    item.kind === 'write'
      ? 'SQL sorgunuzu yazın...'
      : 'Bu sorgunun ne yaptığını kendi cümlelerinizle açıklayın...',
  options: [],
  modelAnswer: item.modelAnswer,
  modelAnswerIsCode: item.kind === 'write',
  explanation: item.explanation,
  subtopicId: 'vtys-acik-uclu',
  subtopicTitle: subtopicTitleById['vtys-acik-uclu'],
}));

const mcqQuestions: StudyQuestion[] = RAW_MCQ_ITEMS.map(
  ([number, subtopicId, text, rawOptions, correctKey, explanation, codeSnippet]) => {
    const options: QuestionOption[] = rawOptions.map(([key, optText]) => ({
      key,
      text: optText,
    }));
    return {
      id: `vtys-${number}`,
      number,
      type: 'mcq',
      text,
      codeSnippet,
      options,
      correctKey,
      explanation,
      subtopicId,
      subtopicTitle: subtopicTitleById[subtopicId],
    };
  }
);

const { questions: vtysQuestions, report: vtysDedupReport } = deduplicateExactQuestions([
  ...openQuestions,
  ...mcqQuestions,
]);

export const veritabaniYonetimTopic: StudyTopic = {
  id: 'veritabani-yonetim-sistemleri',
  title: 'Veritabanı Yönetim Sistemleri',
  subtitle: 'WDE103 Final — 49 Açık Uçlu SQL + 60 Çoktan Seçmeli (109 Soru)',
  description:
    'İstanbul Topkapı Üniversitesi WDE103 final soru bankası (60 çoktan seçmeli) ve ipuçlu 49 açık uçlu SQL yazma/yorumlama pratiği.',
  createdAt: '2026-12-27',
  referenceTitle: 'Referans Veritabanı Şemaları',
  referenceShortLabel: 'Şemalar',
  referenceSchemas: vtysReferenceSchemas,
  deduplicationReport: vtysDedupReport,
  subtopics: vtysSubtopics,
  questions: vtysQuestions,
};
