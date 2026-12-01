import {
  DisplayShowcaseSlot,
  FigureProduct,
  OfflineStoreInfo,
} from '../types/figure';

export const INITIAL_PRODUCTS: FigureProduct[] = [
  {
    id: 'voc-01',
    sku: 'VOC-MK-107',
    name: {
      ko: '하츠네 미쿠 심포니 2025 오케스트라 Ver.',
      en: 'Hatsune Miku Symphony 2025 Orchestra Ver.',
    },
    characterKey: 'miku',
    characterName: {
      ko: '하츠네 미쿠',
      en: 'Hatsune Miku',
    },
    series: {
      ko: '캐릭터 보컬 시리즈 01',
      en: 'Character Vocal Series 01',
    },
    manufacturer: {
      ko: '굿스마일 컴퍼니',
      en: 'Good Smile Company',
    },
    scaleLabel: {
      ko: '1/7 스케일',
      en: '1/7 Scale',
    },
    figureType: 'scale',
    priceKrw: 318000,
    priceUsd: 235,
    status: 'preorder',
    dimensions: {
      ko: '약 275mm (전용 오케스트라 베이스 포함)',
      en: 'Approx. 275mm (Orchestra Base Included)',
    },
    material: {
      ko: '플라스틱(PVC & ABS) 도색 완료 완제품',
      en: 'Painted Plastic (PVC & ABS)',
    },
    illustrator: {
      ko: 'Rella',
      en: 'Rella',
    },
    sculptor: {
      ko: '이케다 사토시',
      en: 'Satoshi Ikeda',
    },
    releaseDate: {
      ko: '2027년 4월 발매 예정',
      en: 'April 2027',
    },
    createdAtOrder: 8,
    description: {
      ko: 'Rella의 심포니 키 비주얼을 입체화한 1/7 스케일 피규어입니다. 축음기 모티브 베이스와 클리어 프릴 드레스의 진주빛 그라데이션이 특징입니다.',
      en: '1/7 scale adaptation of Rella’s Symphony key visual, featuring a gramophone pedestal and pearlescent translucent dress frills.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
  {
    id: 'voc-02',
    sku: 'VOC-MK-204',
    name: {
      ko: '넨도로이드 하츠네 미쿠 매지컬 미라이 10th Ver.',
      en: 'Nendoroid Hatsune Miku Magical Mirai 10th Ver.',
    },
    characterKey: 'miku',
    characterName: {
      ko: '하츠네 미쿠',
      en: 'Hatsune Miku',
    },
    series: {
      ko: '매지컬 미라이',
      en: 'Magical Mirai',
    },
    manufacturer: {
      ko: '굿스마일 컴퍼니',
      en: 'Good Smile Company',
    },
    scaleLabel: {
      ko: '논스케일 (약 100mm)',
      en: 'Non-Scale (Approx. 100mm)',
    },
    figureType: 'nendoroid',
    priceKrw: 79000,
    priceUsd: 59,
    status: 'instock',
    dimensions: {
      ko: '약 100mm (전용 스탠드 포함)',
      en: 'Approx. 100mm (Stand Included)',
    },
    material: {
      ko: 'ABS & PVC 도색 완료 가동 피규어',
      en: 'Painted Articulated ABS & PVC',
    },
    illustrator: {
      ko: 'KEI',
      en: 'KEI',
    },
    sculptor: {
      ko: '토이텍 D.T.C',
      en: 'Toytec D.T.C',
    },
    releaseDate: {
      ko: '즉시 출고 가능',
      en: 'In Stock · Ships Immediately',
    },
    createdAtOrder: 6,
    description: {
      ko: '교체용 표정 파츠 3종(미소, 윙크, 노래하는 얼굴)과 라이브 마이크 스탠드, 확성기 파츠가 포함된 인기 넨도로이드 에디션입니다.',
      en: 'Includes three interchangeable faceplates (smiling, winking, singing), live mic stand, and megaphone accessories.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
  {
    id: 'voc-03',
    sku: 'VOC-RL-301',
    name: {
      ko: '카가미네 린·렌 트윈 스타듀엣 1/7 세트',
      en: 'Kagamine Rin & Len Twin Star Duet 1/7 Set',
    },
    characterKey: 'rin-len',
    characterName: {
      ko: '카가미네 린·렌',
      en: 'Kagamine Rin & Len',
    },
    series: {
      ko: '캐릭터 보컬 시리즈 02',
      en: 'Character Vocal Series 02',
    },
    manufacturer: {
      ko: '맥스 팩토리',
      en: 'Max Factory',
    },
    scaleLabel: {
      ko: '1/7 스케일',
      en: '1/7 Scale',
    },
    figureType: 'scale',
    priceKrw: 428000,
    priceUsd: 315,
    status: 'preorder',
    dimensions: {
      ko: '린 약 220mm / 렌 약 230mm (연결형 베이스)',
      en: 'Rin 220mm / Len 230mm (Combined Base)',
    },
    material: {
      ko: 'PVC & ABS 도색 완료 완제품',
      en: 'Painted PVC & ABS',
    },
    illustrator: {
      ko: 'ixima',
      en: 'ixima',
    },
    sculptor: {
      ko: '히로시 (사쿠라젠센)',
      en: 'Hiroshi (Sakurazensen)',
    },
    releaseDate: {
      ko: '2027년 6월 발매 예정',
      en: 'June 2027',
    },
    createdAtOrder: 7,
    description: {
      ko: '등을 맞대고 노래하는 카가미네 린과 렌을 2체 세트로 구성한 프리미엄 스케일 피규어입니다. 옐로우 리본과 키보드 숄더 디테일이 정교합니다.',
      en: 'Dual-figure 1/7 scale set capturing Rin and Len singing back-to-back with signature yellow ribbons and shoulder keyboard details.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
  {
    id: 'voc-04',
    sku: 'VOC-RL-312',
    name: {
      ko: 'figma 카가미네 린·렌 어펜드 Ver.',
      en: 'figma Kagamine Rin & Len Append Ver.',
    },
    characterKey: 'rin-len',
    characterName: {
      ko: '카가미네 린 / 카가미네 렌',
      en: 'Kagamine Rin / Kagamine Len',
    },
    series: {
      ko: 'VOCALOID2 APPEND',
      en: 'VOCALOID2 APPEND',
    },
    manufacturer: {
      ko: '맥스 팩토리',
      en: 'Max Factory',
    },
    scaleLabel: {
      ko: '논스케일 (약 135mm)',
      en: 'Non-Scale (Approx. 135mm)',
    },
    figureType: 'figma',
    priceKrw: 146000,
    priceUsd: 108,
    status: 'instock',
    dimensions: {
      ko: '약 135mm (전용 figma 스탠드 포함)',
      en: 'Approx. 135mm (figma Stand Included)',
    },
    material: {
      ko: 'ABS & PVC 풀 가동 액션 피규어',
      en: 'Articulated ABS & PVC',
    },
    illustrator: {
      ko: '오사이 아사기',
      en: 'Asagi Osai',
    },
    sculptor: {
      ko: '아사이 마사키',
      en: 'Masaki Apsy',
    },
    releaseDate: {
      ko: '즉시 출고 가능',
      en: 'In Stock · Ships Immediately',
    },
    createdAtOrder: 4,
    description: {
      ko: '부드러운 figma 오리지널 관절 파츠로 역동적인 스테이지 포즈를 재현할 수 있으며, 어펜드 전용 스피커 이펙트 파츠가 동봉됩니다.',
      en: 'Smooth figma joints allow dynamic concert poses and include translucent Append speaker effect parts.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
  {
    id: 'voc-05',
    sku: 'VOC-LK-401',
    name: {
      ko: '메구리네 루카 토니 Ver. 리미티드 1/7',
      en: 'Megurine Luka Tony Ver. Limited 1/7',
    },
    characterKey: 'luka',
    characterName: {
      ko: '메구리네 루카',
      en: 'Megurine Luka',
    },
    series: {
      ko: '캐릭터 보컬 시리즈 03',
      en: 'Character Vocal Series 03',
    },
    manufacturer: {
      ko: '맥스 팩토리',
      en: 'Max Factory',
    },
    scaleLabel: {
      ko: '1/7 스케일',
      en: '1/7 Scale',
    },
    figureType: 'scale',
    priceKrw: 289000,
    priceUsd: 212,
    status: 'instock',
    dimensions: {
      ko: '약 230mm',
      en: 'Approx. 230mm',
    },
    material: {
      ko: 'PVC 도색 완료 완제품',
      en: 'Painted PVC',
    },
    illustrator: {
      ko: 'Tony',
      en: 'Tony',
    },
    sculptor: {
      ko: '치에리 (맥스 팩토리)',
      en: 'Chieri (Max Factory)',
    },
    releaseDate: {
      ko: '즉시 출고 가능',
      en: 'In Stock · Ships Immediately',
    },
    createdAtOrder: 5,
    description: {
      ko: '일러스트레이터 Tony 특유의 유려한 롱 핑크 헤어 조형과 골드 트림이 돋보이는 메구리네 루카의 대표 스케일 모델입니다.',
      en: 'Features Tony’s signature flowing pink hair sculpt and crisp gold-trimmed vocaloid attire.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
  {
    id: 'voc-06',
    sku: 'VOC-LK-409',
    name: {
      ko: '메구리네 루카 프로젝트 디바 아케이드 퓨처 톤 경품',
      en: 'Megurine Luka Project DIVA Future Tone Prize',
    },
    characterKey: 'luka',
    characterName: {
      ko: '메구리네 루카',
      en: 'Megurine Luka',
    },
    series: {
      ko: '하츠네 미쿠 Project DIVA',
      en: 'Hatsune Miku Project DIVA',
    },
    manufacturer: {
      ko: '세가(SEGA)',
      en: 'SEGA',
    },
    scaleLabel: {
      ko: '논스케일 (약 210mm)',
      en: 'Non-Scale (Approx. 210mm)',
    },
    figureType: 'prize',
    priceKrw: 36000,
    priceUsd: 27,
    status: 'instock',
    dimensions: {
      ko: '약 210mm (전용 원형 베이스 포함)',
      en: 'Approx. 210mm (Round Base Included)',
    },
    material: {
      ko: 'PVC & ABS',
      en: 'PVC & ABS',
    },
    illustrator: {
      ko: 'KEI (모듈 원안)',
      en: 'KEI (Module Design)',
    },
    sculptor: {
      ko: '세가 프라이즈 조형팀',
      en: 'SEGA Prize Sculpt Team',
    },
    releaseDate: {
      ko: '즉시 출고 가능',
      en: 'In Stock · Ships Immediately',
    },
    createdAtOrder: 3,
    description: {
      ko: '합리적인 가격대와 21cm의 시원한 볼륨감을 자랑하는 루카 아케이드 모듈 경품 피규어입니다.',
      en: 'Accessible 21cm prize figure showcasing Luka’s Project DIVA arcade module styling.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
  {
    id: 'voc-07',
    sku: 'VOC-KM-502',
    name: {
      ko: 'KAITO V3 화이트 블레이즈 1/7 스케일',
      en: 'KAITO V3 White Blaze 1/7 Scale',
    },
    characterKey: 'kaito-meiko',
    characterName: {
      ko: 'KAITO',
      en: 'KAITO',
    },
    series: {
      ko: 'VOCALOID3 KAITO V3',
      en: 'VOCALOID3 KAITO V3',
    },
    manufacturer: {
      ko: '프링 (FREEing)',
      en: 'FREEing',
    },
    scaleLabel: {
      ko: '1/7 스케일',
      en: '1/7 Scale',
    },
    figureType: 'scale',
    priceKrw: 275000,
    priceUsd: 202,
    status: 'preorder',
    dimensions: {
      ko: '약 260mm (머플러 끝 기준)',
      en: 'Approx. 260mm (To Scarf Tip)',
    },
    material: {
      ko: 'PVC & ABS 도색 완료 완제품',
      en: 'Painted PVC & ABS',
    },
    illustrator: {
      ko: 'iXima',
      en: 'iXima',
    },
    sculptor: {
      ko: '카와무라 히로시',
      en: 'Hiroshi Kawamura',
    },
    releaseDate: {
      ko: '2027년 5월 발매 예정',
      en: 'May 2027',
    },
    createdAtOrder: 6,
    description: {
      ko: '바람에 휘날리는 코발트 블루 머플러와 화이트 롱코트의 주름 표현이 인상적인 KAITO V3 공식 스케일 피규어입니다.',
      en: 'Official KAITO V3 1/7 scale featuring a windswept cobalt-blue scarf and tailored white long coat.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
  {
    id: 'voc-08',
    sku: 'VOC-KM-515',
    name: {
      ko: '넨도로이드 MEIKO V3 레드 디바 에디션',
      en: 'Nendoroid MEIKO V3 Red Diva Edition',
    },
    characterKey: 'kaito-meiko',
    characterName: {
      ko: 'MEIKO',
      en: 'MEIKO',
    },
    series: {
      ko: 'VOCALOID3 MEIKO V3',
      en: 'VOCALOID3 MEIKO V3',
    },
    manufacturer: {
      ko: '굿스마일 컴퍼니',
      en: 'Good Smile Company',
    },
    scaleLabel: {
      ko: '논스케일 (약 100mm)',
      en: 'Non-Scale (Approx. 100mm)',
    },
    figureType: 'nendoroid',
    priceKrw: 68000,
    priceUsd: 50,
    status: 'soldout',
    dimensions: {
      ko: '약 100mm',
      en: 'Approx. 100mm',
    },
    material: {
      ko: 'ABS & PVC',
      en: 'ABS & PVC',
    },
    illustrator: {
      ko: 'iXima',
      en: 'iXima',
    },
    sculptor: {
      ko: '시치베이',
      en: 'Shichibee',
    },
    releaseDate: {
      ko: '재판 대기 (초판 품절)',
      en: 'Sold Out (Awaiting Rerelease)',
    },
    createdAtOrder: 2,
    description: {
      ko: '스탠드 마이크와 윙크 표정 파츠가 포함된 MEIKO V3 넨도로이드 에디션입니다.',
      en: 'MEIKO V3 Nendoroid complete with stand microphone and winking faceplate.',
    },
    mainPhoto: null,
    detailPhotos: {
      headSculpt: null,
      equipment: null,
      basePaint: null,
    },
    boxPhoto: null,
  },
];

export const INITIAL_SHOWCASE_SLOTS: DisplayShowcaseSlot[] = [
  {
    id: 'cabinet-panorama',
    title: {
      ko: '보컬로이드 장식장 전시 파노라마',
      en: 'VOCALOID Display Cabinet Panorama',
    },
    subtitle: {
      ko: '하츠네 미쿠 & 크립톤 보컬로이드 전체 진열 배치',
      en: 'Full Crypton VOCALOID shelf arrangement and lighting',
    },
    aspectRatio: '16/9',
    ratioHint: {
      ko: '16:9 와이드 · 파노라마',
      en: '16:9 Widescreen · Panorama',
    },
    photo: null,
  },
  {
    id: 'shelf-detail-1',
    title: {
      ko: '미쿠 트윈테일 & 그라데이션 조명',
      en: 'Miku Twin-Tail & Backlit Display',
    },
    subtitle: {
      ko: '클리어 파츠 투과광과 아크릴 라이저 연출 컷',
      en: 'Translucent hair gradients and acrylic riser staging',
    },
    aspectRatio: '4/3',
    ratioHint: {
      ko: '4:3 가로 · 전시 디테일',
      en: '4:3 Landscape · Shelf Detail',
    },
    photo: null,
  },
  {
    id: 'shelf-detail-2',
    title: {
      ko: '넨도로이드 & figma 포징 컷',
      en: 'Nendoroid & figma Stage Posing',
    },
    subtitle: {
      ko: '표정 파츠와 악기·마이크 소품 연출 클로즈업',
      en: 'Close-up of interchangeable faceplates and stage props',
    },
    aspectRatio: '4/3',
    ratioHint: {
      ko: '4:3 가로 · 포징 컷',
      en: '4:3 Landscape · Posing Cut',
    },
    photo: null,
  },
  {
    id: 'shelf-detail-3',
    title: {
      ko: '한정판 박스 아트 & 일러스트 카드',
      en: 'Collector Box Art & Illustration Cards',
    },
    subtitle: {
      ko: '공식 패키지 측면 일러스트 및 특전 아카이브',
      en: 'Official packaging art and bonus illustration cards',
    },
    aspectRatio: '4/3',
    ratioHint: {
      ko: '4:3 가로 · 패키지 아카이브',
      en: '4:3 Landscape · Box Archive',
    },
    photo: null,
  },
];

export const INITIAL_OFFLINE_STORE: OfflineStoreInfo = {
  storeName: {
    ko: '보컬로이드 아카이브 홍대 쇼룸',
    en: 'VOCALOID Archive Hongdae Showroom',
  },
  roadAddress: {
    ko: '서울특별시 마포구 와우산로29길 48',
    en: '48 Wausan-ro 29-gil, Mapo-gu, Seoul',
  },
  detailLocation: {
    ko: '2층 201호 (홍대입구역 7번 출구 도보 4분)',
    en: '2F Suite 201 (4 min walk from Hongik Univ. Station Exit 7)',
  },
  businessHours: {
    ko: '매일 12:00 – 20:30',
    en: 'Daily 12:00 – 20:30',
  },
  closedDays: {
    ko: '매주 월요일 휴무 (설·추석 당일 휴무)',
    en: 'Closed Mondays (Lunar New Year & Chuseok)',
  },
  phone: '02-336-0109',
  storeNotice: {
    ko: '예약 피규어 실물 샘플 전시 및 현장 수령 픽업이 가능합니다. 방문 전 재고 문의를 주시면 더욱 원활히 안내해 드립니다.',
    en: 'Live pre-order sample displays and in-store pickup available. Please call ahead to confirm specific stock availability before visiting.',
  },
};
