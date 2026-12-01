export type Language = 'ko' | 'en';

export type ThemeMode = 'light' | 'dark';

export interface ThemeSettings {
  mode: ThemeMode;
  accentColor: string;
  presetId: string | null;
}

export type AspectRatioPreset = '3/4' | '4/3' | '1/1' | '16/9';

export type VocaloidCharacterKey =
  | 'all'
  | 'miku'
  | 'rin-len'
  | 'luka'
  | 'kaito-meiko';

export type FigureTypeKey =
  | 'all'
  | 'scale'
  | 'nendoroid'
  | 'figma'
  | 'prize';

export type SortOptionKey = 'newest' | 'price-asc' | 'price-desc';

export type StockStatusKey = 'preorder' | 'instock' | 'soldout';

export interface LocalizedText {
  ko: string;
  en: string;
}

export interface PhotoSlotValue {
  url: string;
  fileName: string;
  fileSize: number;
  fitMode: 'cover' | 'contain';
}

export interface FigureProduct {
  id: string;
  sku: string;
  name: LocalizedText;
  characterKey: Exclude<VocaloidCharacterKey, 'all'>;
  characterName: LocalizedText;
  series: LocalizedText;
  manufacturer: LocalizedText;
  scaleLabel: LocalizedText;
  figureType: Exclude<FigureTypeKey, 'all'>;
  priceKrw: number;
  priceUsd: number;
  status: StockStatusKey;
  dimensions: LocalizedText;
  material: LocalizedText;
  illustrator: LocalizedText;
  sculptor: LocalizedText;
  releaseDate: LocalizedText;
  createdAtOrder: number;
  description: LocalizedText;
  mainPhoto: PhotoSlotValue | null;
  detailPhotos: {
    headSculpt: PhotoSlotValue | null;
    equipment: PhotoSlotValue | null;
    basePaint: PhotoSlotValue | null;
  };
  boxPhoto: PhotoSlotValue | null;
}

export interface DisplayShowcaseSlot {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  aspectRatio: AspectRatioPreset;
  ratioHint: LocalizedText;
  photo: PhotoSlotValue | null;
}

export interface OfflineStoreInfo {
  storeName: LocalizedText;
  roadAddress: LocalizedText;
  detailLocation: LocalizedText;
  businessHours: LocalizedText;
  closedDays: LocalizedText;
  phone: string;
  storeNotice: LocalizedText;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CompletedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  items: Array<{
    product: FigureProduct;
    quantity: number;
  }>;
  subtotalKrw: number;
  subtotalUsd: number;
  shippingKrw: number;
  shippingUsd: number;
  totalKrw: number;
  totalUsd: number;
}

export interface LightboxTarget {
  photo: PhotoSlotValue;
  title: string;
  subtitle: string;
  slotLabel: string;
  onReplace: (file: File) => void;
  onRemove: () => void;
  onToggleFit: () => void;
}

export interface SiteSnapshot {
  version: 1;
  savedAt: string;
  products: FigureProduct[];
  showcaseSlots: DisplayShowcaseSlot[];
  storeInfo: OfflineStoreInfo;
  storePhoto: PhotoSlotValue | null;
  theme?: ThemeSettings;
}
