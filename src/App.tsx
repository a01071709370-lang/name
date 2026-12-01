import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw, Search, Share2, X } from 'lucide-react';
import { AddFigureModal } from './components/AddFigureModal';
import { CartDrawer } from './components/CartDrawer';
import { DisplayShowcaseSection } from './components/DisplayShowcaseSection';
import { FigureCard } from './components/FigureCard';
import { FigureDetailModal } from './components/FigureDetailModal';
import { Header } from './components/Header';
import { LightboxModal } from './components/LightboxModal';
import { OfflineStoreSection } from './components/OfflineStoreSection';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { ShareDeployModal } from './components/ShareDeployModal';
import { SpotlightHero } from './components/SpotlightHero';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import {
  INITIAL_OFFLINE_STORE,
  INITIAL_PRODUCTS,
  INITIAL_SHOWCASE_SLOTS,
} from './data/initialCollection';
import {
  CHARACTER_FILTER_LABELS,
  FIGURE_TYPE_LABELS,
  SORT_LABELS,
  UI_COPY,
} from './i18n/translations';
import {
  CartItem,
  CompletedOrder,
  DisplayShowcaseSlot,
  FigureProduct,
  FigureTypeKey,
  Language,
  LightboxTarget,
  OfflineStoreInfo,
  PhotoSlotValue,
  SiteSnapshot,
  SortOptionKey,
  ThemeMode,
  ThemeSettings,
  VocaloidCharacterKey,
} from './types/figure';
import {
  createPhotoSlotFromFile,
  fileToPersistentDataUrl,
  revokePhotoSlotUrl,
} from './utils/imageHelpers';
import {
  buildPersistentSnapshot,
  decodeSnapshotFromUrlHash,
  fetchStaticSiteSnapshot,
  loadSnapshotFromIndexedDB,
  saveSnapshotToIndexedDB,
} from './utils/siteSnapshot';
import {
  applyThemeToDocument,
  DEFAULT_THEME_SETTINGS,
  loadStoredTheme,
  THEME_STORAGE_KEY,
} from './utils/themeUtils';

const CHARACTER_FILTERS: VocaloidCharacterKey[] = [
  'all',
  'miku',
  'rin-len',
  'luka',
  'kaito-meiko',
];

const FIGURE_TYPE_FILTERS: FigureTypeKey[] = [
  'all',
  'scale',
  'nendoroid',
  'figma',
  'prize',
];

const SORTS: SortOptionKey[] = ['newest', 'price-asc', 'price-desc'];

type SlotFilter = 'all' | 'empty' | 'uploaded';

const STORE_INFO_STORAGE_KEY = 'vocaloid_archive_offline_store_v1';

function loadStoredOfflineStore(): OfflineStoreInfo {
  try {
    const raw = window.localStorage.getItem(STORE_INFO_STORAGE_KEY);
    if (!raw) return INITIAL_OFFLINE_STORE;
    const parsed = JSON.parse(raw) as Partial<OfflineStoreInfo>;
    if (!parsed || !parsed.storeName?.ko || !parsed.roadAddress?.ko) {
      return INITIAL_OFFLINE_STORE;
    }
    return {
      storeName: {
        ko: parsed.storeName.ko,
        en: parsed.storeName.en ?? parsed.storeName.ko,
      },
      roadAddress: {
        ko: parsed.roadAddress.ko,
        en: parsed.roadAddress.en ?? parsed.roadAddress.ko,
      },
      detailLocation: {
        ko: parsed.detailLocation?.ko ?? INITIAL_OFFLINE_STORE.detailLocation.ko,
        en: parsed.detailLocation?.en ?? INITIAL_OFFLINE_STORE.detailLocation.en,
      },
      businessHours: {
        ko: parsed.businessHours?.ko ?? INITIAL_OFFLINE_STORE.businessHours.ko,
        en: parsed.businessHours?.en ?? INITIAL_OFFLINE_STORE.businessHours.en,
      },
      closedDays: {
        ko: parsed.closedDays?.ko ?? INITIAL_OFFLINE_STORE.closedDays.ko,
        en: parsed.closedDays?.en ?? INITIAL_OFFLINE_STORE.closedDays.en,
      },
      phone: parsed.phone ?? INITIAL_OFFLINE_STORE.phone,
      storeNotice: {
        ko: parsed.storeNotice?.ko ?? INITIAL_OFFLINE_STORE.storeNotice.ko,
        en: parsed.storeNotice?.en ?? INITIAL_OFFLINE_STORE.storeNotice.en,
      },
    };
  } catch {
    return INITIAL_OFFLINE_STORE;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>('ko');
  const [products, setProducts] = useState<FigureProduct[]>(INITIAL_PRODUCTS);
  const [showcaseSlots, setShowcaseSlots] = useState<DisplayShowcaseSlot[]>(
    INITIAL_SHOWCASE_SLOTS
  );
  const [storeInfo, setStoreInfo] = useState<OfflineStoreInfo>(() =>
    loadStoredOfflineStore()
  );
  const [storePhoto, setStorePhoto] = useState<PhotoSlotValue | null>(null);

  // VOCALOID character + figure type filters & sorting
  const [selectedCharacter, setSelectedCharacter] =
    useState<VocaloidCharacterKey>('all');
  const [selectedFigureType, setSelectedFigureType] =
    useState<FigureTypeKey>('all');
  const [sortBy, setSortBy] = useState<SortOptionKey>('newest');
  const [slotFilter, setSlotFilter] = useState<SlotFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Cart
  const [activeDetailId, setActiveDetailId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [lightboxTarget, setLightboxTarget] = useState<LightboxTarget | null>(
    null
  );
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(
    null
  );
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Theme & Accent Customizer
  const [theme, setTheme] = useState<ThemeSettings>(() => loadStoredTheme());
  const [isThemeOpen, setIsThemeOpen] = useState(false);

  // Persistence & Share Link
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [loadedFromShareLink, setLoadedFromShareLink] = useState(false);

  const t = UI_COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'ko'
        ? '보컬로이드 아카이브 — VOCALOID 전문 피규어 스토어'
        : 'VOCALOID Archive — Specialty Figure Store';
  }, [lang]);

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Cleanup blob URLs on unmount
  const latestProductsRef = useRef(products);
  const latestShowcaseRef = useRef(showcaseSlots);
  const latestStorePhotoRef = useRef(storePhoto);
  latestProductsRef.current = products;
  latestShowcaseRef.current = showcaseSlots;
  latestStorePhotoRef.current = storePhoto;

  const revokeAllCurrentBlobUrls = () => {
    latestProductsRef.current.forEach((prod) => {
      revokePhotoSlotUrl(prod.mainPhoto);
      revokePhotoSlotUrl(prod.detailPhotos.headSculpt);
      revokePhotoSlotUrl(prod.detailPhotos.equipment);
      revokePhotoSlotUrl(prod.detailPhotos.basePaint);
      revokePhotoSlotUrl(prod.boxPhoto);
    });
    latestShowcaseRef.current.forEach((slot) => {
      revokePhotoSlotUrl(slot.photo);
    });
    revokePhotoSlotUrl(latestStorePhotoRef.current);
  };

  useEffect(() => {
    return () => {
      revokeAllCurrentBlobUrls();
    };
  }, []);

  const applyImportedSnapshot = (
    snapshot: SiteSnapshot,
    fromShareLink = false
  ) => {
    revokeAllCurrentBlobUrls();
    if (snapshot.products.length > 0) {
      setProducts(snapshot.products);
    }
    if (snapshot.showcaseSlots.length > 0) {
      setShowcaseSlots(snapshot.showcaseSlots);
    }
    if (snapshot.storeInfo) {
      setStoreInfo(snapshot.storeInfo);
      try {
        window.localStorage.setItem(
          STORE_INFO_STORAGE_KEY,
          JSON.stringify(snapshot.storeInfo)
        );
      } catch {
        // Ignore storage quota errors
      }
    }
    setStorePhoto(snapshot.storePhoto ?? null);
    if (snapshot.theme) {
      setTheme(snapshot.theme);
      try {
        window.localStorage.setItem(
          THEME_STORAGE_KEY,
          JSON.stringify(snapshot.theme)
        );
      } catch {
        // Ignore storage quota errors
      }
    }
    if (fromShareLink) {
      setLoadedFromShareLink(true);
    }
  };

  // Startup Hydration: URL #share= -> IndexedDB -> ./site-data.json -> defaults
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      try {
        const hashSnapshot = await decodeSnapshotFromUrlHash(
          window.location.hash
        );
        if (cancelled) return;
        if (hashSnapshot) {
          applyImportedSnapshot(hashSnapshot, true);
          return;
        }

        const idbSnapshot = await loadSnapshotFromIndexedDB();
        if (cancelled) return;
        if (idbSnapshot) {
          applyImportedSnapshot(idbSnapshot, false);
          return;
        }

        const staticSnapshot = await fetchStaticSiteSnapshot();
        if (cancelled) return;
        if (staticSnapshot) {
          applyImportedSnapshot(staticSnapshot, false);
        }
      } finally {
        if (!cancelled) {
          setIsHydrated(true);
        }
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced auto-save to IndexedDB whenever store data or photos change
  useEffect(() => {
    if (!isHydrated) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        const snapshot = await buildPersistentSnapshot({
          products,
          showcaseSlots,
          storeInfo,
          storePhoto,
          theme,
        });
        if (!cancelled) {
          await saveSnapshotToIndexedDB(snapshot);
        }
      })();
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isHydrated, products, showcaseSlots, storeInfo, storePhoto, theme]);

  const spotlightProduct = products[0];

  const activeDetailProduct = useMemo(
    () => products.find((p) => p.id === activeDetailId) ?? null,
    [products, activeDetailId]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const { filledSlotsCount, totalSlotsCount } = useMemo(() => {
    let filled = 0;
    let total = 0;
    products.forEach((prod) => {
      total += 5;
      if (prod.mainPhoto) filled += 1;
      if (prod.detailPhotos.headSculpt) filled += 1;
      if (prod.detailPhotos.equipment) filled += 1;
      if (prod.detailPhotos.basePaint) filled += 1;
      if (prod.boxPhoto) filled += 1;
    });
    showcaseSlots.forEach((slot) => {
      total += 1;
      if (slot.photo) filled += 1;
    });
    total += 1;
    if (storePhoto) filled += 1;
    return { filledSlotsCount: filled, totalSlotsCount: total };
  }, [products, showcaseSlots, storePhoto]);

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((prod) => {
      if (
        selectedCharacter !== 'all' &&
        prod.characterKey !== selectedCharacter
      ) {
        return false;
      }
      if (
        selectedFigureType !== 'all' &&
        prod.figureType !== selectedFigureType
      ) {
        return false;
      }
      if (slotFilter === 'empty' && prod.mainPhoto !== null) {
        return false;
      }
      if (slotFilter === 'uploaded' && prod.mainPhoto === null) {
        return false;
      }
      if (!q) return true;
      return (
        prod.name.ko.toLowerCase().includes(q) ||
        prod.name.en.toLowerCase().includes(q) ||
        prod.characterName.ko.toLowerCase().includes(q) ||
        prod.characterName.en.toLowerCase().includes(q) ||
        prod.illustrator.ko.toLowerCase().includes(q) ||
        prod.illustrator.en.toLowerCase().includes(q) ||
        prod.manufacturer.ko.toLowerCase().includes(q) ||
        prod.manufacturer.en.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceKrw - b.priceKrw;
      if (sortBy === 'price-desc') return b.priceKrw - a.priceKrw;
      return b.createdAtOrder - a.createdAtOrder;
    });
  }, [
    products,
    selectedCharacter,
    selectedFigureType,
    slotFilter,
    searchQuery,
    sortBy,
  ]);

  // Cart handlers
  const handleAddToCart = (productId: string, quantity = 1) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod || prod.status === 'soldout') return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });
  };

  const handleBuyNow = (productId: string, quantity = 1) => {
    handleAddToCart(productId, quantity);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCartItems((prev) =>
        prev.filter((item) => item.productId !== productId)
      );
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(10, nextQty) }
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.productId !== productId)
    );
  };

  const handleCompleteOrder = (order: CompletedOrder) => {
    setCartItems([]);
    setIsCartOpen(false);
    setCompletedOrder(order);
  };

  const patchLightboxPhotoUrlIfMatching = (
    tempUrl: string,
    persistentUrl: string
  ) => {
    setLightboxTarget((prev) =>
      prev && prev.photo.url === tempUrl
        ? { ...prev, photo: { ...prev.photo, url: persistentUrl } }
        : prev
    );
  };

  // Product photo upload handlers
  const handleUploadProductMain = (
    productId: string,
    file: File
  ): PhotoSlotValue => {
    const existing = products.find((p) => p.id === productId);
    const createdPhoto = createPhotoSlotFromFile(
      file,
      existing?.mainPhoto?.url,
      existing?.mainPhoto?.fitMode ?? 'cover'
    );
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, mainPhoto: createdPhoto } : p
      )
    );
    void fileToPersistentDataUrl(file).then((dataUrl) => {
      let upgraded = false;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId || p.mainPhoto?.url !== createdPhoto.url) {
            return p;
          }
          upgraded = true;
          return { ...p, mainPhoto: { ...p.mainPhoto, url: dataUrl } };
        })
      );
      patchLightboxPhotoUrlIfMatching(createdPhoto.url, dataUrl);
      if (upgraded && createdPhoto.url.startsWith('blob:')) {
        URL.revokeObjectURL(createdPhoto.url);
      }
    });
    return createdPhoto;
  };

  const handleRemoveProductMain = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        revokePhotoSlotUrl(p.mainPhoto);
        return { ...p, mainPhoto: null };
      })
    );
  };

  const handleToggleProductMainFit = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId || !p.mainPhoto) return p;
        return {
          ...p,
          mainPhoto: {
            ...p.mainPhoto,
            fitMode: p.mainPhoto.fitMode === 'cover' ? 'contain' : 'cover',
          },
        };
      })
    );
  };

  const handleUploadProductDetail = (
    productId: string,
    key: 'headSculpt' | 'equipment' | 'basePaint',
    file: File
  ): PhotoSlotValue => {
    const existingProduct = products.find((p) => p.id === productId);
    const existingPhoto = existingProduct?.detailPhotos[key];
    const createdPhoto = createPhotoSlotFromFile(
      file,
      existingPhoto?.url,
      existingPhoto?.fitMode ?? 'cover'
    );
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              detailPhotos: {
                ...p.detailPhotos,
                [key]: createdPhoto,
              },
            }
          : p
      )
    );
    void fileToPersistentDataUrl(file).then((dataUrl) => {
      let upgraded = false;
      setProducts((prev) =>
        prev.map((p) => {
          const cur = p.detailPhotos[key];
          if (p.id !== productId || cur?.url !== createdPhoto.url) {
            return p;
          }
          upgraded = true;
          return {
            ...p,
            detailPhotos: {
              ...p.detailPhotos,
              [key]: { ...cur, url: dataUrl },
            },
          };
        })
      );
      patchLightboxPhotoUrlIfMatching(createdPhoto.url, dataUrl);
      if (upgraded && createdPhoto.url.startsWith('blob:')) {
        URL.revokeObjectURL(createdPhoto.url);
      }
    });
    return createdPhoto;
  };

  const handleRemoveProductDetail = (
    productId: string,
    key: 'headSculpt' | 'equipment' | 'basePaint'
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        revokePhotoSlotUrl(p.detailPhotos[key]);
        return {
          ...p,
          detailPhotos: {
            ...p.detailPhotos,
            [key]: null,
          },
        };
      })
    );
  };

  const handleUploadProductBox = (
    productId: string,
    file: File
  ): PhotoSlotValue => {
    const existing = products.find((p) => p.id === productId);
    const createdPhoto = createPhotoSlotFromFile(
      file,
      existing?.boxPhoto?.url,
      existing?.boxPhoto?.fitMode ?? 'cover'
    );
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, boxPhoto: createdPhoto } : p
      )
    );
    void fileToPersistentDataUrl(file).then((dataUrl) => {
      let upgraded = false;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId || p.boxPhoto?.url !== createdPhoto.url) {
            return p;
          }
          upgraded = true;
          return { ...p, boxPhoto: { ...p.boxPhoto, url: dataUrl } };
        })
      );
      patchLightboxPhotoUrlIfMatching(createdPhoto.url, dataUrl);
      if (upgraded && createdPhoto.url.startsWith('blob:')) {
        URL.revokeObjectURL(createdPhoto.url);
      }
    });
    return createdPhoto;
  };

  const handleRemoveProductBox = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        revokePhotoSlotUrl(p.boxPhoto);
        return { ...p, boxPhoto: null };
      })
    );
  };

  // Showcase slot handlers
  const handleUploadShowcase = (slotId: string, file: File): PhotoSlotValue => {
    const existing = showcaseSlots.find((s) => s.id === slotId);
    const createdPhoto = createPhotoSlotFromFile(
      file,
      existing?.photo?.url,
      existing?.photo?.fitMode ?? 'cover'
    );
    setShowcaseSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, photo: createdPhoto } : s))
    );
    void fileToPersistentDataUrl(file).then((dataUrl) => {
      let upgraded = false;
      setShowcaseSlots((prev) =>
        prev.map((s) => {
          if (s.id !== slotId || s.photo?.url !== createdPhoto.url) {
            return s;
          }
          upgraded = true;
          return { ...s, photo: { ...s.photo, url: dataUrl } };
        })
      );
      patchLightboxPhotoUrlIfMatching(createdPhoto.url, dataUrl);
      if (upgraded && createdPhoto.url.startsWith('blob:')) {
        URL.revokeObjectURL(createdPhoto.url);
      }
    });
    return createdPhoto;
  };

  const handleRemoveShowcase = (slotId: string) => {
    setShowcaseSlots((prev) =>
      prev.map((s) => {
        if (s.id !== slotId) return s;
        revokePhotoSlotUrl(s.photo);
        return { ...s, photo: null };
      })
    );
  };

  const handleToggleShowcaseFit = (slotId: string) => {
    setShowcaseSlots((prev) =>
      prev.map((s) => {
        if (s.id !== slotId || !s.photo) return s;
        return {
          ...s,
          photo: {
            ...s.photo,
            fitMode: s.photo.fitMode === 'cover' ? 'contain' : 'cover',
          },
        };
      })
    );
  };

  // Lightbox opener
  const openProductPhotoLightbox = (
    product: FigureProduct,
    photo: PhotoSlotValue,
    slotLabel: string,
    slotType:
      | { kind: 'main' }
      | { kind: 'box' }
      | { kind: 'detail'; key: 'headSculpt' | 'equipment' | 'basePaint' }
  ) => {
    const subtitle = `${product.characterName[lang]} · ${product.scaleLabel[lang]}`;
    const makeTarget = (currentPhoto: PhotoSlotValue): LightboxTarget => ({
      photo: currentPhoto,
      title: product.name[lang],
      subtitle,
      slotLabel,
      onReplace: (file: File) => {
        let nextPhoto: PhotoSlotValue;
        if (slotType.kind === 'main') {
          nextPhoto = handleUploadProductMain(product.id, file);
        } else if (slotType.kind === 'box') {
          nextPhoto = handleUploadProductBox(product.id, file);
        } else {
          nextPhoto = handleUploadProductDetail(product.id, slotType.key, file);
        }
        setLightboxTarget(makeTarget(nextPhoto));
      },
      onRemove: () => {
        if (slotType.kind === 'main') {
          handleRemoveProductMain(product.id);
        } else if (slotType.kind === 'box') {
          handleRemoveProductBox(product.id);
        } else {
          handleRemoveProductDetail(product.id, slotType.key);
        }
      },
      onToggleFit: () => {
        if (slotType.kind === 'main') {
          handleToggleProductMainFit(product.id);
        }
      },
    });

    setLightboxTarget(makeTarget(photo));
  };

  const openShowcaseLightbox = (
    slotId: string,
    photo: PhotoSlotValue,
    title: string,
    subtitle: string
  ) => {
    const makeTarget = (currentPhoto: PhotoSlotValue): LightboxTarget => ({
      photo: currentPhoto,
      title,
      subtitle,
      slotLabel: t.navShowcase,
      onReplace: (file: File) => {
        const nextPhoto = handleUploadShowcase(slotId, file);
        setLightboxTarget(makeTarget(nextPhoto));
      },
      onRemove: () => handleRemoveShowcase(slotId),
      onToggleFit: () => handleToggleShowcaseFit(slotId),
    });
    setLightboxTarget(makeTarget(photo));
  };

  // Offline Store Info & Photo handlers
  const handleSaveStoreInfo = (updated: OfflineStoreInfo) => {
    setStoreInfo(updated);
    try {
      window.localStorage.setItem(
        STORE_INFO_STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleResetStoreInfo = () => {
    setStoreInfo(INITIAL_OFFLINE_STORE);
    try {
      window.localStorage.setItem(
        STORE_INFO_STORAGE_KEY,
        JSON.stringify(INITIAL_OFFLINE_STORE)
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleUploadStorePhoto = (file: File): PhotoSlotValue => {
    const createdPhoto = createPhotoSlotFromFile(
      file,
      storePhoto?.url,
      storePhoto?.fitMode ?? 'cover'
    );
    setStorePhoto(createdPhoto);
    void fileToPersistentDataUrl(file).then((dataUrl) => {
      let upgraded = false;
      setStorePhoto((prev) => {
        if (!prev || prev.url !== createdPhoto.url) return prev;
        upgraded = true;
        return { ...prev, url: dataUrl };
      });
      patchLightboxPhotoUrlIfMatching(createdPhoto.url, dataUrl);
      if (upgraded && createdPhoto.url.startsWith('blob:')) {
        URL.revokeObjectURL(createdPhoto.url);
      }
    });
    return createdPhoto;
  };

  const handleRemoveStorePhoto = () => {
    revokePhotoSlotUrl(storePhoto);
    setStorePhoto(null);
  };

  const handleToggleStorePhotoFit = () => {
    setStorePhoto((prev) =>
      prev
        ? { ...prev, fitMode: prev.fitMode === 'cover' ? 'contain' : 'cover' }
        : null
    );
  };

  const openStorePhotoLightbox = (photo: PhotoSlotValue) => {
    const makeTarget = (currentPhoto: PhotoSlotValue): LightboxTarget => ({
      photo: currentPhoto,
      title: storeInfo.storeName[lang],
      subtitle: storeInfo.roadAddress[lang],
      slotLabel: t.storeTitle,
      onReplace: (file: File) => {
        const nextPhoto = handleUploadStorePhoto(file);
        setLightboxTarget(makeTarget(nextPhoto));
      },
      onRemove: handleRemoveStorePhoto,
      onToggleFit: handleToggleStorePhotoFit,
    });
    setLightboxTarget(makeTarget(photo));
  };

  const handleUpdateProduct = (updated: FigureProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => {
      if (prev.length <= 1) return prev;
      const target = prev.find((p) => p.id === id);
      if (target) {
        revokePhotoSlotUrl(target.mainPhoto);
        revokePhotoSlotUrl(target.detailPhotos.headSculpt);
        revokePhotoSlotUrl(target.detailPhotos.equipment);
        revokePhotoSlotUrl(target.detailPhotos.basePaint);
        revokePhotoSlotUrl(target.boxPhoto);
      }
      return prev.filter((p) => p.id !== id);
    });
    setCartItems((prev) => prev.filter((item) => item.productId !== id));
    setActiveDetailId(null);
  };

  const handleCreateProduct = (newProduct: FigureProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    setSelectedCharacter('all');
    setSelectedFigureType('all');
    setSlotFilter('all');
    setSearchQuery('');
  };

  const handleClearAllPhotos = () => {
    setProducts((prev) =>
      prev.map((prod) => {
        revokePhotoSlotUrl(prod.mainPhoto);
        revokePhotoSlotUrl(prod.detailPhotos.headSculpt);
        revokePhotoSlotUrl(prod.detailPhotos.equipment);
        revokePhotoSlotUrl(prod.detailPhotos.basePaint);
        revokePhotoSlotUrl(prod.boxPhoto);
        return {
          ...prod,
          mainPhoto: null,
          detailPhotos: {
            headSculpt: null,
            equipment: null,
            basePaint: null,
          },
          boxPhoto: null,
        };
      })
    );
    setShowcaseSlots((prev) =>
      prev.map((slot) => {
        revokePhotoSlotUrl(slot.photo);
        return { ...slot, photo: null };
      })
    );
    revokePhotoSlotUrl(storePhoto);
    setStorePhoto(null);
    setConfirmClearAll(false);
  };

  const handleChangeThemeMode = (mode: ThemeMode) => {
    setTheme((prev) => ({ ...prev, mode }));
  };

  const handleSelectThemePreset = (presetId: string, hex: string) => {
    setTheme((prev) => ({ ...prev, presetId, accentColor: hex }));
  };

  const handleSelectCustomAccent = (hex: string) => {
    setTheme((prev) => ({ ...prev, presetId: null, accentColor: hex }));
  };

  const handleResetTheme = () => {
    setTheme(DEFAULT_THEME_SETTINGS);
  };

  const handlePrepareSnapshot = () =>
    buildPersistentSnapshot({
      products,
      showcaseSlots,
      storeInfo,
      storePhoto,
      theme,
    });

  const handleImportSnapshot = (snapshot: SiteSnapshot) => {
    applyImportedSnapshot(snapshot, false);
    setActiveDetailId(null);
    setLightboxTarget(null);
    setLoadedFromShareLink(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#141416] transition-colors duration-200 dark:bg-[#0B0C0E] dark:text-[#F4F4F5]">
      <Header
        lang={lang}
        onChangeLang={setLang}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        accentColor={theme.accentColor}
        onOpenTheme={() => setIsThemeOpen(true)}
        onOpenShare={() => setIsShareModalOpen(true)}
      />

      {loadedFromShareLink && (
        <div className="border-b border-[#E2E0D8] bg-white px-5 py-2.5 dark:border-[#272A30] dark:bg-[#14161A]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#141416] dark:text-[#F4F4F5]">
              <Share2
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: 'var(--accent-text)' }}
              />
              <span>{t.shareLoadedFromLinkBanner}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsShareModalOpen(true)}
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
                className="rounded-md px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer"
              >
                {t.shareBtnLabel}
              </button>
              <button
                type="button"
                onClick={() => setLoadedFromShareLink(false)}
                aria-label={t.doneBtn}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#52525B] hover:bg-[#F6F5F1] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:bg-[#1C1F24] dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        {spotlightProduct && (
          <SpotlightHero
            lang={lang}
            spotlightProduct={spotlightProduct}
            totalProducts={products.length}
            filledSlotsCount={filledSlotsCount}
            totalSlotsCount={totalSlotsCount}
            onUploadMain={(file) =>
              handleUploadProductMain(spotlightProduct.id, file)
            }
            onRemoveMain={() => handleRemoveProductMain(spotlightProduct.id)}
            onToggleMainFit={() =>
              handleToggleProductMainFit(spotlightProduct.id)
            }
            onUploadDetail={(key, file) =>
              handleUploadProductDetail(spotlightProduct.id, key, file)
            }
            onRemoveDetail={(key) =>
              handleRemoveProductDetail(spotlightProduct.id, key)
            }
            onExpandPhoto={(photo, label) => {
              const slotType =
                label === t.spotlightFrameTitle
                  ? ({ kind: 'main' } as const)
                  : label === t.headSculpt
                  ? ({ kind: 'detail', key: 'headSculpt' } as const)
                  : label === t.equipment
                  ? ({ kind: 'detail', key: 'equipment' } as const)
                  : ({ kind: 'detail', key: 'basePaint' } as const);

              openProductPhotoLightbox(
                spotlightProduct,
                photo,
                label,
                slotType
              );
            }}
            onOpenDetail={() => setActiveDetailId(spotlightProduct.id)}
            onAddProduct={() => setIsAddModalOpen(true)}
          />
        )}

        {/* VOCALOID Store Catalog Section */}
        <section id="collection" className="py-14 sm:py-16">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <p
                  style={{ color: 'var(--accent-text)' }}
                  className="text-xs font-medium"
                >
                  {t.catalogEyebrow}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#141416] sm:text-3xl dark:text-[#F4F4F5]">
                  {t.catalogTitle}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {filledSlotsCount > 0 &&
                  (confirmClearAll ? (
                    <div className="flex items-center gap-2 rounded-lg border border-[#D9381E]/30 bg-white px-3 py-1.5 dark:bg-[#14161A]">
                      <span className="text-xs font-medium text-[#B42812] dark:text-[#FCA5A5]">
                        {t.confirmClearText(filledSlotsCount)}
                      </span>
                      <button
                        type="button"
                        onClick={handleClearAllPhotos}
                        className="rounded-md bg-[#D9381E] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#B82D16] cursor-pointer"
                      >
                        {t.confirmYes}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-[#52525B] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-3.5 text-xs font-medium text-[#52525B] transition-colors hover:border-[#141416] hover:text-[#141416] cursor-pointer whitespace-nowrap shrink-0 dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#A1A1AA] dark:hover:border-white/50 dark:hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.clearPhotos}</span>
                    </button>
                  ))}

                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#141416] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] cursor-pointer whitespace-nowrap shrink-0 dark:bg-[#F4F4F5] dark:text-[#141416] dark:hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.addProductBtn}</span>
                </button>
              </div>
            </div>

            {/* Character Filter, Figure Type Filter, Sort & Search */}
            <div className="mt-7 space-y-3 border-y border-[#E2E0D8] py-4 dark:border-[#272A30]">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Character Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter by VOCALOID character"
                  className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAE8E1] p-1 dark:bg-[#1C1F24]"
                >
                  {CHARACTER_FILTERS.map((charKey) => {
                    const active = selectedCharacter === charKey;
                    return (
                      <button
                        key={charKey}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCharacter(charKey)}
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--accent)',
                                color: 'var(--accent-fg)',
                              }
                            : undefined
                        }
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'shadow-xs'
                            : 'text-[#52525B] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white'
                        }`}
                      >
                        {CHARACTER_FILTER_LABELS[charKey][lang]}
                      </button>
                    );
                  })}
                </div>

                {/* Search & Sort */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <label className="relative block sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#787770] dark:text-[#A1A1AA]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      aria-label={t.searchPlaceholder}
                      className="h-9 w-full rounded-lg border border-[#D4D2CA] bg-white pr-3 pl-8.5 text-xs text-[#141416] placeholder:text-[#787770] focus:border-[var(--accent)] focus:outline-none dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5] dark:placeholder:text-[#71717A]"
                    />
                  </label>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOptionKey)}
                    aria-label="Sort products"
                    className="h-9 rounded-lg border border-[#D4D2CA] bg-white px-3 text-xs font-medium text-[#141416] focus:border-[var(--accent)] focus:outline-none cursor-pointer dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#F4F4F5]"
                  >
                    {SORTS.map((key) => (
                      <option key={key} value={key}>
                        {SORT_LABELS[key][lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Figure Type Filter & Slot State Filter */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FIGURE_TYPE_FILTERS.map((typeKey) => {
                    const active = selectedFigureType === typeKey;
                    return (
                      <button
                        key={typeKey}
                        type="button"
                        onClick={() => setSelectedFigureType(typeKey)}
                        style={
                          active
                            ? {
                                borderColor: 'var(--accent)',
                                backgroundColor: 'var(--accent)',
                                color: 'var(--accent-fg)',
                              }
                            : undefined
                        }
                        className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? ''
                            : 'border-[#D4D2CA] bg-white text-[#52525B] hover:border-[#141416] hover:text-[#141416] dark:border-[#3F444E] dark:bg-[#14161A] dark:text-[#A1A1AA] dark:hover:border-white/50 dark:hover:text-white'
                        }`}
                      >
                        {FIGURE_TYPE_LABELS[typeKey][lang]}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 self-start rounded-lg bg-[#EAE8E1] p-1 sm:self-auto dark:bg-[#1C1F24]">
                  {(
                    [
                      { id: 'all', label: t.slotFilterAll },
                      { id: 'empty', label: t.slotFilterEmpty },
                      { id: 'uploaded', label: t.slotFilterUploaded },
                    ] as const
                  ).map((item) => {
                    const active = slotFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSlotFilter(item.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-[#141416] shadow-xs dark:bg-[#272A30] dark:text-[#F4F4F5]'
                            : 'text-[#52525B] hover:text-[#141416] dark:text-[#A1A1AA] dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {filteredAndSortedProducts.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAndSortedProducts.map((product) => (
                  <FigureCard
                    key={product.id}
                    product={product}
                    lang={lang}
                    onUploadMain={(file) =>
                      handleUploadProductMain(product.id, file)
                    }
                    onRemoveMain={() => handleRemoveProductMain(product.id)}
                    onToggleMainFit={() =>
                      handleToggleProductMainFit(product.id)
                    }
                    onExpandPhoto={(photo, label) =>
                      openProductPhotoLightbox(product, photo, label, {
                        kind: 'main',
                      })
                    }
                    onOpenDetail={() => setActiveDetailId(product.id)}
                    onQuickAdd={() => handleAddToCart(product.id, 1)}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CECDC6] bg-white/70 px-6 py-16 text-center dark:border-[#3F444E] dark:bg-[#14161A]/70">
                <p className="font-display text-lg font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {t.emptyResultsTitle}
                </p>
                <p className="mt-1 text-sm text-[#65645E] dark:text-[#A1A1AA]">
                  {t.emptyResultsDesc}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCharacter('all');
                    setSelectedFigureType('all');
                    setSlotFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 h-9 rounded-lg border border-[#D4D2CA] bg-white px-4 text-xs font-medium text-[#141416] hover:border-[#141416] dark:border-[#3F444E] dark:bg-[#1C1F24] dark:text-[#F4F4F5] cursor-pointer"
                >
                  {t.resetFilters}
                </button>
              </div>
            )}
          </div>
        </section>

        <DisplayShowcaseSection
          lang={lang}
          slots={showcaseSlots}
          onUploadSlot={handleUploadShowcase}
          onRemoveSlot={handleRemoveShowcase}
          onToggleFitSlot={handleToggleShowcaseFit}
          onExpandPhoto={(photo, title, subtitle) => {
            const found = showcaseSlots.find((s) => s.photo === photo);
            if (found) {
              openShowcaseLightbox(found.id, photo, title, subtitle);
            }
          }}
        />

        {/* Guide Section */}
        <section
          id="archive-notes"
          className="border-t border-[#E2E0D8] bg-white py-12 sm:py-14 dark:border-[#272A30] dark:bg-[#14161A]"
        >
          <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {t.guide1Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {t.guide1Desc}
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {t.guide2Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {t.guide2Desc}
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {t.guide3Title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {t.guide3Desc}
                </p>
              </div>
            </div>
          </div>
        </section>

        <OfflineStoreSection
          lang={lang}
          storeInfo={storeInfo}
          storePhoto={storePhoto}
          onSaveStoreInfo={handleSaveStoreInfo}
          onResetStoreInfo={handleResetStoreInfo}
          onUploadStorePhoto={handleUploadStorePhoto}
          onRemoveStorePhoto={handleRemoveStorePhoto}
          onToggleStorePhotoFit={handleToggleStorePhotoFit}
          onExpandStorePhoto={openStorePhotoLightbox}
        />
      </main>

      <footer className="border-t border-[#E2E0D8] bg-white py-6 dark:border-[#272A30] dark:bg-[#14161A]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-3 px-6 text-xs text-[#65645E] sm:flex-row sm:items-center sm:px-8 dark:text-[#A1A1AA]">
          <p className="font-medium text-[#141416] dark:text-[#F4F4F5]">
            {t.footerTitle}
          </p>
          <p className="font-mono tabular-nums">
            {t.footerStats(products.length, filledSlotsCount, totalSlotsCount)}
          </p>
        </div>
      </footer>

      <FigureDetailModal
        product={activeDetailProduct}
        lang={lang}
        canDelete={products.length > 1}
        onClose={() => setActiveDetailId(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onUploadMain={handleUploadProductMain}
        onRemoveMain={handleRemoveProductMain}
        onToggleMainFit={handleToggleProductMainFit}
        onUploadDetail={handleUploadProductDetail}
        onRemoveDetail={handleRemoveProductDetail}
        onUploadBox={handleUploadProductBox}
        onRemoveBox={handleRemoveProductBox}
        onExpandPhoto={(photo, label) => {
          if (!activeDetailProduct) return;
          const slotType =
            label === t.mainPhotoSlotLabel
              ? ({ kind: 'main' } as const)
              : label === t.boxArt
              ? ({ kind: 'box' } as const)
              : label === t.headSculpt
              ? ({ kind: 'detail', key: 'headSculpt' } as const)
              : label === t.equipment
              ? ({ kind: 'detail', key: 'equipment' } as const)
              : ({ kind: 'detail', key: 'basePaint' } as const);

          openProductPhotoLightbox(activeDetailProduct, photo, label, slotType);
        }}
      />

      <AddFigureModal
        isOpen={isAddModalOpen}
        lang={lang}
        onClose={() => setIsAddModalOpen(false)}
        onCreateProduct={handleCreateProduct}
      />

      <CartDrawer
        isOpen={isCartOpen}
        lang={lang}
        cartItems={cartItems}
        products={products}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCompleteOrder={handleCompleteOrder}
      />

      <OrderConfirmationModal
        order={completedOrder}
        lang={lang}
        onClose={() => setCompletedOrder(null)}
      />

      <LightboxModal
        lang={lang}
        target={lightboxTarget}
        onClose={() => setLightboxTarget(null)}
      />

      <ThemeCustomizer
        isOpen={isThemeOpen}
        lang={lang}
        theme={theme}
        onClose={() => setIsThemeOpen(false)}
        onChangeMode={handleChangeThemeMode}
        onSelectPreset={handleSelectThemePreset}
        onSelectCustomColor={handleSelectCustomAccent}
        onResetTheme={handleResetTheme}
      />

      <ShareDeployModal
        isOpen={isShareModalOpen}
        lang={lang}
        filledPhotosCount={filledSlotsCount}
        onClose={() => setIsShareModalOpen(false)}
        onPrepareSnapshot={handlePrepareSnapshot}
        onImportSnapshot={handleImportSnapshot}
      />
    </div>
  );
}
