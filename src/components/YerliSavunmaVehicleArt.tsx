import React, { useState } from 'react';
import { VehicleArtKey } from '../data/yerliSavunmaData';

import altayImg from '../assets/images/yerli_card_01_altay.jpg';
import somImg from '../assets/images/yerli_card_02_som.jpg';
import heybeliadaImg from '../assets/images/yerli_card_03_heybeliada.jpg';
import orucReisImg from '../assets/images/yerli_card_04_oruc_reis.jpg';
import neneHatunImg from '../assets/images/yerli_card_05_nene_hatun.jpg';
import tcgUfukImg from '../assets/images/yerli_card_06_tcg_ufuk.jpg';
import kaanImg from '../assets/images/yerli_card_07_kaan.jpg';
import hurjetImg from '../assets/images/yerli_card_08_hurjet.jpg';
import kizilelmaImg from '../assets/images/yerli_card_09_kizilelma.jpg';
import tcgAnadoluImg from '../assets/images/yerli_card_10_tcg_anadolu.jpg';
import atakImg from '../assets/images/yerli_card_11_atak.jpg';
import gokbeyImg from '../assets/images/yerli_card_12_gokbey.jpg';
import piriReisImg from '../assets/images/yerli_card_13_piri_reis.jpg';
import tb2Img from '../assets/images/yerli_card_14_tb2.jpg';
import akinciImg from '../assets/images/yerli_card_15_akinci.jpg';
import siperImg from '../assets/images/yerli_card_16_siper.jpg';
import toggImg from '../assets/images/yerli_togg_otonom_1797276399984.jpg';

export const YERLI_POSTER_SRC = '/assets/aistudio/ym1_bd89a3c6.jpeg';

const ART_CARD_MAP: Record<
  VehicleArtKey,
  { src: string; bg: string; fit: 'contain' | 'cover' }
> = {
  altay: { src: altayImg, bg: '#e3f2f7', fit: 'contain' },
  som: { src: somImg, bg: '#fdf3d0', fit: 'contain' },
  heybeliada: { src: heybeliadaImg, bg: '#e8f4de', fit: 'contain' },
  oruc_reis: { src: orucReisImg, bg: '#fae5e4', fit: 'contain' },
  nene_hatun: { src: neneHatunImg, bg: '#e2eaf5', fit: 'contain' },
  tcg_ufuk: { src: tcgUfukImg, bg: '#efe5f0', fit: 'contain' },
  kaan: { src: kaanImg, bg: '#fdf3d0', fit: 'contain' },
  hurjet: { src: hurjetImg, bg: '#e9f5df', fit: 'contain' },
  kizilelma: { src: kizilelmaImg, bg: '#fce2e5', fit: 'contain' },
  tcg_anadolu: { src: tcgAnadoluImg, bg: '#e0f2f6', fit: 'contain' },
  atak: { src: atakImg, bg: '#fef1ce', fit: 'contain' },
  gokbey: { src: gokbeyImg, bg: '#eaf3e0', fit: 'contain' },
  piri_reis: { src: piriReisImg, bg: '#fce2e3', fit: 'contain' },
  tb2: { src: tb2Img, bg: '#e1ebf4', fit: 'contain' },
  akinci: { src: akinciImg, bg: '#fee8d1', fit: 'contain' },
  siper: { src: siperImg, bg: '#dff3f2', fit: 'contain' },
  togg: { src: toggImg, bg: '#0f172a', fit: 'cover' },
};

interface YerliSavunmaVehicleArtProps {
  artKey: VehicleArtKey;
  alt: string;
  className?: string;
}

export const YerliSavunmaVehicleArt: React.FC<YerliSavunmaVehicleArtProps> = ({
  artKey,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const entry = ART_CARD_MAP[artKey] ?? ART_CARD_MAP.kaan;

  if (!imgFailed) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none ${className}`}
        style={{ backgroundColor: entry.bg }}
      >
        <img
          src={entry.src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full select-none pointer-events-none ${
            entry.fit === 'cover' ? 'object-cover' : 'object-contain scale-[1.03]'
          }`}
        />
      </div>
    );
  }

  return (
    <div className={`w-full h-full flex items-center justify-center bg-slate-900 text-amber-300 font-black text-xs p-2 text-center select-none pointer-events-none ${className}`}>
      {alt}
    </div>
  );
};

export function getVehicleCardEntry(artKey: VehicleArtKey) {
  return ART_CARD_MAP[artKey] ?? ART_CARD_MAP.kaan;
}

export {
  altayImg,
  somImg,
  heybeliadaImg,
  orucReisImg,
  neneHatunImg,
  tcgUfukImg,
  kaanImg,
  hurjetImg,
  kizilelmaImg,
  tcgAnadoluImg,
  atakImg,
  gokbeyImg,
  piriReisImg,
  tb2Img,
  akinciImg,
  siperImg,
  toggImg,
};
