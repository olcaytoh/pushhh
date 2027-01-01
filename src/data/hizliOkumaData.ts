export type WordTier = 1 | 2 | 3;

export interface FlashCardItem {
  target: string;
  distractors: [string, string, string];
  tier: WordTier;
}

// ============================================================================
// AŞAMA 1 — TEK KELİME HAVUZU (120 kelime, yakın yazılışlı gerçek Türkçe şıklar)
// ============================================================================
export const FLASH_1_WORD: FlashCardItem[] = [
  { tier: 1, target: 'KELEBEK', distractors: ['KELEPÇE', 'KELEBEKLER', 'BEBEKLER'] },
  { tier: 1, target: 'GÖKKUŞAĞI', distractors: ['GÖKYÜZÜ', 'GÖKKUBBE', 'GÖKTAŞI'] },
  { tier: 1, target: 'KÜTÜPHANE', distractors: ['KÜTÜPHANECİ', 'KÜTÜPHANEDE', 'HASTANE'] },
  { tier: 1, target: 'MATEMATİK', distractors: ['MEKANİK', 'MANTIKLI', 'METEOROLOJİ'] },
  { tier: 1, target: 'CUMHURİYET', distractors: ['CEMİYET', 'HÜRRİYET', 'CÜMLESİ'] },
  { tier: 1, target: 'BİLGİSAYAR', distractors: ['BİLGİSAYARCI', 'BİLGİLİLER', 'BİLİMSEL'] },
  { tier: 1, target: 'PENCERE', distractors: ['TENCERE', 'PENCERELİ', 'PENCEREDE'] },
  { tier: 1, target: 'ARKADAŞLIK', distractors: ['ARKADAŞLAR', 'KARDEŞLİK', 'ARKADAŞIM'] },
  { tier: 1, target: 'MEVSİMLER', distractors: ['MEYVELER', 'MESLEKLER', 'MEVSİMSEL'] },
  { tier: 1, target: 'ÖĞRETMEN', distractors: ['ÖĞRETMENLER', 'ÖĞRETİM', 'ÖĞRENCİ'] },
  { tier: 1, target: 'PORTAKAL', distractors: ['PORTAKALLI', 'PANTOLON', 'PASTANE'] },
  { tier: 1, target: 'KAPLUMBAĞA', distractors: ['KAPLUMBAĞALAR', 'KURBAĞALAR', 'KARINCALAR'] },
  { tier: 1, target: 'ASTRONOT', distractors: ['ASTRONOMİ', 'ASTRONOTLAR', 'ATÖLYELER'] },
  { tier: 1, target: 'HELİKOPTER', distractors: ['HELİKOPTERLER', 'HAREKETLİ', 'HARİTALAR'] },
  { tier: 1, target: 'ÇİKOLATA', distractors: ['ÇİKOLATALI', 'ÇİÇEKÇİLİK', 'ÇİLEKLİ'] },
  { tier: 1, target: 'İLKBAHAR', distractors: ['SONBAHAR', 'İLKOKUL', 'İLKBAHARDA'] },
  { tier: 1, target: 'GEZEGEN', distractors: ['GEZEGENLER', 'GEZİNTİ', 'GELENEK'] },
  { tier: 1, target: 'YILDIZLAR', distractors: ['YILDIRIM', 'YILDIZLI', 'YILLARCA'] },
  { tier: 1, target: 'ŞEMSİYE', distractors: ['ŞEMSİYELİ', 'ŞEFTALİ', 'ŞELALE'] },
  { tier: 1, target: 'PAPAĞAN', distractors: ['PAPAĞANLAR', 'PAPATYA', 'PATATES'] },
  { tier: 1, target: 'UÇURTMA', distractors: ['UÇURTMALAR', 'UÇAKLAR', 'UNUTMA'] },
  { tier: 1, target: 'BİSİKLET', distractors: ['BİSİKLETLİ', 'BİLEZİK', 'BİSKÜVİ'] },
  { tier: 1, target: 'SANDALYE', distractors: ['SANDALYELER', 'SANDAL', 'SALINCAK'] },
  { tier: 1, target: 'DİNOZOR', distractors: ['DİNOZORLAR', 'DİNLENME', 'DİYALOG'] },
  { tier: 1, target: 'YELKENLİ', distractors: ['YELKENLER', 'YELPAZE', 'YETENEKLİ'] },
  { tier: 1, target: 'KAHRAMAN', distractors: ['KAHRAMANLAR', 'KAHVALTI', 'KARANLIK'] },
  { tier: 1, target: 'DENİZALTI', distractors: ['DENİZYILDIZI', 'DENİZCİLİK', 'DERİNLİK'] },
  { tier: 1, target: 'İSTASYON', distractors: ['İSTASYONDA', 'İSTANBUL', 'İSTİKLAL'] },
  { tier: 1, target: 'KARDELEN', distractors: ['KARDELENLER', 'KARDEŞİM', 'KARADENİZ'] },
  { tier: 1, target: 'MÜHENDİS', distractors: ['MÜHENDİSLİK', 'MÜZİSYEN', 'MÜDÜRLÜK'] },
  { tier: 1, target: 'MİKROSKOP', distractors: ['MİKROFON', 'TELESKOP', 'MİKRODALGA'] },
  { tier: 1, target: 'TEKNOLOJİ', distractors: ['TEKNOLOJİK', 'TELEVİZYON', 'TELEFON'] },
  { tier: 1, target: 'GÜLÜMSEME', distractors: ['GÜLÜŞME', 'GÜZELLEŞME', 'GÜNEŞLENME'] },
  { tier: 1, target: 'OYUNCAK', distractors: ['OYUNCAKÇI', 'OYUNCAKLAR', 'OYUNCULAR'] },
  { tier: 1, target: 'KIVILCIM', distractors: ['KIRLANGIÇ', 'KIRMIZI', 'KISALTMA'] },
  { tier: 1, target: 'MANDALİNA', distractors: ['MANDALİNALI', 'MARANGOZ', 'MAKARNA'] },
  { tier: 1, target: 'KARINCALAR', distractors: ['KARINCA', 'KARTALLAR', 'KARPUZLAR'] },
  { tier: 1, target: 'BİLMECE', distractors: ['BİLMECELER', 'BİLEKLİK', 'BİLDİRİM'] },
  { tier: 1, target: 'ÇALIŞKAN', distractors: ['ÇALIŞKANLIK', 'ÇALIŞMA', 'ÇALIŞAN'] },
  { tier: 1, target: 'PAYLAŞMAK', distractors: ['PAYLAŞIM', 'PARLAMAK', 'PLANLAMAK'] },
  { tier: 1, target: 'DOĞASEVER', distractors: ['DOĞALGAZ', 'DOĞRULUK', 'DOLUNAY'] },
  { tier: 1, target: 'GÖKYÜZÜ', distractors: ['GÖKYÜZÜNDE', 'GÖZLÜKLÜ', 'GÖRÜNTÜ'] },
  { tier: 1, target: 'BALKON', distractors: ['BASTON', 'BALON', 'BALKONDA'] },
  { tier: 1, target: 'KALEMLİK', distractors: ['KALEMLER', 'KALEMİM', 'KALECİ'] },
  { tier: 1, target: 'DEFTERLER', distractors: ['DEFTERİM', 'DEFTERDE', 'DERGİLER'] },
  { tier: 1, target: 'YAPRAKLAR', distractors: ['YAPRAKLI', 'TOPRAKLAR', 'YAPRAK'] },
  { tier: 1, target: 'BULUTLU', distractors: ['BULUTLAR', 'BULUTSUZ', 'BULUŞMA'] },
  { tier: 1, target: 'DENİZCİ', distractors: ['DENİZLER', 'DENİZDE', 'DERİNLİK'] },
  { tier: 1, target: 'ORMANLIK', distractors: ['ORMANCI', 'ORMANLAR', 'ORMANDA'] },
  { tier: 1, target: 'GÜNEŞLİ', distractors: ['GÜNEŞSİZ', 'GÜNEŞTE', 'GÜLEÇ'] },
  { tier: 1, target: 'ÇİÇEKÇİ', distractors: ['ÇİÇEKLER', 'ÇİÇEKLİ', 'ÇİLEKLİ'] },
  { tier: 1, target: 'BALIKÇI', distractors: ['BALIKLAR', 'BALIKLI', 'BAKICI'] },
  { tier: 1, target: 'KİTAPLIK', distractors: ['KİTAPÇI', 'KİTAPLAR', 'KİTABIM'] },
  { tier: 1, target: 'AĞAÇLIK', distractors: ['AĞAÇLAR', 'AĞAÇTA', 'AĞAÇLI'] },
  { tier: 1, target: 'YAĞMURLUK', distractors: ['YAĞMURLU', 'YAĞMURLAR', 'YAĞMURDA'] },
  { tier: 1, target: 'RÜZGÂRLI', distractors: ['RÜZGÂRLAR', 'RÜZGÂRDA', 'RÜZGÂRSIZ'] },
  { tier: 1, target: 'GÖZLÜKLÜ', distractors: ['GÖZLÜKÇÜ', 'GÖZLÜKLER', 'GÖZLÜKSÜZ'] },
  { tier: 1, target: 'SAATÇİ', distractors: ['SAATLER', 'SAATTE', 'SAATLİK'] },
  { tier: 1, target: 'MÜZİSYEN', distractors: ['MÜZİKÇİ', 'MÜZİKLİ', 'MÜZİKLER'] },
  { tier: 1, target: 'RESSAMLAR', distractors: ['RESİMLER', 'RESİMLİ', 'RESSAM'] },
  { tier: 1, target: 'SPORCULAR', distractors: ['SPORCU', 'SPORLUK', 'SORULAR'] },
  { tier: 1, target: 'YÜZÜCÜLER', distractors: ['YÜZÜCÜ', 'YÜRÜYÜŞ', 'YÜZEYLER'] },
  { tier: 1, target: 'KOŞUCULAR', distractors: ['KOŞUCU', 'KONUŞMACI', 'KOMŞULAR'] },
  { tier: 1, target: 'SİNCAPLAR', distractors: ['SİNCAP', 'SİNSİCE', 'SİNYALLER'] },
  { tier: 1, target: 'MARTILAR', distractors: ['MARTI', 'MANTARLAR', 'MARKALAR'] },
  { tier: 1, target: 'KARTALLAR', distractors: ['KARTAL', 'KARLAR', 'KARTONLAR'] },
  { tier: 1, target: 'PENGUEN', distractors: ['PENGUENLER', 'PENCERE', 'PERDE'] },
  { tier: 1, target: 'ZÜRAFA', distractors: ['ZÜRAFALAR', 'ZARAFET', 'ZAMANLA'] },
  { tier: 1, target: 'KANGURU', distractors: ['KANGURULAR', 'KANTAR', 'KARPUZ'] },
  { tier: 1, target: 'FLAMİNGO', distractors: ['FLAMİNGOLAR', 'FİLMİ', 'FIRTINA'] },
  { tier: 1, target: 'KIRLANGIÇ', distractors: ['KIRLANGIÇLAR', 'KIVILCIM', 'KIRMIZILIK'] },
  { tier: 1, target: 'AĞUSTOS', distractors: ['AĞUSTOSTA', 'AĞAÇLAR', 'AĞIRLIK'] },
  { tier: 1, target: 'PAZARTESİ', distractors: ['PERŞEMBE', 'PAZARCI', 'PAZARDA'] },
  { tier: 1, target: 'ÇARŞAMBA', distractors: ['ÇARŞAF', 'ÇARŞIDA', 'ÇARŞILAR'] },
  { tier: 1, target: 'CUMARTESİ', distractors: ['CUMHURİYET', 'CUMA', 'CÜMLELER'] },
  { tier: 1, target: 'TELEFON', distractors: ['TELEFONCU', 'TELEFONLAR', 'TELESKOP'] },
  { tier: 1, target: 'TELEVİZYON', distractors: ['TELEVİZYONCU', 'TEKNOLOJİ', 'TELEFON'] },
  { tier: 1, target: 'BUZDOLABI', distractors: ['BUZULLAR', 'BUZLUKTA', 'DOLAPÇI'] },
  { tier: 1, target: 'ÇAMAŞIR', distractors: ['ÇAMAŞIRCI', 'ÇAMAŞIRLAR', 'ÇALIŞMA'] },
  { tier: 1, target: 'MERDİVEN', distractors: ['MERDİVENLİ', 'MERDİVENDE', 'MERCİMEK'] },
  { tier: 1, target: 'ASANSÖR', distractors: ['ASANSÖRDE', 'ASANSÖRLÜ', 'ASKERLER'] },
  { tier: 1, target: 'OTOBÜSLER', distractors: ['OTOBÜS', 'OTOBÜSTE', 'OTOMOBİL'] },
  { tier: 1, target: 'OTOMOBİL', distractors: ['OTOMOBİLLER', 'OTOBÜS', 'OTOPARK'] },
  { tier: 1, target: 'TRAMVAY', distractors: ['TRAMVAYDA', 'TRAKTÖR', 'TRENLER'] },
  { tier: 1, target: 'VAPURLAR', distractors: ['VAPURDA', 'VAPUR', 'VALİZLER'] },
  { tier: 1, target: 'HAVALİMANI', distractors: ['HAVACILIK', 'HAVADAR', 'HAVALANDIRMA'] },
  { tier: 1, target: 'ECZANE', distractors: ['ECZACI', 'ECZANEDE', 'EĞLENCE'] },
  { tier: 1, target: 'HASTANE', distractors: ['HASTANEDE', 'HASTALAR', 'PASTANE'] },
  { tier: 1, target: 'PASTANE', distractors: ['PASTACI', 'PASTANEDE', 'HASTANE'] },
  { tier: 1, target: 'FIRINCI', distractors: ['FIRINLAR', 'FIRINDA', 'FIRTINA'] },
  { tier: 1, target: 'MANAVCI', distractors: ['MANAVDA', 'MANAVLAR', 'MANZARA'] },
  { tier: 1, target: 'BAKKAL', distractors: ['BAKKALDA', 'BAKKALLAR', 'BALIK'] },
  { tier: 1, target: 'TERZİLİK', distractors: ['TERZİLER', 'TERZİDE', 'TEMİZLİK'] },
  { tier: 1, target: 'MARANGOZ', distractors: ['MARANGOZDA', 'MANDALİNA', 'MANZARA'] },
  { tier: 1, target: 'AŞÇILIK', distractors: ['AŞÇILAR', 'AÇIKLIK', 'ATILIM'] },
  { tier: 1, target: 'PİLOTLAR', distractors: ['PİLOT', 'PİKNİKTE', 'PİYANO'] },
  { tier: 1, target: 'KAPTANLAR', distractors: ['KAPTAN', 'KAPLANLAR', 'KARTONLAR'] },
  { tier: 1, target: 'DOKTORLAR', distractors: ['DOKTOR', 'DOKTORUM', 'DOSTLAR'] },
  { tier: 1, target: 'HEMŞİRE', distractors: ['HEMŞİRELER', 'HEMEN', 'HEDİYE'] },
  { tier: 1, target: 'AVUKATLAR', distractors: ['AVUKAT', 'AVUKATLIK', 'AVUÇLAR'] },
  { tier: 1, target: 'MİMARLIK', distractors: ['MİMARLAR', 'MİMAR', 'MİSAFİR'] },
  { tier: 1, target: 'GAZETECİ', distractors: ['GAZETELER', 'GAZETEDE', 'GEZİNTİ'] },
  { tier: 1, target: 'YAZARLAR', distractors: ['YAZARLIK', 'YAZILAR', 'YAZLIK'] },
  { tier: 1, target: 'ŞAİRLER', distractors: ['ŞİİRLER', 'ŞAİR', 'ŞEHİRLER'] },
  { tier: 1, target: 'TİYATRO', distractors: ['TİYATROCU', 'TİYATRODA', 'TİTREME'] },
  { tier: 1, target: 'SİNEMALAR', distractors: ['SİNEMADA', 'SİNEMA', 'SİNYALLER'] },
  { tier: 1, target: 'KONSERVATUVAR', distractors: ['KONSERLER', 'KONSERDE', 'KONSERVELER'] },
  { tier: 1, target: 'ŞELALELER', distractors: ['ŞELALE', 'ŞELALEDE', 'ŞEMSİYELER'] },
  { tier: 1, target: 'YANARDAĞ', distractors: ['YANARDAĞLAR', 'YAMAÇLAR', 'YAPRAKLAR'] },
  { tier: 1, target: 'BUZULLAR', distractors: ['BUZUL', 'BUZLU', 'BULUTLAR'] },
  { tier: 1, target: 'NEHİRLER', distractors: ['NEHİRDE', 'NEHİR', 'ŞEHİRLER'] },
  { tier: 1, target: 'DERELER', distractors: ['DEREDE', 'DERECELER', 'DERSLER'] },
  { tier: 1, target: 'VADİLER', distractors: ['VADİDE', 'VALİZLER', 'VAKİTLER'] },
  { tier: 1, target: 'OVALAR', distractors: ['OVADA', 'ODALAR', 'OCAKLAR'] },
  { tier: 1, target: 'ADALAR', distractors: ['ADADA', 'ADIMLAR', 'AĞAÇLAR'] },
  { tier: 1, target: 'KÖPRÜLER', distractors: ['KÖPRÜDE', 'KÖPRÜ', 'KÖYLÜLER'] },
  { tier: 1, target: 'TÜNELLER', distractors: ['TÜNELDE', 'TÜNEL', 'TÜRKÜLER'] },
  { tier: 1, target: 'GÜVERCİN', distractors: ['GÜVERCİNLER', 'GÜVENLİK', 'GÜZELLİK'] },
  { tier: 1, target: 'SERÇELER', distractors: ['SERÇE', 'SEÇENEKLER', 'SERVİSLER'] },
  { tier: 1, target: 'LEYLEKLER', distractors: ['LEYLEK', 'LEZZETLER', 'LEKELER'] },
  { tier: 1, target: 'ÇİLEKLER', distractors: ['ÇİLEKLİ', 'ÇİÇEKLER', 'ÇİZİMLER'] },
  { tier: 1, target: 'KİRAZLAR', distractors: ['KİRAZLI', 'KİRAZLIK', 'KİRACILAR'] },
  { tier: 1, target: 'ŞEFTALİ', distractors: ['ŞEFTALİLİ', 'ŞEMSİYE', 'ŞEKERLİ'] },
  { tier: 1, target: 'KAYISILAR', distractors: ['KAYISILI', 'KAYIKLAR', 'KAYALAR'] },
  { tier: 1, target: 'ÜZÜMLER', distractors: ['ÜZÜMLÜ', 'ÜZGÜNLER', 'ÜSTÜNLER'] },
  { tier: 1, target: 'KAVUNLAR', distractors: ['KAVUNLU', 'KANUNLAR', 'KADINLAR'] },
  { tier: 1, target: 'DOMATES', distractors: ['DOMATESLİ', 'DOMATESLER', 'DOLMALAR'] },
  { tier: 1, target: 'SALATALIK', distractors: ['SALATALAR', 'SALINCAK', 'SANATÇI'] },
  { tier: 1, target: 'ISPANAK', distractors: ['ISPANAKLI', 'ISTAKOZ', 'ISITICI'] },
  { tier: 1, target: 'BROKOLİ', distractors: ['BROKOLİLİ', 'BİSİKLET', 'BÖREKLER'] },
];

// ============================================================================
// AŞAMA 2 — İKİ KELİME HAVUZU (80+ özenle seçilmiş, tek kelime/ek farklı şıklar)
// ============================================================================
export const FLASH_2_WORDS: FlashCardItem[] = [
  { tier: 2, target: 'GÜNEŞLİ GÜN', distractors: ['GÜNEŞLİ GÜNLER', 'GÜNEŞLİ YAZ', 'GÜZEL GÜN'] },
  { tier: 2, target: 'KİTAP OKU', distractors: ['KİTAP OKUR', 'KİTAP OKUDU', 'KİTAP AÇ'] },
  { tier: 2, target: 'YEŞİL ORMAN', distractors: ['YEŞİL ORMANLAR', 'YEŞİL YAPRAK', 'SERİN ORMAN'] },
  { tier: 2, target: 'MAVİ DENİZ', distractors: ['MAVİ DENİZLER', 'MAVİ DENİZDE', 'SAKİN DENİZ'] },
  { tier: 2, target: 'SICAK EKMEK', distractors: ['SICAK EKMEKLER', 'TAZE EKMEK', 'SICAK SİMİT'] },
  { tier: 2, target: 'PARLAK YILDIZ', distractors: ['PARLAK YILDIZLAR', 'PARLAK GÜNEŞ', 'KÜÇÜK YILDIZ'] },
  { tier: 2, target: 'TATLI ELMA', distractors: ['TATLI ELMALAR', 'TATLI ARMUT', 'KIRMIZI ELMA'] },
  { tier: 2, target: 'KOŞAN TAVŞAN', distractors: ['KOŞAN TAVŞANLAR', 'KOŞAN CEYLAN', 'HIZLI TAVŞAN'] },
  { tier: 2, target: 'RENKLİ BALON', distractors: ['RENKLİ BALONLAR', 'RENKLİ KALEM', 'UÇAN BALON'] },
  { tier: 2, target: 'TEMİZ SINIF', distractors: ['TEMİZ SINIFLAR', 'TEMİZ OKUL', 'GENİŞ SINIF'] },
  { tier: 2, target: 'BÜYÜK GEMİ', distractors: ['BÜYÜK GEMİLER', 'BÜYÜK TREN', 'BEYAZ GEMİ'] },
  { tier: 2, target: 'SABAH RÜZGÂRI', distractors: ['AKŞAM RÜZGÂRI', 'SABAH GÜNEŞİ', 'SERİN RÜZGÂR'] },
  { tier: 2, target: 'NEŞELİ ÇOCUK', distractors: ['NEŞELİ ÇOCUKLAR', 'NEŞELİ OYUN', 'AKILLI ÇOCUK'] },
  { tier: 2, target: 'KARLI DAĞLAR', distractors: ['KARLI YOLLAR', 'KARLI DAĞDA', 'SİSLİ DAĞLAR'] },
  { tier: 2, target: 'UÇAN KUŞLAR', distractors: ['UÇAN KUŞ', 'UÇAN BALONLAR', 'KÜÇÜK KUŞLAR'] },
  { tier: 2, target: 'TAZE ÇİLEK', distractors: ['TAZE ÇİLEKLER', 'TAZE KİRAZ', 'TATLI ÇİLEK'] },
  { tier: 2, target: 'KÜÇÜK KEDİ', distractors: ['KÜÇÜK KEDİLER', 'KÜÇÜK KÖPEK', 'BEYAZ KEDİ'] },
  { tier: 2, target: 'HIZLI TREN', distractors: ['HIZLI TRENLER', 'HIZLI UÇAK', 'UZUN TREN'] },
  { tier: 2, target: 'GÜZEL MASAL', distractors: ['GÜZEL MASALLAR', 'GÜZEL ŞARKI', 'UZUN MASAL'] },
  { tier: 2, target: 'BEYAZ BULUT', distractors: ['BEYAZ BULUTLAR', 'BEYAZ KAR', 'BÜYÜK BULUT'] },
  { tier: 2, target: 'BİLİM MERKEZİ', distractors: ['SANAT MERKEZİ', 'BİLİM KİTABI', 'SPOR MERKEZİ'] },
  { tier: 2, target: 'ALTIN MADALYA', distractors: ['GÜMÜŞ MADALYA', 'ALTIN KUPA', 'ALTIN YILDIZ'] },
  { tier: 2, target: 'KIRMIZI OTOBÜS', distractors: ['KIRMIZI OTOBÜSLER', 'SARI OTOBÜS', 'KIRMIZI ARABA'] },
  { tier: 2, target: 'YILDIZLI GECE', distractors: ['YILDIZLI GECELER', 'YILDIZLI GÖK', 'AYDINLIK GECE'] },
  { tier: 2, target: 'BAHAR ÇİÇEĞİ', distractors: ['BAHAR ÇİÇEKLERİ', 'YAZ ÇİÇEĞİ', 'BAHAR YAĞMURU'] },
  { tier: 2, target: 'OYUN BAHÇESİ', distractors: ['OKUL BAHÇESİ', 'ÇİÇEK BAHÇESİ', 'OYUN ALANI'] },
  { tier: 2, target: 'OKUL ÇANTASI', distractors: ['SPOR ÇANTASI', 'OKUL SERVİSİ', 'OKUL ÇANTAM'] },
  { tier: 2, target: 'MÜZİK DERSİ', distractors: ['RESİM DERSİ', 'MÜZİK ODASI', 'MÜZİK SAATİ'] },
  { tier: 2, target: 'SU DAMLASI', distractors: ['SU DAMLALARI', 'YAĞMUR DAMLASI', 'SU BARDAĞI'] },
  { tier: 2, target: 'SONBAHAR YAPRAĞI', distractors: ['SONBAHAR YAPRAKLARI', 'SONBAHAR RÜZGÂRI', 'ÇINAR YAPRAĞI'] },
  { tier: 2, target: 'GÜLER YÜZ', distractors: ['GÜLER YÜZLÜ', 'GÜZEL GÖZ', 'AÇIK YÜZ'] },
  { tier: 2, target: 'SEVGİLİ DOSTUM', distractors: ['DEĞERLİ DOSTUM', 'SEVGİLİ ANNEM', 'SEVGİLİ DOSTLAR'] },
  { tier: 2, target: 'SESSİZ KÜTÜPHANE', distractors: ['SESSİZ SINIF', 'BÜYÜK KÜTÜPHANE', 'SESSİZ KÜTÜPHANEDE'] },
  { tier: 2, target: 'DERS ÇALIŞ', distractors: ['DERS ÇALIŞTI', 'DERS ÇALIŞIR', 'DERS DİNLE'] },
  { tier: 2, target: 'RESİM ÇİZ', distractors: ['RESİM ÇİZDİ', 'RESİM ÇİZER', 'RESİM BOYA'] },
  { tier: 2, target: 'ŞARKI SÖYLE', distractors: ['ŞARKI SÖYLEDİ', 'ŞARKI DİNLE', 'ŞİİR SÖYLE'] },
  { tier: 2, target: 'OYUN OYNA', distractors: ['OYUN OYNADI', 'OYUN OYNAR', 'OYUN KUR'] },
  { tier: 2, target: 'SPOR YAP', distractors: ['SPOR YAPTI', 'SPOR YAPAR', 'SPOR SEV'] },
  { tier: 2, target: 'ERKEN UYAN', distractors: ['ERKEN UYANDI', 'ERKEN UYU', 'SABAH UYAN'] },
  { tier: 2, target: 'DİKKATLİ BAK', distractors: ['DİKKATLİ BAKTI', 'DİKKATLİ OKU', 'DİKKATLİ DİNLE'] },
  { tier: 2, target: 'HIZLI OKU', distractors: ['HIZLI OKUDU', 'HIZLI YAZ', 'SESLİ OKU'] },
  { tier: 2, target: 'DOĞRU YAZ', distractors: ['DOĞRU YAZDI', 'DOĞRU OKU', 'GÜZEL YAZ'] },
  { tier: 2, target: 'TEMİZ HAVA', distractors: ['SERİN HAVA', 'TEMİZ SU', 'TEMİZ HAVADA'] },
  { tier: 2, target: 'SOĞUK SU', distractors: ['SOĞUK SULAR', 'SOĞUK SÜT', 'ILIK SU'] },
  { tier: 2, target: 'ILIK YAĞMUR', distractors: ['ILIK YAĞMURLAR', 'ILIK RÜZGÂR', 'HAFİF YAĞMUR'] },
  { tier: 2, target: 'SARI PAPATYA', distractors: ['SARI PAPATYALAR', 'BEYAZ PAPATYA', 'SARI LALE'] },
  { tier: 2, target: 'KIRMIZI GÜL', distractors: ['KIRMIZI GÜLLER', 'BEYAZ GÜL', 'KIRMIZI LALE'] },
  { tier: 2, target: 'MOR MENEKŞE', distractors: ['MOR MENEKŞELER', 'MOR SÜMBÜL', 'MAVİ MENEKŞE'] },
  { tier: 2, target: 'UZUN YOL', distractors: ['UZUN YOLLAR', 'UZUN KÖPRÜ', 'GENİŞ YOL'] },
  { tier: 2, target: 'DAR SOKAK', distractors: ['DAR SOKAKLAR', 'DAR CADDE', 'ESKİ SOKAK'] },
  { tier: 2, target: 'YENİ KÖPRÜ', distractors: ['YENİ KÖPRÜLER', 'ESKİ KÖPRÜ', 'UZUN KÖPRÜ'] },
  { tier: 2, target: 'TAŞ EVLER', distractors: ['TAŞ EV', 'TAŞ YOLLAR', 'ESKİ EVLER'] },
  { tier: 2, target: 'SÜSLÜ PASTA', distractors: ['SÜSLÜ PASTALAR', 'TATLI PASTA', 'SÜSLÜ BÖREK'] },
  { tier: 2, target: 'SICAK ÇORBA', distractors: ['SICAK ÇORBALAR', 'SICAK ÇAY', 'LEZZETLİ ÇORBA'] },
  { tier: 2, target: 'TAZE SİMİT', distractors: ['TAZE SİMİTLER', 'SICAK SİMİT', 'TAZE POĞAÇA'] },
  { tier: 2, target: 'BALIK AĞI', distractors: ['BALIKÇI AĞI', 'BALIK TAVASI', 'BALIK SÜRÜSÜ'] },
  { tier: 2, target: 'KUŞ YUVASI', distractors: ['KUŞ YUVALARI', 'KUŞ KANADI', 'ARI YUVASI'] },
  { tier: 2, target: 'AĞAÇ DALI', distractors: ['AĞAÇ DALLARI', 'AĞAÇ KÖKÜ', 'ÇINAR DALI'] },
  { tier: 2, target: 'DENİZ KABUĞU', distractors: ['DENİZ KABUKLARI', 'DENİZ YILDIZI', 'DENİZ KUMU'] },
  { tier: 2, target: 'KAR TANESİ', distractors: ['KAR TANELERİ', 'KAR TOPU', 'YAĞMUR TANESİ'] },
  { tier: 2, target: 'GÜNEŞ IŞIĞI', distractors: ['GÜNEŞ IŞINLARI', 'AY IŞIĞI', 'GÜNEŞ ENERJİSİ'] },
  { tier: 2, target: 'AY IŞIĞI', distractors: ['AY IŞIKLARI', 'GÜN IŞIĞI', 'YILDIZ IŞIĞI'] },
  { tier: 2, target: 'ŞİİR DEFTERİ', distractors: ['ŞİİR KİTABI', 'RESİM DEFTERİ', 'NOT DEFTERİ'] },
  { tier: 2, target: 'MASAL KİTABI', distractors: ['MASAL KİTAPLARI', 'HİKÂYE KİTABI', 'MASAL DEFTERİ'] },
  { tier: 2, target: 'RENKLİ BOYA', distractors: ['RENKLİ BOYALAR', 'SULU BOYA', 'RENKLİ KALEM'] },
  { tier: 2, target: 'SULU BOYA', distractors: ['KURU BOYA', 'SULU BOYALAR', 'PASTEL BOYA'] },
  { tier: 2, target: 'TAHTA KALEMİ', distractors: ['TAHTA KALEMLERİ', 'KURŞUN KALEM', 'TAHTA SİLGİSİ'] },
  { tier: 2, target: 'SINIF TAHTASI', distractors: ['SINIF KAPISI', 'SINIF PANOSU', 'OKUL TAHTASI'] },
  { tier: 2, target: 'BİLİM DENEYİ', distractors: ['BİLİM DENEYLERİ', 'FEN DENEYİ', 'BİLİM PROJESİ'] },
  { tier: 2, target: 'UZAY GEMİSİ', distractors: ['UZAY GEMİLERİ', 'UZAY İSTASYONU', 'UZAY ROKETİ'] },
  { tier: 2, target: 'UÇAN BALON', distractors: ['UÇAN BALONLAR', 'UÇAN UÇURTMA', 'RENKLİ BALON'] },
  { tier: 2, target: 'YELKENLİ TEKNE', distractors: ['YELKENLİ TEKNELER', 'YELKENLİ GEMİ', 'KÜÇÜK TEKNE'] },
  { tier: 2, target: 'ÇOCUK PARKI', distractors: ['OYUN PARKI', 'ÇOCUK BAHÇESİ', 'ÇOCUK PARKINDA'] },
  { tier: 2, target: 'SPOR SALONU', distractors: ['SPOR ALANI', 'OKUL SALONU', 'SPOR SALONUNDA'] },
  { tier: 2, target: 'SABAH KAHVALTISI', distractors: ['AKŞAM YEMEĞİ', 'SABAH YÜRÜYÜŞÜ', 'GÜZEL KAHVALTI'] },
  { tier: 2, target: 'AKŞAM YEMEĞİ', distractors: ['ÖĞLE YEMEĞİ', 'AKŞAM ÇAYI', 'AKŞAM YEMEĞİNDE'] },
  { tier: 2, target: 'DOĞUM GÜNÜ', distractors: ['DOĞUM GÜNÜNDE', 'DOĞUM GÜNÜM', 'BAYRAM GÜNÜ'] },
  { tier: 2, target: 'OKUL BAYRAĞI', distractors: ['TÜRK BAYRAĞI', 'OKUL BAHÇESİ', 'OKUL BİNASI'] },
  { tier: 2, target: 'ÇİÇEK SEPETİ', distractors: ['ÇİÇEK SEPETLERİ', 'MEYVE SEPETİ', 'ÇİÇEK DEMETİ'] },
  { tier: 2, target: 'MEYVE SEPETİ', distractors: ['MEYVE SEPETLERİ', 'SEBZE SEPETİ', 'MEYVE TABAĞI'] },
];

// ============================================================================
// AŞAMA 3 — 3-4 KELİMELİK CÜMLE HAVUZU (100+ özenle seçilmiş, ULTRA-YAKIN şıklar)
// Her şık doğru cümleden yalnızca 1 kelime veya 1 ek/zaman farkıyla ayrılır.
// ============================================================================
export const FLASH_3_WORDS: FlashCardItem[] = [
  {
    tier: 3,
    target: 'OKULA ERKEN GELDİM',
    distractors: ['OKULA ERKEN GELDİK', 'OKULA ERKEN GİTTİM', 'OKULDAN ERKEN GELDİM'],
  },
  {
    tier: 3,
    target: 'KÜÇÜK KEDİ SÜT İÇTİ',
    distractors: ['KÜÇÜK KEDİ SU İÇTİ', 'KÜÇÜK KEDİ SÜT İSTEDİ', 'KÜÇÜK KÖPEK SÜT İÇTİ'],
  },
  {
    tier: 3,
    target: 'MAVİ GÖKYÜZÜ PARLIYOR',
    distractors: ['MAVİ GÖKYÜZÜ PARLADI', 'AÇIK GÖKYÜZÜ PARLIYOR', 'MAVİ DENİZ PARLIYOR'],
  },
  {
    tier: 3,
    target: 'HER GÜN KİTAP OKU',
    distractors: ['HER GÜN KİTAP OKUR', 'HER SABAH KİTAP OKU', 'HER GÜN DERGİ OKU'],
  },
  {
    tier: 3,
    target: 'KÜÇÜK KUŞ UÇTU',
    distractors: ['KÜÇÜK KUŞ ÖTTÜ', 'KÜÇÜK KUŞ KONDU', 'BEYAZ KUŞ UÇTU'],
  },
  {
    tier: 3,
    target: 'ÇOCUKLAR PARKTA OYNADI',
    distractors: ['ÇOCUKLAR PARKTA OYNUYOR', 'ÇOCUKLAR PARKTA KOŞTU', 'ÇOCUKLAR BAHÇEDE OYNADI'],
  },
  {
    tier: 3,
    target: 'YENİ KİTAP ALDIM',
    distractors: ['YENİ KİTAP ALDIK', 'YENİ KİTAP OKUDUM', 'YENİ DEFTER ALDIM'],
  },
  {
    tier: 3,
    target: 'SICAK GÜNEŞ DOĞDU',
    distractors: ['SICAK GÜNEŞ BATTI', 'SICAK GÜNEŞ DOĞUYOR', 'PARLAK GÜNEŞ DOĞDU'],
  },
  {
    tier: 3,
    target: 'RENKLİ KELEBEK KONDU',
    distractors: ['RENKLİ KELEBEK UÇTU', 'RENKLİ KELEBEK KONAR', 'SARI KELEBEK KONDU'],
  },
  {
    tier: 3,
    target: 'TATLI KARPUZ YEDİK',
    distractors: ['TATLI KARPUZ YEDİM', 'TATLI KAVUN YEDİK', 'TATLI KARPUZ ALDIK'],
  },
  {
    tier: 3,
    target: 'BÜYÜK GEMİ GELDİ',
    distractors: ['BÜYÜK GEMİ GİTTİ', 'BÜYÜK GEMİ GELİYOR', 'BEYAZ GEMİ GELDİ'],
  },
  {
    tier: 3,
    target: 'HIZLI TREN GEÇTİ',
    distractors: ['HIZLI TREN GEÇİYOR', 'HIZLI TREN DURDU', 'UZUN TREN GEÇTİ'],
  },
  {
    tier: 3,
    target: 'BAHÇEDE ÇİÇEKLER AÇTI',
    distractors: ['BAHÇEDE ÇİÇEKLER AÇAR', 'BAHÇEDE GÜLLER AÇTI', 'PARKTA ÇİÇEKLER AÇTI'],
  },
  {
    tier: 3,
    target: 'BEYAZ KAR YAĞDI',
    distractors: ['BEYAZ KAR YAĞIYOR', 'BEYAZ KAR ERİDİ', 'SOĞUK KAR YAĞDI'],
  },
  {
    tier: 3,
    target: 'DİKKATLE DERS ÇALIŞ',
    distractors: ['DİKKATLE DERS ÇALIŞTI', 'DİKKATLE KİTAP OKU', 'SEVGİYLE DERS ÇALIŞ'],
  },
  {
    tier: 3,
    target: 'DENİZDE BALIKLAR YÜZDÜ',
    distractors: ['DENİZDE BALIKLAR YÜZÜYOR', 'GÖLDE BALIKLAR YÜZDÜ', 'DENİZDE GEMİLER YÜZDÜ'],
  },
  {
    tier: 3,
    target: 'GÜZEL RESİM ÇİZDİM',
    distractors: ['GÜZEL RESİM ÇİZDİK', 'GÜZEL RESİM BOYADIM', 'RENKLİ RESİM ÇİZDİM'],
  },
  {
    tier: 3,
    target: 'AKILLI TAVŞAN KOŞTU',
    distractors: ['AKILLI TAVŞAN KOŞUYOR', 'AKILLI TAVŞAN ZIPLADI', 'HIZLI TAVŞAN KOŞTU'],
  },
  {
    tier: 3,
    target: 'TEMİZ HAVA ALDIK',
    distractors: ['TEMİZ HAVA ALDIM', 'SERİN HAVA ALDIK', 'TEMİZ HAVA ALIYORUZ'],
  },
  {
    tier: 3,
    target: 'SARI YAPRAKLAR DÖKÜLDÜ',
    distractors: ['SARI YAPRAKLAR DÖKÜLÜYOR', 'SARI YAPRAKLAR SAVRULDU', 'KURU YAPRAKLAR DÖKÜLDÜ'],
  },
  {
    tier: 3,
    target: 'ANNEM PASTA YAPTI',
    distractors: ['ANNEM PASTA ALDI', 'ANNEM BÖREK YAPTI', 'ABLAM PASTA YAPTI'],
  },
  {
    tier: 3,
    target: 'SABAH SPOR YAPTIK',
    distractors: ['SABAH SPOR YAPTIM', 'AKŞAM SPOR YAPTIK', 'SABAH SPOR YAPIYORUZ'],
  },
  {
    tier: 3,
    target: 'KIRMIZI BALON UÇTU',
    distractors: ['KIRMIZI BALON UÇUYOR', 'KIRMIZI BALON PATLADI', 'MAVİ BALON UÇTU'],
  },
  {
    tier: 3,
    target: 'GECE YILDIZLAR PARLADI',
    distractors: ['GECE YILDIZLAR PARLIYOR', 'AKŞAM YILDIZLAR PARLADI', 'GECE IŞIKLAR PARLADI'],
  },
  {
    tier: 3,
    target: 'DOĞAYI HEP KORUYALIM',
    distractors: ['DOĞAYI HEP KORUDUK', 'ORMANI HEP KORUYALIM', 'DOĞAYI HEP SEVELİM'],
  },
  {
    tier: 3,
    target: 'ARKADAŞIMLA OYUN OYNADIM',
    distractors: ['ARKADAŞIMLA OYUN OYNADIK', 'KARDEŞİMLE OYUN OYNADIM', 'ARKADAŞIMLA OYUN KURDUM'],
  },
  {
    tier: 3,
    target: 'DÜZENLİ KİTAP OKURUM',
    distractors: ['DÜZENLİ KİTAP OKURUZ', 'DÜZENLİ KİTAP OKUDUM', 'DÜZENLİ DERGİ OKURUM'],
  },
  {
    tier: 3,
    target: 'BABAM GAZETE OKUDU',
    distractors: ['BABAM GAZETE OKUYOR', 'BABAM KİTAP OKUDU', 'DEDEM GAZETE OKUDU'],
  },
  {
    tier: 3,
    target: 'ABLAM ŞARKI SÖYLEDİ',
    distractors: ['ABLAM ŞARKI SÖYLÜYOR', 'ABLAM ŞARKI DİNLEDİ', 'ANNEM ŞARKI SÖYLEDİ'],
  },
  {
    tier: 3,
    target: 'KARDEŞİM RESİM BOYADI',
    distractors: ['KARDEŞİM RESİM BOYUYOR', 'KARDEŞİM RESİM ÇİZDİ', 'ARKADAŞIM RESİM BOYADI'],
  },
  {
    tier: 3,
    target: 'ÖĞRETMENİMİZ MASAL ANLATTI',
    distractors: ['ÖĞRETMENİMİZ MASAL ANLATIYOR', 'ÖĞRETMENİMİZ MASAL OKUDU', 'ÖĞRETMENİMİZ HİKÂYE ANLATTI'],
  },
  {
    tier: 3,
    target: 'SINIFIMIZ ÇOK TEMİZ',
    distractors: ['SINIFIMIZ ÇOK GENİŞ', 'OKULUMUZ ÇOK TEMİZ', 'SINIFIMIZ HEP TEMİZ'],
  },
  {
    tier: 3,
    target: 'BUGÜN HAVA GÜNEŞLİ',
    distractors: ['BUGÜN HAVA BULUTLU', 'YARIN HAVA GÜNEŞLİ', 'BUGÜN HAVA SERİN'],
  },
  {
    tier: 3,
    target: 'DÜN YAĞMUR YAĞDI',
    distractors: ['DÜN YAĞMUR YAĞIYORDU', 'BUGÜN YAĞMUR YAĞDI', 'DÜN KAR YAĞDI'],
  },
  {
    tier: 3,
    target: 'YARIN PİKNİĞE GİDECEĞİZ',
    distractors: ['YARIN PİKNİĞE GİDİYORUZ', 'YARIN SİNEMAYA GİDECEĞİZ', 'BUGÜN PİKNİĞE GİDECEĞİZ'],
  },
  {
    tier: 3,
    target: 'SABAH SÜT İÇTİM',
    distractors: ['SABAH SÜT İÇTİK', 'AKŞAM SÜT İÇTİM', 'SABAH SU İÇTİM'],
  },
  {
    tier: 3,
    target: 'AKŞAM ÖDEVİMİ BİTİRDİM',
    distractors: ['AKŞAM ÖDEVİMİ BİTİRDİK', 'AKŞAM ÖDEVİMİ YAPTIM', 'SABAH ÖDEVİMİ BİTİRDİM'],
  },
  {
    tier: 3,
    target: 'MASADA KIRMIZI ELMA VAR',
    distractors: ['MASADA KIRMIZI ELMALAR VAR', 'MASADA YEŞİL ELMA VAR', 'TABAKTA KIRMIZI ELMA VAR'],
  },
  {
    tier: 3,
    target: 'ÇANTAMA DEFTERİMİ KOYDUM',
    distractors: ['ÇANTAMA KİTABIMI KOYDUM', 'ÇANTAMDAN DEFTERİMİ ALDIM', 'ÇANTAMA DEFTERİMİ KOYDUK'],
  },
  {
    tier: 3,
    target: 'KALEMİMİ SIRADA UNUTTUM',
    distractors: ['SİLGİMİ SIRADA UNUTTUM', 'KALEMİMİ EVDE UNUTTUM', 'KALEMİMİ SIRADA BULDUM'],
  },
  {
    tier: 3,
    target: 'PENCEREDEN KUŞLARI İZLEDİM',
    distractors: ['PENCEREDEN KUŞLARI İZLEDİK', 'PENCEREDEN BULUTLARI İZLEDİM', 'BALKONDAN KUŞLARI İZLEDİM'],
  },
  {
    tier: 3,
    target: 'BALKONDA ÇİÇEK SULADIM',
    distractors: ['BALKONDA ÇİÇEK SULADIK', 'BAHÇEDE ÇİÇEK SULADIM', 'BALKONDA ÇİÇEK DİKTİM'],
  },
  {
    tier: 3,
    target: 'ORMANDA SİNCAP GÖRDÜK',
    distractors: ['ORMANDA SİNCAP GÖRDÜM', 'ORMANDA TAVŞAN GÖRDÜK', 'PARKTA SİNCAP GÖRDÜK'],
  },
  {
    tier: 3,
    target: 'SAHİLDE MARTILAR UÇTU',
    distractors: ['SAHİLDE MARTILAR UÇUYOR', 'DENİZDE MARTILAR UÇTU', 'SAHİLDE KUŞLAR UÇTU'],
  },
  {
    tier: 3,
    target: 'GÖKYÜZÜNDE GÖKKUŞAĞI ÇIKTI',
    distractors: ['GÖKYÜZÜNDE GÖKKUŞAĞI BELİRDİ', 'GÖKYÜZÜNDE BULUTLAR ÇIKTI', 'GÖKYÜZÜNDE GÖKKUŞAĞI VAR'],
  },
  {
    tier: 3,
    target: 'KÜTÜPHANEDE SESSİZCE OKUDUK',
    distractors: ['KÜTÜPHANEDE SESSİZCE OKUDUM', 'KÜTÜPHANEDE SESSİZCE ÇALIŞTIK', 'SINIFTA SESSİZCE OKUDUK'],
  },
  {
    tier: 3,
    target: 'TAHTAYA GÜZEL YAZDIM',
    distractors: ['TAHTAYA GÜZEL YAZDIK', 'DEFTERE GÜZEL YAZDIM', 'TAHTAYA DOĞRU YAZDIM'],
  },
  {
    tier: 3,
    target: 'DEFTERİME ŞİİR YAZDIM',
    distractors: ['DEFTERİME ŞİİR YAZDIK', 'DEFTERİME MASAL YAZDIM', 'DEFTERİME ŞİİR ÇİZDİM'],
  },
  {
    tier: 3,
    target: 'MÜZİK DERSİNDE ŞARKI SÖYLEDİK',
    distractors: ['MÜZİK DERSİNDE ŞARKI SÖYLEDİM', 'MÜZİK DERSİNDE ŞARKI DİNLEDİK', 'TÜRKÇE DERSİNDE ŞARKI SÖYLEDİK'],
  },
  {
    tier: 3,
    target: 'BİSİKLETİMLE PARKA GİTTİM',
    distractors: ['BİSİKLETİMLE PARKA GİTTİK', 'BİSİKLETİMLE OKULA GİTTİM', 'BİSİKLETİMLE PARKTA GEZDİM'],
  },
  {
    tier: 3,
    target: 'UÇURTMAM GÖKYÜZÜNDE SÜZÜLDÜ',
    distractors: ['UÇURTMAM GÖKYÜZÜNDE SÜZÜLÜYOR', 'UÇURTMAM GÖKYÜZÜNDE UÇTU', 'BALONUM GÖKYÜZÜNDE SÜZÜLDÜ'],
  },
  {
    tier: 3,
    target: 'YELKENLİ DENİZDE İLERLEDİ',
    distractors: ['YELKENLİ DENİZDE İLERLİYOR', 'YELKENLİ DENİZDE YÜZDÜ', 'GEMİLER DENİZDE İLERLEDİ'],
  },
  {
    tier: 3,
    target: 'TREN İSTASYONA YAKLAŞTI',
    distractors: ['TREN İSTASYONA YAKLAŞIYOR', 'TREN İSTASYONDAN AYRILDI', 'OTOBÜS İSTASYONA YAKLAŞTI'],
  },
  {
    tier: 3,
    target: 'UÇAK BULUTLARI GEÇTİ',
    distractors: ['UÇAK BULUTLARI GEÇİYOR', 'UÇAK BULUTLARA ÇIKTI', 'UÇAK DAĞLARI GEÇTİ'],
  },
  {
    tier: 3,
    target: 'ASTRONOT UZAYA ÇIKTI',
    distractors: ['ASTRONOT UZAYA ÇIKIYOR', 'ASTRONOT UZAYA GİTTİ', 'ASTRONOTLAR UZAYA ÇIKTI'],
  },
  {
    tier: 3,
    target: 'GEZEGENLER GÜNEŞİN ETRAFINDA DÖNER',
    distractors: ['GEZEGENLER GÜNEŞİN ETRAFINDA DÖNÜYOR', 'YILDIZLAR GÜNEŞİN ETRAFINDA DÖNER', 'GEZEGENLER DÜNYANIN ETRAFINDA DÖNER'],
  },
  {
    tier: 3,
    target: 'İLKBAHARDA AĞAÇLAR ÇİÇEKLENDİ',
    distractors: ['İLKBAHARDA AĞAÇLAR ÇİÇEKLENİR', 'İLKBAHARDA BAHÇELER ÇİÇEKLENDİ', 'İLKBAHARDA AĞAÇLAR YEŞERDİ'],
  },
  {
    tier: 3,
    target: 'KIŞIN KAR TOPU OYNADIK',
    distractors: ['KIŞIN KAR TOPU OYNADIM', 'KIŞIN KARDAN ADAM YAPTIK', 'BUGÜN KAR TOPU OYNADIK'],
  },
  {
    tier: 3,
    target: 'YAZIN DENİZDE YÜZDÜK',
    distractors: ['YAZIN DENİZDE YÜZDÜM', 'YAZIN HAVUZDA YÜZDÜK', 'YAZIN DENİZDE OYNADIK'],
  },
  {
    tier: 3,
    target: 'SONBAHARDA RÜZGÂR ESTİ',
    distractors: ['SONBAHARDA RÜZGÂR ESİYOR', 'SONBAHARDA YAĞMUR YAĞDI', 'AKŞAM RÜZGÂR ESTİ'],
  },
  {
    tier: 3,
    target: 'SERÇE DALA KONDU',
    distractors: ['SERÇE DALA KONUYOR', 'SERÇE DALDAN UÇTU', 'MARTI DALA KONDU'],
  },
  {
    tier: 3,
    target: 'KARINCALAR YUVA YAPTI',
    distractors: ['KARINCALAR YUVA YAPIYOR', 'KARINCALAR YEM TAŞIDI', 'ARILAR YUVA YAPTI'],
  },
  {
    tier: 3,
    target: 'ARILAR BAL ÜRETTİ',
    distractors: ['ARILAR BAL ÜRETİYOR', 'ARILAR BAL TOPLADI', 'ARILAR ÇİÇEĞE KONDU'],
  },
  {
    tier: 3,
    target: 'KAPLUMBAĞA YAVAŞÇA YÜRÜDÜ',
    distractors: ['KAPLUMBAĞA YAVAŞÇA YÜRÜYOR', 'KAPLUMBAĞA YAVAŞÇA İLERLEDİ', 'KİRPİ YAVAŞÇA YÜRÜDÜ'],
  },
  {
    tier: 3,
    target: 'YAVRU KÖPEK SEVİNÇLE HAVLADI',
    distractors: ['YAVRU KÖPEK SEVİNÇLE KOŞTU', 'YAVRU KÖPEK SEVİNÇLE ZIPLADI', 'KÜÇÜK KÖPEK SEVİNÇLE HAVLADI'],
  },
  {
    tier: 3,
    target: 'MİNİK KEDİ YUMUŞACIK UYUDU',
    distractors: ['MİNİK KEDİ YUMUŞACIK UYUYOR', 'MİNİK KEDİ MİNDERDE UYUDU', 'BEYAZ KEDİ YUMUŞACIK UYUDU'],
  },
  {
    tier: 3,
    target: 'DEDEM BAHÇEYE FİDAN DİKTİ',
    distractors: ['DEDEM BAHÇEYE FİDAN DİKİYOR', 'DEDEM BAHÇEYE ÇİÇEK DİKTİ', 'BABAM BAHÇEYE FİDAN DİKTİ'],
  },
  {
    tier: 3,
    target: 'NİNEM BİZE MASAL OKUDU',
    distractors: ['NİNEM BİZE MASAL OKUYOR', 'NİNEM BİZE MASAL ANLATTI', 'ANNEM BİZE MASAL OKUDU'],
  },
  {
    tier: 3,
    target: 'FIRINDAN SICAK EKMEK ALDIK',
    distractors: ['FIRINDAN SICAK EKMEK ALDIM', 'FIRINDAN SICAK SİMİT ALDIK', 'FIRINDAN TAZE EKMEK ALDIK'],
  },
  {
    tier: 3,
    target: 'MANAVDAN TAZE MEYVE ALDIM',
    distractors: ['MANAVDAN TAZE MEYVE ALDIK', 'MANAVDAN TAZE SEBZE ALDIM', 'PAZARDAN TAZE MEYVE ALDIM'],
  },
  {
    tier: 3,
    target: 'DOKTOR HASTAYI MUAYENE ETTİ',
    distractors: ['DOKTOR HASTAYI MUAYENE EDİYOR', 'DOKTOR ÇOCUĞU MUAYENE ETTİ', 'HEMŞİRE HASTAYI MUAYENE ETTİ'],
  },
  {
    tier: 3,
    target: 'İTFAİYE YANGINI HEMEN SÖNDÜRDÜ',
    distractors: ['İTFAİYE YANGINI HIZLA SÖNDÜRDÜ', 'İTFAİYE YANGINI HEMEN KONTROL ETTİ', 'EKİPLER YANGINI HEMEN SÖNDÜRDÜ'],
  },
  {
    tier: 3,
    target: 'PİLOT UÇAĞI GÜVENLE İNDİRDİ',
    distractors: ['PİLOT UÇAĞI GÜVENLE KALDIRDI', 'PİLOT UÇAĞI BAŞARIYLA İNDİRDİ', 'KAPTAN UÇAĞI GÜVENLE İNDİRDİ'],
  },
  {
    tier: 3,
    target: 'KAPTAN GEMİYİ LİMANA YANAŞTIRDI',
    distractors: ['KAPTAN GEMİYİ LİMANDAN AYIRDI', 'KAPTAN TEKNEYİ LİMANA YANAŞTIRDI', 'KAPTAN GEMİYİ LİMANA GETİRDİ'],
  },
  {
    tier: 3,
    target: 'RESSAM GÜZEL TABLO YAPTI',
    distractors: ['RESSAM GÜZEL TABLO ÇİZDİ', 'RESSAM RENKLİ TABLO YAPTI', 'RESSAM GÜZEL RESİM YAPTI'],
  },
  {
    tier: 3,
    target: 'MÜZİSYEN PİYANOYU USTACA ÇALDI',
    distractors: ['MÜZİSYEN PİYANOYU USTACA ÇALIYOR', 'MÜZİSYEN KEMANI USTACA ÇALDI', 'SANATÇI PİYANOYU USTACA ÇALDI'],
  },
  {
    tier: 3,
    target: 'SPORCU YARIŞI BİRİNCİ BİTİRDİ',
    distractors: ['SPORCU YARIŞI İKİNCİ BİTİRDİ', 'SPORCU YARIŞI BAŞARIYLA BİTİRDİ', 'KOŞUCU YARIŞI BİRİNCİ BİTİRDİ'],
  },
  {
    tier: 3,
    target: 'ÖĞRENCİLER DENEYİ DİKKATLE İZLEDİ',
    distractors: ['ÖĞRENCİLER DENEYİ DİKKATLE İZLİYOR', 'ÖĞRENCİLER DENEYİ MERAKLA İZLEDİ', 'ÇOCUKLAR DENEYİ DİKKATLE İZLEDİ'],
  },
  {
    tier: 3,
    target: 'BİLİM İNSANI YENİ BİLGİ BULDU',
    distractors: ['BİLİM İNSANI YENİ BİLGİ ARADI', 'BİLİM İNSANI YENİ YÖNTEM BULDU', 'BİLİM İNSANLARI YENİ BİLGİ BULDU'],
  },
  {
    tier: 3,
    target: 'HEP BİRLİKTE SINIFI TOPLADIK',
    distractors: ['HEP BİRLİKTE SINIFI TEMİZLEDİK', 'HEP BİRLİKTE ODAYI TOPLADIK', 'HEP BİRLİKTE SINIFI SÜSLEDİK'],
  },
  {
    tier: 3,
    target: 'DİŞLERİMİ HER SABAH FIRÇALARIM',
    distractors: ['DİŞLERİMİ HER AKŞAM FIRÇALARIM', 'DİŞLERİMİ HER GÜN FIRÇALARIM', 'DİŞLERİMİ HER SABAH FIRÇALADIM'],
  },
  {
    tier: 3,
    target: 'ELLERİMİ SABUNLA İYİCE YIKADIM',
    distractors: ['ELLERİMİ SABUNLA İYİCE YIKARIM', 'ELLERİMİ SUYLA İYİCE YIKADIM', 'ELLERİMİ SABUNLA GÜZELCE YIKADIM'],
  },
  {
    tier: 3,
    target: 'SAĞLIKLI BESLENMEK ÇOK ÖNEMLİDİR',
    distractors: ['SAĞLIKLI BESLENMEK ÇOK FAYDALIDIR', 'DÜZENLİ BESLENMEK ÇOK ÖNEMLİDİR', 'SAĞLIKLI YAŞAMAK ÇOK ÖNEMLİDİR'],
  },
  {
    tier: 3,
    target: 'SUYU BOŞA HARCAMAYALIM',
    distractors: ['SUYU BOŞA HARCAMAYIN', 'SUYU BOŞA AKITMAYALIM', 'ELEKTRİĞİ BOŞA HARCAMAYALIM'],
  },
  {
    tier: 3,
    target: 'ÇÖPLERİ GERİ DÖNÜŞÜME ATTIK',
    distractors: ['ÇÖPLERİ GERİ DÖNÜŞÜME ATTIM', 'ATIKLARI GERİ DÖNÜŞÜME ATTIK', 'ÇÖPLERİ GERİ DÖNÜŞÜME AYIRDIK'],
  },
  {
    tier: 3,
    target: 'TRAFİK IŞIKLARINA DİKKAT EDELİM',
    distractors: ['TRAFİK KURALLARINA DİKKAT EDELİM', 'TRAFİK IŞIKLARINA DİKKAT ETTİK', 'TRAFİK İŞARETLERİNE DİKKAT EDELİM'],
  },
  {
    tier: 3,
    target: 'YAYA GEÇİDİNDEN GÜVENLE GEÇTİK',
    distractors: ['YAYA GEÇİDİNDEN GÜVENLE GEÇTİM', 'YAYA GEÇİDİNDEN DİKKATLE GEÇTİK', 'YAYA GEÇİDİNDEN HIZLA GEÇTİK'],
  },
  {
    tier: 3,
    target: 'BÜYÜKLERİMİZE HER ZAMAN SAYGILIYIZ',
    distractors: ['BÜYÜKLERİMİZE HER ZAMAN YARDIMCIYIZ', 'ARKADAŞLARIMIZA HER ZAMAN SAYGILIYIZ', 'BÜYÜKLERİMİZE HER GÜN SAYGILIYIZ'],
  },
  {
    tier: 3,
    target: 'DOSTLARIMLA PAYLAŞMAYI ÇOK SEVERİM',
    distractors: ['DOSTLARIMLA PAYLAŞMAYI ÇOK SEVERİZ', 'ARKADAŞLARIMLA PAYLAŞMAYI ÇOK SEVERİM', 'DOSTLARIMLA OYNAMAYI ÇOK SEVERİM'],
  },
  {
    tier: 3,
    target: 'KİTAPLAR BİZE YENİ DÜNYALAR AÇAR',
    distractors: ['KİTAPLAR BİZE YENİ KAPILAR AÇAR', 'KİTAPLAR BİZE YENİ DÜNYALAR SUNAR', 'MASALLAR BİZE YENİ DÜNYALAR AÇAR'],
  },
  {
    tier: 3,
    target: 'HIZLI OKUMAK ANLAMAYI KOLAYLAŞTIRIR',
    distractors: ['HIZLI OKUMAK ANLAMAYI GÜÇLENDİRİR', 'DÜZENLİ OKUMAK ANLAMAYI KOLAYLAŞTIRIR', 'HIZLI OKUMAK ÖĞRENMEYİ KOLAYLAŞTIRIR'],
  },
  {
    tier: 3,
    target: 'MERAK EDEN ÇOCUK ÇABUK ÖĞRENİR',
    distractors: ['MERAK EDEN ÇOCUK KOLAY ÖĞRENİR', 'ARAŞTIRAN ÇOCUK ÇABUK ÖĞRENİR', 'MERAK EDEN ÖĞRENCİ ÇABUK ÖĞRENİR'],
  },
  {
    tier: 3,
    target: 'SABIRLI OLMAK BAŞARI GETİRİR',
    distractors: ['ÇALIŞKAN OLMAK BAŞARI GETİRİR', 'SABIRLI OLMAK MUTLULUK GETİRİR', 'SABIRLI OLMAK BAŞARI KAZANDIRIR'],
  },
  {
    tier: 3,
    target: 'GÜLÜMSEMEK İNSANA ENERJİ VERİR',
    distractors: ['GÜLÜMSEMEK İNSANA MUTLULUK VERİR', 'GÜLÜMSEMEK İNSANA HUZUR VERİR', 'SPOR YAPMAK İNSANA ENERJİ VERİR'],
  },
  {
    tier: 3,
    target: 'YAĞMURDAN SONRA TOPRAK GÜZEL KOKAR',
    distractors: ['YAĞMURDAN SONRA TOPRAK MİS KOKAR', 'YAĞMURDAN SONRA BAHÇE GÜZEL KOKAR', 'YAĞMURDAN SONRA ORMAN GÜZEL KOKAR'],
  },
  {
    tier: 3,
    target: 'SABAH GÜNEŞİ ODAYI AYDINLATTI',
    distractors: ['SABAH GÜNEŞİ ODAYI AYDINLATIYOR', 'SABAH GÜNEŞİ SINIFI AYDINLATTI', 'SABAH GÜNEŞİ ODAYI ISITTI'],
  },
  {
    tier: 3,
    target: 'AY IŞIĞI DENİZDE PARLADI',
    distractors: ['AY IŞIĞI DENİZDE PARLIYOR', 'GÜN IŞIĞI DENİZDE PARLADI', 'AY IŞIĞI GÖLDE PARLADI'],
  },
  {
    tier: 3,
    target: 'SERİN RÜZGÂR YAPRAKLARI HAFİFÇE SALLADI',
    distractors: ['SERİN RÜZGÂR YAPRAKLARI HIZLA SALLADI', 'ILIK RÜZGÂR YAPRAKLARI HAFİFÇE SALLADI', 'SERİN RÜZGÂR DALLARI HAFİFÇE SALLADI'],
  },
  {
    tier: 3,
    target: 'TATİLDE KÖYÜMÜZE ZİYARETE GİTTİK',
    distractors: ['TATİLDE KÖYÜMÜZE ZİYARETE GİTTİM', 'TATİLDE DEDEMİZE ZİYARETE GİTTİK', 'YAZIN KÖYÜMÜZE ZİYARETE GİTTİK'],
  },
  {
    tier: 3,
    target: 'BAYRAMDA BÜYÜKLERİN ELLERİNİ ÖPTÜK',
    distractors: ['BAYRAMDA BÜYÜKLERİN ELLERİNİ ÖPTÜM', 'BAYRAMDA DEDEMİZİN ELLERİNİ ÖPTÜK', 'BAYRAMDA BÜYÜKLERİMİZİ ZİYARET ETTİK'],
  },
];

// ============================================================================
// DİNAMİK CÜMLE & KELİME GRUBU ÜRETİCİLERİ (Sürekli Yeni & Ultra-Yakın Şıklar)
// ============================================================================

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface Tier2Group {
  adjectives: string[];
  nouns: Array<{ sg: string; pl: string }>;
}

const TIER2_GROUPS: Tier2Group[] = [
  {
    adjectives: ['PARLAK', 'SICAK', 'GÜZEL', 'AYDINLIK', 'BERRAK', 'ILIK', 'SERİN'],
    nouns: [
      { sg: 'SABAH', pl: 'SABAHLAR' },
      { sg: 'AKŞAM', pl: 'AKŞAMLAR' },
      { sg: 'GÜN', pl: 'GÜNLER' },
      { sg: 'HAVA', pl: 'HAVALAR' },
      { sg: 'BAHAR', pl: 'BAHARLAR' },
    ],
  },
  {
    adjectives: ['RENKLİ', 'KÜÇÜK', 'BÜYÜK', 'YENİ', 'GÜZEL', 'SÜSLÜ', 'TEMİZ'],
    nouns: [
      { sg: 'KİTAP', pl: 'KİTAPLAR' },
      { sg: 'DEFTER', pl: 'DEFTERLER' },
      { sg: 'KALEM', pl: 'KALEMLER' },
      { sg: 'ÇANTA', pl: 'ÇANTALAR' },
      { sg: 'RESİM', pl: 'RESİMLER' },
      { sg: 'TABLO', pl: 'TABLOLAR' },
    ],
  },
  {
    adjectives: ['TAZE', 'TATLI', 'SULU', 'OLGUN', 'LEZZETLİ', 'KIRMIZI', 'SARI'],
    nouns: [
      { sg: 'ELMA', pl: 'ELMALAR' },
      { sg: 'ARMUT', pl: 'ARMUTLAR' },
      { sg: 'ÇİLEK', pl: 'ÇİLEKLER' },
      { sg: 'KİRAZ', pl: 'KİRAZLAR' },
      { sg: 'ŞEFTALİ', pl: 'ŞEFTALİLER' },
      { sg: 'KAYISI', pl: 'KAYISILAR' },
    ],
  },
  {
    adjectives: ['HIZLI', 'AKILLI', 'SEVGİLİ', 'NEŞELİ', 'MİNİK', 'BEYAZ', 'CESUR'],
    nouns: [
      { sg: 'TAVŞAN', pl: 'TAVŞANLAR' },
      { sg: 'SİNCAP', pl: 'SİNCAPLAR' },
      { sg: 'KEDİ', pl: 'KEDİLER' },
      { sg: 'KÖPEK', pl: 'KÖPEKLER' },
      { sg: 'KUŞ', pl: 'KUŞLAR' },
      { sg: 'KELEBEK', pl: 'KELEBEKLER' },
    ],
  },
  {
    adjectives: ['MAVİ', 'DERİN', 'SAKİN', 'GENİŞ', 'TEMİZ', 'SERİN'],
    nouns: [
      { sg: 'DENİZ', pl: 'DENİZLER' },
      { sg: 'NEHİR', pl: 'NEHİRLER' },
      { sg: 'GÖL', pl: 'GÖLLER' },
      { sg: 'DERE', pl: 'DERELER' },
      { sg: 'KOY', pl: 'KOYLAR' },
    ],
  },
  {
    adjectives: ['YEŞİL', 'GENİŞ', 'SESSİZ', 'SERİN', 'BÜYÜK', 'ÇİÇEKLİ'],
    nouns: [
      { sg: 'ORMAN', pl: 'ORMANLAR' },
      { sg: 'BAHÇE', pl: 'BAHÇELER' },
      { sg: 'VADİ', pl: 'VADİLER' },
      { sg: 'OVA', pl: 'OVALAR' },
      { sg: 'PARK', pl: 'PARKLAR' },
    ],
  },
];

export function generateDynamicTier2Cards(count: number): FlashCardItem[] {
  const results: FlashCardItem[] = [];
  const seenTargets = new Set<string>(FLASH_2_WORDS.map((c) => c.target));
  let attempts = 0;

  while (results.length < count && attempts < count * 8) {
    attempts++;
    const group = pickRandom(TIER2_GROUPS);
    const adj = pickRandom(group.adjectives);
    const noun = pickRandom(group.nouns);
    const usePlural = Math.random() < 0.35;

    const targetNoun = usePlural ? noun.pl : noun.sg;
    const target = `${adj} ${targetNoun}`;
    if (seenTargets.has(target)) continue;

    const otherAdjs = group.adjectives.filter((a) => a !== adj);
    const otherNouns = group.nouns.filter((n) => n.sg !== noun.sg);
    const altAdj = pickRandom(otherAdjs);
    const altNounObj = pickRandom(otherNouns);
    const altNoun = usePlural ? altNounObj.pl : altNounObj.sg;
    const flippedPluralNoun = usePlural ? noun.sg : noun.pl;

    // 3 ultra-close distractors:
    // 1) Sadece tekil/çoğul eki değişik
    // 2) Sadece sıfat değişik (isim aynı)
    // 3) Sadece isim değişik (sıfat aynı)
    const d1 = `${adj} ${flippedPluralNoun}`;
    const d2 = `${altAdj} ${targetNoun}`;
    const d3 = `${adj} ${altNoun}`;

    const uniq = Array.from(new Set([d1, d2, d3].filter((d) => d !== target)));
    if (uniq.length !== 3) continue;

    seenTargets.add(target);
    results.push({
      tier: 2,
      target,
      distractors: [uniq[0], uniq[1], uniq[2]],
    });
  }

  return results;
}

interface SentenceFrame {
  subjects: string[];
  placesOrObjects: string[];
  verbs: Array<{ main: string; closeTense: string; closeVerb: string }>;
}

const TIER3_FRAMES: SentenceFrame[] = [
  {
    subjects: ['ÇOCUKLAR', 'ÖĞRENCİLER', 'ARKADAŞLAR', 'KARDEŞLER'],
    placesOrObjects: ['BAHÇEDE', 'PARKTA', 'SAHİLDE', 'ORMANDA', 'OKULDA'],
    verbs: [
      { main: 'OYNADI', closeTense: 'OYNUYOR', closeVerb: 'KOŞTU' },
      { main: 'KOŞTU', closeTense: 'KOŞUYOR', closeVerb: 'GEZDİ' },
      { main: 'GÜLDÜ', closeTense: 'GÜLÜYOR', closeVerb: 'EĞLENDİ' },
      { main: 'YÜRÜDÜ', closeTense: 'YÜRÜYOR', closeVerb: 'DOLAŞTI' },
    ],
  },
  {
    subjects: ['ANNEM', 'BABAM', 'ABLAM', 'ABİM', 'DEDEM', 'NİNEM'],
    placesOrObjects: ['SICAK EKMEK', 'TAZE SİMİT', 'TATLI ELMA', 'KIRMIZI ÇİLEK', 'YENİ KİTAP', 'RENKLİ ÇİÇEK'],
    verbs: [
      { main: 'ALDI', closeTense: 'ALIYOR', closeVerb: 'GETİRDİ' },
      { main: 'GETİRDİ', closeTense: 'GETİRİYOR', closeVerb: 'ALDI' },
      { main: 'SEÇTİ', closeTense: 'SEÇİYOR', closeVerb: 'BEĞENDİ' },
    ],
  },
  {
    subjects: ['SABAH', 'AKŞAM', 'BUGÜN', 'DÜN', 'ÖĞLEN'],
    placesOrObjects: ['YENİ KİTAP', 'GÜZEL MASAL', 'RENKLİ DERGİ', 'UZUN ŞİİR', 'EĞLENCELİ HİKÂYE'],
    verbs: [
      { main: 'OKUDUM', closeTense: 'OKUDUK', closeVerb: 'ALDIM' },
      { main: 'OKUDUK', closeTense: 'OKUDUM', closeVerb: 'SEÇTİK' },
      { main: 'YAZDIM', closeTense: 'YAZDIK', closeVerb: 'OKUDUM' },
    ],
  },
  {
    subjects: ['KÜÇÜK', 'BEYAZ', 'SEVGİLİ', 'HIZLI', 'MİNİK', 'NEŞELİ'],
    placesOrObjects: ['TAVŞAN', 'SİNCAP', 'KEDİ', 'KÖPEK', 'KUŞ', 'KELEBEK'],
    verbs: [
      { main: 'BAHÇEYE KOŞTU', closeTense: 'BAHÇEDE KOŞTU', closeVerb: 'BAHÇEYE GELDİ' },
      { main: 'ÇİMENDE OYNADI', closeTense: 'ÇİMENDE OYNUYOR', closeVerb: 'ÇİMENDE ZIPLADI' },
      { main: 'AĞACA BAKTI', closeTense: 'AĞACA BAKIYOR', closeVerb: 'AĞACA KOŞTU' },
      { main: 'SEVİNÇLE ZIPLADI', closeTense: 'SEVİNÇLE ZIPLAR', closeVerb: 'SEVİNÇLE KOŞTU' },
    ],
  },
  {
    subjects: ['SINIFTA', 'KÜTÜPHANEDE', 'EVDE', 'ODAMDA', 'MASAMDA'],
    placesOrObjects: ['DİKKATLE', 'SESSİZCE', 'DÜZENLİ', 'ÖZENLE', 'NEŞEYLE'],
    verbs: [
      { main: 'DERS ÇALIŞTIM', closeTense: 'DERS ÇALIŞTIK', closeVerb: 'KİTAP OKUDUM' },
      { main: 'KİTAP OKUDUM', closeTense: 'KİTAP OKUDUK', closeVerb: 'YAZI YAZDIM' },
      { main: 'RESİM ÇİZDİM', closeTense: 'RESİM ÇİZDİK', closeVerb: 'RESİM BOYADIM' },
      { main: 'ÖDEV YAPTIM', closeTense: 'ÖDEV YAPTIK', closeVerb: 'DERS ÇALIŞTIM' },
    ],
  },
  {
    subjects: ['RENKLİ', 'BÜYÜK', 'HIZLI', 'YENİ', 'UZUN'],
    placesOrObjects: ['TREN', 'OTOBÜS', 'GEMİ', 'UÇAK', 'VAPUR'],
    verbs: [
      { main: 'HIZLA GEÇTİ', closeTense: 'HIZLA GEÇİYOR', closeVerb: 'HIZLA GİTTİ' },
      { main: 'ZAMANINDA GELDİ', closeTense: 'ZAMANINDA GELİYOR', closeVerb: 'ZAMANINDA KALKTI' },
      { main: 'YAVAŞÇA DURDU', closeTense: 'YAVAŞÇA DURUYOR', closeVerb: 'YAVAŞÇA YANAŞTI' },
    ],
  },
  {
    subjects: ['İLKBAHARDA', 'YAZIN', 'SONBAHARDA', 'SABAHLEYİN', 'HER SABAH'],
    placesOrObjects: ['BAHÇEDEKİ ÇİÇEKLER', 'ORMANDAKİ AĞAÇLAR', 'PARKTAKİ KUŞLAR', 'DAĞDAKİ ÇAMLAR'],
    verbs: [
      { main: 'ÇOK GÜZEL GÖRÜNÜR', closeTense: 'ÇOK GÜZEL GÖRÜNDÜ', closeVerb: 'ÇOK GÜZEL KOKAR' },
      { main: 'NEŞEYLE CANLANDI', closeTense: 'NEŞEYLE CANLANIR', closeVerb: 'HIZLA BÜYÜDÜ' },
    ],
  },
];

export function generateDynamicTier3Cards(count: number): FlashCardItem[] {
  const results: FlashCardItem[] = [];
  const seenTargets = new Set<string>(FLASH_3_WORDS.map((c) => c.target));
  let attempts = 0;

  while (results.length < count && attempts < count * 10) {
    attempts++;
    const frame = pickRandom(TIER3_FRAMES);
    const subj = pickRandom(frame.subjects);
    const mid = pickRandom(frame.placesOrObjects);
    const verbObj = pickRandom(frame.verbs);

    // Anlamsal uyum: "PARKTAKİ KUŞLAR ÇOK GÜZEL KOKAR" gibi tuhaf kombinasyonu önle
    if (mid === 'PARKTAKİ KUŞLAR' && verbObj.closeVerb.includes('KOKAR')) continue;

    const target = `${subj} ${mid} ${verbObj.main}`;
    if (seenTargets.has(target)) continue;

    const altSubj = pickRandom(frame.subjects.filter((s) => s !== subj));
    const altMid = pickRandom(frame.placesOrObjects.filter((m) => m !== mid));

    // ULTRA-YAKIN 3 şık:
    // 1) Aynı özne + aynı orta + yalnızca fiilin zamanı/kişisi değişik (en yakın çeldirici!)
    // 2) Aynı özne + aynı orta + yalnızca fiil çok yakın bir fiille değişmiş
    // 3) Yalnızca özne veya orta kelime çok yakın başka bir kelimeyle değişmiş
    const d1 = `${subj} ${mid} ${verbObj.closeTense}`;
    const d2 = `${subj} ${mid} ${verbObj.closeVerb}`;
    const d3 = Math.random() < 0.5 ? `${altSubj} ${mid} ${verbObj.main}` : `${subj} ${altMid} ${verbObj.main}`;

    const uniq = Array.from(new Set([d1, d2, d3].filter((d) => d !== target)));
    if (uniq.length !== 3) continue;

    seenTargets.add(target);
    results.push({
      tier: 3,
      target,
      distractors: [uniq[0], uniq[1], uniq[2]],
    });
  }

  return results;
}

// ============================================================================
// KELİME PİRAMİTLERİ (22 farklı temada 7 satırlı göz açma piramitleri)
// ============================================================================
export const PYRAMIDS: string[][] = [
  [
    'Güneş',
    'Sıcak güneş',
    'Sabah sıcak güneş',
    'Parlak sabah sıcak güneş',
    'Gökyüzünde parlak güneş doğdu',
    'Kuşlar neşeyle dallarda şarkı söyledi',
    'Çocuklar okula gülümseyerek birlikte yürüdü',
  ],
  [
    'Kitap',
    'Yeni kitap',
    'Renkli yeni kitap',
    'Çok güzel renkli kitap',
    'Her akşam düzenli kitap okurum',
    'Yeni kelimeler öğrenmek beni mutlu eder',
    'Hızlı ve anlayarak okumak her gün gelişir',
  ],
  [
    'Deniz',
    'Mavi deniz',
    'Sakin mavi deniz',
    'Dalgalı serin mavi deniz',
    'Beyaz martılar denizde süzülüyor',
    'Küçük yelkenli rüzgârla hızla ilerliyor',
    'Ufuk çizgisinde güneş yavaşça batıyor',
  ],
  [
    'Orman',
    'Yeşil orman',
    'Serin yeşil orman',
    'Büyük serin yeşil orman',
    'Ağaçların arasında sincaplar oynuyor',
    'Temiz ormanda kuş sesleri yankılanıyor',
    'Doğayı korumak hepimizin en güzel görevidir',
  ],
  [
    'Uzay',
    'Derin uzay',
    'Yıldızlı derin uzay',
    'Parlak yıldızlı derin uzay',
    'Gezegenler güneşin etrafında dönüyor',
    'Meraklı astronotlar gökyüzünü dikkatle inceliyor',
    'Bilim sayesinde evrenin sırlarını keşfediyoruz',
  ],
  [
    'Bahar',
    'Güzel bahar',
    'Çiçekli güzel bahar',
    'Renkli çiçekli güzel bahar',
    'Kelebekler papatyaların üstüne konuyor',
    'Ilık rüzgârla tüm bahçeler mis gibi kokuyor',
    'Çocuklar parkta uçurtmalarını gökyüzüne salıyor',
  ],
  [
    'Dostluk',
    'Güçlü dostluk',
    'Samimi güçlü dostluk',
    'Paylaşımcı samimi güçlü dostluk',
    'İyi arkadaşlar birbirine her zaman destek olur',
    'Sevgi ve saygı sınıfımızı daha mutlu yapar',
    'Birlikte çalışınca en zor görevler bile kolaylaşır',
  ],
  [
    'Bilim',
    'Meraklı bilim',
    'Eğlenceli meraklı bilim',
    'Sürekli gelişen meraklı bilim',
    'Öğrenciler deney yaparak yeni bilgiler keşfeder',
    'Soru sormak ve araştırmak zihnimizi güçlendirir',
    'Her büyük icat küçük bir merakla başlamıştır',
  ],
  [
    'Yağmur',
    'Ilık yağmur',
    'Hafif ılık yağmur',
    'Baharda yağan ılık yağmur',
    'Damlalar pencerenin camına usulca vuruyor',
    'Yağmurdan sonra gökyüzünde renkli gökkuşağı çıkıyor',
    'Toprağın mis gibi kokusu tüm sokağı sarıyor',
  ],
  [
    'Kütüphane',
    'Sessiz kütüphane',
    'Büyük sessiz kütüphane',
    'Kitaplarla dolu sessiz kütüphane',
    'Raflarda binlerce meraklı hikâye bizi bekliyor',
    'Öğrenciler masalarda dikkatle notlar alıyor',
    'Kütüphaneye gitmek hayal dünyamızı her gün büyütür',
  ],
  [
    'Müzik',
    'Neşeli müzik',
    'Ritmik neşeli müzik',
    'Kulağa hoş gelen müzik',
    'Piyanonun tuşlarından yumuşak notalar yükseliyor',
    'Sınıf koromuz aynı anda uyumlu şarkı söylüyor',
    'Güzel bir melodi bütün yorgunluğumuzu hemen alır',
  ],
  [
    'Spor',
    'Düzenli spor',
    'Sağlıklı düzenli spor',
    'Enerji veren düzenli spor',
    'Sabah yürüyüşü bedenimizi güne zinde hazırlar',
    'Takım oyunları iş birliği ve sabır öğretir',
    'Hareketli yaşamak hem bedeni hem zihni güçlendirir',
  ],
  [
    'Kelebek',
    'Renkli kelebek',
    'Narin renkli kelebek',
    'Benekli narin renkli kelebek',
    'Çiçekten çiçeğe sessizce kanat çırpıyor',
    'Güneş ışığı kanatlarındaki desenleri parlatıyor',
    'Doğadaki her canlı kendi güzelliğiyle dünyayı süsler',
  ],
  [
    'Tren',
    'Hızlı tren',
    'Uzun hızlı tren',
    'Raylarda giden hızlı tren',
    'Yeşil ovaların ve köprülerin içinden geçiyor',
    'Yolcular pencereden değişen manzarayı izliyor',
    'Her istasyonda yeni gülümsemeler yolculuğa katılıyor',
  ],
  [
    'Sağlık',
    'Değerli sağlık',
    'Özenli değerli sağlık',
    'Korunması gereken değerli sağlık',
    'Taze sebze ve meyveler vücudumuza güç verir',
    'Yeterli uyku ve temiz su her gün gereklidir',
    'Sağlıklı alışkanlıklar küçük yaşta kazanılırsa kalıcı olur',
  ],
  [
    'Mevsim',
    'Dört mevsim',
    'Güzel dört mevsim',
    'Birbirinden farklı dört mevsim',
    'Her mevsim doğaya bambaşka renkler getirir',
    'Kışın beyaz karlar yazın parlak güneşler görülür',
    'Değişen doğayı gözlemlemek bize zamanı öğretir',
  ],
  [
    'Yolculuk',
    'Keyifli yolculuk',
    'Uzun keyifli yolculuk',
    'Yeni yerlere keyifli yolculuk',
    'Haritada gideceğimiz şehirleri heyecanla işaretledik',
    'Yolda gördüğümüz tarihi köprülerin fotoğrafını çektik',
    'Yeni yerler görmek dünyaya bakışımızı genişletir',
  ],
  [
    'Masal',
    'Büyülü masal',
    'Eski büyülü masal',
    'Dedemin anlattığı büyülü masal',
    'Kahramanlar cesaretle zorlu dağları birlikte aşar',
    'İyilik ve doğruluk sonunda her zaman kazanır',
    'Akşamları dinlenen masallar tatlı rüyalara kapı açar',
  ],
  [
    'Zaman',
    'Kıymetli zaman',
    'Hızlı akan zaman',
    'İyi planlanan kıymetli zaman',
    'Günü planlamak ödevleri ve oyunları kolaylaştırır',
    'Her dakikayı verimli kullanan öğrenci huzurlu olur',
    'Zamanı doğru yönetmek başarının en büyük anahtarıdır',
  ],
  [
    'Çiçek',
    'Sarı çiçek',
    'Kokulu sarı çiçek',
    'Bahçede açan sarı çiçek',
    'Arılar polen toplamak için etrafında uçuşuyor',
    'Her sabah sulanan fideler hızla boy atıyor',
    'Emek verip büyüttüğümüz her bitki bize umut verir',
  ],
  [
    'Bulut',
    'Beyaz bulut',
    'Pamuk beyaz bulut',
    'Gökyüzünde süzülen beyaz bulut',
    'Rüzgâr estikçe farklı şekillere dönüşüp ilerliyor',
    'Çocuklar çimlere uzanıp bulutları hayvanlara benzetiyor',
    'Gökyüzüne bakmak hayal gücümüzü özgürce besler',
  ],
  [
    'Okul',
    'Sevgili okul',
    'Aydınlık sevgili okul',
    'Bilgi dolu sevgili okul',
    'Zil çalınca koridorlar neşeli seslerle doluyor',
    'Her derste yeni bir bilgiyi merakla öğreniyoruz',
    'Okulumuz geleceğe güvenle yürümek için en güzel yerdir',
  ],
];

// ============================================================================
// SÜREKLİ DEĞİŞEN, TEKRARSIZ DESTE VE GEÇMİŞ YÖNETİMİ
// ============================================================================
const RECENT_TARGETS_KEY = 'hizli_okuma_recent_targets_v2';
const RECENT_PYRAMIDS_KEY = 'hizli_okuma_recent_pyramids_v2';
const MAX_RECENT_TARGETS = 140;
const MAX_RECENT_PYRAMIDS = 18;

export function readRecentSet(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordRecentTarget(target: string): void {
  try {
    const prev = readRecentSet(RECENT_TARGETS_KEY).filter((t) => t !== target);
    const next = [...prev, target].slice(-MAX_RECENT_TARGETS);
    window.localStorage.setItem(RECENT_TARGETS_KEY, JSON.stringify(next));
  } catch {
    // Depolama kapalıysa sessizce devam et
  }
}

export function recordRecentPyramid(firstLine: string): void {
  try {
    const prev = readRecentSet(RECENT_PYRAMIDS_KEY).filter((t) => t !== firstLine);
    const next = [...prev, firstLine].slice(-MAX_RECENT_PYRAMIDS);
    window.localStorage.setItem(RECENT_PYRAMIDS_KEY, JSON.stringify(next));
  } catch {
    // Depolama kapalıysa sessizce devam et
  }
}

export function buildFreshDeck(tier: WordTier, excludeTargets: Set<string> = new Set()): FlashCardItem[] {
  const recentSet = new Set(readRecentSet(RECENT_TARGETS_KEY));
  let pool: FlashCardItem[];

  if (tier === 1) {
    pool = [...FLASH_1_WORD];
  } else if (tier === 2) {
    pool = [...FLASH_2_WORDS, ...generateDynamicTier2Cards(90)];
  } else {
    pool = [...FLASH_3_WORDS, ...generateDynamicTier3Cards(110)];
  }

  // Tüm kartların 4 şıkkının benzersiz olduğunu garanti et
  const cleanPool = pool.filter((item) => {
    const uniqueOpts = new Set([item.target, ...item.distractors]);
    return uniqueOpts.size === 4;
  });

  const unseen = cleanPool.filter((c) => !recentSet.has(c.target) && !excludeTargets.has(c.target));
  const seen = cleanPool.filter((c) => recentSet.has(c.target) || excludeTargets.has(c.target));

  return [...shuffle(unseen), ...shuffle(seen)];
}

export function buildFreshPyramidOrder(): number[] {
  const recentFirstLines = new Set(readRecentSet(RECENT_PYRAMIDS_KEY));
  const allIndices = PYRAMIDS.map((_, idx) => idx);
  const unseen = allIndices.filter((idx) => !recentFirstLines.has(PYRAMIDS[idx][0]));
  const seen = allIndices.filter((idx) => recentFirstLines.has(PYRAMIDS[idx][0]));
  return [...shuffle(unseen), ...shuffle(seen)];
}
