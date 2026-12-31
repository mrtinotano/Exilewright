<p align="center">
  <img src="../site/img/logo.png" width="120" height="120" alt="Exilewright logosu">
</p>

<h1 align="center">Exilewright</h1>

<p align="center">
  <b>Windows ve macOS için ücretsiz bir Path of Exile 2 (PoE2) yapılandırma planlayıcısı, DPS hesaplayıcısı ve 3D simülatör.</b><br>
  Pasif ağacını, ekipmanı, taşları ve destekleri oyunun kendi değerleriyle planla, sonra yapılandırmayı oyunun canavarlarına karşı dene. Optimize edici, oyunun üzerinde fiyat kontrolü ve eşya filtresi oluşturucu da var.
</p>

<p align="center">
  <a href="https://github.com/mrtinotano/Exilewright/releases/latest"><img src="https://img.shields.io/github/v/release/mrtinotano/Exilewright?style=flat-square&label=version&color=d8b46a" alt="Son sürüm"></a>
  <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fmrtinotano.github.io%2FExilewright%2Fdownloads.json&style=flat-square" alt="İndirmeler">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-4a4a4a?style=flat-square" alt="Windows ve macOS">
  <img src="https://img.shields.io/badge/languages-11-4a4a4a?style=flat-square" alt="On bir dil">
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/mrtinotano/Exilewright?style=flat-square&color=4a4a4a" alt="MIT lisansı"></a>
  <a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Ko--fi-support%20the%20project-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white" alt="Ko-fi'de destekle"></a>
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.th.md">ไทย</a> ·
  <a href="README.zh.md">繁體中文</a> ·
  <b>Türkçe</b>
</p>

<p align="center">
  <a href="https://mrtinotano.github.io/Exilewright/"><b>Web sitesi</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/releases"><b>İndir</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/issues/new/choose">Hata bildir</a> ·
  <a href="https://ko-fi.com/adriamartin">Bağış yap</a>
</p>

<p align="center">
  <img src="../site/media/sim.webp" width="860" alt="Simülatör: bir canavar sürüsü üstüne atılır ve Alev Duvarı, Kuyruklu Yıldız ve Buz Novası ile karşılaşır">
</p>

## Öne çıkanlar
- **Bir yapılandırma planla:** pasif ağacı, Yükseliş, ekipman, yetenekler ve destekler, oyunun kullandığı değerlerle.
- **Optimize et:** pasif puanlarını dağıt, destek seç ve istediğin özellik için takas sitesinde ekipman bul.
- **3D'de dene:** yapılandırmanı oyunun canavarlarına karşı koyan, oyunun kendi yetenek efektlerini kullanan bir simülatör.
- **Oynarken kullanılacak araçlar:** oyunun üzerinde ekipman karşılaştırması ve fiyat kontrolü, bir de eşya filtresi oluşturucu.
- **Oyunun on bir dilinde:** English, Español, Português, Français, Deutsch, Русский, 日本語, 한국어, ไทย,
  繁體中文 ve Türkçe, oyunun kendi terimleriyle.
- **Gizli:** hesap yok, telemetri yok; yapılandırmaların bilgisayarında kalır.

Her sayı oyunun kendi verilerinden gelir (bkz. `poe2_data/README.md`).

Bir hayran yapımıdır; Grinding Gear Games ile bağlantılı değildir ve onun tarafından onaylanmamıştır. Path of Exile, verileri ve görselleri (c)
Grinding Gear Games'e aittir; destek özelliklerinin yorumlanması Path of Building Community'den (MIT) gelir. Bkz. `LICENSE` ve `NOTICE.md`.

> **Erken sürüm.** Exilewright genç bir araç: bazı şeyler henüz tam doğru çalışmıyor ve bazı değerler
> hatalı olabilir. Olabildiğince hızlı geliştiriliyor. Bir şey yanlış görünürse lütfen
> [bir sorun kaydı aç](https://github.com/mrtinotano/Exilewright/issues/new/choose).

## İçindekiler
- [Kurulum](#kurulum)
- [Planlayıcı](#planlayıcı)
- [Yapılandırmaları içeri ve dışarı aktarma](#yapılandırmaları-içeri-ve-dışarı-aktarma)
- [Optimize Edici](#optimize-edici)
- [Yapılandırma oluşturucu](#yapılandırma-oluşturucu)
- [Yapay zekâ sohbeti](#yapay-zekâ-sohbeti)
- [Oyunun üzerinde: ekipman karşılaştırması ve fiyat kontrolü](#oyunun-üzerinde-ekipman-karşılaştırması-ve-fiyat-kontrolü)
- [Eşya filtresi](#eşya-filtresi)
- [Simülatör](#simülatör)
- [Ayarlar](#ayarlar)
- [Gizlilik](#gizlilik)
- [Geri bildirim](#geri-bildirim)
- [Geliştiriciler için](#geliştiriciler-için)
- [Destek](#destek)

## Kurulum
| Windows | macOS |
|---|---|
| [**Exilewright-setup.exe'yi indir**](https://github.com/mrtinotano/Exilewright/releases) | [**Exilewright.dmg'yi indir**](https://github.com/mrtinotano/Exilewright/releases) |

**Windows**
1. **Exilewright-setup.exe** dosyasını [Releases](https://github.com/mrtinotano/Exilewright/releases/latest) sayfasından indir.
2. Çalıştır. Yönetici izni gerekmez ve Exilewright'ı Başlat menüsüne ekler.

Uygulama imzalı olmadığı için Windows onu tanımadığı konusunda uyarabilir: "Ek bilgi" → "Yine de çalıştır".
Aynı nedenle onu yalnızca bu deponun Releases sayfasından indir ([web sitesindeki](https://mrtinotano.github.io/Exilewright/)
düğmeler de aynı dosyaları oradan indirir): başka bir yerden alınan bir kopya gerçeğinden ayırt edilemez
(bkz. [SECURITY.md](../SECURITY.md)).

**macOS**
1. **Exilewright.dmg** dosyasını [Releases](https://github.com/mrtinotano/Exilewright/releases/latest) sayfasından indir.
2. Aç ve Exilewright'ı Uygulamalar'a sürükle. İmzalıdır ve Apple tarafından onaylanmıştır (notarize).

macOS'ta yapılandırmaların `~/Library/Application Support/Exilewright` içinde saklanır; oyunun üzerindeki pencere, sistemle
birlikte açılma ve hesabından Path of Building 2 ile içeri aktarma yalnızca Windows'ta vardır.

- Kendi penceresinde (Windows'un parçası olan WebView2), son kaldığı boyut ve konumda açılır.
- Yapılandırmaların ve ayarların `%LOCALAPPDATA%\Exilewright` içinde saklanır.
- **Güncellemeler:** açıldığında ve penceresi yeniden öne geldiğinde (en fazla yarım dakikada bir) daha yeni bir
  sürüm arar. Varsa üst çubuk bunu, sürümü indirip kuran bir düğmeyle bildirir; uygulama kapanır ve
  kendiliğinden yeniden açılır.

## Planlayıcı
**Karakter paneli** (solda)
- Seviye ağaçla birlikte artar, seviye başına bir pasif puanı. Gerçek bir karakterin görevlerden gelen puanları da vardır, bu yüzden
  seviyesini yaz (Path of Building 2'den içeri aktarılan bir yapılandırma kendi seviyesini getirir).
- Elemental dirençler, oyunun bölge seviyesine göre uyguladığı cezayı taşır (başta yok, 65. seviyeden itibaren -%60); bölge seviyesi
  karakterin seviyesi kabul edilir.
- **Kampanya ödülleri**, görevlerin bir karaktere kalıcı olarak bıraktıklarını listeler (+100 Ruh, dirençler, mabet
  seçimleri...), her birinin bölge seviyesinden itibaren sayılır.
- Aura yetenekleri (Saflıklar, Disiplin) dirençlerini ve enerji kalkanlarını taşlarının seviyesine göre verir.

**Pasif ağacı**: sınıf ve Yükseliş ağaçları, oyunun iki silah setinin her birinin puanlarıyla. Bir pasifi almadan önce
neyi değiştirdiğini görmek için fareyle üzerine gel; adıyla ara.

<p align="center"><img src="../site/media/tree.webp" width="820" alt="Pasif ağacında arama yapmak ve bir pasifin ne eklediğini görmek"></p>

<p align="center"><img src="../site/media/items.webp" width="820" alt="Oyunda kopyalanan bir eşyayı yapıştırmak ve ne eklediğini görmek"></p>

**Ekipman**: oyunun envanteri gibi bir manken.
- Oyunda Ctrl+C ile kopyalanan eşyalar yapıştırılabilir.
- İki silah seti (I ve II sekmeleri): özellikler eldeki seti izler ve çift elli bir silah iki elde de görünür.

<p align="center"><img src="../site/media/skills.webp" width="820" alt="Destek taşlarıyla yetenek taşları ve her yeteneğin değerleri"></p>

**Yetenekler**: oyundaki gibi yetenek taşları ve destekleri.
- Destekler yalnızca oyunun izin verdiği yere takılır (yetenek türleri, her aileden bir tane, niteliklerden gelen destek kapasitesi)
  ve her biri bir taşın destekleyebildiği kısımlarına uygulanır.
- Taş kalitesi oyundaki gibi çalışır, Cevherli Lejyoner'in alternatif kaliteleri dahil.
- Her taş, oyundaki "Kullanıldığı silah seti:" gibi I., II. ya da her iki silah setiyle kullanılır.
- Sürekli taşların, oyundaki gibi bir Açık kutusu vardır.
- Eldeki silahın kullanamadığı bir yetenek, o silahla değerlerini ve nedenini gösterir; DPS'i olmaz.
- Başka yetenekleri tetikleyen yeteneklerin (Atasal Nara, Kritik Vuruşta Büyü Kullan...) ayrıntılar panelinde, tetiklenen her yetenek için
  bir sekmesi vardır.

## Yapılandırmaları içeri ve dışarı aktarma
İkisi de üst çubukta.

- **Path of Building 2 kodları ve bağlantıları:** pobb.in, poe.ninja, Maxroll ve poe2db; içeri aktarmak için pastebin ve rentry.
- Aynı bilgisayarda **Path of Building 2'ye kaydedilmiş yapılandırmalar**. Hesabındaki bir karakteri getirmek için onu
  orada içeri aktar, kaydet ve İçeri Aktar'da seç.
- İçeri aktarma, yetenekleri oyunun yetenek panelindeki sırayla, silahlarının verdiği saldırılarla (Topuz Darbesi,
  bir topun Bombası...) birlikte kendi silah setlerinde listeler.
- **JSON dosyaları**, yapılandırmaları bilgisayarlar arasında taşımak için.
- **Oyun için .build dosyası** (Dışarı Aktar): yapılandırmayı oyundaki Yapılandırma Planlayıcısı için kaydeder (0.5+,
  `Documents/My Games/Path of Exile 2/BuildPlanner` içine): ağaç, Yükseliş ve destekleriyle taşlar. Taş seviyeleri ve ekipman
  not olarak eklenir, çünkü biçimde bunlar için alan yoktur.

## Optimize Edici
<p align="center"><img src="../site/media/optimizer.webp" width="820" alt="Optimize edici, bir yeteneğin hasarı için pasif puanlarını dağıtıyor"></p>

Kendi sekmesi var. Ekrandaki yapılandırma üzerinde tek bir hedef için çalışır: bir yeteneğin hasarı ya da saniye başına kullanımı, sağlamlık, can,
enerji kalkanı, zırh, kaçınma, dirençler...

- **Pasif ağacı:** puanları hedefi en çok yükselten pasiflere dağıtır; mevcut ağaçtan ya da
  sınıfın başlangıcından başlayarak. İyi yollar bulur, kanıtlanmış en iyisini değil; yalnızca planlayıcının hesapladıklarını sayar
  (tümüyle hesaplayabildiği on kilit taşı ve Koşulları Yetenekler sekmesinde işaretliyken koşullu etkiler).
- **Destek taşları:** yeteneğin alabileceği her desteği, tek başına ve birlikte, oyunun kuralları içinde dener.
- **Takas sitesinde ekipman:** bir yerin her değiştiricisinin ne kadar değerli olduğunu hesaplar, resmî takas sitesinde arar ve
  bulunan eşyaları yapılandırmada değiştirdiklerine göre sıralar.
  - Giriş yapmadan site yalnızca basit aramaları kabul eder, bu yüzden uygulama en iyi değiştiricilerin her birinden en çok
    taşıyan eşyaları ister. Path of Building'in yaptığı ağırlıklı arama tek bir bağlantıyla sitede açılır.
  - Ya da **Seçilen değiştiriciler:** eşyada seçtiğin her değiştirici, en az yazdığın değerle bulunmalıdır. Ekipman
    sekmesinde her eşyanın altında aynısı vardır.
  - Uygulama sitenin istek sınırlarına uyar, bu yüzden bir arama birkaç saniye sürer.

## Yapılandırma oluşturucu
<p align="center"><img src="../site/media/maker.webp" width="820" alt="Yapılandırma oluşturucu, İç Kanama ve Yüklü Savuruş etrafında bir Düellocu kuruyor"></p>

Kendi sekmesi var. Listelediğin yeteneklerin etrafında baştan yeni bir karakter kurar:

- **Yetenekler:** bir ya da birkaç tane, on bir dilden herhangi biriyle yazılır. Hasar veren her yetenek kendi destek
  taşlarını alır; pasif ağaç ve ekipman hepsinin hasarını eşit ağırlıkla ve karakterin dayanıklılığını artırır.
- **Sınıf ve yükseliş:** birini seç, yalnızca bir sınıf seç (her yükselişini dener ve en iyisini tutar) ya da seçimi
  yeteneklere bırak.
- **Gerisi hesaplanır:** tüm yeteneklerin kullanılabildiği ve onlara en çok hasarı veren silah, pasif ağaç ve yükseliş
  puanları, ekipman, mücevherler ve Ruh güçlendirmeleri. Bir yeteneğin manası yetmiyorsa
  yapılandırma bunu söyler.
- **Simülatörde denenir:** yapılandırma orada canavarlarla dolu bir haritayı ve patronunu temizler. Denemenin gösterdiği (ne
  kadarının yürümekle geçtiği, vuruşlarının hangi rahatsızlıkları gerçekten sürdürdüğü) ağacına ve ekipmanına geri döner;
  daha çok ölmeden daha hızlı temizleyen destek, güçlendirme ya da ikinci yetenek alınır.
- **Beni şaşırt!** aynısını rastgele bir yetenek etrafında, ona uyan sınıfla yapar.
- **Yapılandırmayı açıklar:** nasıl oynandığını (yetenekler, kalıcı etkiler, hareket, hasarı ve sayıları) ve her
  seçimin nedenini: karşılaştırılan silahlar, denenen her yükseliş, en çok katkı veren pasifler, her desteğin kattığı.
  Oluşturulunca gösterilir ve yapılandırmanın notlarında kalır.
- Birkaç dakika sürer, birden çok yetenekle daha uzun (iki yetenek için yaklaşık on dakika). Sonuç kaydedilmiş ve
  açılmış yeni bir yapılandırmadır: elindeki değişmez.

## Yapay zekâ sohbeti
<p align="center"><img src="../site/media/chat.webp" width="820" alt="Claude Code, Skewer'ın iki boş yuvasını ona en çok hasarı ekleyen desteklerle dolduruyor"></p>

Açık yapılandırma hakkında seçtiğin bir yapay zekâyla konuşmak için kendi sekmesi var. Her mesajla yapılandırmayı
planlayıcının tarif ettiği şekilde alır: sınıf ve yükseliş, pasifler, yetenekler ve destekler, değiştiricileriyle
ekipman ve planlayıcının sayıları.

- **Bu bilgisayarda:** kendi model sunucun, Ollama ya da LM Studio. Hiçbir şey bilgisayardan çıkmaz.
- **API anahtarıyla:** Claude (Anthropic), ChatGPT (OpenAI) ya da Gemini (Google). Sağlayıcı ücreti anahtarına
  yansıtır; anahtar yalnızca bu bilgisayarda saklanır ve yalnızca o sağlayıcıya gönderilir.
- **Aboneliğinle:** Claude Code (Claude Pro / Max / Ultra) ya da Codex (ChatGPT Plus / Pro), sağlayıcının kendi programı; onu
  sen kurarsın ve bir terminalde oturumu sen açarsın. Uygulama ona yalnızca mesajlarını iletir: Claude Code tüm araçları
  kapalı, Codex boş bir klasörde salt okunur korumalı alanında çalışır.
- **İstediğinde yapılandırmayı değiştirir:** sahip olduklarından yollarıyla birlikte pasifler, sınıf ve yükseliş,
  yetenekler ve destekler, adıyla ya da oyundaki metniyle ekipman. Her değişiklik senin tıklamaların gibi denetlenir
  ve her değişiklik turu bir Geri Al (Ctrl+Z) adımıdır.
- **Eşya yapar ve karşılaştırır:** tabanının alabileceği değiştiricilerle, en iyi değerlerinde nadir ya da büyülü bir
  eşya; seçmek için bir değişikliği dener ve ardından planlayıcının sayılarını okur.
- **Harcadıkları:** her yanıt kendi token sayısını gösterir; API anahtarıyla, sağlayıcının liste fiyatıyla aşağı
  yukarı ne tuttuğunu; aboneliğinle, planın sınırlarının ne kadarının kullanıldığını ve ne zaman yenileneceğini.
  **Durdur** bir yanıtı yarıda keser.
- **Geçmiş:** her sohbet bu bilgisayarda saklanır; yeniden açıp sürdürebilir ya da artık istemediğinde silebilirsin.
- Yapay zekânın oyun hakkında bildikleri kendi eğitiminden gelir ve eskimiş olabilir; yapılandırmanın sayıları
  planlayıcıdan gelir.

**Nasıl bağlanır** ([sitede adım adım](https://mrtinotano.github.io/Exilewright/tr/#ai-chat)):
1. **Bu bilgisayarda:** Ollama veya LM Studio kur, bir model indir ve açık bırak (LM Studio'da yerel sunucusunu da
   başlat). **Bağlantı**'da onu, ardından modeli seç.
2. **API anahtarıyla:** Anthropic, OpenAI veya Google AI Studio'da bir anahtar oluştur. **Bağlantı**'da o sağlayıcıyı
   seç, anahtarı yapıştır ve **Anahtarı kaydet**'e bas.
3. **Aboneliğinle:** Claude Code veya Codex kur, bir terminalde `claude` veya `codex`'i bir kez çalıştır ve giriş yap.
   Exilewright'ı yeniden başlat ve **Bağlantı**'da onu seç.

## Oyunun üzerinde: ekipman karşılaştırması ve fiyat kontrolü
İkisi de Ayarlar'dan açılır ve oyun Tam Ekran Pencereli modundayken çalışır (özel tam ekranın üzerine hiçbir şey
çizilmez). Sonuç imlecin yanında küçük bir pencerede görünür.

**Ekipman karşılaştırması**: bir eşya, karakterin kuşandığından daha mı iyi?
- İmleci oyundaki bir eşyanın üzerinde tut (yerdeki, envanterdeki ya da depodaki bir eşya veya bir tüccarınki) ve
  Ctrl+C'ye bas. Uygulama eşyayı yapılandırmada sığdığı her yere koyar ve yapılandırmayı eşyayla ve eşyasız hesaplar.
- Planlayıcı karakterin ne kuşandığını okuyamaz, bu yüzden yapılandırmanın ekipmanından başlar; boş bir yer için kopyalanan
  ilk eşya kuşanılmış kabul edilir. Ya da onun yerine yapılandırmanın kendi Ekipman'ıyla karşılaştır.
- Yapılandırmada bir yetenek yoksa yalnızca savunmalar ve silahın kendi hasarı değerlendirilir. Planlayıcının hesaplamadığı
  değiştiriciler sayılmadı olarak listelenir.

<p align="center"><img src="../site/media/compare.png" width="440" alt="Karşılaştırma penceresi: bir başlık, karakterin kuşandığı başlığa karşı"></p>

**Fiyat kontrolü**: imleci bir eşyanın üzerinde tut ve kısayola bas (değiştirmezsen Ctrl+D).
- Uygulama oyuna bir Ctrl+C gönderir ve resmî takas sitesinde seninkine benzer eşyaları arar, tıpkı Exiled Exchange 2 gibi:
  aynı eşsiz, aynı tür silah ya da zırh veya aynı temel; değiştiricileri ve hasarı ya da
  savunmalarıyla, her biri seninkinin en fazla %10 altında (Ayarlar: "Değerler en fazla (% düşük)").
- En ucuz 5 ilanın istediği fiyatı (satıcı başına bir ilan) ve aynı aramayı sitede açan bir düğmeyi listeler.
- **Para birimi ve istiflenenler** (rünler, özler, alametler, parçalar...) oyunun Para Birimi Takası'ndan
  ([poe2scout](https://poe2scout.com)) ve takas sitesinin toplu takasından fiyatlanır; istifinin ettiği tutar da gösterilir.
- **Tanımlanmamış eşyalar, yetenek taşları ve yoltaşları** benzerlerine göre fiyatlanır (temel ve eşya seviyesi; seviye ve
  kalite; kademe ve yoltaşının verdikleri).
- **Kapsamlı arama** (Ayarlar): hiçbir şey bulunamazsa en yakın ilanları bulmak için her satırın en düşük değerini kendiliğinden
  düşürür ya da bir satırı dışarıda bırakır.

<p align="center"><img src="../site/media/price.png" width="478" alt="Fiyat kontrolü penceresi: eşsiz bir eşyanın takas sitesinde kaça listelendiği"></p>

**Kontrol cihazıyla**: eşyayı kontrol cihazıyla seç, fare imlecini hiçbir eşyanın üzerinde tutma ve klavyede Ctrl+C'ye ya da
kısayola bas. Pencere bu durumda ekranın üst ortasında görünür.

**GGG'nin kurallarına uymak için yapıldı**: bir tuşa basış, bir eşya. Uygulama oyunun belleğini ya da ekranını asla okumaz ve fareyi
asla hareket ettirmez, tıpkı [GGG'nin araçlar için kurallarının](https://www.pathofexile.com/developer/docs) istediği gibi; bu yüzden
envanterin tamamı taranmaz.

## Eşya filtresi
<p align="center"><img src="../site/media/filter.webp" width="820" alt="Bir eşya filtresi kuralı oluşturmak"></p>

Kendi sekmesi var. Filtreyi kural kural oluştur:
- **Neyi yakalar:** oyunun verilerinden eşya sınıfları ve temelleri, nadirlik, eşya ve bölge seviyesi, kalite, istif boyutu,
  yoltaşı kademesi.
- **Nasıl görünür:** metin, kenarlık ve arka plan renkleri, metin boyutu, düşme sesi, ışık huzmesi, mini harita simgesi.

Doğrudan `Documents/My Games/Path of Exile 2` içine kaydet ya da indir. Oyunda: Seçenekler → Oyun → Eşya Filtresi.

## Simülatör
Kendi sekmesi var: yapılandırmanın yetenekleri, 3D bir odada oyunun canavarlarına karşı.

<p align="center"><img src="../site/media/sim2.webp" width="820" alt="Simülatörde canavarlara vuran yetenekler"></p>

### Ekran
Oyundaki gibi düzenlenmiştir: can ve enerji kalkanı küresi, mana, Ruh ve Hiddet, güçlendirmelerin ve durum etkilerin
oyunun simgeleriyle, ortada da yetenek çubuğu. İmleç bir yeteneğin üzerine gelince bilgisi görünür; tuşlar
**?** düğmesinin arkasında.

Simülatör açıkken yan panel yalnızca oynarken değişenleri gösterir (dirençler, hız, alınan hasar, kazanım,
zamanla hasar...): artış yeşil, düşüş kırmızı; altında da her yeteneğin şu anki saniye başına hasarı.

Sahnedeki düğmeler:
- **Düşmanlar**: yerleştirilecek canavar, seviyesi, harita ve düşmanları kukla gibi yerinde tutan bir kutu.
- **≡**: son vuruşları, öldürmeleri ve alınan hasarı her yeteneğin toplamıyla gösteren bir savaş kaydı.
- **Duraklat**: zaman, düşmanlar ve özellikler durur.

### Kontroller
Oyunun iki düzeni gibi Ayarlar'dan seçilir:

| | Hareket etmek için tıkla | W A S D |
|---|---|---|
| Hareket | Tıklama (başta Hareket sol tıktadır) | W A S D |
| Yetenek çubuğu | Sol, orta ve sağ fare tuşu, Q W E R T | Fare tuşları, Q E R T F |

- Her yerde, üzerine tıklayarak koyduğun yetenek bulunur.
- **Ctrl+tık** bir düşman yerleştirir, **Alt+sürükle** kamerayı döndürür.
- Can ve mana şişeleri **1** ve **2** tuşlarındadır; silah seti değiştirmek oyunun tuşunu kullanır.
- **Kontrol cihazı:** sol analog hareket ettirir, sağ analog nişan alır (yoksa hedef en yakın düşmandır); A X Y RB RT LB LT
  ve sağ analoğa basmak yetenek çubuğunu kullanır, B yuvarlanır ve yön tuşları şişeleri içer. Oyun kontrol cihazı atamalarını
  kendi programında saklar, bu yüzden bu düzen simülatöre özgüdür.

### Düşmanlar ve haritalar
- Düşmanlar oyunun canavarlarıdır; kendi seviyeleri, canları, savunmaları ve hızlarıyla. Saldırganlık menzillerine
  girdiğinde ya da onlara vurduğunda üzerine gelirler ve erişimlerine girdiğinde saldırırlar.
- **Harita:** oyundan bir yoltaşı yapıştır (üzerindeyken Ctrl+C, oyunun herhangi bir dilinde) ya da kademesini ve
  değiştiricilerini elle seç. Kademe canavarların seviyesini belirler; canavar değiştiricileri tüm düşmanlarda, oyuncu
  değiştiricileri senin karakterinde olur. Tutuşmuş, Soğumuş ve Şoklanmış Zemin, odada sana bu etkiyi uygulayan bir alandır.
- Simüle edilmeyenler: bir haritanın ödülleri ve bir bölgenin zaman zaman oyunculara uyguladığı lanetler (değerleri
  oyunun tablolarında yok).

### Karakterin
- **Yetenekler:** elle kullanılanlar çubuğa gider. Sürekli olanlar (auralar, elçiler, güçlendirmeler, rezerve minyonlar, "…Büyü Kullan")
  Ruh'un onları karşıladığı sürece, yapılandırmadaki sırayla açıktır; bir meta taşındaki yeteneği de o taş kullanır.
- **Yetenek kullanırken hareket:** seni yerinde tutan bir yetenek bunu tüm kullanım süresi boyunca yapar; tutmayan bir yetenek
  kendi cezasıyla seni yavaşlatır.
- **Mana ve Hiddet:** her kullanım Path of Building 2'nin hesapladığı kadar mana harcar ve mana yapılandırmanın
  hızıyla yenilenir. Hiddet yapılandırmanın dediği gibi kazanılır, saldırı hasarını artırır ve 4 sn hiç kazanılmazsa kaybedilir.
- **Şişeler ve tılsımlar:** içmek yükleri harcar ve süresi boyunca kazanım sağlar; öldürmeler canavarın nadirliğine göre
  yükleri doldurur. Tılsımlar koşulları gerçekleşince kendiliğinden kullanılır (donmuş, tutuşmuş, sersemlemiş...).
- **Sana vuranlar:** canavar vuruşları oyunun durum etkilerini getirir (tutuşma, şok, soğuma, donma, ağır sersemletme, kanama, zehir),
  eşiklerine, önleme ve azaltma değerlerine karşı. Zırhın, kaçınman, saptırman, engellemen ve dirençlerin sayılır.

### Vuruşların
- Vuruşlar, canavarın savunmalarından sonra yeteneğin kendi hasarını verir: zırh, kaçınma, dirençler ve delme.
- **Durum etkileri ve haller** oyunun kurallarını ve her canavarın eşiklerini izler: şok, tutuşma, soğuma, donma, sersemletme,
  kanama, zehir, Zırh Kırma, Çarpılma, Sabitlenme, Sakatlama, Körlük, Aksatma, Maruziyet...
- **Lanetler ve işaretler** taşlarının etkilerini uygular (daha nadir canavarlarda daha az).
- **Koşullar sayılır:** ağacın ve ekipmanın, bir haldeki düşmana karşı bonusları (donmuş, canı tam, nadir...) ve
  sen bir haldeyken geçerli olanlar (yakın zamanda öldürdün, düşük can, çevrelenmiş...).

### Kendine özgü mekanikleri olan yetenekler
Her yetenek kendi taşının değerlerini izler: zincirler, atışlar, fitiller, lanet gecikmeleri, süreler, bekleme süreleri, yükler. Birçoğunun
ayrıca kendine özgü mekanikleri vardır, örneğin:
- **Totemler ve minyonlar:** her taşın çağırdığı oyun canavarı; kendi seviyesinde, kendi saldırısı ya da büyüsü, canı ve
  senin minyon değiştiricilerinle. Birine senden daha yakın olan düşmanlar ona saldırır.
- **Zemindeki güçlendirmeler:** Sancaklar, Mühürler, Kutsanmış Zemin, Ley Hatları.
- **Enerji ve tetiklemeler:** "…Büyü Kullan" yetenekleri ve Çağrılar, düşmanın Canavar Gücü başına enerji kazanır ve büyülerini tetikler.
- **Zemin ve geride kalanlar:** Buz Kristalleri, Kasırgalar ve Burgaçlar, Kırılmış Zemin, Çatlaklar, Mızrak Sahası'nın
  mızrakları, Kemik Kafesi, Toksik Büyüme'nin püstülleri, ceset çekirdekleri.
- **Bir hali ya da yükü tüketmek:** Elemental Parçalama, Uğursuzluk Patlaması, Keskin Atış, Kemik Parçalayıcı, Durum Etkisi Sömürüsü, Akınlar.
- **Ölümde ya da patlatmada patlamalar:** Ceset Patlaması, Yaşayan Patlaması, Kan Elçisi, Ezici Korku, Defetme.

Oyunun verileri bir değeri dışarıda bıraktığında (bir süre, bir sayı), kod bunu bir `note:` yorumunda belirtir. Oyununki
yerine simülatörün kendi değerini kullanan bir sayı "~" ile çizilir.

### Yetenekler oyundaki gibi görünür
Doksanın üzerinde yetenek oyunun kendi efektlerini, renklerini, zamanlamalarını ve şekillerini kullanır; bunlar efekt dosyalarından alınmış ve
yetenek videolarıyla karşılaştırılmıştır. Henüz yapılmamış yetenekler elementlerinin daha basit bir efektini kullanır.

## Ayarlar
Kendi sekmesi var:
- Fiyat kontrolünün kısayolu, ligi, satıcıları ve ±%'si, ayrıca ekipman karşılaştırması.
- Simülatör tuşları.
- Genel: Windows açılışında başlatma, yalnızca bildirim alanında bir simge (görev çubuğu düğmesi olmadan) ve dil.

## Gizlilik
- Hesap, telemetri ya da analiz yok.
- Yapılandırmaların ve ayarların bilgisayarında kalır (`%LOCALAPPDATA%\Exilewright`). Aynı yerdeki `log.txt`, son çalıştığında
  neyin ters gittiğini tutar ve bilgisayarından asla çıkmaz.
- Kendisinin daha yeni bir sürümü için GitHub'ı denetler ve onu yalnızca güncellemeyi seçtiğinde indirir.
- Bunun dışındaki her şey yalnızca sen istediğinde dışarı gider: seçtiğin site üzerinden içeri aktarılan ya da paylaşılan bir yapılandırma (pobb.in,
  poe.ninja, Maxroll, poe2db, pastebin, rentry), bir eşyayı fiyatladığında ya da ekipman aradığında resmî takas sitesi
  ve para birimini ya da istiflenen bir şeyi fiyatladığında poe2scout.
- Yapay zekâ sohbeti mesajlarını ve açık yapılandırmayı yalnızca bağladığın yapay zekâya gönderir: bilgisayarındaki bir
  model sunucusu, API anahtarını kaydettiğin sağlayıcı (Anthropic, OpenAI, Google; anahtar bilgisayarında kalır ve
  yalnızca o sağlayıcıya gider) ya da aboneliğinle oturum açtığın sağlayıcının kendi programı (Claude Code, Codex).

## Geri bildirim
Bir hata ya da oyunla uyuşmayan bir sayı mı buldun, yoksa bir fikrin mi var?
[Bir sorun kaydı aç](https://github.com/mrtinotano/Exilewright/issues/new/choose) (her durum için bir form var).

Proje pull request kabul etmiyor: kendiliğinden kapanırlar, bu yüzden lütfen onun yerine bir sorun kaydı yaz.

## Geliştiriciler için
### Kaynak koddan çalıştırma
- `python serve.py`, planlayıcıyı bir tarayıcı için http://127.0.0.1:8765 adresinde sunar (`start.cmd` ya da
  `python serve.py open` onu orada açar da).
- `python serve.py app` onu kendi penceresinde açar (`pip install pywebview` gerekir).
- Tarayıcıda yapılan yapılandırmalar tarayıcıda kalır: onları Dışarı Aktar ve İçeri Aktar ile taşı.
- Uygulamanın ihtiyaç duyduğu veriler (`poe2_data/available/`, görseller dahil) depoda var, bu yüzden klonlar klonlamaz çalışır.
- Oyunun üzerindeki katman, tkinter içeren bir Python gerektirir; Windows dışında sunucuyu şununla başlat:
  `python3 serve.py overlay`.

### Sürümü derleme
`packaging/build_app.py`; `dist/Exilewright/Exilewright.exe` dosyasını, taşınabilir bir zip'i ve kurulum programını (`packaging/installer.iss`,
Inno Setup 6 gerektirir) oluşturur. `packaging/requirements.txt` içindeki sürümlerde Python 3.14 (python.org) ve pywebview gerektirir (bkz.
`packaging/build_app.py` dosyasının başı). macOS'ta `dist/Exilewright.app` ve `dist/Exilewright.dmg` dosyalarını
`packaging/requirements-mac.txt` ile oluşturur: elle çalıştırılan `.github/workflows/mac.yml` iş akışı onu derler, imzalar ve onaylatır (notarize). Sürüm,
`serve.py` içindeki `VERSION` değeridir: pencere başlığı, güncelleme denetimi ve kurulum programı onu oradan alır.

### Bir oyun yamasından sonra verileri yeniden oluşturma
Path of Exile 2'nin kurulu olması gerekir.
```
cd poe2_data/_tool
npm i
node extract.mjs "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2" ..
python -I available.py
python -I uniques.py
python -I mutated.py
python images.py "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2"   # needs Pillow
python -I pob2.py
```
- Her şey oyunun kendi tablolarından, on bir dilinde gelir: seviye başına özellikleriyle taşlar, eşyalar, eşsizler,
  pasif ağacı ve simülatörün canavarları.
- `available.py`, bir yama ihtiyaç duyduğu bir sütunun adını değiştirirse başarısız olan bir öz denetimle biter.
- `pob2.py`, Path of Building 2'den tabloların söylemediği iki şeyi okur: her desteğin özelliklerinin hesaplamada ne
  yaptığı (`pob2.json`) ve takas sitesinin her eşya değiştiricisi için kullandığı numara (`trade_mods.json`).

`AGENTS.md`, kodlama asistanları için projenin nasıl düzenlendiğini ve kurallarını açıklar.

## Destek
Exilewright ücretsiz. İşine yarıyorsa ve emeğe teşekkür etmek istersen
[Ko-fi'de bana bir kahve ısmarlayabilirsin](https://ko-fi.com/adriamartin). Teşekkürler!

<a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Ko-fi'de bana bir kahve ısmarla"></a>
