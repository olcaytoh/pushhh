import React from 'react';
import { lazyComponent } from '../../utils/lazyComponent';
import type { NewActivityCommonProps, NewActivityId } from './newActivitiesRegistry';

const SimetriAynasiGame = lazyComponent(
  () => import('./SimetriAynasiGame'),
  'SimetriAynasiGame'
);
const CetvelIletkiGame = lazyComponent(
  () => import('./CetvelIletkiGame'),
  'CetvelIletkiGame'
);
const SayiDogrusuGame = lazyComponent(
  () => import('./SayiDogrusuGame'),
  'SayiDogrusuGame'
);
const CeteleGrafikGame = lazyComponent(
  () => import('./CeteleGrafikGame'),
  'CeteleGrafikGame'
);
const ElektrikDevresiGame = lazyComponent(
  () => import('./ElektrikDevresiGame'),
  'ElektrikDevresiGame'
);
const MiknatisMaddeGame = lazyComponent(
  () => import('./MiknatisMaddeGame'),
  'MiknatisMaddeGame'
);
const EsZitEslestirGame = lazyComponent(
  () => import('./EsZitEslestirGame'),
  'EsZitEslestirGame'
);
const HizliOkumaGame = lazyComponent(
  () => import('./HizliOkumaGame'),
  'HizliOkumaGame'
);
const DepremCantasiGame = lazyComponent(
  () => import('./DepremCantasiGame'),
  'DepremCantasiGame'
);
const TurkiyeYonlerGame = lazyComponent(
  () => import('./TurkiyeYonlerGame'),
  'TurkiyeYonlerGame'
);
const EldeliToplamaGorselGame = lazyComponent(
  () => import('./EldeliToplamaGorselGame'),
  'EldeliToplamaGorselGame'
);
const OnlukBozmaliCikarmaGorselGame = lazyComponent(
  () => import('./OnlukBozmaliCikarmaGorselGame'),
  'OnlukBozmaliCikarmaGorselGame'
);
const ParalarlaOnlukBozmaGame = lazyComponent(
  () => import('./ParalarlaOnlukBozmaGame'),
  'ParalarlaOnlukBozmaGame'
);
const AileninOnemiGame = lazyComponent(
  () => import('./AileninOnemiGame'),
  'AileninOnemiGame'
);
const NezaketGorguGame = lazyComponent(
  () => import('./NezaketGorguGame'),
  'NezaketGorguGame'
);
const KisaltmalarYazimiGame = lazyComponent(
  () => import('./KisaltmalarYazimiGame'),
  'KisaltmalarYazimiGame'
);
const KarParkuruCikarmaYarisiGame = lazyComponent(
  () => import('./KarParkuruCikarmaYarisiGame'),
  'KarParkuruCikarmaYarisiGame'
);

interface NewActivityRendererProps extends NewActivityCommonProps {
  activeId: NewActivityId;
}

export const NewActivityRenderer: React.FC<NewActivityRendererProps> = ({ activeId, ...props }) => {
  switch (activeId) {
    case 'simetri_aynasi':
      return <SimetriAynasiGame {...props} />;
    case 'cetvel_iletki':
      return <CetvelIletkiGame {...props} />;
    case 'sayi_dogrusu':
      return <SayiDogrusuGame {...props} />;
    case 'cetele_grafik':
      return <CeteleGrafikGame {...props} />;
    case 'elektrik_devresi':
      return <ElektrikDevresiGame {...props} />;
    case 'miknatis_madde':
      return <MiknatisMaddeGame {...props} />;
    case 'es_zit_eslestir':
      return <EsZitEslestirGame {...props} />;
    case 'hizli_okuma':
      return <HizliOkumaGame {...props} />;
    case 'deprem_cantasi':
      return <DepremCantasiGame {...props} />;
    case 'turkiye_yonler':
      return <TurkiyeYonlerGame {...props} />;
    case 'eldeli_toplama_gorsel':
      return <EldeliToplamaGorselGame {...props} />;
    case 'onluk_bozmali_cikarma_gorsel':
      return <OnlukBozmaliCikarmaGorselGame {...props} />;
    case 'paralarla_onluk_bozma':
      return <ParalarlaOnlukBozmaGame {...props} />;
    case 'ailenin_onemi':
      return <AileninOnemiGame {...props} />;
    case 'nezaket_gorgu_kurallari':
      return <NezaketGorguGame {...props} />;
    case 'kisaltmalar_yazimi':
      return <KisaltmalarYazimiGame {...props} />;
    case 'kar_parkuru_cikarma_yarisi':
      return <KarParkuruCikarmaYarisiGame {...props} />;
    default:
      return null;
  }
};
