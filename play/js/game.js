/**
 * ============================================================================
 * قطار الأحلام: الشبكة الحديدية القصوى (Dream Express: Overdrive Tracks V3.0 3D)
 * js/game.js • Complete V3.0 Engine: 100 Levels (10 Sectors), Three.js WebGL
 * 2.5D/3D Multi-Carriage Train & Articulated Characters, Dynamic Weather,
 * Combo Multiplier, Storm Overdrive Timer, Ready Speed [1/2/3] & AdMob Bridge
 * ============================================================================
 */

(function () {
  'use strict';

  // Dual-Build Switch: Native AndroidFirebase.isOwnerDevBuild() is authoritative when present;
  // falls back to build_env.js (__IS_OWNER_TEST_BUILD) on Web/iOS or if the native bridge throws.
  const IS_OWNER_TEST_BUILD = (function resolveOwnerDevBuild() {
    try {
      if (window.AndroidFirebase && typeof window.AndroidFirebase.isOwnerDevBuild === 'function') {
        return window.AndroidFirebase.isOwnerDevBuild() === true;
      }
    } catch (_) {}
    return window.__IS_OWNER_TEST_BUILD === true;
  })();
  const SUPPORTED_LANGS = ['ar', 'en', 'ja', 'ko', 'de', 'fr', 'es', 'pt'];
  const SUPPORTED_LANG_BADGES = {
    ar: 'AR',
    en: 'EN',
    ja: 'JA',
    ko: 'KO',
    de: 'DE',
    fr: 'FR',
    es: 'ES',
    pt: 'PT'
  };
  const PUBLIC_PRIVACY_POLICY_URL = 'https://aldhfly.github.io/privacy_policy.html';
  window.PUBLIC_PRIVACY_POLICY_URL = PUBLIC_PRIVACY_POLICY_URL;
  window.__ALLOW_OWNER_DEBUG = IS_OWNER_TEST_BUILD;
  window.__IS_OWNER_TEST_BUILD = IS_OWNER_TEST_BUILD;
  const SAVE_KEY = IS_OWNER_TEST_BUILD ? 'dream_express_save_v123_owner' : 'dream_express_save_v123_public';
  const LEGACY_SAVE_KEYS = IS_OWNER_TEST_BUILD
    ? []
    : ['dream_express_save_v122_public', 'dream_express_save_v121_public', 'dream_express_save_v120_public', 'dream_express_save_v110_public', 'dream_express_save_v100_public', 'dream_express_save_v80_worldclass_public', 'dream_express_save_v70_public'];
  const TOTAL_LEVELS_COUNT = 150;

  // Grid Direction Vectors (Grid: row 0 is North/Top, col 0 is West/Left)
  const DIR_DELTA = {
    N: { dr: -1, dc: 0, angle: -90 },
    E: { dr: 0,  dc: 1, angle: 0   },
    S: { dr: 1,  dc: 0, angle: 90  },
    W: { dr: 0,  dc: -1, angle: 180 }
  };

  const OPPOSITE_DIR = { N: 'S', E: 'W', S: 'N', W: 'E' };

  // V6.5 World & Classic Locomotives Catalog with Distinct Tactical Puzzle Powers (Bilingual AR / EN)
  const TRAIN_SKINS = [
    {
      id: 'crimson',
      name: 'قاطرة الرعد المدرّعة',
      nameEn: 'Crimson Vanguard Locomotive',
      desc: 'هيكل فولاذي مدرّع باللون القرمزي الساطع مع عربات ملكية زرقاء وكشاف سيان',
      descEn: 'Armored crimson steel hull with royal blue passenger coaches and cyan beam',
      price: 0,
      silhouette: 'armored',
      hullColor: '#EF4444',
      armorColor: '#991B1B',
      trimColor: '#FACC15',
      coreColor: '#38BDF8',
      beamColor: 'rgba(56, 189, 248, 0.35)',
      extraMoves: 0,
      extraTimeSec: 0,
      coinBonusPct: 0,
      autoLockCount: 0,
      autoFreezeSec: 0,
      starMagnet: false,
      threeStarMoveGrace: 0,
      speedMult: 1.0,
      perkBadge: '⚡ قاطرة قياسية متوازنة (تفتح قفل سكة تلقائياً عند الترقية \u2066Lv.4\u2069)',
      perkBadgeEn: '⚡ Balanced standard locomotive (Unlocks 1 Auto-Lock at Lv.4)'
    },
    {
      id: 'classic_steam',
      name: 'قطار البخار الكلاسيكي 1880',
      nameEn: '1880 Classic Steam Express',
      desc: 'قاطرة بخارية تاريخية بمدخنة نحاسية عالية تقفل أول قطعة سكة تلقائياً وتمنحك حركتين إضافيتين',
      descEn: 'Historic steam locomotive with brass chimney that auto-locks 1 track tile and grants +2 moves',
      price: 600,
      silhouette: 'steam',
      hullColor: '#27272A',
      armorColor: '#991B1B',
      trimColor: '#F59E0B',
      coreColor: '#FBBF24',
      beamColor: 'rgba(251, 191, 36, 0.35)',
      extraMoves: 2,
      extraTimeSec: 8,
      coinBonusPct: 15,
      autoLockCount: 1,
      autoFreezeSec: 0,
      starMagnet: false,
      threeStarMoveGrace: 0,
      speedMult: 1.05,
      perkBadge: '🔒 قفل قطعة سكة تلقائياً + \u20662\u2069 حركتان + \u20668\u2069 ثوانٍ + \u206615%\u2069 ذهب',
      perkBadgeEn: '🔒 Auto-Locks 1 Tile + 2 Extra Moves + 8s Time + 15% Gold'
    },
    {
      id: 'orient_express',
      name: 'قطار القصر الملكي الفاخر',
      nameEn: 'Royal Palace Luxury Express',
      desc: 'قطار القصر الملكي الفاخر: يضاعف أرباح الذهب (\u2066+35%\u2069) ويقفل قطعة سكة ويسهّل تحقيق الـ 3 نجوم!',
      descEn: 'Royal Palace luxury express: +35% bonus gold, auto-locks 1 tile, and eases 3-Star move requirements!',
      price: 1400,
      silhouette: 'steam',
      hullColor: '#1E3A8A',
      armorColor: '#172554',
      trimColor: '#FACC15',
      coreColor: '#38BDF8',
      beamColor: 'rgba(250, 204, 21, 0.38)',
      extraMoves: 2,
      extraTimeSec: 10,
      coinBonusPct: 35,
      autoLockCount: 1,
      autoFreezeSec: 0,
      starMagnet: false,
      threeStarMoveGrace: 2,
      speedMult: 1.08,
      perkBadge: '🪙 \u2066+35%\u2069 ذهب + قفل قطعة + تسامح \u2066+2\u2069 حركة للـ 3 نجوم',
      perkBadgeEn: '🪙 +35% Gold + Auto-Locks 1 Tile + +2 Move Grace for 3⭐'
    },
    {
      id: 'spring',
      name: 'قاطرة العاصفة الخضراء',
      nameEn: 'Emerald Storm Interceptor',
      desc: 'قاطرة تكتيكية زمردية تجمد عداد العاصفة 12 ثانية تلقائياً عند بدء المهمة وتقفل قطعة سكة!',
      descEn: 'Emerald storm interceptor that auto-freezes the storm timer for 12s at level start and locks 1 tile!',
      price: 2400,
      silhouette: 'armored',
      hullColor: '#10B981',
      armorColor: '#065F46',
      trimColor: '#A7F3D0',
      coreColor: '#34D399',
      beamColor: 'rgba(52, 211, 153, 0.35)',
      extraMoves: 2,
      extraTimeSec: 15,
      coinBonusPct: 20,
      autoLockCount: 1,
      autoFreezeSec: 12,
      starMagnet: false,
      threeStarMoveGrace: 1,
      speedMult: 1.12,
      perkBadge: '❄️ تجميد تلقائي \u206612\u2069 ثانية + \u206615\u2069 ثانية إضافية + قفل قطعة',
      perkBadgeEn: '❄️ 12s Auto-Freeze + 15s Storm Time + Auto-Locks 1 Tile'
    },
    {
      id: 'tgv_france',
      name: 'قطار السهم الأزرق الفائق',
      nameEn: 'Azure Arrow Duplex High-Speed',
      desc: 'قطار السهم الأزرق المزدوج فائق السرعة يقفل قطعتي سكة تلقائياً (أحجيات منتصف المسار) مع \u2066+3\u2069 حركات!',
      descEn: 'Azure Arrow duplex high-speed train that auto-locks 2 mid-route junction tiles with +3 moves and 5s freeze!',
      price: 3800,
      silhouette: 'bullet',
      hullColor: '#2563EB',
      armorColor: '#1E293B',
      trimColor: '#F97316',
      coreColor: '#38BDF8',
      beamColor: 'rgba(56, 189, 248, 0.42)',
      extraMoves: 3,
      extraTimeSec: 15,
      coinBonusPct: 25,
      autoLockCount: 2,
      autoFreezeSec: 5,
      starMagnet: false,
      threeStarMoveGrace: 1,
      speedMult: 1.22,
      perkBadge: '🚄 قفل قطعتي سكة تلقائياً + \u20663\u2069 حركات + تجميد \u20665\u2069 ثوانٍ',
      perkBadgeEn: '🚄 Auto-Locks 2 Tiles + 3 Extra Moves + 5s Auto-Freeze'
    },
    {
      id: 'bullet_shinkansen',
      name: 'قطار الصقر الفضي النفاث',
      nameEn: 'Silver Falcon Bullet Express',
      desc: 'تحفة قطارات الرصاصة الفضية النفاثة: يقفل قطعتي سكة تلقائياً + تجميد \u206610\u2069 ثوانٍ + سرعة فائقة!',
      descEn: 'Silver Falcon aerodynamic bullet express: auto-locks 2 track tiles + 10s auto-freeze + +2 move grace for 3⭐!',
      price: 5500,
      silhouette: 'bullet',
      hullColor: '#F8FAFC',
      armorColor: '#0284C7',
      trimColor: '#38BDF8',
      coreColor: '#06B6D4',
      beamColor: 'rgba(6, 182, 212, 0.45)',
      extraMoves: 3,
      extraTimeSec: 18,
      coinBonusPct: 30,
      autoLockCount: 2,
      autoFreezeSec: 10,
      starMagnet: false,
      threeStarMoveGrace: 2,
      speedMult: 1.30,
      perkBadge: '🔒 قفل قطعتين + تجميد \u206610\u2069 ثوانٍ + \u20663\u2069 حركات + \u206630%\u2069 ذهب',
      perkBadgeEn: '🔒 Auto-Locks 2 Tiles + 10s Freeze + 3 Moves + 30% Gold'
    },
    {
      id: 'haramain_express',
      name: 'قطار الواحة الزمردي السريع',
      nameEn: 'Emerald Oasis High-Speed Express',
      desc: 'قطار الواحة الزمردي الأخضر والأبيض الفائق: يقفل قطعتين + مغناطيس النجوم عن بُعد + \u20664\u2069 حركات إضافية!',
      descEn: 'Emerald Oasis high-speed express: auto-locks 2 tiles + remote Star Magnet + 4 extra moves + 10s freeze!',
      price: 7500,
      silhouette: 'bullet',
      hullColor: '#059669',
      armorColor: '#F8FAFC',
      trimColor: '#FACC15',
      coreColor: '#34D399',
      beamColor: 'rgba(52, 211, 153, 0.45)',
      extraMoves: 4,
      extraTimeSec: 20,
      coinBonusPct: 35,
      autoLockCount: 2,
      autoFreezeSec: 10,
      starMagnet: true,
      threeStarMoveGrace: 2,
      speedMult: 1.35,
      perkBadge: '🌿 قفل قطعتين + مغناطيس النجوم + \u20664\u2069 حركات + \u206635%\u2069 ذهب',
      perkBadgeEn: '🌿 Auto-Locks 2 Tiles + Star Magnet + 4 Moves + 35% Gold'
    },
    {
      id: 'maglev_600',
      name: 'قطار الماغليف المغناطيسي 600',
      nameEn: 'Maglev 600 km/h Levitation Train',
      desc: 'قطار الرفع المغناطيسي الفائق: يقفل 3 قطع سكة تلقائياً + مغناطيس النجوم + تجميد 12 ثانية!',
      descEn: 'Magnetic levitation hyper-train: auto-locks 3 track tiles + Star Magnet + 12s auto-freeze!',
      price: 10000,
      silhouette: 'bullet',
      hullColor: '#7C3AED',
      armorColor: '#0F172A',
      trimColor: '#22D3EE',
      coreColor: '#38BDF8',
      beamColor: 'rgba(34, 211, 238, 0.48)',
      extraMoves: 4,
      extraTimeSec: 25,
      coinBonusPct: 45,
      autoLockCount: 3,
      autoFreezeSec: 12,
      starMagnet: true,
      threeStarMoveGrace: 3,
      speedMult: 1.45,
      perkBadge: '🧲 قفل 3 قطع تلقائياً + مغناطيس النجوم + تجميد \u206612\u2069 ثانية',
      perkBadgeEn: '🧲 Auto-Locks 3 Tiles + Star Magnet + 12s Auto-Freeze'
    },
    {
      id: 'gold_vip',
      name: 'قاطرة البلازما الإمبراطورية VIP',
      nameEn: 'Apex Gold VIP Plasma Locomotive',
      desc: 'النسخة القصوى المطلية بالذهب المصهور: تقفل 3 قطع سكة تلقائياً + مغناطيس النجوم + تجميد \u206616\u2069 ثانية + \u206660%\u2069 ذهب!',
      descEn: 'Ultimate molten-gold edition: auto-locks 3 track tiles + Star Magnet + 16s freeze + 60% bonus gold!',
      price: 14000,
      vipIncluded: true,
      silhouette: 'bullet',
      hullColor: '#FACC15',
      armorColor: '#854D0E',
      trimColor: '#FFFBEB',
      coreColor: '#38BDF8',
      beamColor: 'rgba(250, 204, 21, 0.5)',
      extraMoves: 5,
      extraTimeSec: 30,
      coinBonusPct: 60,
      autoLockCount: 3,
      autoFreezeSec: 16,
      starMagnet: true,
      threeStarMoveGrace: 3,
      speedMult: 1.55,
      perkBadge: '👑 قفل 3 قطع تلقائياً + مغناطيس النجوم + تجميد \u206616\u2069\u00A0ث + \u206660%\u2069 ذهب',
      perkBadgeEn: '👑 Auto-Locks 3 Tiles + Star Magnet + 16s Freeze + 60% Gold'
    }
  ];

  // ==========================================================================
  // 1. MODAL / 3D / AUDIO LIFECYCLE, LIVE STORE PRICING & ADMOB CONTROLLER
  // ==========================================================================
  const FULLSCREEN_PAUSE_MODAL_IDS = ['modal-shop', 'modal-achievements', 'modal-daily-login', 'modal-privacy'];
  const BACKDROP_CLOSABLE_MODAL_IDS = [
    'modal-shop',
    'modal-achievements',
    'modal-daily-login',
    'modal-privacy',
    'modal-settings',
    'modal-language',
    'modal-exit-confirm',
    'modal-hint',
    'modal-daily-challenge-briefing',
    'modal-station-hub'
  ];
  let isNativeAdActive = false;
  let shopPreviewUiTimer = null;
  let levelStartTimestampMs = 0;

  // V12.5.0: Non-intrusive Firebase Analytics Gameplay Funnel helper (zero player UI interruption, skips CI/auto-playtest)
  function trackAnalyticsEvent(eventName, payload) {
    try {
      if (!eventName || window.__HEADLESS_CI_TEST === true) return;
      if (typeof isAutoPlaytestRunning !== 'undefined' && isAutoPlaytestRunning) return;
      if (window.AndroidFirebase && typeof window.AndroidFirebase.logEvent === 'function') {
        const safePayload = (payload && typeof payload === 'object') ? payload : {};
        window.AndroidFirebase.logEvent(String(eventName), JSON.stringify(safePayload));
      }
    } catch (_) {}
  }

  function ltr(val) {
    return `\u2066${String(val)}\u2069`;
  }

  function syncNativeAdMobClass() {
    const hasNative = Boolean(typeof window !== 'undefined' && window.AndroidAdMob);
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.classList.toggle('has-native-admob', hasNative);
    }
    return hasNative;
  }

  syncNativeAdMobClass();

  window.__shouldKeepEngine3DPaused = function () {
    if (isNativeAdActive) return true;
    const simEl = document.getElementById('modal-ad-simulator');
    if (simEl && !simEl.hidden) return true;
    return FULLSCREEN_PAUSE_MODAL_IDS.some(id => {
      const el = document.getElementById(id);
      return Boolean(el && !el.hidden);
    });
  };

  function pauseEngine3DForOverlay() {
    if (window.TrainEngine3D && typeof window.TrainEngine3D.pauseRendering === 'function') {
      window.TrainEngine3D.pauseRendering();
    }
  }

  function syncEngine3DPauseState() {
    if (window.__shouldKeepEngine3DPaused()) {
      pauseEngine3DForOverlay();
    } else if (
      window.TrainEngine3D &&
      window.TrainEngine3D.isPaused &&
      typeof window.TrainEngine3D.resumeRendering === 'function'
    ) {
      window.TrainEngine3D.resumeRendering();
    }
  }

  function stopShopLocomotivePreviewUi() {
    if (shopPreviewUiTimer) {
      clearTimeout(shopPreviewUiTimer);
      shopPreviewUiTimer = null;
    }
    document.querySelectorAll('.shop-whistle-btn.is-previewing').forEach(b => b.classList.remove('is-previewing'));
    if (window.GameAudio && typeof window.GameAudio.stopLocomotivePreview === 'function') {
      window.GameAudio.stopLocomotivePreview();
    }
  }

  function closeModalById(modalId) {
    if (!modalId) return false;
    if (modalId === 'modal-shop') {
      stopShopLocomotivePreviewUi();
    }
    if (modalId === 'modal-station-hub') {
      const shellEl = document.getElementById('app-shell');
      if (shellEl) shellEl.classList.remove('hub-3d-open');
      if (window.TrainEngine3D && window.TrainEngine3D.enabled && typeof window.TrainEngine3D.exitStationHub3D === 'function') {
        const activeSkin = TRAIN_SKINS.find(s => s.id === (gameState && gameState.equippedSkin)) || TRAIN_SKINS[0];
        window.TrainEngine3D.exitStationHub3D(activeSkin);
      }
    }
    const el = document.getElementById(modalId);
    if (!el) {
      syncEngine3DPauseState();
      return false;
    }
    const wasOpen = !el.hidden;
    el.hidden = true;
    syncEngine3DPauseState();
    return wasOpen;
  }

  window.__storePrices = window.__storePrices || {};

  function mergeStorePrices(raw) {
    let obj = raw;
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) return window.__storePrices;
      try {
        obj = JSON.parse(trimmed);
      } catch (_) {
        return window.__storePrices;
      }
    }
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      Object.keys(obj).forEach(k => {
        if (typeof obj[k] === 'string' && obj[k].trim()) {
          window.__storePrices[k] = obj[k].trim();
        }
      });
    }
    return window.__storePrices;
  }

  function readNativeStorePrices() {
    try {
      if (window.AndroidIAP && typeof window.AndroidIAP.getProductPricesJson === 'function') {
        const raw = window.AndroidIAP.getProductPricesJson();
        if (raw) mergeStorePrices(raw);
      }
    } catch (_) {}
    return window.__storePrices;
  }

  function formatPriceIsolate(val) {
    const s = String(val || '').trim();
    return /[\u0600-\u06FF]/.test(s) ? `\u2067${s}\u2069` : `\u2066${s}\u2069`;
  }

  function formatLabelWithLivePrice(baseLabel, livePrice) {
    const cleanBase = String(baseLabel || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    return `${cleanBase} (${formatPriceIsolate(livePrice)})`;
  }

  function applyLiveStorePricesToShopLabels() {
    const p = window.__storePrices || {};
    const vipPrice = p.vip_no_ads_pack || '';
    const starterPrice = p.starter_conductor_pack || p.coins_pack_small || '';
    const smallPrice = p.coins_pack_small || '';
    const megaPrice = p.coins_pack_mega || '';

    const vipBtn = document.getElementById('btn-buy-vip-pack');
    const vipLabel = document.getElementById('vip-buy-label');
    if (vipLabel) {
      if (typeof gameState !== 'undefined' && gameState && gameState.isVip) {
        if (vipBtn) vipBtn.disabled = true;
        vipLabel.textContent = (typeof t === 'function') ? t('vipActiveLabel') : vipLabel.textContent;
      } else {
        if (vipBtn) vipBtn.disabled = false;
        const baseVip = (typeof t === 'function') ? t('vipBuyLabel') : vipLabel.textContent;
        vipLabel.textContent = vipPrice ? formatLabelWithLivePrice(baseVip, vipPrice) : baseVip;
      }
    }

    const stLabel = document.getElementById('starter-buy-label');
    if (stLabel) {
      const baseSt = (typeof t === 'function') ? t('starterBuyLabel') : stLabel.textContent;
      stLabel.textContent = starterPrice ? formatLabelWithLivePrice(baseSt, starterPrice) : baseSt;
    }

    const smallLabel = document.getElementById('btn-buy-coins-small-label');
    if (smallLabel) {
      const baseSmall = (typeof t === 'function') ? t('coinsSmallPrice') : smallLabel.textContent;
      smallLabel.textContent = smallPrice ? formatPriceIsolate(smallPrice) : baseSmall;
    }

    const megaLabel = document.getElementById('btn-buy-coins-mega-label');
    if (megaLabel) {
      const baseMega = (typeof t === 'function') ? t('coinsMegaPrice') : megaLabel.textContent;
      megaLabel.textContent = megaPrice ? formatPriceIsolate(megaPrice) : baseMega;
    }
  }

  let nativePlayBillingAvailable = true;

  function isRealMoneyIapAllowedInUi() {
    if (typeof window !== 'undefined' && window.AndroidIAP && typeof window.AndroidIAP.isPlayBillingAvailable === 'function') {
      try {
        if (window.AndroidIAP.isPlayBillingAvailable() === false) {
          nativePlayBillingAvailable = false;
          return false;
        }
      } catch (_) {}
    }
    return nativePlayBillingAvailable !== false;
  }

  function syncStorefrontIapVisibility() {
    const allowed = isRealMoneyIapAllowedInUi();
    const vipCard = document.getElementById('shop-vip-card');
    const starterCard = document.getElementById('shop-starter-card');
    const coinsSmallRow = document.getElementById('shop-coins-small-row');
    const coinsMegaRow = document.getElementById('shop-coins-mega-row');
    const bannerVipBtn = document.getElementById('btn-banner-vip');

    if (vipCard) {
      vipCard.hidden = !allowed;
      vipCard.style.display = allowed ? '' : 'none';
    }
    if (starterCard) {
      const claimed = Boolean(typeof gameState !== 'undefined' && gameState && gameState.starterPackClaimed);
      const showStarter = allowed && !claimed;
      starterCard.hidden = !showStarter;
      starterCard.style.display = showStarter ? '' : 'none';
    }
    if (coinsSmallRow) {
      coinsSmallRow.hidden = !allowed;
      coinsSmallRow.style.display = allowed ? '' : 'none';
    }
    if (coinsMegaRow) {
      coinsMegaRow.hidden = !allowed;
      coinsMegaRow.style.display = allowed ? '' : 'none';
    }
    if (bannerVipBtn) {
      bannerVipBtn.hidden = !allowed;
      bannerVipBtn.style.display = allowed ? '' : 'none';
    }
  }

  window.__onPlayBillingAvailabilityChanged = function (isAvailable) {
    nativePlayBillingAvailable = Boolean(isAvailable);
    syncStorefrontIapVisibility();
  };

  window.__onStorePricesUpdated = function (pricesData) {
    mergeStorePrices(pricesData);
    applyLiveStorePricesToShopLabels();
  };

  const INTERSTITIAL_WINS_STORAGE_KEY = 'dream_express_interstitial_wins';

  class AdMobController {
    constructor() {
      let savedWins = 0;
      try {
        savedWins = Math.max(0, Math.min(10, parseInt(localStorage.getItem(INTERSTITIAL_WINS_STORAGE_KEY) || '0', 10) || 0));
      } catch (_) {}
      this.winsSinceLastInterstitial = savedWins;
      this.lastInterstitialTime = 0;
      this.rewardedWatchedInCurrentLevel = false;
      this.simTimerId = null;
    }

    _persistInterstitialWins() {
      try {
        localStorage.setItem(INTERSTITIAL_WINS_STORAGE_KEY, String(Math.max(0, this.winsSinceLastInterstitial | 0)));
      } catch (_) {}
    }

    resetLevelAdTracker() {
      this.rewardedWatchedInCurrentLevel = false;
    }

    updateBannerVisibility(isVip) {
      const hasNative = syncNativeAdMobClass();
      const hideBanner = Boolean(isVip || IS_OWNER_TEST_BUILD || hasNative);
      try {
        if (typeof document !== 'undefined' && document.body) {
          document.body.classList.toggle('is-owner-build', Boolean(IS_OWNER_TEST_BUILD));
          document.body.classList.toggle('is-vip-active', Boolean(isVip));
        }
      } catch (_) {}
      const slot = document.getElementById('admob-banner-slot');
      if (slot) {
        slot.hidden = hideBanner;
        slot.style.display = hideBanner ? 'none' : 'flex';
      }
      const isOffline = (typeof navigator !== 'undefined' && navigator.onLine === false);
      const bannerText = document.getElementById('admob-banner-text');
      const bannerCta = document.getElementById('btn-banner-vip');
      if (bannerText) {
        if (isOffline && typeof t === 'function') {
          bannerText.textContent = t('adOfflineBanner');
        } else if (typeof t === 'function') {
          bannerText.textContent = t('adBannerCopy');
        }
      }
      if (bannerCta && typeof t === 'function') {
        bannerCta.textContent = t('adBannerCta');
      }
      if (bannerCta) {
        const allowIap = isRealMoneyIapAllowedInUi();
        bannerCta.hidden = !allowIap;
        bannerCta.style.display = allowIap ? '' : 'none';
      }
      if (window.AndroidAdMob && typeof window.AndroidAdMob.setBannerVisible === 'function') {
        try {
          window.AndroidAdMob.setBannerVisible(!isVip && !IS_OWNER_TEST_BUILD && !isOffline);
        } catch (_) {}
      }
    }

    showRewardedAd(placementName, onRewardEarned, onDismissed) {
      // VIP Pass active: immediately bypass all skill/reward ads and grant the reward!
      if (typeof gameState !== 'undefined' && gameState && gameState.isVip) {
        this.rewardedWatchedInCurrentLevel = true;
        if (window.GameAudio) window.GameAudio.playCoinChime();
        if (typeof onRewardEarned === 'function') onRewardEarned();
        return;
      }

      pauseEngine3DForOverlay();
      if (window.GameAudio && typeof window.GameAudio.pauseForAd === 'function') {
        window.GameAudio.pauseForAd();
      }
      if (window.GameAudio && typeof window.GameAudio.syncNativeAdAudio === 'function') {
        window.GameAudio.syncNativeAdAudio();
      }
      const isOffline = (typeof navigator !== 'undefined' && navigator.onLine === false);
      if (!isOffline && !IS_OWNER_TEST_BUILD && window.AndroidAdMob && typeof window.AndroidAdMob.showRewardedAd === 'function') {
        window.__onAdMobRewardCallback = () => {
          isNativeAdActive = false;
          window.__onAdMobRewardCallback = null;
          window.__onAdMobDismissCallback = null;
          this.rewardedWatchedInCurrentLevel = true;
          trackAnalyticsEvent('ad_rewarded_completed', {
            placement: String(placementName || 'unknown').slice(0, 60),
            level_id: (typeof currentLevel !== 'undefined' && currentLevel) ? currentLevel.id : 0,
            source: 'admob_native'
          });
          if (window.GameAudio && typeof window.GameAudio.resumeAfterAd === 'function') {
            window.GameAudio.resumeAfterAd();
          }
          syncEngine3DPauseState();
          if (typeof onRewardEarned === 'function') onRewardEarned();
        };
        window.__onAdMobDismissCallback = () => {
          isNativeAdActive = false;
          window.__onAdMobRewardCallback = null;
          window.__onAdMobDismissCallback = null;
          if (window.GameAudio && typeof window.GameAudio.resumeAfterAd === 'function') {
            window.GameAudio.resumeAfterAd();
          }
          syncEngine3DPauseState();
          if (typeof showToast === 'function' && typeof t === 'function') {
            showToast(t('toastAdDismissedEarly'));
          }
          if (typeof onDismissed === 'function') onDismissed();
        };
        try {
          isNativeAdActive = true;
          const shown = window.AndroidAdMob.showRewardedAd(placementName);
          if (shown !== false) {
            return;
          }
        } catch (_) {}
        isNativeAdActive = false;
        window.__onAdMobRewardCallback = null;
        window.__onAdMobDismissCallback = null;
      }

      if (isOffline && typeof gameState !== 'undefined' && gameState) {
        const todayStr = (typeof getTodayDateString === 'function') ? getTodayDateString() : '';
        if (gameState.offlineReserveDate !== todayStr) {
          gameState.offlineReserveDate = todayStr;
          gameState.offlineDailyReservesUsed = 0;
        }
        gameState.offlineDailyReservesUsed = Math.min(3, (gameState.offlineDailyReservesUsed || 0) + 1);
        if (typeof saveState === 'function') saveState();
      }

      const badgeText = (typeof t === 'function')
        ? (isOffline ? t('adSimOfflineBadge') : t('adSimReserveBadge'))
        : '⚡ Tactical Reactor Calibration';
      const descText = (typeof t === 'function')
        ? (isOffline ? t('adSimOfflineDesc') : t('adSimReserveDesc'))
        : 'Calibrating tactical backup reactor (3s)...';

      this.openSimulatorModal({
        badge: badgeText,
        title: placementName,
        desc: descText,
        durationSec: 3,
        canCancel: true,
        onComplete: () => {
          this.rewardedWatchedInCurrentLevel = true;
          trackAnalyticsEvent('ad_rewarded_completed', {
            placement: String(placementName || 'unknown').slice(0, 60),
            level_id: (typeof currentLevel !== 'undefined' && currentLevel) ? currentLevel.id : 0,
            source: 'offline_reserve'
          });
          if (window.GameAudio && typeof window.GameAudio.resumeAfterAd === 'function') {
            window.GameAudio.resumeAfterAd();
          }
          syncEngine3DPauseState();
          if (typeof onRewardEarned === 'function') onRewardEarned();
        },
        onCancel: () => {
          if (window.GameAudio && typeof window.GameAudio.resumeAfterAd === 'function') {
            window.GameAudio.resumeAfterAd();
          }
          syncEngine3DPauseState();
          if (typeof showToast === 'function' && typeof t === 'function') {
            showToast(t('toastAdDismissedEarly'));
          }
          if (typeof onDismissed === 'function') onDismissed();
        }
      });
    }

    maybeShowInterstitial(completedLevelId, isVip, onContinue) {
      this.winsSinceLastInterstitial += 1;
      this._persistInterstitialWins();

      if (isVip || IS_OWNER_TEST_BUILD || this.rewardedWatchedInCurrentLevel) {
        trackAnalyticsEvent('ad_interstitial_skipped', {
          level_id: completedLevelId,
          reason: isVip ? 'vip' : (IS_OWNER_TEST_BUILD ? 'owner_build' : 'rewarded_in_level')
        });
        onContinue();
        return;
      }

      const now = Date.now();
      const cooldownOk = (now - this.lastInterstitialTime) >= 60000 || this.lastInterstitialTime === 0;
      const shouldTrigger = completedLevelId >= 4 && this.winsSinceLastInterstitial >= 3 && cooldownOk;

      if (!shouldTrigger) {
        trackAnalyticsEvent('ad_interstitial_skipped', {
          level_id: completedLevelId,
          reason: completedLevelId < 4 ? 'early_level' : (!cooldownOk ? 'cooldown' : 'cadence_wait')
        });
        onContinue();
        return;
      }

      const prevWins = this.winsSinceLastInterstitial;
      this.winsSinceLastInterstitial = 0;
      this._persistInterstitialWins();
      this.lastInterstitialTime = now;

      let settled = false;
      let adConfirmedShown = false;
      let watchdogTimer = null;
      const finishOnce = (didShowAd = true) => {
        if (settled) return;
        settled = true;
        if (didShowAd || adConfirmedShown) {
          trackAnalyticsEvent('ad_interstitial_shown', {
            level_id: completedLevelId,
            confirmed: adConfirmedShown ? 1 : 0
          });
        } else {
          const isOfflineNow = (typeof navigator !== 'undefined' && navigator.onLine === false);
          trackAnalyticsEvent('ad_interstitial_skipped', {
            level_id: completedLevelId,
            reason: isOfflineNow ? 'offline' : (!window.AndroidAdMob ? 'no_bridge' : 'failed_to_show')
          });
        }
        if (!didShowAd && !adConfirmedShown) {
          this.winsSinceLastInterstitial = prevWins;
          this._persistInterstitialWins();
          this.lastInterstitialTime = 0;
        }
        isNativeAdActive = false;
        if (watchdogTimer !== null) {
          clearTimeout(watchdogTimer);
          watchdogTimer = null;
        }
        window.__onAdMobInterstitialShown = null;
        window.__onAdMobInterstitialClosed = null;
        if (window.GameAudio && typeof window.GameAudio.resumeAfterAd === 'function') {
          window.GameAudio.resumeAfterAd();
        }
        syncEngine3DPauseState();
        if (typeof onContinue === 'function') {
          onContinue();
        }
      };

      const isOffline = (typeof navigator !== 'undefined' && navigator.onLine === false);
      if (isOffline || !window.AndroidAdMob || typeof window.AndroidAdMob.showInterstitialAd !== 'function') {
        finishOnce(false);
        return;
      }

      pauseEngine3DForOverlay();
      if (window.GameAudio && typeof window.GameAudio.pauseForAd === 'function') {
        window.GameAudio.pauseForAd();
      }
      if (window.GameAudio && typeof window.GameAudio.syncNativeAdAudio === 'function') {
        window.GameAudio.syncNativeAdAudio();
      }

      isNativeAdActive = true;
      window.__onAdMobInterstitialShown = () => {
        adConfirmedShown = true;
        if (watchdogTimer !== null) {
          clearTimeout(watchdogTimer);
          // Once native AdActivity is confirmed open on screen, do NOT fire premature 2.5s resume!
          // Keep only a 120s emergency safety cap so normal 5s-30s video ads finish cleanly.
          watchdogTimer = setTimeout(() => finishOnce(true), 120000);
        }
      };
      window.__onAdMobInterstitialClosed = () => finishOnce(true);
      // Launch-only 2,500 ms watchdog in case AdActivity fails to open due to Private DNS / ad-blocker
      watchdogTimer = setTimeout(() => {
        if (!adConfirmedShown && window.__isNativeAppPaused !== true) {
          finishOnce(false);
        }
      }, 2500);

      try {
        const shown = window.AndroidAdMob.showInterstitialAd();
        if (shown === false) {
          finishOnce(false);
        }
      } catch (_) {
        finishOnce(false);
      }
    }

    openSimulatorModal({ badge, title, desc, durationSec, canCancel, onComplete, onCancel }) {
      const modal = document.getElementById('modal-ad-simulator');
      const badgeEl = document.getElementById('ad-sim-type-badge');
      const timerEl = document.getElementById('ad-sim-timer');
      const titleEl = document.getElementById('ad-sim-title');
      const descEl = document.getElementById('ad-sim-desc');
      const progEl = document.getElementById('ad-sim-progress');
      const claimBtn = document.getElementById('btn-ad-sim-claim');
      const cancelBtn = document.getElementById('btn-ad-sim-cancel');

      if (!modal) {
        onComplete();
        return;
      }

      if (this.simTimerId) clearInterval(this.simTimerId);

      badgeEl.textContent = badge || ((typeof t === 'function') ? t('adSimReserveBadge') : '');
      titleEl.textContent = title || ((typeof t === 'function') ? t('gameTitle') : '');
      descEl.textContent = desc || ((typeof t === 'function') ? t('adSimReserveDesc') : '');
      progEl.style.width = '0%';
      claimBtn.disabled = true;
      const waitTxt = (typeof t === 'function') ? t('adSimWaitBtn') : '⏳ Calibrating Reactor...';
      claimBtn.innerHTML = `<span>${waitTxt}</span>`;
      if (cancelBtn) {
        if (typeof t === 'function') cancelBtn.textContent = t('adSimCancelBtn');
        cancelBtn.style.display = canCancel ? 'inline-flex' : 'none';
      }
      const initSec = Math.max(1, Math.ceil(Number(durationSec) || 3));
      if (timerEl) {
        timerEl.textContent = (typeof tf === 'function') ? tf('adSimSecFmt', { n: initSec }) : `${initSec}s...`;
      }
      modal.hidden = false;
      pauseEngine3DForOverlay();

      const totalMs = durationSec * 1000;
      const startMs = Date.now();

      this.simTimerId = setInterval(() => {
        const elapsed = Date.now() - startMs;
        const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
        const remSec = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
        progEl.style.width = pct + '%';
        if (remSec > 0) {
          timerEl.textContent = (typeof tf === 'function') ? tf('adSimSecFmt', { n: remSec }) : `${remSec}s...`;
        } else {
          timerEl.textContent = (typeof t === 'function') ? t('adSimDone') : 'Complete! ✅';
        }

        if (elapsed >= totalMs) {
          clearInterval(this.simTimerId);
          this.simTimerId = null;
          claimBtn.disabled = false;
          const claimTxt = (typeof t === 'function') ? t('adSimClaimBtn') : '🎁 Claim Reward';
          claimBtn.innerHTML = `<span>${claimTxt}</span>`;
          if (window.GameAudio) window.GameAudio.playCoinChime();
        }
      }, 80);

      claimBtn.onclick = () => {
        if (claimBtn.disabled) return;
        if (this.simTimerId) clearInterval(this.simTimerId);
        modal.hidden = true;
        syncEngine3DPauseState();
        onComplete();
      };

      cancelBtn.onclick = () => {
        if (this.simTimerId) clearInterval(this.simTimerId);
        modal.hidden = true;
        syncEngine3DPauseState();
        if (onCancel) onCancel();
      };
    }
  }

  window.AdMobBridge = new AdMobController();

  // ==========================================================================
  // 2. ART & PORTRAIT RESOLVER (With Built-in Fallbacks for Sector 4 & 5)
  // ==========================================================================
  const BUILTIN_PORTRAITS = {
    tariq: (window.GameArt && window.GameArt.portraits && window.GameArt.portraits.tariq) || '',
    layla: (window.GameArt && window.GameArt.portraits && window.GameArt.portraits.layla) || '',
    saffar_armored: (window.GameArt && window.GameArt.portraits && window.GameArt.portraits.saffar) || ''
  };

  const BUILTIN_STATIONS = {
    4: `<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="st4Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E1B4B"/>
          <stop offset="60%" stop-color="#581C87"/>
          <stop offset="100%" stop-color="#9333EA"/>
        </linearGradient>
      </defs>
      <rect width="800" height="320" fill="url(#st4Sky)"/>
      <polygon points="0,320 0,210 140,130 290,230 460,110 640,220 800,140 800,320" fill="#3B0764"/>
      <!-- Glowing Giant Quartz Crystals -->
      <polygon points="180,260 205,120 235,260" fill="#38BDF8" opacity="0.85"/>
      <polygon points="490,270 525,95 565,270" fill="#C084FC" opacity="0.9"/>
      <polygon points="670,265 695,140 725,265" fill="#FACC15" opacity="0.85"/>
      <rect x="0" y="265" width="800" height="16" fill="#1E293B" stroke="#38BDF8" stroke-width="3"/>
    </svg>`,
    5: `<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="st5Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#180909"/>
          <stop offset="55%" stop-color="#7F1D1D"/>
          <stop offset="100%" stop-color="#EA580C"/>
        </linearGradient>
      </defs>
      <rect width="800" height="320" fill="url(#st5Sky)"/>
      <!-- Volcano Cone & Lava Core -->
      <polygon points="160,320 340,70 460,70 640,320" fill="#1C1917" stroke="#EF4444" stroke-width="3"/>
      <path d="M350 70 Q400 130 380 280" fill="none" stroke="#FACC15" stroke-width="14" stroke-linecap="round"/>
      <rect x="0" y="275" width="800" height="45" fill="#DC2626"/>
      <rect x="0" y="255" width="800" height="14" fill="#1E293B" stroke="#FACC15" stroke-width="3"/>
    </svg>`,
    6: `<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="320" fill="#082F49"/>
      <polygon points="0,320 120,90 260,320" fill="#0284C7" opacity="0.7"/>
      <polygon points="220,320 400,55 580,320" fill="#38BDF8" opacity="0.8"/>
      <polygon points="500,320 680,85 800,320" fill="#0369A1" opacity="0.75"/>
      <rect x="0" y="265" width="800" height="18" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3"/>
    </svg>`,
    7: `<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="320" fill="#064E3B"/>
      <circle cx="180" cy="150" r="70" fill="#10B981" opacity="0.6"/>
      <circle cx="420" cy="120" r="85" fill="#34D399" opacity="0.65"/>
      <circle cx="650" cy="145" r="75" fill="#059669" opacity="0.6"/>
      <rect x="0" y="265" width="800" height="18" fill="#1E293B" stroke="#34D399" stroke-width="3"/>
    </svg>`,
    8: `<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="320" fill="#2A1205"/>
      <polygon points="0,320 0,110 220,110 280,320" fill="#9A3412"/>
      <polygon points="520,320 580,100 800,100 800,320" fill="#7C2D12"/>
      <rect x="0" y="185" width="800" height="14" fill="#0F172A" stroke="#38BDF8" stroke-width="3"/>
    </svg>`,
    9: `<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="320" fill="#090D16"/>
      <rect x="80" y="60" width="90" height="260" fill="#1E1B4B" stroke="#EC4899" stroke-width="3"/>
      <rect x="260" y="35" width="110" height="285" fill="#0F172A" stroke="#38BDF8" stroke-width="3"/>
      <rect x="460" y="50" width="95" height="270" fill="#311042" stroke="#A855F7" stroke-width="3"/>
      <rect x="620" y="75" width="100" height="245" fill="#1E293B" stroke="#38BDF8" stroke-width="3"/>
      <rect x="0" y="260" width="800" height="16" fill="#1E293B" stroke="#F472B6" stroke-width="3"/>
    </svg>`,
    10: `<svg viewBox="0 0 800 320" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="320" fill="#1A0B2E"/>
      <circle cx="400" cy="145" r="92" fill="rgba(250,204,21,0.22)" stroke="#FACC15" stroke-width="4"/>
      <polygon points="400,35 470,265 330,265" fill="#F59E0B" stroke="#FEF08A" stroke-width="3"/>
      <rect x="0" y="265" width="800" height="18" fill="#3B0764" stroke="#FACC15" stroke-width="3"/>
    </svg>`
  };

  const VALID_PORTRAIT_SPEAKERS = new Set(['fouad', 'amal', 'rabie', 'tariq', 'siraj', 'layla', 'burhan', 'saffar']);

  function getCharacterPortraitSVG(speakerId) {
    const rawKey = String(speakerId || 'saffar').toLowerCase().trim();
    const baseKey = VALID_PORTRAIT_SPEAKERS.has(rawKey) ? rawKey : 'saffar';
    let svgKey = baseKey;
    if (svgKey === 'saffar' && gameState) {
      if (gameState.equippedSkin === 'gold_vip') svgKey = 'saffar_gold';
      else if (gameState.equippedSkin === 'brass') svgKey = 'saffar_brass';
      else if (gameState.equippedSkin === 'spring') svgKey = 'saffar_spring';
    }
    let svgMarkup = '';
    if (window.GameArt && window.GameArt.portraits && window.GameArt.portraits[svgKey]) {
      svgMarkup = window.GameArt.portraits[svgKey];
    } else if (window.GameArt && typeof window.GameArt.getPortrait === 'function') {
      svgMarkup = window.GameArt.getPortrait(svgKey);
    } else if (BUILTIN_PORTRAITS[svgKey]) {
      svgMarkup = BUILTIN_PORTRAITS[svgKey];
    } else {
      svgMarkup = BUILTIN_PORTRAITS.saffar_armored;
    }

    return `<div class="v12-character-portrait-wrap" data-speaker="${baseKey}">` +
      `<picture>` +
      `<source srcset="assets/portraits/${baseKey}.webp?v=12.3" type="image/webp" />` +
      `<img class="v12-portrait-img" src="assets/portraits/${baseKey}.png?v=12.3" alt="${baseKey}" decoding="async" onerror="this.parentElement.style.display='none'" />` +
      `</picture>` +
      `<div class="v12-portrait-svg-fallback">${svgMarkup}</div>` +
      `</div>`;
  }

  function getStationSceneSVG(stationId) {
    const SECTOR_ART_MAP = {
      1: 'station1',
      2: 'station9',
      3: 'station3',
      4: 'station6',
      5: 'station8',
      6: 'station2',
      7: 'station3',
      8: 'station4',
      9: 'station5',
      10: 'station10',
      11: 'station11',
      12: 'station12',
      13: 'station13',
      14: 'station14',
      15: 'station15'
    };
    let rawSvg = '';
    if (window.GameArt && window.GameArt.stations) {
      const mappedKey = SECTOR_ART_MAP[stationId] || ('station' + stationId);
      rawSvg = window.GameArt.stations[mappedKey] || window.GameArt.stations['station' + stationId] || window.GameArt.stations[stationId] || '';
    }
    if (!rawSvg) {
      rawSvg = BUILTIN_STATIONS[stationId] || '';
    }
    if (!rawSvg) return '';
    // Namespace SVG gradient IDs per sector card so all 10 banners coexist in DOM without ID collisions
    return rawSvg
      .replace(/id="(st\d+_[^"]+)"/g, `id="$1_s${stationId}"`)
      .replace(/url\(#(st\d+_[^)]+)\)/g, `url(#$1_s${stationId})`);
  }

  // ==========================================================================
  // 3. PERSISTENT GAME STATE (localStorage • Strict Public vs. Owner Test Build)
  // ==========================================================================
  const ownerStarsMap = {};
  if (IS_OWNER_TEST_BUILD) {
    for (let i = 1; i <= TOTAL_LEVELS_COUNT; i++) {
      ownerStarsMap[i] = 3;
    }
  }

  const ALL_SKIN_IDS = TRAIN_SKINS.map(s => s.id);

  const OWNER_MAX_SKIN_LEVELS = {
    crimson: 5,
    classic_steam: 5,
    orient_express: 5,
    spring: 5,
    tgv_france: 5,
    bullet_shinkansen: 5,
    haramain_express: 5,
    maglev_600: 5,
    gold_vip: 5
  };

  function normalizeLangCode(raw) {
    const base = String(raw || '').trim().toLowerCase().split(/[-_]/)[0];
    return SUPPORTED_LANGS.indexOf(base) >= 0 ? base : '';
  }

  function getQueryLangOverride() {
    try {
      if (typeof window === 'undefined' || !window.location) return '';
      const rawQ = window.location.search || (window.location.hash ? window.location.hash.replace(/^#/, '?') : '');
      if (!rawQ) return '';
      return normalizeLangCode(new URLSearchParams(rawQ).get('lang'));
    } catch (_) {
      return '';
    }
  }

  function detectDeviceLocale() {
    try {
      if (typeof navigator === 'undefined' || !navigator) return 'en';
      const list = (Array.isArray(navigator.languages) && navigator.languages.length > 0)
        ? navigator.languages
        : [navigator.language || navigator.userLanguage || 'en'];
      for (let i = 0; i < list.length; i++) {
        const matched = normalizeLangCode(list[i]);
        if (matched) return matched;
      }
    } catch (_) {}
    return 'en';
  }

  function detectInitialLanguage() {
    return getQueryLangOverride() || detectDeviceLocale() || 'en';
  }

  let isFreshInstallSession = false;
  let bootReadyLogged = false;
  let lastTrackedTutStep = 0;

  const defaultState = IS_OWNER_TEST_BUILD
    ? {
        lang: detectInitialLanguage(),
        coins: 500000,
        hints: 99,
        xp: 25000,
        unlockedLevel: 150,
        lastPlayedLevel: 1,
        levelStars: ownerStarsMap,
        ownedSkins: [...ALL_SKIN_IDS],
        skinLevels: Object.assign({}, OWNER_MAX_SKIN_LEVELS),
        equippedSkin: 'crimson',
        claimedAchievements: [],
        claimedStarMilestones: [],
        dualTrainWins: 10,
        maxComboEver: 4,
        lastLoginDate: '',
        loginStreak: 0,
        chestWinProgress: 0,
        lastDailyChallengeDate: '',
        lastShareRewardDate: '',
        winStreak: 0,
        offlineDailyReservesUsed: 0,
        offlineReserveDate: '',
        isVip: true,
        vipPurchased: true,
        introSeen: true,
        seenDialogues: {},
        preferredTrainSpeed: 1,
        hapticsEnabled: true,
        tutorialSeen: false,
        tutorialCompleted: false,
        activeSession: null,
        hubDistricts: { concourse: 3, clockwork: 2, cargo: 2, fountain: 2, radar: 2, reactor: 2 }
      }
    : {
        lang: detectInitialLanguage(),
        coins: 200,
        hints: 3,
        xp: 0,
        unlockedLevel: 1,
        lastPlayedLevel: 1,
        levelStars: {}, // Levels 2–100 locked and unlocked strictly by winning
        ownedSkins: ['crimson'],
        skinLevels: { crimson: 1 },
        equippedSkin: 'crimson',
        claimedAchievements: [],
        claimedStarMilestones: [],
        dualTrainWins: 0,
        maxComboEver: 1,
        lastLoginDate: '',
        loginStreak: 0,
        chestWinProgress: 0,
        lastDailyChallengeDate: '',
        lastShareRewardDate: '',
        winStreak: 0,
        offlineDailyReservesUsed: 0,
        offlineReserveDate: '',
        isVip: false,
        vipPurchased: false,
        introSeen: false,
        seenDialogues: {},
        preferredTrainSpeed: 1,
        hapticsEnabled: true,
        tutorialSeen: false,
        tutorialCompleted: false,
        activeSession: null,
        hubDistricts: { concourse: 1, clockwork: 0, cargo: 0, fountain: 0, radar: 0, reactor: 0 }
      };

  let gameState = loadState();

  function loadState() {
    try {
      let parsed = null;
      const primaryRaw = localStorage.getItem(SAVE_KEY);
      if (primaryRaw) {
        try {
          const cand = JSON.parse(primaryRaw);
          if (cand && typeof cand === 'object' && !Array.isArray(cand)) parsed = cand;
        } catch (_) {
          parsed = null;
        }
      }
      if (!parsed) {
        for (let i = 0; i < LEGACY_SAVE_KEYS.length; i++) {
          const legRaw = localStorage.getItem(LEGACY_SAVE_KEYS[i]);
          if (!legRaw) continue;
          try {
            const cand = JSON.parse(legRaw);
            if (cand && typeof cand === 'object' && !Array.isArray(cand)) {
              parsed = cand;
              break;
            }
          } catch (_) {}
        }
      }
      if (!parsed) {
        isFreshInstallSession = true;
        return JSON.parse(JSON.stringify(defaultState));
      }
      isFreshInstallSession = false;
      const qLang = getQueryLangOverride();
      const fallbackLang = detectDeviceLocale();
      const rawLang = qLang || ((parsed && typeof parsed.lang === 'string') ? parsed.lang.toLowerCase() : fallbackLang);
      const savedLang = normalizeLangCode(rawLang) || fallbackLang;
      const savedSpeed = [1, 2, 3].includes(Number(parsed.preferredTrainSpeed)) ? Number(parsed.preferredTrainSpeed) : 1;
      const savedHaptics = (parsed.hapticsEnabled === undefined) ? true : Boolean(parsed.hapticsEnabled);
      const savedSeenDialogues = (parsed.seenDialogues && typeof parsed.seenDialogues === 'object' && !Array.isArray(parsed.seenDialogues)) ? parsed.seenDialogues : {};
      const savedTutorialDone = Boolean(parsed.tutorialSeen || parsed.tutorialCompleted);
      const savedActiveSession = (parsed.activeSession && typeof parsed.activeSession === 'object' && !Array.isArray(parsed.activeSession)) ? parsed.activeSession : null;
      const rawHub = (parsed.hubDistricts && typeof parsed.hubDistricts === 'object' && !Array.isArray(parsed.hubDistricts)) ? parsed.hubDistricts : {};
      const clampHubLv = (v, minDef = 0) => Math.max(minDef, Math.min(5, Math.floor(Number(v) || 0)));
      const savedHubDistricts = {
        concourse: clampHubLv(rawHub.concourse, 1),
        clockwork: clampHubLv(rawHub.clockwork, 0),
        cargo:     clampHubLv(rawHub.cargo, 0),
        fountain:  clampHubLv(rawHub.fountain, 0),
        radar:     clampHubLv(rawHub.radar, 0),
        reactor:   clampHubLv(rawHub.reactor, 0)
      };
      if (IS_OWNER_TEST_BUILD) {
        return Object.assign({}, JSON.parse(JSON.stringify(defaultState)), parsed, {
          lang: savedLang,
          coins: Math.max(500000, Number(parsed.coins) || 500000),
          hints: Math.max(99, Number(parsed.hints) || 99),
          unlockedLevel: 150,
          isVip: true,
          vipPurchased: true,
          lastPlayedLevel: Math.max(1, Math.min(TOTAL_LEVELS_COUNT, Number(parsed.lastPlayedLevel || 1) || 1)),
          ownedSkins: ALL_SKIN_IDS.slice(),
          skinLevels: Object.assign({}, (parsed.skinLevels && typeof parsed.skinLevels === 'object' && !Array.isArray(parsed.skinLevels)) ? parsed.skinLevels : {}, OWNER_MAX_SKIN_LEVELS),
          claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
          claimedStarMilestones: Array.isArray(parsed.claimedStarMilestones) ? parsed.claimedStarMilestones : [],
          levelStars: Object.assign({}, ownerStarsMap, (parsed.levelStars && typeof parsed.levelStars === 'object' && !Array.isArray(parsed.levelStars)) ? parsed.levelStars : {}),
          lastLoginDate: String(parsed.lastLoginDate || ''),
          loginStreak: Math.max(0, Number(parsed.loginStreak || 0) || 0),
          chestWinProgress: Math.max(0, Math.min(3, Number(parsed.chestWinProgress || 0) || 0)),
          lastDailyChallengeDate: String(parsed.lastDailyChallengeDate || ''),
          lastShareRewardDate: String(parsed.lastShareRewardDate || ''),
          winStreak: Math.max(0, Number(parsed.winStreak || 0) || 0),
          offlineDailyReservesUsed: Math.max(0, Number(parsed.offlineDailyReservesUsed || 0) || 0),
          offlineReserveDate: String(parsed.offlineReserveDate || ''),
          preferredTrainSpeed: savedSpeed,
          hapticsEnabled: savedHaptics,
          seenDialogues: savedSeenDialogues,
          tutorialSeen: savedTutorialDone,
          tutorialCompleted: savedTutorialDone,
          activeSession: savedActiveSession,
          hubDistricts: {
            concourse: Math.max(3, savedHubDistricts.concourse),
            clockwork: Math.max(2, savedHubDistricts.clockwork),
            cargo:     Math.max(2, savedHubDistricts.cargo),
            fountain:  Math.max(2, savedHubDistricts.fountain),
            radar:     Math.max(2, savedHubDistricts.radar),
            reactor:   Math.max(2, savedHubDistricts.reactor)
          }
        });
      }
      const isExplicitVip = Boolean(parsed.isVip && parsed.vipPurchased !== false);
      const safeNumOrDefault = (rawVal, defVal, minVal = 0) => {
        if (rawVal === null || rawVal === undefined || rawVal === '') return defVal;
        const n = Number(rawVal);
        return Number.isFinite(n) ? Math.max(minVal, Math.floor(n)) : defVal;
      };
      const safeCoins = safeNumOrDefault(parsed.coins, defaultState.coins, 0);
      const safeHints = safeNumOrDefault(parsed.hints, defaultState.hints, 0);
      const safeXp = safeNumOrDefault(parsed.xp, defaultState.xp, 0);
      const safeUnlockedLevel = Math.min(TOTAL_LEVELS_COUNT, safeNumOrDefault(parsed.unlockedLevel, defaultState.unlockedLevel, 1));
      const rawSkins = Array.isArray(parsed.ownedSkins)
        ? parsed.ownedSkins.filter(id => ALL_SKIN_IDS.includes(id))
        : [];
      const safeOwnedSkins = rawSkins.length > 0 ? rawSkins : ['crimson'];
      if (!safeOwnedSkins.includes('crimson')) safeOwnedSkins.unshift('crimson');
      const safeEquippedSkin = (typeof parsed.equippedSkin === 'string' && ALL_SKIN_IDS.includes(parsed.equippedSkin))
        ? parsed.equippedSkin
        : 'crimson';
      const safeLevelStars = (parsed.levelStars && typeof parsed.levelStars === 'object' && !Array.isArray(parsed.levelStars))
        ? Object.assign({}, parsed.levelStars)
        : {};
      const safeSkinLevels = (parsed.skinLevels && typeof parsed.skinLevels === 'object' && !Array.isArray(parsed.skinLevels))
        ? Object.assign({ crimson: 1 }, parsed.skinLevels)
        : { crimson: 1 };
      return Object.assign({}, JSON.parse(JSON.stringify(defaultState)), parsed, {
        lang: savedLang,
        coins: safeCoins,
        hints: safeHints,
        xp: safeXp,
        unlockedLevel: safeUnlockedLevel,
        isVip: isExplicitVip,
        vipPurchased: isExplicitVip,
        lastPlayedLevel: Math.max(1, Math.min(TOTAL_LEVELS_COUNT, safeNumOrDefault(parsed.lastPlayedLevel, safeUnlockedLevel, 1))),
        levelStars: safeLevelStars,
        ownedSkins: safeOwnedSkins,
        skinLevels: safeSkinLevels,
        equippedSkin: safeEquippedSkin,
        claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
        claimedStarMilestones: Array.isArray(parsed.claimedStarMilestones) ? parsed.claimedStarMilestones : [],
        dualTrainWins: safeNumOrDefault(parsed.dualTrainWins, 0, 0),
        maxComboEver: Math.max(1, safeNumOrDefault(parsed.maxComboEver, 1, 1)),
        lastLoginDate: String(parsed.lastLoginDate || ''),
        loginStreak: safeNumOrDefault(parsed.loginStreak, 0, 0),
        chestWinProgress: Math.min(3, safeNumOrDefault(parsed.chestWinProgress, 0, 0)),
        lastDailyChallengeDate: String(parsed.lastDailyChallengeDate || ''),
        lastShareRewardDate: String(parsed.lastShareRewardDate || ''),
        winStreak: safeNumOrDefault(parsed.winStreak, 0, 0),
        offlineDailyReservesUsed: safeNumOrDefault(parsed.offlineDailyReservesUsed, 0, 0),
        offlineReserveDate: String(parsed.offlineReserveDate || ''),
        preferredTrainSpeed: savedSpeed,
        hapticsEnabled: savedHaptics,
        seenDialogues: savedSeenDialogues,
        tutorialSeen: savedTutorialDone,
        tutorialCompleted: savedTutorialDone,
        activeSession: savedActiveSession,
        hubDistricts: savedHubDistricts
      });
    } catch (_) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
    } catch (_) {}
  }

  saveState();

  // ==========================================================================
  // 3B. COMPLETE 8-LANGUAGE LOCALIZATION DICTIONARY (Loaded from js/i18n.js)
  //     100% Native Coverage: ar, en, ja, ko, de, fr, es, pt (ZERO Fallbacks!)
  // ==========================================================================
  const _gameI18n = window.GameI18n || {};
  const I18N = _gameI18n.I18N || {};
  const CONDUCTOR_RANKS_I18N = _gameI18n.CONDUCTOR_RANKS_I18N || [];
  const SECTOR_NAMES_I18N = _gameI18n.SECTOR_NAMES_I18N || {};
  const NPC_NAMES_I18N = _gameI18n.NPC_NAMES_I18N || {};
  const SKIN_I18N = _gameI18n.SKIN_I18N || {};
  const ACH_I18N = _gameI18n.ACH_I18N || {};

  function tf(key, vars = {}) {
    let out = t(key);
    Object.keys(vars).forEach(k => {
      out = out.split(`{${k}}`).join(String(vars[k]));
    });
    return out;
  }

  function getNpcDisplayName(npcId, fallbackAr = '', fallbackEn = '') {
    const id = String(npcId || 'amal').toLowerCase();
    const row = NPC_NAMES_I18N[id];
    const lg = (gameState && gameState.lang) || 'ar';
    if (row && row[lg]) return row[lg];
    return isEn() ? (fallbackEn || (row && row.en) || 'Commander') : (fallbackAr || (row && row.ar) || 'القائد');
  }

  function buildMissionCrewDialogue(level, overrideLines = null) {
    if (!level) return [];
    const lg = (gameState && gameState.lang) || 'ar';
    const station = window.GameLevels.STATIONS.find(s => s.id === level.stationId) || window.GameLevels.STATIONS[0];
    const stName = getStationName(station);
    const cmdId = (station && station.npcId) || 'fouad';
    const cmdName = getNpcDisplayName(cmdId, station && station.npcName, station && station.npcNameEn);
    const amalName = getNpcDisplayName('amal');

    // For AR and EN, preserve exact hand-authored dialogue lines if explicitly present on Sector-Opening missions
    if ((lg === 'ar' || lg === 'en') && Array.isArray(overrideLines) && overrideLines.length > 0) {
      return overrideLines;
    }
    if ((lg === 'ar' || lg === 'en') && Array.isArray(level.preDialogue) && level.preDialogue.length > 0 && !overrideLines) {
      return level.preDialogue;
    }

    const gStr = `${level.rows}×${level.cols}`;
    const isDual = Boolean(level.isDualTrainLevel);
    const templates = {
      ar: [
        `«مرحباً أيها القائد في المهمة \u2066#${level.id}\u2069 (${getLvlTitle(level)}) ضمن ${stName}! شبكة \u2066${gStr}\u2069 ثلاثية الأبعاد جاهزة أمامك والركاب بانتظار القطار على الرصيف.»`,
        isDual
          ? `«🚄🚄 هذه المهمة تضم قطارين متزامنين! أوصل القطار الأول لمحطته والقطار الثاني لمحطته مع نظام التوقف الذكي الآلي عند التقاطعات وحصد النجوم الـ 3!»`
          : `«لديك مساران تكتيكيان: طريق مختصر سريع للعبور (\u20661–2⭐\u2069)، أو المسار الهندسي الشامل لحصد النجوم الذهبية الثلاث بـ \u2066${level.optimalMoves}\u2069 حركة مثالية!»`
      ],
      en: [
        `"Welcome to Mission #${level.id} (${getLvlTitle(level)}) in ${stName}! Our ${gStr} 3D rail sector is live and passengers are waiting on the station platform."`,
        isDual
          ? `"🚄🚄 Tactical Alert: Two trains operate on this grid! Connect both lines—our smart signals automatically yield at crossings while you collect all 3 Golden Stars!"`
          : `"Two tactical routes are available: take a fast bypass for 1–2⭐, or master the full labyrinth route to collect all 3 Golden Stars (optimal: ${level.optimalMoves} moves)!"`
      ],
      ja: [
        `「${stName}・ミッション #${level.id} へようこそ！${gStr} の3D鉄道グリッドが稼働中で、乗客がホームで列車の到着を待っています！」`,
        isDual
          ? `「🚄🚄 複線戦術ブリーフィング：このステージは2編成の列車が走ります！交差点では自動信号制御が作動します。3つのスターを回収して両駅へ導きましょう！」`
          : `「戦術ヒント：近道ルートで素早くクリア(1〜2⭐)するか、全マップルートを繋いで3つすべてのゴールデンスター獲得を目指しましょう！」`
      ],
      ko: [
        `「${stName} 미션 #${level.id} 작전 브리핑입니다! ${gStr} 3D 선로 구역이 준비되었으며 승객들이 승강장에서 열차를 기다리고 있습니다!」`,
        isDual
          ? `「🚄🚄 복선 전술 알림: 두 대의 열차가 운행됩니다! 교차로에서는 스마트 자동 신호 양보 시스템이 작동하니 황금 별 3개를 모두 모아 두 종착역으로 안내하세요!」`
          : `「전술 팁: 빠른 우회 경로(1~2⭐)로 돌파하거나, 전체 미로 노선을 완성해 황금 별 3개를 모두 획득하세요!」`
      ],
      de: [
        `„Willkommen zu Mission #${level.id} in ${stName}! Das ${gStr}-3D-Schienenfeld ist bereit und die Fahrgäste warten bereits am Bahnsteig.“`,
        isDual
          ? `„🚄🚄 Taktik-Briefing: Zwei Züge sind im Einsatz! Verbinde beide Linien – unsere Signale regeln Kreuzungen automatisch auf dem Weg zu allen 3 Sternen!“`
          : `„Taktik-Tipp: Wähle eine schnelle Abkürzung (1–2⭐) oder meistere die komplette Route über alle 3 goldenen Sterne!“`
      ],
      fr: [
        `« Bienvenue dans la Mission #${level.id} (${stName}) ! La grille 3D ${gStr} est opérationnelle et les voyageurs attendent sur le quai. »`,
        isDual
          ? `« 🚄🚄 Briefing tactique : Deux trains circulent sur ce secteur ! Reliez les deux voies avec gestion automatique des priorités aux croisements et visez les 3 étoiles ! »`
          : `« Conseil tactique : Prenez un raccourci rapide (1–2⭐) ou maîtrisez le tracé complet pour récolter les 3 étoiles dorées ! »`
      ],
      es: [
        `«¡Bienvenido a la Misión #${level.id} en ${stName}! La cuadrícula 3D de ${gStr} está activa y los pasajeros esperan en el andén.»`,
        isDual
          ? `«🚄🚄 Informe táctico: ¡Dos trenes operan en este sector! Conecta ambas líneas con prioridad automática en los cruces para lograr las 3 estrellas.»`
          : `«Consejo táctico: ¡Toma un atajo rápido (1–2⭐) o domina el recorrido completo para recoger las 3 estrellas doradas!»`
      ],
      pt: [
        `«Bem-vindo à Missão #${level.id} em ${stName}! A malha 3D ${gStr} está pronta e os passageiros aguardam na plataforma.»`,
        isDual
          ? `«🚄🚄 Briefing tático: Dois trens operam neste setor! Conecte ambas as linhas com sinalização inteligente automática nos cruzamentos rumo às 3 estrelas!»`
          : `«Dica tática: Use um atalho rápido (1–2⭐) ou domine a rota completa para conquistar todas as 3 estrelas douradas!»`
      ]
    };
    const pair = templates[lg] || templates.en;
    return [
      { speakerId: cmdId, speakerName: cmdName, speakerNameEn: cmdName, text: pair[0], textEn: pair[0] },
      { speakerId: 'amal', speakerName: amalName, speakerNameEn: amalName, text: pair[1], textEn: pair[1] }
    ];
  }

  const STAR_MILESTONES = [
    { stars: 25,  coins: 150,  hints: 1 },
    { stars: 50,  coins: 250,  hints: 1 },
    { stars: 100, coins: 400,  hints: 2 },
    { stars: 150, coins: 600,  hints: 2 },
    { stars: 200, coins: 900,  hints: 3 },
    { stars: 250, coins: 1200, hints: 3 },
    { stars: 300, coins: 1600, hints: 4 },
    { stars: 350, coins: 2100, hints: 4 },
    { stars: 400, coins: 2700, hints: 5 },
    { stars: 450, coins: 3500, hints: 6 }
  ];

  function isBossLevel(lvlId) {
    const n = Number(lvlId);
    return Boolean(n > 0 && n % 10 === 0);
  }

  const DAILY_REWARDS = [
    { day: 1, coins: 50,  hints: 0, icon: '🪙', labelAr: '50 عملة',       labelEn: '50 Coins' },
    { day: 2, coins: 0,   hints: 1, icon: '💡', labelAr: '1 رادار ذكي',    labelEn: '1 Radar Hint' },
    { day: 3, coins: 100, hints: 0, icon: '🪙', labelAr: '100 عملة',      labelEn: '100 Coins' },
    { day: 4, coins: 150, hints: 0, icon: '🪙', labelAr: '150 عملة',      labelEn: '150 Coins' },
    { day: 5, coins: 0,   hints: 2, icon: '💡', labelAr: '2 رادار ذكي',    labelEn: '2 Radar Hints' },
    { day: 6, coins: 250, hints: 0, icon: '🪙', labelAr: '250 عملة',      labelEn: '250 Coins' },
    { day: 7, coins: 500, hints: 2, icon: '👑', labelAr: '500 عملة + 2 💡', labelEn: '500 Coins + 2 💡' }
  ];

  function getTodayDateString() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  let trialSkinIdForCurrentLevel = null;
  let trialSkinLevelId = null;
  let isDailyChallengeMode = false;
  let completedWasDailyChallenge = false;
  let isEndlessMarathonMode = false;
  let completedWasEndless = false;
  let endlessWaveNumber = 1;
  let endlessSessionKm = 0;
  let undoMoveStack = [];
  let lastHumanTappedKey = '';
  let lastHumanTapTime = 0;
  let pendingStarterPackBonus = false;
  let mechanicBannerTimer = null;
  let lastCampaignLevelId = null;
  let movesSpentInLevel = 0;
  let lastPerfectBonus = 0;
  let lastBossBonus = 0;
  let bossBannerTimer = null;
  let lastUnlockedSignalCount = 0;
  let cabHudInterval = null;

  const SPEED_MULT_MAP = { 1: 1.00, 2: 1.85, 3: 2.75 };
  const SECTOR_OPENING_DIALOGUE_LEVELS = new Set([8, 11, 21, 31, 41, 51, 61, 71, 81, 91, 101, 111, 121, 131, 141]);
  let tutorialStep = 0; // 0 = inactive, 1 = rotate rail, 4 = launch train!

  function getPreferredSpeedTier() {
    const v = Number(gameState && gameState.preferredTrainSpeed);
    return (v === 2 || v === 3) ? v : 1;
  }

  function getPreferredSpeedMult() {
    return SPEED_MULT_MAP[getPreferredSpeedTier()] || 1.00;
  }

  function triggerHaptic(pattern = 12) {
    if (isAutoPlaytestRunning) return;
    if (gameState && gameState.hapticsEnabled === false) return;
    if (window.GameAudio && window.GameAudio.muted) return;
    if (window.GameAudio && typeof window.GameAudio.triggerHaptic === 'function') {
      window.GameAudio.triggerHaptic(pattern);
      return;
    }
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  function getEffectiveSkinId() {
    return trialSkinIdForCurrentLevel || (gameState && gameState.equippedSkin) || 'crimson';
  }

  function isEn() {
    return Boolean(gameState && gameState.lang && gameState.lang !== 'ar');
  }

  function t(key) {
    const langCode = (gameState && gameState.lang) || 'ar';
    const customDict = I18N[langCode];
    if (customDict && customDict[key] !== undefined) return customDict[key];
    const fallbackDict = isEn() ? I18N.en : I18N.ar;
    return (fallbackDict && fallbackDict[key] !== undefined) ? fallbackDict[key] : (I18N.ar[key] || key);
  }

  const STATION_HUB_DISTRICTS = [
    {
      id: 'concourse',
      icon: '🏛️',
      baseCoins: 220,
      starsStep: 0,
      name: { ar: 'صالة الركاب الكبرى', en: 'Grand Concourse', ja: '中央旅客コンコース', ko: '중앙 여객 콘코스', de: 'Große Bahnhofshalle', fr: 'Grande Halle Voyageurs', es: 'Gran Vestíbulo Central', pt: 'Grande Saguão Central' },
      perkFmt: { ar: '🎫 \u2066+{v}\u2069 🪙/ساعة دخل التذاكر', en: '🎫 +{v} 🪙/hr Ticket Income', ja: '🎫 チケット収益 +{v} 🪙/時', ko: '🎫 티켓 수익 +{v} 🪙/시간', de: '🎫 +{v} 🪙/Std. Ticket-Ertrag', fr: '🎫 +{v} 🪙/h Revenu Billets', es: '🎫 +{v} 🪙/h Ingreso Billetes', pt: '🎫 +{v} 🪙/h Renda Bilhetes' },
      calcVal: (lv) => lv * 10
    },
    {
      id: 'clockwork',
      icon: '🕰️',
      baseCoins: 300,
      starsStep: 12,
      name: { ar: 'برج الساعة الملكي', en: 'Royal Clockwork Tower', ja: '王立時計塔', ko: '왕립 시계탑', de: 'Königlicher Uhrturm', fr: 'Tour de l’Horloge Royale', es: 'Torre del Reloj Real', pt: 'Torre do Relógio Real' },
      perkFmt: { ar: '⏱️ \u2066+{v}\u2069 ث وقت إضافي لكل مهمة', en: '⏱️ +{v}s Storm Time per mission', ja: '⏱️ 全ミッション時間 +{v}秒', ko: '⏱️ 매 미션 시간 +{v}초', de: '⏱️ +{v}s Sturmzeit pro Mission', fr: '⏱️ +{v}s Chrono par mission', es: '⏱️ +{v}s Tiempo por misión', pt: '⏱️ +{v}s Tempo por missão' },
      calcVal: (lv) => lv * 3
    },
    {
      id: 'cargo',
      icon: '🏗️',
      baseCoins: 340,
      starsStep: 25,
      name: { ar: 'رصيف الشحن والرافعات', en: 'Cargo Logistics Pier', ja: '貨物クレーン埠頭', ko: '화물 크레인 부두', de: 'Frachtkran-Terminal', fr: 'Quai Grues & Fret', es: 'Muelle de Carga y Grúas', pt: 'Píer de Carga e Guindastes' },
      perkFmt: { ar: '📦 +\u2066{v} 🪙\u2069 سعة خزنة التذاكر', en: '📦 +{v} 🪙 Ticket Vault Cap', ja: '📦 金庫容量 +{v} 🪙', ko: '📦 티켓 금고 용량 +{v} 🪙', de: '📦 +{v} 🪙 Tresor-Kapazität', fr: '📦 +{v} 🪙 Capacité Coffre', es: '📦 +{v} 🪙 Capacidad Bóveda', pt: '📦 +{v} 🪙 Capacidade Cofre' },
      calcVal: (lv) => lv * 130
    },
    {
      id: 'fountain',
      icon: '⛲',
      baseCoins: 420,
      starsStep: 45,
      name: { ar: 'ساحة النافورة الزمردية', en: 'Emerald Fountain Plaza', ja: 'エメラルド噴水広場', ko: '에메랄드 분수 광장', de: 'Smaragd-Brunnenplatz', fr: 'Place Fontaine Émeraude', es: 'Plaza Fuente Esmeralda', pt: 'Praça Fonte Esmeralda' },
      perkFmt: { ar: '🪙 +\u2066{v}%\u2069 مكافأة ذهب الانتصار', en: '🪙 +{v}% Victory Gold Bonus', ja: '🪙 勝利コイン報酬 +{v}%', ko: '🪙 승리 골드 보너스 +{v}%', de: '🪙 +{v}% Sieges-Goldbonus', fr: '🪙 +{v}% Bonus d’Or Victoire', es: '🪙 +{v}% Bono de Oro Victoria', pt: '🪙 +{v}% Bônus de Ouro Vitória' },
      calcVal: (lv) => lv * 5
    },
    {
      id: 'radar',
      icon: '📡',
      baseCoins: 520,
      starsStep: 70,
      name: { ar: 'برج الرادار السيبراني', en: 'Cyber Radar Spire', ja: 'サイバー管制レーダー塔', ko: '사이버 관제 레이더 타워', de: 'Cyber-Radarturm', fr: 'Flèche Radar Cyber', es: 'Torre Radar Cibernética', pt: 'Torre Radar Cibernética' },
      perkFmt: { ar: '🔀 +\u2066{v}\u2069 حركات بمهام القطارين والزعماء', en: '🔀 +{v} Moves on Dual & Boss levels', ja: '🔀 複線・ボス戦手数 +{v}', ko: '🔀 복선·보스전 이동 +{v}', de: '🔀 +{v} Züge in Doppel-/Boss-Missionen', fr: '🔀 +{v} Coups (Double & Boss)', es: '🔀 +{v} Giros (Doble y Jefe)', pt: '🔀 +{v} Giros (Duplo e Chefe)' },
      calcVal: (lv) => Math.max(0, lv)
    },
    {
      id: 'reactor',
      icon: '💎',
      baseCoins: 650,
      starsStep: 85,
      name: { ar: 'مفاعل الطاقة السماوي', en: 'Apex Reactor Citadel', ja: '天界エネルギープラント', ko: '천상 에너지 코어', de: 'Apex-Reaktor-Zitadelle', fr: 'Citadelle Réacteur Suprême', es: 'Ciudadela Reactor Supremo', pt: 'Cidadela Reator Supremo' },
      perkFmt: { ar: '🎁 +\u2066{v}%\u2069 ذهب الدخول اليومي', en: '🎁 +{v}% Daily Login Gold', ja: '🎁 ログイン報酬金 +{v}%', ko: '🎁 일일 출석 골드 +{v}%', de: '🎁 +{v}% Täglicher Login-Bonus', fr: '🎁 +{v}% Or Connexion Quotidienne', es: '🎁 +{v}% Oro Diario', pt: '🎁 +{v}% Ouro Diário' },
      calcVal: (lv) => lv * 15
    }
  ];

  let focusedHubDistrictId = 'concourse';

  function getHubDistrictLevelsMap() {
    if (!gameState) return { concourse: 1, clockwork: 0, cargo: 0, fountain: 0, radar: 0, reactor: 0 };
    if (!gameState.hubDistricts || typeof gameState.hubDistricts !== 'object') {
      gameState.hubDistricts = { concourse: 1, clockwork: 0, cargo: 0, fountain: 0, radar: 0, reactor: 0 };
    }
    return gameState.hubDistricts;
  }

  function getStationHubPerks() {
    const hd = getHubDistrictLevelsMap();
    const sumLevels = Object.values(hd).reduce((a, b) => a + (Number(b) || 0), 0);
    return {
      totalUpgrades: sumLevels,
      ticketRateBonus: (Number(hd.concourse) || 0) * 10,
      extraStormSec: (Number(hd.clockwork) || 0) * 3,
      vaultCapBonus: (Number(hd.cargo) || 0) * 130,
      victoryCoinPct: (Number(hd.fountain) || 0) * 5,
      extraSpecialMoves: Math.max(0, Number(hd.radar) || 0),
      dailyCoinPct: (Number(hd.reactor) || 0) * 15
    };
  }

  function getStationEmpireLevel() {
    const unlocked = Math.max(1, Number((gameState && gameState.unlockedLevel) || 1));
    const campaignTier = Math.max(1, Math.min(15, Math.ceil(unlocked / 10)));
    const hubBonusTier = Math.floor(getStationHubPerks().totalUpgrades / 3);
    return Math.max(1, Math.min(25, campaignTier + hubBonusTier));
  }

  function getEmpireTicketRateAndCap() {
    const empLv = getStationEmpireLevel();
    const hp = getStationHubPerks();
    const ratePerHour = 12 + empLv * 8 + hp.ticketRateBonus;
    const maxCap = 350 + hp.vaultCapBonus;
    return { empLv, ratePerHour, maxCap };
  }

  function getPendingEmpireTickets() {
    if (!gameState) return 0;
    const { empLv, ratePerHour, maxCap } = getEmpireTicketRateAndCap();
    const nowMs = Date.now();
    const lastClaim = Number(gameState.lastEmpireClaimMs || 0);
    if (lastClaim <= 0) {
      return Math.min(maxCap, 45 + empLv * 15);
    }
    const elapsedHours = Math.max(0, (nowMs - lastClaim) / 3600000);
    return Math.min(maxCap, Math.floor(elapsedHours * ratePerHour));
  }

  function updateStationEmpireUI() {
    const { empLv } = getEmpireTicketRateAndCap();
    const pendingCoins = getPendingEmpireTickets();
    const empLbl = document.getElementById('btn-station-empire-label');
    const empDot = document.getElementById('ui-empire-dot');
    const endLbl = document.getElementById('btn-endless-mode-label');
    const bestKm = Number((gameState && gameState.bestEndlessKm) || 0).toFixed(1);

    if (empLbl) {
      empLbl.textContent = (pendingCoins >= 10)
        ? tf('empireReadyFmt', { lv: empLv, coins: pendingCoins })
        : tf('empireIdleFmt', { lv: empLv });
    }
    if (empDot) {
      empDot.hidden = (pendingCoins < 10);
    }
    if (endLbl) {
      endLbl.textContent = Number(bestKm) > 0
        ? tf('endlessBestFmt', { km: bestKm })
        : t('endlessDefault');
    }

    const starterCard = document.getElementById('shop-starter-card');
    if (starterCard && gameState) {
      const showStarter = isRealMoneyIapAllowedInUi() && !gameState.starterPackClaimed;
      starterCard.hidden = !showStarter;
      starterCard.style.display = showStarter ? '' : 'none';
    }
    syncStorefrontIapVisibility();
  }

  function claimStationEmpireTickets() {
    const { empLv, ratePerHour } = getEmpireTicketRateAndCap();
    const pendingCoins = getPendingEmpireTickets();
    if (pendingCoins >= 10) {
      gameState.coins += pendingCoins;
      gameState.lastEmpireClaimMs = Date.now();
      saveState();
      triggerHaptic([15, 30, 20]);
      if (window.GameAudio) window.GameAudio.playCoinChime();
      updateGlobalTopBar();
      updateStationEmpireUI();
      renderStationHubModalContent();
      showToast(tf('toastEmpireClaimFmt', { lv: empLv, coins: pendingCoins, rate: ratePerHour }));
    } else {
      showToast(tf('toastEmpireIdleFmt', { lv: empLv, rate: ratePerHour }));
    }
  }

  function renderStationHubModalContent() {
    const modal = document.getElementById('modal-station-hub');
    if (!modal || modal.hidden) return;
    const lg = (gameState && gameState.lang) || 'ar';
    const hd = getHubDistrictLevelsMap();
    const hp = getStationHubPerks();
    const { empLv, ratePerHour, maxCap } = getEmpireTicketRateAndCap();
    const pendingCoins = getPendingEmpireTickets();
    const totalStars = Object.values((gameState && gameState.levelStars) || {}).reduce((a, b) => a + b, 0);

    const titleEl = document.getElementById('station-hub-title');
    const lvBadge = document.getElementById('station-hub-lv-badge');
    const perksPill = document.getElementById('station-hub-perks-pill');
    const vTitle = document.getElementById('hub-vault-title');
    const vRate = document.getElementById('hub-vault-rate');
    const claimBtn = document.getElementById('btn-hub-claim-tickets');
    const claimLbl = document.getElementById('btn-hub-claim-label');
    const gridEl = document.getElementById('hub-districts-grid');

    if (titleEl) titleEl.textContent = t('hubModalTitle');
    if (lvBadge) lvBadge.textContent = `🏛️ Lv.${empLv}`;
    if (perksPill) {
      perksPill.textContent = tf('hubPerksSummaryFmt', {
        sec: hp.extraStormSec,
        gold: hp.victoryCoinPct,
        mov: hp.extraSpecialMoves
      });
    }
    if (vTitle) vTitle.textContent = t('hubVaultTitle');
    if (vRate) vRate.textContent = tf('hubVaultRateFmt', { rate: ratePerHour, cap: maxCap });
    if (claimBtn && claimLbl) {
      claimBtn.disabled = pendingCoins < 10;
      claimLbl.textContent = pendingCoins >= 10
        ? tf('hubClaimBtnFmt', { coins: pendingCoins })
        : tf('hubClaimIdleFmt', { coins: pendingCoins, min: 10 });
    }
    if (!gridEl) return;
    gridEl.innerHTML = '';

    STATION_HUB_DISTRICTS.forEach(dist => {
      const curLv = Math.max(0, Math.min(5, Number(hd[dist.id] || 0)));
      const isMax = curLv >= 5;
      const nextLv = Math.min(5, curLv + 1);
      const reqStars = isMax ? 0 : Math.max(0, dist.starsStep * nextLv);
      const costCoins = isMax ? 0 : Math.round(dist.baseCoins * Math.pow(1.55, curLv));
      const dName = dist.name[lg] || dist.name.en;
      const curVal = dist.calcVal(curLv);
      const nextVal = dist.calcVal(nextLv);
      const perkTemplate = dist.perkFmt[lg] || dist.perkFmt.en;
      const perkText = (curLv === 0)
        ? `Lv.1: ${perkTemplate.replace('{v}', String(nextVal))}`
        : (isMax
            ? perkTemplate.replace('{v}', String(curVal))
            : `${perkTemplate.replace('{v}', String(curVal))} (\u2066→ +${nextVal}\u2069)`);

      const card = document.createElement('div');
      card.className = `hub-district-card${focusedHubDistrictId === dist.id ? ' is-focused' : ''}${isMax ? ' is-maxed' : ''}`;
      const reqHtml = (!isMax && reqStars > totalStars)
        ? `<div class="hub-dist-req">🔒 ${tf('hubReqStarsFmt', { stars: reqStars })} (${totalStars}/${reqStars})</div>`
        : '';
      const btnClass = isMax ? 'btn-secondary' : (curLv === 0 ? 'btn-primary' : 'btn-gold');
      const btnText = isMax
        ? t('hubMaxBtn')
        : (curLv === 0 ? tf('hubBuildBtnFmt', { cost: costCoins }) : tf('hubUpgradeBtnFmt', { cost: costCoins }));

      card.innerHTML = `
        <div>
          <div class="hub-dist-top">
            <div class="hub-dist-icon-title">
              <span class="hub-dist-icon">${dist.icon}</span>
              <span class="hub-dist-name">${dName}</span>
            </div>
            <span class="hub-dist-lv" dir="ltr">Lv.${curLv}/5</span>
          </div>
          <div class="hub-dist-perk">${perkText}</div>
          ${reqHtml}
        </div>
        <button type="button" class="btn ${btnClass} hub-dist-upg-btn" ${isMax ? 'disabled' : ''}>${btnText}</button>
      `;

      card.addEventListener('click', (ev) => {
        if (ev.target && ev.target.closest('.hub-dist-upg-btn')) return;
        focusedHubDistrictId = dist.id;
        if (window.GameAudio) window.GameAudio.playButtonTap();
        if (window.TrainEngine3D && window.TrainEngine3D.enabled && typeof window.TrainEngine3D.focusHubDistrict3D === 'function') {
          window.TrainEngine3D.focusHubDistrict3D(dist.id, false);
        }
        renderStationHubModalContent();
      });

      const upgBtn = card.querySelector('.hub-dist-upg-btn');
      if (upgBtn && !isMax) {
        upgBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          upgradeStationHubDistrict(dist.id);
        });
      }

      gridEl.appendChild(card);
    });
  }

  function upgradeStationHubDistrict(districtId) {
    const dist = STATION_HUB_DISTRICTS.find(d => d.id === districtId);
    if (!dist || !gameState) return;
    const hd = getHubDistrictLevelsMap();
    const curLv = Math.max(0, Math.min(5, Number(hd[dist.id] || 0)));
    if (curLv >= 5) return;

    const lg = (gameState && gameState.lang) || 'ar';
    const dName = dist.name[lg] || dist.name.en;
    const totalStars = Object.values(gameState.levelStars || {}).reduce((a, b) => a + b, 0);
    const reqStars = Math.max(0, dist.starsStep * (curLv + 1));
    const costCoins = Math.round(dist.baseCoins * Math.pow(1.55, curLv));

    if (!IS_OWNER_TEST_BUILD && totalStars < reqStars) {
      if (window.GameAudio) window.GameAudio.playFixedBump();
      showToast(tf('toastHubNeedStarsFmt', { stars: reqStars }));
      return;
    }
    if (gameState.coins < costCoins) {
      if (window.GameAudio) window.GameAudio.playFixedBump();
      showToast(tf('toastHubNeedCoinsFmt', { needed: costCoins - gameState.coins, name: dName }));
      return;
    }

    gameState.coins -= costCoins;
    hd[dist.id] = curLv + 1;
    focusedHubDistrictId = dist.id;
    saveState();
    triggerHaptic([20, 40, 30]);
    if (window.GameAudio) window.GameAudio.playVictoryFanfare();
    updateGlobalTopBar();
    updateStationEmpireUI();

    if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
      if (typeof window.TrainEngine3D.populateStationHubLandmarks3D === 'function') {
        window.TrainEngine3D.populateStationHubLandmarks3D(hd);
      }
      if (typeof window.TrainEngine3D.focusHubDistrict3D === 'function') {
        window.TrainEngine3D.focusHubDistrict3D(dist.id, true);
      }
    }
    renderStationHubModalContent();
    showToast(tf('toastHubUpgradedFmt', { name: dName, lv: hd[dist.id] }));
  }

  function openStationHubModal() {
    const modal = document.getElementById('modal-station-hub');
    if (!modal) {
      claimStationEmpireTickets();
      return;
    }
    const shellEl = document.getElementById('app-shell');
    if (shellEl) shellEl.classList.add('hub-3d-open');
    modal.hidden = false;

    if (window.TrainEngine3D && window.TrainEngine3D.enabled && typeof window.TrainEngine3D.enterStationHub3D === 'function') {
      const activeSkin = TRAIN_SKINS.find(s => s.id === (gameState && gameState.equippedSkin)) || TRAIN_SKINS[0];
      window.TrainEngine3D.enterStationHub3D(getHubDistrictLevelsMap(), activeSkin);
    }
    renderStationHubModalContent();
  }

  window.openStationHubModal = openStationHubModal;

  function updateUndoButtonState() {
    const undoBtn = document.getElementById('btn-undo-move');
    const undoLbl = document.getElementById('btn-undo-label');
    if (undoLbl) {
      undoLbl.textContent = t('btnUndo');
    }
    if (undoBtn) {
      undoBtn.disabled = Boolean(!currentLevel || isTrainRunning || undoMoveStack.length === 0);
    }
  }

  function undoLastMove() {
    if (!currentLevel || isTrainRunning || undoMoveStack.length === 0) return;
    const lastOp = undoMoveStack.pop();
    const cell = boardGrid[lastOp.r] && boardGrid[lastOp.r][lastOp.c];
    if (!cell || !cell.rotatable || cell.hintLocked) {
      updateUndoButtonState();
      return;
    }
    if (autoLaunchTimer) {
      clearTimeout(autoLaunchTimer);
      autoLaunchTimer = null;
    }
    cell.rot = lastOp.prevRot;
    cell.visualRot = lastOp.prevVisualRot;
    remainingMoves += (lastOp.costMove || 0);
    movesSpentInLevel = Math.max(0, movesSpentInLevel - (lastOp.costMove || 0));
    lastHumanTappedKey = '';
    lastHumanTapTime = 0;

    const rotator = document.getElementById(`rotator-${lastOp.r}-${lastOp.c}`);
    if (rotator) {
      rotator.style.transform = `rotate(${cell.visualRot}deg)`;
    }
    if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
      window.TrainEngine3D.rotateTile3D(lastOp.r, lastOp.c, cell.visualRot);
    }
    if (Array.isArray(lastOp.partners)) {
      lastOp.partners.forEach(pt => {
        const pCell = boardGrid[pt.r] && boardGrid[pt.r][pt.c];
        if (!pCell) return;
        pCell.rot = pt.prevRot;
        pCell.visualRot = pt.prevVisualRot;
        const pRotator = document.getElementById(`rotator-${pt.r}-${pt.c}`);
        if (pRotator) pRotator.style.transform = `rotate(${pCell.visualRot}deg)`;
        if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
          window.TrainEngine3D.rotateTile3D(pt.r, pt.c, pCell.visualRot);
        }
      });
    }
    if (window.GameAudio) window.GameAudio.playButtonTap();
    updateMovesHUD();
    updateUndoButtonState();
    saveMidLevelSession();
    evaluateBoardConnectivity(false);
  }

  function showMechanicDiscoveryIfNeeded(level) {
    const cardEl = document.getElementById('mechanic-discovery-card');
    if (!cardEl) return;
    if (isAutoPlaytestRunning || window.__HEADLESS_CI_TEST === true || !level) {
      cardEl.hidden = true;
      return;
    }
    if (!gameState.seenMechanics || typeof gameState.seenMechanics !== 'object') {
      gameState.seenMechanics = {};
    }

    const allSol = (level.solutionPath || []).concat(level.secondarySolutionPath || []);
    const hasType = (tp) => allSol.some(s => s && s.type === tp);

    let key = '';
    let icon = '';
    let title = '';
    let desc = '';

    const MECHANIC_TEXT_KEYS = {
      ENDLESS: ['♾️', 'mechEndlessTitle', 'mechEndlessDesc'],
      BRIDGE: ['🌉', 'mechBridgeTitle', 'mechBridgeDesc'],
      Y_SWITCH: ['🔀', 'mechYSwitchTitle', 'mechYSwitchDesc'],
      DUAL_TRAIN: ['🚆', 'mechDualTrainTitle', 'mechDualTrainDesc'],
      STORM_RUSH: ['⚡', 'mechStormTitle', 'mechStormDesc'],
      SWITCH: ['🔁', 'mechSwitchTitle', 'mechSwitchDesc'],
      GEAR_LINK: ['⚙️', 'mechGearLinkTitle', 'mechGearLinkDesc'],
      SIGNAL_GATE: ['🔓', 'mechSignalGateTitle', 'mechSignalGateDesc']
    };

    if (!cardEl.hidden && cardEl.getAttribute('data-active-mechanic')) {
      const prevKey = cardEl.getAttribute('data-active-mechanic');
      if (MECHANIC_TEXT_KEYS[prevKey]) {
        const [pIcon, pTitleKey, pDescKey] = MECHANIC_TEXT_KEYS[prevKey];
        const icEl0 = document.getElementById('mechanic-card-icon');
        const tiEl0 = document.getElementById('mechanic-card-title');
        const deEl0 = document.getElementById('mechanic-card-desc');
        if (icEl0) icEl0.textContent = pIcon;
        if (tiEl0) tiEl0.textContent = t(pTitleKey);
        if (deEl0) deEl0.textContent = t(pDescKey);
        return;
      }
    }

    if (isEndlessMarathonMode && !gameState.seenMechanics.ENDLESS) {
      key = 'ENDLESS';
    } else if (hasType('BRIDGE') && !gameState.seenMechanics.BRIDGE) {
      key = 'BRIDGE';
    } else if (hasType('Y_SWITCH') && !gameState.seenMechanics.Y_SWITCH) {
      key = 'Y_SWITCH';
    } else if (level.isDualTrainLevel && !gameState.seenMechanics.DUAL_TRAIN) {
      key = 'DUAL_TRAIN';
    } else if (level.isStormChallenge && !gameState.seenMechanics.STORM_RUSH) {
      key = 'STORM_RUSH';
    } else if (allSol.some(s => s && s.gearLinkId) && !gameState.seenMechanics.GEAR_LINK) {
      key = 'GEAR_LINK';
    } else if (allSol.some(s => s && s.signalGateColor) && !gameState.seenMechanics.SIGNAL_GATE) {
      key = 'SIGNAL_GATE';
    } else if (hasType('SWITCH') && !gameState.seenMechanics.SWITCH) {
      key = 'SWITCH';
    }

    if (!key) {
      cardEl.hidden = true;
      return;
    }

    const [mIcon, mTitleKey, mDescKey] = MECHANIC_TEXT_KEYS[key];
    icon = mIcon;
    title = t(mTitleKey);
    desc = t(mDescKey);
    cardEl.setAttribute('data-active-mechanic', key);
    gameState.seenMechanics[key] = true;
    saveState();

    const icEl = document.getElementById('mechanic-card-icon');
    const tiEl = document.getElementById('mechanic-card-title');
    const deEl = document.getElementById('mechanic-card-desc');
    if (icEl) icEl.textContent = icon;
    if (tiEl) tiEl.textContent = title;
    if (deEl) deEl.textContent = desc;
    cardEl.hidden = false;
    cardEl.onclick = () => { cardEl.hidden = true; };

    if (mechanicBannerTimer) clearTimeout(mechanicBannerTimer);
    mechanicBannerTimer = setTimeout(() => {
      cardEl.hidden = true;
    }, 4600);
  }

  function startEndlessMarathonWave(waveNum) {
    endlessWaveNumber = Math.max(1, Number(waveNum) || 1);
    if (endlessWaveNumber === 1) {
      endlessSessionKm = 0;
    }
    if (!isDailyChallengeMode && !isEndlessMarathonMode && currentLevel) {
      lastCampaignLevelId = currentLevel.id;
    }
    // Select curated escalating wave boards across biomes (5x4 -> 6x5 -> 7x5 -> 7x6)
    const pool = [3, 6, 9, 12, 16, 19, 23, 27, 32, 36, 42, 47, 53, 58, 63];
    const pickId = pool[(endlessWaveNumber - 1) % pool.length];
    isEndlessMarathonMode = true;
    startLevel(pickId, false, false, false, true);

    // On Wave 2+, crown two mid-route tiles with Paired Violet Energy Portal Arches [🌀A]!
    if (endlessWaveNumber >= 2 && boardGrid && currentLevel && Array.isArray(currentLevel.solutionPath) && currentLevel.solutionPath.length >= 8) {
      const pA = currentLevel.solutionPath[2];
      const pB = currentLevel.solutionPath[currentLevel.solutionPath.length - 3];
      if (pA && pB && boardGrid[pA.r] && boardGrid[pA.r][pA.c] && boardGrid[pB.r] && boardGrid[pB.r][pB.c]) {
        boardGrid[pA.r][pA.c].portalColor = true;
        boardGrid[pA.r][pA.c].portalLabel = '🌀';
        boardGrid[pB.r][pB.c].portalColor = true;
        boardGrid[pB.r][pB.c].portalLabel = '🌀';
        if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
          const effSkinId = getEffectiveSkinId();
          const activeSkin = TRAIN_SKINS.find(s => s.id === effSkinId) || TRAIN_SKINS[0];
          window.TrainEngine3D.buildLevelScene(currentLevel, boardGrid, activeSkin);
          evaluateBoardConnectivity(false);
        }
      }
    }

    const lvlTitleEl = document.getElementById('hud-level-title');
    if (lvlTitleEl) {
      lvlTitleEl.textContent = tf('endlessWaveHudFmt', { wave: endlessWaveNumber, km: endlessSessionKm.toFixed(1) });
    }
    showMechanicDiscoveryIfNeeded(currentLevel);
  }

  function getLvlTitle(lvl) {
    if (!lvl) return '';
    const lg = (gameState && gameState.lang) || 'ar';
    if (lg === 'ar') return lvl.titleAr || lvl.title;
    if (lg === 'en') return lvl.titleEn || lvl.title;
    const st = window.GameLevels && window.GameLevels.STATIONS
      ? window.GameLevels.STATIONS.find(s => s.id === lvl.stationId)
      : null;
    const stLocal = st ? getStationName(st) : '';
    return stLocal ? `${stLocal} #${lvl.id}` : (lvl.titleEn || lvl.title);
  }

  function getStationName(st) {
    if (!st) return '';
    const lg = (gameState && gameState.lang) || 'ar';
    if (lg === 'ar') return st.name;
    if (SECTOR_NAMES_I18N[st.id] && SECTOR_NAMES_I18N[st.id][lg]) {
      return SECTOR_NAMES_I18N[st.id][lg];
    }
    return st.nameEn || st.name;
  }

  function getSkinName(skin) {
    if (!skin) return '';
    const lg = (gameState && gameState.lang) || 'ar';
    if (lg === 'ar') return skin.name;
    if (SKIN_I18N[skin.id] && SKIN_I18N[skin.id][lg]) return SKIN_I18N[skin.id][lg].name;
    return skin.nameEn || skin.name;
  }

  function getSkinDesc(skin) {
    if (!skin) return '';
    const lg = (gameState && gameState.lang) || 'ar';
    if (lg === 'ar') return skin.desc;
    if (SKIN_I18N[skin.id] && SKIN_I18N[skin.id][lg]) return SKIN_I18N[skin.id][lg].desc;
    return skin.descEn || skin.desc;
  }

  function getSkinPerkBadge(skin) {
    if (!skin) return '';
    const lg = (gameState && gameState.lang) || 'ar';
    if (lg === 'ar') return skin.perkBadge || '';
    if (SKIN_I18N[skin.id] && SKIN_I18N[skin.id][lg]) return SKIN_I18N[skin.id][lg].perk;
    return skin.perkBadgeEn || skin.perkBadge || '';
  }

  function getSkinLevel(skinId) {
    if (!gameState || !gameState.skinLevels) return 1;
    return Math.max(1, Math.min(5, Number(gameState.skinLevels[skinId] || 1)));
  }

  function getActiveSkinPerks(skinId) {
    const effId = skinId || getEffectiveSkinId();
    const skin = TRAIN_SKINS.find(s => s.id === effId) || TRAIN_SKINS[0];
    const lv = getSkinLevel(skin.id);
    const upgradeTier = lv - 1; // 0..4
    const baseLocks = skin.autoLockCount || 0;
    const bonusLock = baseLocks === 0 ? (lv >= 4 ? 1 : 0) : (lv >= 5 ? 1 : 0);
    const baseFreeze = skin.autoFreezeSec || 0;
    return {
      skin,
      level: lv,
      extraMoves: (skin.extraMoves || 0) + (upgradeTier * 1),
      extraTimeSec: (skin.extraTimeSec || 0) + (upgradeTier * 4),
      coinBonusPct: (skin.coinBonusPct || 0) + (upgradeTier * 5),
      autoLockCount: Math.min(3, baseLocks + bonusLock),
      autoFreezeSec: baseFreeze + (baseFreeze > 0 ? upgradeTier * 2 : 0),
      starMagnet: Boolean(skin.starMagnet || lv >= 5),
      threeStarMoveGrace: (skin.threeStarMoveGrace || 0) + (lv >= 4 ? 1 : 0),
      speedMult: Number((skin.speedMult || 1.0).toFixed(2))
    };
  }

  // V5.6 12-Achievement System with Gold Coins & Radar Hint Rewards (Bilingual AR / EN)
  const ACHIEVEMENTS = [
    {
      id: 'ach_first_win',
      icon: '🚄',
      title: 'الانطلاقة الأولى',
      titleEn: 'First Departure',
      desc: 'أكمل المهمة الأولى بنجاح وأوصل القطار إلى المحطة',
      descEn: 'Complete Level 1 and guide the train safely to the terminal',
      target: 1,
      rewardCoins: 100,
      rewardHints: 1,
      getProgress: (gs) => Object.values(gs.levelStars || {}).filter(s => s > 0).length
    },
    {
      id: 'ach_sector_1',
      icon: '🏛️',
      title: 'بطل القطاع الأول',
      titleEn: 'Sector 1 Champion',
      desc: 'أكمل جميع مهام القطاع 1 (10 مراحل)',
      descEn: 'Complete all 10 missions in Sector 1',
      target: 10,
      rewardCoins: 250,
      rewardHints: 1,
      getProgress: (gs) => Object.values(gs.levelStars || {}).filter(s => s > 0).length
    },
    {
      id: 'ach_stars_30',
      icon: '⭐',
      title: 'جامع النجوم الذهبية',
      titleEn: 'Golden Star Collector',
      desc: 'اجمع 30 نجمة ذهبية عبر المراحل',
      descEn: 'Collect 30 Golden Stars across the campaign',
      target: 30,
      rewardCoins: 300,
      rewardHints: 1,
      getProgress: (gs) => Object.values(gs.levelStars || {}).reduce((a, b) => a + b, 0)
    },
    {
      id: 'ach_stars_90',
      icon: '🌟',
      title: 'سيد النجوم الساطعة',
      titleEn: 'Master of Shining Stars',
      desc: 'اجمع 90 نجمة ذهبية عبر المراحل',
      descEn: 'Collect 90 Golden Stars across the campaign',
      target: 90,
      rewardCoins: 600,
      rewardHints: 2,
      getProgress: (gs) => Object.values(gs.levelStars || {}).reduce((a, b) => a + b, 0)
    },
    {
      id: 'ach_stars_200',
      icon: '👑',
      title: 'أسطورة المجرة الحديدية',
      titleEn: 'Iron Galaxy Legend',
      desc: 'اجمع 200 نجمة ذهبية عبر المراحل',
      descEn: 'Collect 200 Golden Stars across the campaign',
      target: 200,
      rewardCoins: 1200,
      rewardHints: 3,
      getProgress: (gs) => Object.values(gs.levelStars || {}).reduce((a, b) => a + b, 0)
    },
    {
      id: 'ach_combo_4x',
      icon: '🔥',
      title: 'سرعة البرق (كومبو \u2066×4\u2069)',
      titleEn: 'Lightning Speed (4x Combo)',
      desc: 'حقق مضاعف كومبو \u2066×4\u2069 بتدوير السكك الصحيحة بسرعة',
      descEn: 'Reach a 4x Combo multiplier by rotating solution tracks rapidly',
      target: 4,
      rewardCoins: 200,
      rewardHints: 1,
      getProgress: (gs) => Number(gs.maxComboEver || 1)
    },
    {
      id: 'ach_buy_train',
      icon: '🚂',
      title: 'مقتني القطارات العالمية',
      titleEn: 'World Locomotive Collector',
      desc: 'امتلك 3 قطارات مختلفة في مرآب القاطرات',
      descEn: 'Own 3 different locomotives in the garage',
      target: 3,
      rewardCoins: 350,
      rewardHints: 1,
      getProgress: (gs) => (gs.ownedSkins || ['crimson']).length
    },
    {
      id: 'ach_fleet_6',
      icon: '🌍',
      title: 'أسطول القارات الست',
      titleEn: 'Six-Continent Fleet',
      desc: 'امتلك 6 قطارات عالمية مختلفة في مرآب القاطرات',
      descEn: 'Own 6 different world locomotives in the garage',
      target: 6,
      rewardCoins: 800,
      rewardHints: 2,
      getProgress: (gs) => (gs.ownedSkins || ['crimson']).length
    },
    {
      id: 'ach_upgrade_lv3',
      icon: '⚙️',
      title: 'كبير مهندسي التوربين',
      titleEn: 'Chief Turbine Engineer',
      desc: 'طوّر أي قاطرة في المتجر إلى المستوى \u2066Lv.3\u2069 أو أعلى',
      descEn: 'Upgrade any locomotive in the garage to Lv.3 or higher',
      target: 3,
      rewardCoins: 350,
      rewardHints: 1,
      getProgress: (gs) => Math.max(1, ...Object.values(gs.skinLevels || { crimson: 1 }))
    },
    {
      id: 'ach_dual_train_1',
      icon: '🔀',
      title: 'مهندس التقاطعات المزدوجة',
      titleEn: 'Dual-Train Crossing Engineer',
      desc: 'أكمل مرحلة قطارين متزامنين بنجاح',
      descEn: 'Complete a Dual-Train mission successfully',
      target: 1,
      rewardCoins: 250,
      rewardHints: 1,
      getProgress: (gs) => Number(gs.dualTrainWins || 0)
    },
    {
      id: 'ach_dual_train_10',
      icon: '⚡',
      title: 'قائد الحركة المتزامنة',
      titleEn: 'Synchronized Traffic Commander',
      desc: 'أكمل 10 مراحل قطارين متزامنين دون تصادم',
      descEn: 'Complete 10 Dual-Train missions without collision',
      target: 10,
      rewardCoins: 750,
      rewardHints: 2,
      getProgress: (gs) => Number(gs.dualTrainWins || 0)
    },
    {
      id: 'ach_all_100',
      icon: '🏆',
      title: 'إمبراطور قطار الأحلام \u2066100%\u2069',
      titleEn: 'Dream Express Emperor 100%',
      desc: 'أكمل جميع المراحل الـ\u00A0\u2066150\u2069 في قطار الأحلام',
      descEn: 'Complete all 150 missions in Dream Express 3D',
      target: 150,
      rewardCoins: 2500,
      rewardHints: 5,
      getProgress: (gs) => Object.values(gs.levelStars || {}).filter(s => s > 0).length
    }
  ];

  // ==========================================================================
  // 4. LEVEL, COMBO, SEQUENTIAL DUAL-TRAIN & STORM TIMER RUNTIME STATE
  // ==========================================================================
  let currentLevel = null;
  let boardGrid = [];
  let remainingMoves = 0;
  let connectedSteps = [];
  let connectedSecondarySteps = [];
  let isPathComplete = false;
  let isTrainRunning = false;
  let train1Delivered = false;
  let train2Delivered = false;
  let collectedSparksSet = new Set();
  let lastEarnedCoins = 0;
  let doubleCoinsClaimed = false;
  let autoLaunchTimer = null;
  let isAutoPlaytestRunning = false;
  let liveAutoPlayTimer = null;

  // Exciting V2.0 Gameplay States: Combo & Storm Timer
  let comboMultiplier = 1;
  let maxComboReached = 1;
  let lastCorrectRotateTime = 0;

  let stormTimeRemaining = 60;
  let stormTimerInterval = null;
  let stormFrozenUntil = 0;
  let freezeUsedFreeThisLevel = false;

  function isCurrentMissionStormRush() {
    return Boolean(isEndlessMarathonMode || (currentLevel && currentLevel.isStormChallenge));
  }

  function startStormTimer(seconds) {
    stopStormTimer();
    stormTimeRemaining = seconds;
    stormFrozenUntil = 0;
    freezeUsedFreeThisLevel = false;
    const strip = document.getElementById('storm-timer-strip');
    const iconEl = document.getElementById('storm-status-icon');
    const isRush = isCurrentMissionStormRush();
    if (strip) {
      strip.classList.remove('timer-frozen', 'timer-relaxed', 'timer-storm-rush');
      strip.classList.add(isRush ? 'timer-storm-rush' : 'timer-relaxed');
    }
    if (iconEl) {
      iconEl.textContent = isRush ? '⚡' : '⏱️';
    }
    updateStormTimerHUD();

    stormTimerInterval = setInterval(() => {
      if (!currentLevel || isTrainRunning || isPathComplete || tutorialStep > 0) return;
      if (typeof document !== 'undefined' && (document.hidden || window.__isNativeAppPaused)) return;
      // Pause timer while any modal is open
      const anyModalOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some(m => !m.hidden);
      if (anyModalOpen) return;

      const stripEl = document.getElementById('storm-timer-strip');
      if (Date.now() < stormFrozenUntil) {
        if (stripEl) stripEl.classList.add('timer-frozen');
        return;
      }
      if (stripEl) stripEl.classList.remove('timer-frozen');

      if (stormTimeRemaining > 0) {
        stormTimeRemaining -= 1;
        updateStormTimerHUD();
        if (stormTimeRemaining <= 0 && !isTrainRunning && !isPathComplete) {
          stopStormTimer();
          if (isCurrentMissionStormRush()) {
            if (window.GameAudio) window.GameAudio.playOutOfMoves();
            openStormTimeUpModal();
          } else {
            // Relaxed Tactical Mode (80% missions including L1..L9): NEVER punish or interrupt thinking!
            updateStormTimerHUD();
          }
        }
      }
    }, 1000);
  }

  function stopStormTimer() {
    if (stormTimerInterval) {
      clearInterval(stormTimerInterval);
      stormTimerInterval = null;
    }
  }

  function updateStormTimerHUD() {
    if (!currentLevel) return;
    const secEl = document.getElementById('hud-timer-sec');
    const barEl = document.getElementById('hud-timer-bar');
    if (secEl) {
      if (stormTimeRemaining <= 0 && !isCurrentMissionStormRush()) {
        secEl.textContent = '🧘 ∞';
      } else {
        secEl.textContent = `${stormTimeRemaining}s`;
      }
    }
    if (barEl) {
      const ratio = Math.min(1, Math.max(0, stormTimeRemaining / Math.max(1, currentLevel.timeLimit)));
      barEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }

  function triggerScreenShake() {
    const frame = document.getElementById('board-frame');
    if (!frame) return;
    frame.classList.remove('screen-shake');
    void frame.offsetWidth;
    frame.classList.add('screen-shake');
  }

  // ==========================================================================
  // 5. TILE CONNECTIVITY & PATH VALIDATOR ENGINE
  // ==========================================================================
  function getTilePorts(type, rotDeg) {
    const norm = ((rotDeg % 360) + 360) % 360;
    switch (type) {
      case 'START':
      case 'END':
      case 'START_2':
      case 'END_2':
        if (norm === 0) return ['N'];
        if (norm === 90) return ['E'];
        if (norm === 180) return ['S'];
        if (norm === 270) return ['W'];
        return ['E'];

      case 'STRAIGHT':
      case 'BRIDGE':
      case 'FIXED_STRAIGHT':
        return (norm % 180 === 0) ? ['N', 'S'] : ['E', 'W'];

      case 'CURVE':
        if (norm === 0) return ['N', 'E'];
        if (norm === 90) return ['E', 'S'];
        if (norm === 180) return ['S', 'W'];
        if (norm === 270) return ['W', 'N'];
        return ['N', 'E'];

      case 'Y_SWITCH':
        // 3-Way Y-Shaped Fork Track: [basePort, branchRight, branchLeft]
        if (norm === 0) return ['S', 'E', 'W'];
        if (norm === 90) return ['W', 'S', 'N'];
        if (norm === 180) return ['N', 'W', 'E'];
        if (norm === 270) return ['E', 'N', 'S'];
        return ['S', 'E', 'W'];

      case 'SWITCH':
        // Dual-Curve Track Switcher (two parallel curved channels on the same cell)
        return ['N', 'E', 'S', 'W'];

      case 'CROSS':
        return ['N', 'E', 'S', 'W'];

      default:
        return [];
    }
  }

  function isTileAtSolution(cell) {
    if (!cell || !cell.isSolutionTile) return true;
    const norm = ((cell.rot % 360) + 360) % 360;
    const sol = ((cell.solRot % 360) + 360) % 360;
    if (cell.type === 'STRAIGHT' || cell.type === 'BRIDGE' || cell.type === 'FIXED_STRAIGHT' || cell.type === 'SWITCH') {
      return (norm % 180) === (sol % 180);
    }
    return norm === sol;
  }

  function traceSingleLine(startType, endType, unlockedSignalColors = null) {
    const rows = currentLevel.rows;
    const cols = currentLevel.cols;
    let startCell = null;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (boardGrid[r][c].type === startType) {
          startCell = boardGrid[r][c];
          break;
        }
      }
    }

    const triggersReached = new Set();
    if (!startCell) return { steps: [], complete: false, triggersReached };
    if (startCell.signalTriggerColor) triggersReached.add(startCell.signalTriggerColor);

    const startPorts = getTilePorts(startType, startCell.rot);
    let outDir = startPorts[0];

    const steps = [
      {
        r: startCell.r,
        c: startCell.c,
        type: startType,
        enterDir: null,
        exitDir: outDir
      }
    ];

    const visitedStates = new Set();
    visitedStates.add(`${startCell.r},${startCell.c},${startType}`);

    let currR = startCell.r;
    let currC = startCell.c;
    let complete = false;

    while (outDir) {
      const delta = DIR_DELTA[outDir];
      const nextR = currR + delta.dr;
      const nextC = currC + delta.dc;

      if (nextR < 0 || nextR >= rows || nextC < 0 || nextC >= cols) {
        break;
      }

      const nextCell = boardGrid[nextR][nextC];
      const requiredEntryPort = OPPOSITE_DIR[outDir];
      const nextPorts = getTilePorts(nextCell.type, nextCell.rot);

      if (!nextPorts.includes(requiredEntryPort)) {
        break;
      }
      if (nextCell.signalGateColor) {
        const gCol = nextCell.signalGateColor;
        const isUnlocked = Boolean(
          (unlockedSignalColors && unlockedSignalColors.has(gCol)) ||
          triggersReached.has(gCol)
        );
        if (!isUnlocked) {
          break;
        }
      }
      if (nextCell.signalTriggerColor) {
        triggersReached.add(nextCell.signalTriggerColor);
      }

      let axisKey = 'SINGLE';
      if (nextCell.type === 'CROSS') {
        axisKey = (requiredEntryPort === 'N' || requiredEntryPort === 'S') ? 'NS' : 'EW';
      } else if (nextCell.type === 'SWITCH') {
        const swNorm = ((nextCell.rot % 360) + 360) % 360;
        if (swNorm % 180 === 0) {
          axisKey = (requiredEntryPort === 'N' || requiredEntryPort === 'E') ? 'NE' : 'SW';
        } else {
          axisKey = (requiredEntryPort === 'E' || requiredEntryPort === 'S') ? 'ES' : 'WN';
        }
      }
      const stateKey = `${nextR},${nextC},${axisKey}`;
      if (visitedStates.has(stateKey)) {
        break;
      }
      visitedStates.add(stateKey);

      if (nextCell.type === endType) {
        steps.push({
          r: nextR,
          c: nextC,
          type: endType,
          enterDir: requiredEntryPort,
          exitDir: null
        });
        complete = true;
        break;
      }

      // Prevent Train 1 from entering END_2 or Train 2 from entering END
      if (nextCell.type === 'START' || nextCell.type === 'START_2' || nextCell.type === 'END' || nextCell.type === 'END_2') {
        break;
      }

      let nextExitDir = null;
      if (nextCell.type === 'CROSS') {
        nextExitDir = outDir;
      } else if (nextCell.type === 'SWITCH') {
        const swNorm = ((nextCell.rot % 360) + 360) % 360;
        if (swNorm % 180 === 0) {
          if (requiredEntryPort === 'N') nextExitDir = 'E';
          else if (requiredEntryPort === 'E') nextExitDir = 'N';
          else if (requiredEntryPort === 'S') nextExitDir = 'W';
          else if (requiredEntryPort === 'W') nextExitDir = 'S';
        } else {
          if (requiredEntryPort === 'E') nextExitDir = 'S';
          else if (requiredEntryPort === 'S') nextExitDir = 'E';
          else if (requiredEntryPort === 'W') nextExitDir = 'N';
          else if (requiredEntryPort === 'N') nextExitDir = 'W';
        }
      } else if (nextCell.type === 'Y_SWITCH') {
        const basePort = nextPorts[0];
        const b1 = nextPorts[1];
        const b2 = nextPorts[2];
        if (requiredEntryPort !== basePort) {
          nextExitDir = basePort;
        } else {
          const canBranchConnect = (bDir) => {
            const bd = DIR_DELTA[bDir];
            if (!bd) return false;
            const br = nextR + bd.dr;
            const bc = nextC + bd.dc;
            if (br < 0 || br >= rows || bc < 0 || bc >= cols) return false;
            const bCell = boardGrid[br] && boardGrid[br][bc];
            if (!bCell || bCell.type === 'OBSTACLE') return false;
            return getTilePorts(bCell.type, bCell.rot).includes(OPPOSITE_DIR[bDir]);
          };
          const c1 = canBranchConnect(b1);
          const c2 = canBranchConnect(b2);
          if (c1 && c2) {
            const doesBranchReachTerminal = (firstBranchDir) => {
              const queue = [{ r: nextR, c: nextC, dir: firstBranchDir, depth: 0 }];
              const seenBfs = new Set([`${nextR},${nextC},${firstBranchDir}`]);
              while (queue.length > 0) {
                const cur = queue.shift();
                if (cur.depth > 95) continue;
                const d = DIR_DELTA[cur.dir];
                if (!d) continue;
                const tr = cur.r + d.dr;
                const tc = cur.c + d.dc;
                if (tr < 0 || tr >= rows || tc < 0 || tc >= cols) continue;
                const tCell = boardGrid[tr] && boardGrid[tr][tc];
                if (!tCell || tCell.type === 'OBSTACLE') continue;
                const entryP = OPPOSITE_DIR[cur.dir];
                const tPorts = getTilePorts(tCell.type, tCell.rot);
                if (!tPorts.includes(entryP)) continue;
                if (tCell.signalGateColor) {
                  const gCol = tCell.signalGateColor;
                  const gateOpen = Boolean(
                    (unlockedSignalColors && unlockedSignalColors.has(gCol)) ||
                    triggersReached.has(gCol)
                  );
                  if (!gateOpen) continue;
                }
                if (tCell.type === endType) return true;
                if (tCell.type === 'START' || tCell.type === 'START_2' || tCell.type === 'END' || tCell.type === 'END_2') continue;
                let outDirs = [];
                if (tCell.type === 'CROSS') {
                  outDirs = [cur.dir];
                } else if (tCell.type === 'SWITCH') {
                  const swN = ((tCell.rot % 360) + 360) % 360;
                  if (swN % 180 === 0) {
                    if (entryP === 'N') outDirs = ['E'];
                    else if (entryP === 'E') outDirs = ['N'];
                    else if (entryP === 'S') outDirs = ['W'];
                    else if (entryP === 'W') outDirs = ['S'];
                  } else {
                    if (entryP === 'E') outDirs = ['S'];
                    else if (entryP === 'S') outDirs = ['E'];
                    else if (entryP === 'W') outDirs = ['N'];
                    else if (entryP === 'N') outDirs = ['W'];
                  }
                } else if (tCell.type === 'Y_SWITCH') {
                  const bp = tPorts[0];
                  outDirs = (entryP !== bp) ? [bp] : [tPorts[1], tPorts[2]];
                } else {
                  const o = tPorts.find(p => p !== entryP);
                  if (o) outDirs = [o];
                }
                for (const od of outDirs) {
                  const k = `${tr},${tc},${od}`;
                  if (!seenBfs.has(k)) {
                    seenBfs.add(k);
                    queue.push({ r: tr, c: tc, dir: od, depth: cur.depth + 1 });
                  }
                }
              }
              return false;
            };
            const reach1 = doesBranchReachTerminal(b1);
            const reach2 = doesBranchReachTerminal(b2);
            if (reach1 && !reach2) {
              nextExitDir = b1;
            } else if (reach2 && !reach1) {
              nextExitDir = b2;
            } else if (nextCell.solExitDir === b1 || nextCell.solExitDir === b2) {
              nextExitDir = nextCell.solExitDir;
            } else {
              nextExitDir = b1;
            }
          } else if (c1 && !c2) {
            nextExitDir = b1;
          } else if (c2 && !c1) {
            nextExitDir = b2;
          } else if (nextCell.solExitDir === b1 || nextCell.solExitDir === b2) {
            nextExitDir = nextCell.solExitDir;
          } else {
            nextExitDir = b1;
          }
        }
      } else {
        nextExitDir = nextPorts.find(p => p !== requiredEntryPort) || null;
      }

      steps.push({
        r: nextR,
        c: nextC,
        type: nextCell.type,
        enterDir: requiredEntryPort,
        exitDir: nextExitDir
      });

      currR = nextR;
      currC = nextC;
      outDir = nextExitDir;
    }

    return { steps, complete, triggersReached };
  }

  let deliveredUnlockedSignals = new Set();

  function traceConnectedPath() {
    if (!currentLevel || !boardGrid.length) {
      return {
        steps: [],
        secondarySteps: [],
        complete: false,
        sparksOnPath: 0,
        unlockedSignals: new Set(),
        primaryTriggers: new Set(),
        secondaryTriggers: new Set()
      };
    }

    const seedSignals = new Set(deliveredUnlockedSignals);
    let primary = traceSingleLine('START', 'END', seedSignals);
    let secondary = { steps: [], complete: true, triggersReached: new Set() };
    const isDual = Boolean(currentLevel.isDualTrainLevel && currentLevel.secondarySolutionPath && currentLevel.secondarySolutionPath.length > 0);
    if (isDual) {
      const pSeed = new Set([...seedSignals, ...(primary.triggersReached || [])]);
      secondary = traceSingleLine('START_2', 'END_2', pSeed);
    }
    const unlockedSignals = new Set([
      ...seedSignals,
      ...(primary.triggersReached || []),
      ...(secondary.triggersReached || [])
    ]);
    if (unlockedSignals.size > 0) {
      primary = traceSingleLine('START', 'END', unlockedSignals);
      if (primary.triggersReached) primary.triggersReached.forEach(c => unlockedSignals.add(c));
      if (isDual) {
        secondary = traceSingleLine('START_2', 'END_2', unlockedSignals);
        if (secondary.triggersReached) secondary.triggersReached.forEach(c => unlockedSignals.add(c));
        primary = traceSingleLine('START', 'END', unlockedSignals);
      }
    }

    const stepCoords = new Set(primary.steps.map(s => `${s.r},${s.c}`));
    secondary.steps.forEach(s => stepCoords.add(`${s.r},${s.c}`));

    const completeStepCoords = new Set();
    if (!train1Delivered && primary.complete) {
      primary.steps.forEach(s => completeStepCoords.add(`${s.r},${s.c}`));
    }
    if (currentLevel.isDualTrainLevel && !train2Delivered && secondary.complete) {
      secondary.steps.forEach(s => completeStepCoords.add(`${s.r},${s.c}`));
    }

    const perks = getActiveSkinPerks();
    const countSparksForSet = (coordSet, includeCollected) => {
      let total = 0;
      currentLevel.sparks.forEach(([sr, sc]) => {
        const sk = `${sr},${sc}`;
        if ((includeCollected && collectedSparksSet.has(sk)) || coordSet.has(sk)) {
          total += 1;
        } else if (perks.starMagnet) {
          let near = false;
          for (const coord of coordSet) {
            const [cr, cc] = coord.split(',').map(Number);
            if (Math.abs(sr - cr) <= 1 && Math.abs(sc - cc) <= 1) {
              near = true;
              break;
            }
          }
          if (near) total += 1;
        }
      });
      return total;
    };

    const anyRouteComplete = Boolean(
      (!train1Delivered && primary.complete) ||
      (currentLevel.isDualTrainLevel && !train2Delivered && secondary.complete)
    );
    const sparksOnCompleteRoute = countSparksForSet(completeStepCoords, true);
    const sparksOnPath = anyRouteComplete ? sparksOnCompleteRoute : countSparksForSet(stepCoords, false);

    return {
      steps: primary.steps,
      secondarySteps: secondary.steps,
      primaryComplete: primary.complete,
      secondaryComplete: secondary.complete,
      complete: Boolean(primary.complete && secondary.complete),
      sparksOnPath,
      sparksOnCompleteRoute,
      unlockedSignals
    };
  }

  // ==========================================================================
  // 6. HIGH-CONTRAST INDUSTRIAL STEEL & PLASMA SVG TILE GRAPHICS
  // ==========================================================================
  function renderSparkStarSVG() {
    // High-voltage glowing Plasma Energy Core
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="24" fill="rgba(6, 182, 212, 0.28)" stroke="#38BDF8" stroke-width="3"/>
      <polygon points="32,6 40,22 58,24 44,37 48,55 32,45 16,55 20,37 6,24 24,22"
        fill="#FACC15" stroke="#090D16" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="32" cy="32" r="8" fill="#E0F2FE"/>
    </svg>`;
  }

  function renderObstacleSVG(kind) {
    switch (kind) {
      case 'crystal':
        return `<svg viewBox="0 0 100 100">
          <ellipse cx="50" cy="80" rx="34" ry="10" fill="#1E1B4B"/>
          <polygon points="50,12 68,48 60,82 40,82 32,48" fill="#A855F7" stroke="#E9D5FF" stroke-width="2.5"/>
          <polygon points="24,34 40,54 36,82 18,76" fill="#38BDF8" stroke="#BAE6FD" stroke-width="2"/>
          <polygon points="76,30 84,74 64,82 60,52" fill="#EC4899" stroke="#FBCFE8" stroke-width="2"/>
        </svg>`;
      case 'lava':
        return `<svg viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="14" fill="#450A0A" stroke="#EA580C" stroke-width="3"/>
          <circle cx="50" cy="52" r="28" fill="#DC2626"/>
          <circle cx="44" cy="46" r="16" fill="#F97316"/>
          <circle cx="38" cy="42" r="7" fill="#FACC15"/>
          <circle cx="66" cy="62" r="6" fill="#FACC15"/>
        </svg>`;
      case 'gear':
        return `<svg viewBox="0 0 100 100">
          <g fill="#D97706" stroke="#090D16" stroke-width="3">
            <rect x="43" y="10" width="14" height="80" rx="3"/>
            <rect x="10" y="43" width="80" height="14" rx="3"/>
            <rect x="43" y="10" width="14" height="80" rx="3" transform="rotate(45 50 50)"/>
            <rect x="43" y="10" width="14" height="80" rx="3" transform="rotate(-45 50 50)"/>
            <circle cx="50" cy="50" r="25" fill="#B45309"/>
            <circle cx="50" cy="50" r="10" fill="#FACC15"/>
          </g>
        </svg>`;
      case 'pendulum':
      case 'bell':
        return `<svg viewBox="0 0 100 100">
          <rect x="20" y="14" width="60" height="14" rx="4" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
          <line x1="50" y1="28" x2="50" y2="66" stroke="#FACC15" stroke-width="6"/>
          <circle cx="50" cy="68" r="18" fill="#D97706" stroke="#FEF08A" stroke-width="2.5"/>
        </svg>`;
      case 'water':
      case 'whirlpool':
        return `<svg viewBox="0 0 100 100">
          <rect x="6" y="6" width="88" height="88" rx="12" fill="#082F49" stroke="#0284C7" stroke-width="2.5"/>
          <path d="M18 36 Q34 24 50 36 T82 36" fill="none" stroke="#38BDF8" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M18 62 Q34 50 50 62 T82 62" fill="none" stroke="#06B6D4" stroke-width="4.5" stroke-linecap="round"/>
        </svg>`;
      case 'tree':
        return `<svg viewBox="0 0 100 100">
          <rect x="44" y="66" width="12" height="20" rx="2" fill="#78350F"/>
          <polygon points="50,14 20,50 80,50" fill="#16A34A" stroke="#14532D" stroke-width="2.5"/>
          <polygon points="50,30 16,68 84,68" fill="#15803D" stroke="#14532D" stroke-width="2.5"/>
        </svg>`;
      case 'fence':
        return `<svg viewBox="0 0 100 100">
          <rect x="14" y="28" width="10" height="52" rx="2" fill="#92400E" stroke="#451A03" stroke-width="2"/>
          <rect x="45" y="28" width="10" height="52" rx="2" fill="#92400E" stroke="#451A03" stroke-width="2"/>
          <rect x="76" y="28" width="10" height="52" rx="2" fill="#92400E" stroke="#451A03" stroke-width="2"/>
          <rect x="10" y="38" width="80" height="9" rx="2" fill="#B45309" stroke="#451A03" stroke-width="2"/>
          <rect x="10" y="58" width="80" height="9" rx="2" fill="#B45309" stroke="#451A03" stroke-width="2"/>
        </svg>`;
      case 'coral':
      case 'anchor':
        return `<svg viewBox="0 0 100 100">
          <circle cx="50" cy="22" r="8" fill="none" stroke="#94A3B8" stroke-width="5"/>
          <line x1="50" y1="30" x2="50" y2="78" stroke="#94A3B8" stroke-width="7" stroke-linecap="round"/>
          <line x1="30" y1="42" x2="70" y2="42" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>
          <path d="M22 58 C22 84, 78 84, 78 58" fill="none" stroke="#94A3B8" stroke-width="7" stroke-linecap="round"/>
        </svg>`;
      case 'windmill':
        return `<svg viewBox="0 0 100 100">
          <polygon points="36,86 44,34 56,34 64,86" fill="#334155" stroke="#94A3B8" stroke-width="2.5"/>
          <line x1="16" y1="16" x2="84" y2="68" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>
          <line x1="84" y1="16" x2="16" y2="68" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>
          <circle cx="50" cy="42" r="7" fill="#FACC15"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 100 100">
          <polygon points="16,80 26,34 52,18 78,36 86,80" fill="#334155" stroke="#64748B" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="28,80 38,44 56,32 72,80" fill="#475569"/>
        </svg>`;
    }
  }

  function renderTileSVG(cell) {
    switch (cell.type) {
      case 'START':
      case 'START_2':
        return `<svg viewBox="0 0 100 100">
          <rect x="24" y="6"  width="52" height="8" rx="2" fill="#334155"/>
          <rect x="24" y="22" width="52" height="8" rx="2" fill="#334155"/>
          <rect x="32" y="0" width="8" height="54" fill="#94A3B8" stroke="#090D16" stroke-width="2"/>
          <rect x="60" y="0" width="8" height="54" fill="#94A3B8" stroke="#090D16" stroke-width="2"/>
          <line x1="50" y1="0" x2="50" y2="50" stroke="${cell.type === 'START_2' ? '#FACC15' : '#38BDF8'}" stroke-width="4" stroke-dasharray="6 4"/>
          <polygon points="50,3 38,18 62,18" fill="${cell.type === 'START_2' ? '#F59E0B' : '#06B6D4'}" stroke="#E0F2FE" stroke-width="2"/>
          <rect x="16" y="42" width="68" height="44" rx="8" fill="${cell.type === 'START_2' ? '#78350F' : '#0E7490'}" stroke="${cell.type === 'START_2' ? '#F59E0B' : '#06B6D4'}" stroke-width="3"/>
          <rect x="24" y="50" width="52" height="10" rx="3" fill="${cell.type === 'START_2' ? '#FACC15' : '#38BDF8'}"/>
          <circle cx="50" cy="72" r="7" fill="${cell.type === 'START_2' ? '#F97316' : '#06B6D4'}"/>
        </svg>`;

      case 'END':
      case 'END_2':
        return `<svg viewBox="0 0 100 100">
          <rect x="24" y="6"  width="52" height="8" rx="2" fill="#334155"/>
          <rect x="24" y="22" width="52" height="8" rx="2" fill="#334155"/>
          <rect x="32" y="0" width="8" height="56" fill="#94A3B8" stroke="#090D16" stroke-width="2"/>
          <rect x="60" y="0" width="8" height="56" fill="#94A3B8" stroke="#090D16" stroke-width="2"/>
          <polygon points="50,34 38,18 62,18" fill="${cell.type === 'END_2' ? '#FACC15' : '#10B981'}" stroke="#A7F3D0" stroke-width="2"/>
          <rect x="14" y="42" width="72" height="46" rx="8" fill="${cell.type === 'END_2' ? '#78350F' : '#065F46'}" stroke="${cell.type === 'END_2' ? '#FACC15' : '#10B981'}" stroke-width="3"/>
          <circle cx="50" cy="65" r="14" fill="#090D16" stroke="#38BDF8" stroke-width="3"/>
          <circle cx="50" cy="65" r="6" fill="#38BDF8"/>
        </svg>`;

      case 'STRAIGHT':
        return `<svg viewBox="0 0 100 100">
          <g fill="#334155" stroke="#090D16" stroke-width="1.8">
            <rect x="22" y="8"  width="56" height="9" rx="2"/>
            <rect x="22" y="29" width="56" height="9" rx="2"/>
            <rect x="22" y="50" width="56" height="9" rx="2"/>
            <rect x="22" y="71" width="56" height="9" rx="2"/>
          </g>
          <!-- Central Plasma Conduit -->
          <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(56, 189, 248, 0.45)" stroke-width="4"/>
          <!-- 3D Steel Rails -->
          <rect x="31" y="0" width="8" height="100" fill="#CBD5E1" stroke="#090D16" stroke-width="2"/>
          <rect x="61" y="0" width="8" height="100" fill="#CBD5E1" stroke="#090D16" stroke-width="2"/>
        </svg>`;

      case 'FIXED_STRAIGHT':
        return `<svg viewBox="0 0 100 100">
          <rect x="10" y="10" width="80" height="80" rx="8" fill="rgba(245, 158, 11, 0.16)" stroke="#F59E0B" stroke-width="2"/>
          <g fill="#475569" stroke="#090D16" stroke-width="1.8">
            <rect x="22" y="8"  width="56" height="9" rx="2"/>
            <rect x="22" y="29" width="56" height="9" rx="2"/>
            <rect x="22" y="50" width="56" height="9" rx="2"/>
            <rect x="22" y="71" width="56" height="9" rx="2"/>
          </g>
          <line x1="50" y1="0" x2="50" y2="100" stroke="#FACC15" stroke-width="4"/>
          <rect x="31" y="0" width="8" height="100" fill="#E2E8F0" stroke="#090D16" stroke-width="2"/>
          <rect x="61" y="0" width="8" height="100" fill="#E2E8F0" stroke="#090D16" stroke-width="2"/>
          <circle cx="18" cy="18" r="5.5" fill="#FACC15" stroke="#090D16" stroke-width="2"/>
          <circle cx="82" cy="18" r="5.5" fill="#FACC15" stroke="#090D16" stroke-width="2"/>
          <circle cx="18" cy="82" r="5.5" fill="#FACC15" stroke="#090D16" stroke-width="2"/>
          <circle cx="82" cy="82" r="5.5" fill="#FACC15" stroke="#090D16" stroke-width="2"/>
        </svg>`;

      case 'BRIDGE':
        return `<svg viewBox="0 0 100 100">
          <rect x="8" y="0" width="84" height="100" fill="rgba(6, 182, 212, 0.22)"/>
          <rect x="13" y="0" width="7" height="100" fill="#F59E0B" stroke="#090D16" stroke-width="2"/>
          <rect x="80" y="0" width="7" height="100" fill="#F59E0B" stroke="#090D16" stroke-width="2"/>
          <g fill="#475569" stroke="#090D16" stroke-width="1.8">
            <rect x="20" y="6"  width="60" height="12" rx="2"/>
            <rect x="20" y="26" width="60" height="12" rx="2"/>
            <rect x="20" y="46" width="60" height="12" rx="2"/>
            <rect x="20" y="66" width="60" height="12" rx="2"/>
            <rect x="20" y="84" width="60" height="12" rx="2"/>
          </g>
          <line x1="50" y1="0" x2="50" y2="100" stroke="#38BDF8" stroke-width="4"/>
          <rect x="31" y="0" width="8" height="100" fill="#F8FAFC" stroke="#090D16" stroke-width="2"/>
          <rect x="61" y="0" width="8" height="100" fill="#F8FAFC" stroke="#090D16" stroke-width="2"/>
        </svg>`;

      case 'CURVE':
        // Base 0° connects NORTH (50, 0) and EAST (100, 50)
        return `<svg viewBox="0 0 100 100">
          <path d="M 50 0 A 50 50 0 0 0 100 50" fill="none" stroke="#334155" stroke-width="46" stroke-dasharray="9 11"/>
          <path d="M 50 0 A 50 50 0 0 0 100 50" fill="none" stroke="rgba(56, 189, 248, 0.45)" stroke-width="4"/>
          <!-- Outer Steel Rail (R=64) -->
          <path d="M 36 0 A 64 64 0 0 0 100 64" fill="none" stroke="#090D16" stroke-width="11"/>
          <path d="M 36 0 A 64 64 0 0 0 100 64" fill="none" stroke="#CBD5E1" stroke-width="7"/>
          <!-- Inner Steel Rail (R=36) -->
          <path d="M 64 0 A 36 36 0 0 0 100 36" fill="none" stroke="#090D16" stroke-width="11"/>
          <path d="M 64 0 A 36 36 0 0 0 100 36" fill="none" stroke="#CBD5E1" stroke-width="7"/>
        </svg>`;

      case 'Y_SWITCH':
        // Base 0° connects SOUTH (50, 100) branching smoothly to EAST (100, 50) and WEST (0, 50)
        return `<svg viewBox="0 0 100 100">
          <path d="M 50 100 A 50 50 0 0 1 100 50" fill="none" stroke="#334155" stroke-width="42" stroke-dasharray="9 11"/>
          <path d="M 50 100 A 50 50 0 0 0 0 50" fill="none" stroke="#334155" stroke-width="42" stroke-dasharray="9 11"/>
          <path d="M 50 100 A 50 50 0 0 1 100 50" fill="none" stroke="rgba(56, 189, 248, 0.55)" stroke-width="4"/>
          <path d="M 50 100 A 50 50 0 0 0 0 50" fill="none" stroke="rgba(56, 189, 248, 0.55)" stroke-width="4"/>
          <path d="M 36 100 A 64 64 0 0 1 100 36" fill="none" stroke="#CBD5E1" stroke-width="7"/>
          <path d="M 64 100 A 36 36 0 0 1 100 64" fill="none" stroke="#CBD5E1" stroke-width="7"/>
          <path d="M 64 100 A 64 64 0 0 0 0 36" fill="none" stroke="#CBD5E1" stroke-width="7"/>
          <path d="M 36 100 A 36 36 0 0 0 0 64" fill="none" stroke="#CBD5E1" stroke-width="7"/>
        </svg>`;

      case 'SWITCH':
        // Base 0° has two parallel curved channels: N<->E and S<->W
        return `<svg viewBox="0 0 100 100">
          <path d="M 50 0 A 50 50 0 0 0 100 50" fill="none" stroke="#334155" stroke-width="40" stroke-dasharray="9 11"/>
          <path d="M 50 100 A 50 50 0 0 0 0 50" fill="none" stroke="#334155" stroke-width="40" stroke-dasharray="9 11"/>
          <path d="M 36 0 A 64 64 0 0 0 100 64" fill="none" stroke="#CBD5E1" stroke-width="6.5"/>
          <path d="M 64 0 A 36 36 0 0 0 100 36" fill="none" stroke="#CBD5E1" stroke-width="6.5"/>
          <path d="M 64 100 A 64 64 0 0 0 0 36" fill="none" stroke="#CBD5E1" stroke-width="6.5"/>
          <path d="M 36 100 A 36 36 0 0 0 0 64" fill="none" stroke="#CBD5E1" stroke-width="6.5"/>
        </svg>`;

      case 'CROSS':
        return `<svg viewBox="0 0 100 100">
          <g fill="#334155" stroke="#090D16" stroke-width="1.8">
            <rect x="22" y="8"  width="56" height="9" rx="2"/>
            <rect x="22" y="83" width="56" height="9" rx="2"/>
            <rect x="8"  y="22" width="9"  height="56" rx="2"/>
            <rect x="83" y="22" width="9"  height="56" rx="2"/>
          </g>
          <rect x="0" y="31" width="100" height="8" fill="#CBD5E1" stroke="#090D16" stroke-width="2"/>
          <rect x="0" y="61" width="100" height="8" fill="#CBD5E1" stroke="#090D16" stroke-width="2"/>
          <rect x="31" y="0" width="8" height="100" fill="#CBD5E1" stroke="#090D16" stroke-width="2"/>
          <rect x="61" y="0" width="8" height="100" fill="#CBD5E1" stroke="#090D16" stroke-width="2"/>
          <rect x="37" y="37" width="26" height="26" rx="4" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5"/>
          <circle cx="50" cy="50" r="6" fill="#FACC15"/>
        </svg>`;

      case 'OBSTACLE':
        return renderObstacleSVG(cell.kind);

      default:
        return '';
    }
  }

  // ==========================================================================
  // 7. 60-FPS CANVAS ARMORED LOCOMOTIVE, HEADLIGHT, SPARKS & WEATHER ENGINE
  // ==========================================================================
  class SaffarTrainRenderer {
    constructor() {
      this.canvas = document.getElementById('train-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.particles = [];
      this.weatherParticles = [];
      this.lightningAlpha = 0;
      this.trainPos = { x: 0, y: 0, angle: 0 };
      this.idleTimer = 0;
      this.rafId = null;
      this.lastTime = performance.now();
      this.runState = null;
    }

    startLoop() {
      // Driven by the single unified renderer.setAnimationLoop in TrainEngine3D when WebGL 3D is active,
      // or by a standalone 60 FPS requestAnimationFrame loop when running in 2D SVG + Canvas fallback mode!
      if (window.TrainEngine3D && window.TrainEngine3D.enabled && typeof window.TrainEngine3D.addFrameListener === 'function') {
        window.TrainEngine3D.addFrameListener((dt) => {
          if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
            return;
          }
          this.update(dt);
          this.draw();
        });
        return;
      }

      if (this._fallback2dRafStarted) return;
      this._fallback2dRafStarted = true;
      let lastTs = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      const step2D = (nowTs) => {
        const rawDt = ((nowTs || Date.now()) - lastTs) / 1000;
        lastTs = nowTs || Date.now();
        const dt = Math.max(0.001, Math.min(0.05, rawDt || 0.016));
        if (!window.TrainEngine3D || !window.TrainEngine3D.enabled) {
          this.update(dt);
          this.draw();
        }
        requestAnimationFrame(step2D);
      };
      requestAnimationFrame(step2D);
    }

    resizeCanvas() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (rect.width > 0 && rect.height > 0) {
        if (this.canvas.width !== Math.round(rect.width * dpr)) {
          this.canvas.width = Math.round(rect.width * dpr);
          this.canvas.height = Math.round(rect.height * dpr);
        }
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.width = rect.width;
        this.height = rect.height;
      }
    }

    getCellCenter(r, c) {
      if (!currentLevel || !this.width) return { x: 40, y: 40, cellSize: 60 };
      const cellW = this.width / currentLevel.cols;
      const cellH = this.height / currentLevel.rows;
      return {
        x: (c + 0.5) * cellW,
        y: (r + 0.5) * cellH,
        cellSize: Math.min(cellW, cellH)
      };
    }

    getEdgeMidpoint(r, c, dir) {
      const center = this.getCellCenter(r, c);
      const half = center.cellSize * 0.5;
      if (dir === 'N') return { x: center.x, y: center.y - half };
      if (dir === 'E') return { x: center.x + half, y: center.y };
      if (dir === 'S') return { x: center.x, y: center.y + half };
      if (dir === 'W') return { x: center.x - half, y: center.y };
      return { x: center.x, y: center.y };
    }

    resetToStart() {
      this.runState = null;
      this.particles = [];
      this.initWeatherParticles();
      this.resizeCanvas();
      if (!currentLevel) return;

      const startSpec = currentLevel.solutionPath[0];
      const center = this.getCellCenter(startSpec.r, startSpec.c);
      const exitDir = getTilePorts('START', startSpec.initRot)[0];
      const angle = DIR_DELTA[exitDir] ? DIR_DELTA[exitDir].angle : 0;

      this.trainPos = { x: center.x, y: center.y, angle };
    }

    initWeatherParticles() {
      this.weatherParticles = [];
      if (!currentLevel) return;
      const count = 28;
      for (let i = 0; i < count; i++) {
        this.weatherParticles.push({
          x: Math.random() * 360,
          y: Math.random() * 360,
          size: 1.5 + Math.random() * 3,
          speedX: (Math.random() - 0.5) * 35,
          speedY: -20 - Math.random() * 30,
          alpha: 0.25 + Math.random() * 0.55
        });
      }
    }

    startJourney(steps, onComplete) {
      if (!steps || steps.length < 2) return;
      this.resizeCanvas();

      this.runState = {
        steps,
        segIndex: 0,
        segProgress: 0,
        speed: 2.55 * getPreferredSpeedMult(),
        onComplete
      };
    }

    setSpeedMult(mult) {
      if (this.runState) {
        this.runState.speed = 2.55 * Math.max(1.0, Number(mult) || 1.0);
      }
    }

    spawnExhaustAndSparks(x, y, angleDeg, isCelebration = false) {
      const rad = (angleDeg * Math.PI) / 180;
      const backX = x - Math.cos(rad) * 10;
      const backY = y - Math.sin(rad) * 10;

      // 1. Turbine Exhaust Smoke
      this.particles.push({
        x: backX + (Math.random() * 6 - 3),
        y: backY + (Math.random() * 6 - 3),
        vx: -Math.cos(rad) * 20 + (Math.random() - 0.5) * 18,
        vy: -Math.sin(rad) * 20 - 12,
        r: 4 + Math.random() * 4,
        alpha: 0.75,
        life: 0,
        maxLife: 0.65,
        color: isCelebration ? '#38BDF8' : 'rgba(203, 213, 225, 0.65)',
        isSpark: false
      });

      // 2. Wheel Friction Fiery Sparks
      const sparkCount = isCelebration ? 4 : (getPreferredSpeedTier() >= 2 ? 3 : 1);
      for (let i = 0; i < sparkCount; i++) {
        this.particles.push({
          x: x + (Math.random() * 10 - 5),
          y: y + (Math.random() * 10 - 5),
          vx: (Math.random() - 0.5) * (isCelebration ? 110 : 65),
          vy: (Math.random() - 0.5) * (isCelebration ? 110 : 65),
          r: 2 + Math.random() * 2,
          alpha: 1,
          life: 0,
          maxLife: 0.42,
          color: Math.random() > 0.4 ? '#FACC15' : '#F97316',
          isSpark: true
        });
      }
    }

    updateWeather(dt) {
      if (!currentLevel || !this.width) return;
      const stId = currentLevel.stationId;

      if (this.lightningAlpha > 0) {
        this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.4);
      } else if (stId === 3 && Math.random() < dt * 0.18) {
        this.lightningAlpha = 0.65;
        if (window.GameAudio) window.GameAudio.playThunder();
      }

      for (const wp of this.weatherParticles) {
        if (stId === 3) {
          // Sector 3: High-velocity slanted rain
          wp.x -= 95 * dt;
          wp.y += 230 * dt;
        } else if (stId === 4) {
          // Sector 4: Horizontal crystal sandstorm
          wp.x += 120 * dt;
          wp.y += Math.sin(wp.x * 0.05) * 25 * dt;
        } else if (stId === 5) {
          // Sector 5: Rising volcanic magma embers
          wp.x += Math.sin(wp.y * 0.06) * 30 * dt;
          wp.y -= 55 * dt;
        } else {
          // Sector 1 & 2: Rising mist & forge sparks
          wp.x += wp.speedX * dt;
          wp.y += wp.speedY * dt;
        }

        if (wp.x < 0) wp.x += this.width;
        if (wp.x > this.width) wp.x -= this.width;
        if (wp.y < 0) wp.y += this.height;
        if (wp.y > this.height) wp.y -= this.height;
      }
    }

    update(dt) {
      this.resizeCanvas();
      if (!currentLevel) return;

      this.updateWeather(dt);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (!p.isSpark) p.r += dt * 6;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }

      // Idle state at START station
      if (!this.runState) {
        this.idleTimer += dt;
        const startSpec = currentLevel.solutionPath[0];
        const center = this.getCellCenter(startSpec.r, startSpec.c);
        this.trainPos.x = center.x;
        this.trainPos.y = center.y;
        return;
      }

      // Moving along connected path
      const rs = this.runState;
      rs.segProgress += dt * rs.speed;

      if (Math.random() < dt * (getPreferredSpeedTier() >= 2 ? 30 : 18)) {
        this.spawnExhaustAndSparks(this.trainPos.x, this.trainPos.y, this.trainPos.angle, false);
      }

      if (rs.segProgress >= 1) {
        rs.segProgress -= 1;
        rs.segIndex += 1;

        if (rs.segIndex >= rs.steps.length) {
          const last = rs.steps[rs.steps.length - 1];
          const endCenter = this.getCellCenter(last.r, last.c);
          this.trainPos.x = endCenter.x;
          this.trainPos.y = endCenter.y;
          for (let k = 0; k < 14; k++) {
            this.spawnExhaustAndSparks(endCenter.x, endCenter.y, this.trainPos.angle, true);
          }
          const cb = rs.onComplete;
          this.runState = null;
          if (typeof cb === 'function') cb();
          return;
        }

        const enteredStep = rs.steps[rs.segIndex];
        if (window.GameAudio) {
          window.GameAudio.playChug(rs.segIndex, getPreferredSpeedTier() >= 2, null, true);
        }
        checkAndCollectSparkAt(enteredStep.r, enteredStep.c);
      }

      const currStep = rs.steps[rs.segIndex];
      if (!currStep) return;

      const t = Math.min(1, Math.max(0, rs.segProgress));
      const cPos = this.getCellCenter(currStep.r, currStep.c);

      let p0, p1, p2;
      if (currStep.type === 'START') {
        p0 = { x: cPos.x, y: cPos.y };
        p2 = this.getEdgeMidpoint(currStep.r, currStep.c, currStep.exitDir);
        p1 = { x: (p0.x + p2.x) * 0.5, y: (p0.y + p2.y) * 0.5 };
      } else if (currStep.type === 'END') {
        p0 = this.getEdgeMidpoint(currStep.r, currStep.c, currStep.enterDir);
        p2 = { x: cPos.x, y: cPos.y };
        p1 = { x: (p0.x + p2.x) * 0.5, y: (p0.y + p2.y) * 0.5 };
      } else {
        p0 = this.getEdgeMidpoint(currStep.r, currStep.c, currStep.enterDir);
        p2 = this.getEdgeMidpoint(currStep.r, currStep.c, currStep.exitDir);
        p1 = { x: cPos.x, y: cPos.y };
      }

      const inv = 1 - t;
      const x = inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x;
      const y = inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y;
      const dx = 2 * inv * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
      const dy = 2 * inv * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);

      this.trainPos.x = x;
      this.trainPos.y = y;
      if (Math.hypot(dx, dy) > 0.001) {
        this.trainPos.angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      }
    }

    drawWeather(ctx) {
      if (!currentLevel) return;
      const stId = currentLevel.stationId;

      for (const wp of this.weatherParticles) {
        ctx.save();
        ctx.globalAlpha = wp.alpha;
        if (stId === 3) {
          // Slanted rain streak
          ctx.strokeStyle = '#7DD3FC';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(wp.x, wp.y);
          ctx.lineTo(wp.x - 5, wp.y + 12);
          ctx.stroke();
        } else {
          ctx.fillStyle =
            stId === 1 ? '#34D399' :
            stId === 2 ? '#F59E0B' :
            stId === 4 ? '#C084FC' : '#EF4444';
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, wp.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (this.lightningAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(224, 242, 254, ${this.lightningAlpha * 0.45})`;
        ctx.fillRect(0, 0, this.width, this.height);
        ctx.restore();
      }
    }

    draw() {
      if (!this.ctx || !this.width) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      if (!currentLevel) return;

      // 1. Draw Environmental Weather Layer
      this.drawWeather(ctx);

      const skin = TRAIN_SKINS.find(s => s.id === gameState.equippedSkin) || TRAIN_SKINS[0];
      const cellInfo = this.getCellCenter(0, 0);
      const len = Math.max(20, cellInfo.cellSize * 0.44);
      const wid = Math.max(14, cellInfo.cellSize * 0.28);

      // 2. Draw Armored High-Speed Turbine Locomotive (Rotated along track tangent)
      ctx.save();
      ctx.translate(this.trainPos.x, this.trainPos.y);
      ctx.rotate((this.trainPos.angle * Math.PI) / 180);

      // Dynamic Headlight Beam Cone projecting forward (+X)
      const beamLen = getPreferredSpeedTier() >= 2 ? len * 2.6 : len * 2.1;
      const beamGrad = ctx.createLinearGradient(len * 0.4, 0, beamLen, 0);
      beamGrad.addColorStop(0, skin.beamColor);
      beamGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(len * 0.4, 0);
      ctx.lineTo(beamLen, -wid * 1.45);
      ctx.lineTo(beamLen, wid * 1.45);
      ctx.closePath();
      ctx.fill();

      // Side Piston / Wheel Assemblies
      ctx.fillStyle = '#475569';
      ctx.fillRect(-len * 0.55, -wid * 0.9, len * 0.9, wid * 1.8);

      // Heavy Armored Chassis Body
      ctx.fillStyle = skin.armorColor;
      ctx.strokeStyle = skin.trimColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-len * 0.65, -wid * 0.72, len * 1.2, wid * 1.44, 5);
      ctx.fill();
      ctx.stroke();

      // Inner Hull Plating
      ctx.fillStyle = skin.hullColor;
      ctx.beginPath();
      ctx.roundRect(-len * 0.5, -wid * 0.52, len * 0.9, wid * 1.04, 3);
      ctx.fill();

      // Angled V-Shaped Front Steel Cowcatcher / Plow (+X nose)
      ctx.fillStyle = skin.trimColor;
      ctx.strokeStyle = '#090D16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(len * 0.52, -wid * 0.68);
      ctx.lineTo(len * 0.85, 0);
      ctx.lineTo(len * 0.52, wid * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Central Plasma Reactor Core
      ctx.fillStyle = skin.coreColor;
      ctx.strokeStyle = '#090D16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, wid * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, wid * 0.16, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 3. Draw Exhaust Smoke & Wheel Friction Sparks
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  const trainAnimator = new SaffarTrainRenderer();

  // ==========================================================================
  // 8. LEVEL LOADING, BOARD RENDERING & GAMEPLAY INTERACTION
  // ==========================================================================
  function buildLevelBoard(level) {
    const rows = level.rows;
    const cols = level.cols;
    const grid = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => ({
        r,
        c,
        type: 'STRAIGHT',
        rot: 0,
        visualRot: 0,
        solRot: 0,
        isSolutionTile: false,
        rotatable: true,
        hintLocked: false,
        hasSpark: false
      }))
    );

    (level.decoys || []).forEach(d => {
      if (grid[d.r] && grid[d.r][d.c]) {
        const rotatable = (d.type === 'STRAIGHT' || d.type === 'CURVE' || d.type === 'BRIDGE' || d.type === 'Y_SWITCH' || d.type === 'SWITCH');
        grid[d.r][d.c] = {
          r: d.r,
          c: d.c,
          type: d.type,
          rot: d.initRot,
          visualRot: d.initRot,
          solRot: d.initRot,
          isSolutionTile: false,
          rotatable,
          hintLocked: false,
          hasSpark: false
        };
      }
    });

    (level.obstacles || []).forEach(ob => {
      if (grid[ob.r] && grid[ob.r][ob.c]) {
        grid[ob.r][ob.c] = {
          r: ob.r,
          c: ob.c,
          type: 'OBSTACLE',
          kind: ob.kind,
          label: ob.label,
          rot: 0,
          visualRot: 0,
          solRot: 0,
          isSolutionTile: false,
          rotatable: false,
          hintLocked: false,
          hasSpark: false
        };
      }
    });

    (level.solutionPath || []).forEach(sp => {
      if (grid[sp.r] && grid[sp.r][sp.c]) {
        const rotatable = !sp.anchorLocked && (sp.type === 'STRAIGHT' || sp.type === 'CURVE' || sp.type === 'BRIDGE' || sp.type === 'Y_SWITCH' || sp.type === 'SWITCH');
        grid[sp.r][sp.c] = {
          r: sp.r,
          c: sp.c,
          type: sp.type,
          rot: sp.initRot,
          visualRot: sp.initRot,
          solRot: sp.solRot,
          solEnterDir: sp.enterDir || null,
          solExitDir: sp.exitDir || null,
          isSolutionTile: true,
          rotatable,
          hintLocked: Boolean(sp.anchorLocked),
          hasSpark: false,
          gearLinkId: sp.gearLinkId || null,
          signalTriggerColor: sp.signalTriggerColor || null,
          signalGateColor: sp.signalGateColor || null
        };
      }
    });

    if (level.isDualTrainLevel && Array.isArray(level.secondarySolutionPath)) {
      level.secondarySolutionPath.forEach(sp => {
        if (grid[sp.r] && grid[sp.r][sp.c]) {
          const rotatable = !sp.anchorLocked && (sp.type === 'STRAIGHT' || sp.type === 'CURVE' || sp.type === 'BRIDGE' || sp.type === 'Y_SWITCH' || sp.type === 'SWITCH');
          grid[sp.r][sp.c] = {
            r: sp.r,
            c: sp.c,
            type: sp.type,
            rot: sp.initRot,
            visualRot: sp.initRot,
            solRot: sp.solRot,
            solEnterDir: sp.enterDir || null,
            solExitDir: sp.exitDir || null,
            isSolutionTile: true,
            rotatable,
            hintLocked: Boolean(sp.anchorLocked),
            hasSpark: false,
            gearLinkId: sp.gearLinkId || null,
            signalTriggerColor: sp.signalTriggerColor || null,
            signalGateColor: sp.signalGateColor || null
          };
        }
      });
    }

    (level.sparks || []).forEach(([sr, sc]) => {
      if (grid[sr] && grid[sr][sc]) {
        grid[sr][sc].hasSpark = true;
      }
    });

    return grid;
  }

  function saveMidLevelSession() {
    if (!currentLevel || isAutoPlaytestRunning || window.__HEADLESS_CI_TEST === true || isEndlessMarathonMode) return;
    if (!boardGrid || !boardGrid.length) return;
    try {
      gameState.activeSession = {
        levelId: currentLevel.id,
        remainingMoves: remainingMoves,
        movesSpentInLevel: movesSpentInLevel,
        isDailyChallenge: Boolean(isDailyChallengeMode),
        train1Delivered: Boolean(train1Delivered),
        train2Delivered: Boolean(train2Delivered),
        collectedSparks: Array.from(collectedSparksSet),
        deliveredSignals: Array.from(deliveredUnlockedSignals),
        rots: boardGrid.map(row => row.map(c => ({
          rot: c.rot,
          visualRot: c.visualRot,
          hintLocked: Boolean(c.hintLocked)
        })))
      };
      saveState();
    } catch (_) {}
  }

  function clearMidLevelSession() {
    if (!gameState || !gameState.activeSession) return;
    gameState.activeSession = null;
    saveState();
  }

  function startLevel(levelId, showStory = true, isDailyChallenge = false, allowResumeSession = true, isEndlessWave = false) {
    const level = window.GameLevels.LEVELS.find(l => l.id === levelId);
    if (!level) return;

    if (autoLaunchTimer) {
      clearTimeout(autoLaunchTimer);
      autoLaunchTimer = null;
    }
    if (liveAutoPlayTimer) {
      clearTimeout(liveAutoPlayTimer);
      liveAutoPlayTimer = null;
    }

    if (levelId !== trialSkinLevelId) {
      trialSkinIdForCurrentLevel = null;
      trialSkinLevelId = null;
    }
    isDailyChallengeMode = Boolean(isDailyChallenge);
    completedWasDailyChallenge = false;
    isEndlessMarathonMode = Boolean(isEndlessWave);
    completedWasEndless = false;
    undoMoveStack = [];
    deliveredUnlockedSignals.clear();
    lastHumanTappedKey = '';
    lastHumanTapTime = 0;
    movesSpentInLevel = 0;
    lastPerfectBonus = 0;
    lastBossBonus = 0;
    if (!isAutoPlaytestRunning && !isDailyChallenge && !isEndlessMarathonMode) {
      lastCampaignLevelId = level.id;
      gameState.lastPlayedLevel = level.id;
      saveState();
    }
    const effSkinId = getEffectiveSkinId();
    if (window.GameAudio && typeof window.GameAudio.setLocomotiveSkin === 'function') {
      window.GameAudio.setLocomotiveSkin(effSkinId);
    }
    const perks = getActiveSkinPerks(effSkinId);

    const hubPerks = (!isAutoPlaytestRunning) ? getStationHubPerks() : { extraStormSec: 0, extraSpecialMoves: 0, victoryCoinPct: 0 };
    const specialMoveBonus = (level.isDualTrainLevel || isBossLevel(level.id)) ? (hubPerks.extraSpecialMoves || 0) : 0;
    currentLevel = level;
    lastUnlockedSignalCount = 0;
    boardGrid = buildLevelBoard(level);
    remainingMoves = level.maxMoves + (perks.extraMoves || 0) + specialMoveBonus;
    isPathComplete = false;
    isTrainRunning = false;

    // V12.0: Sync player's persistent preferred train speed [1 / 2 / 3] BEFORE launch!
    const prefSpeedTier = getPreferredSpeedTier();
    if (window.TrainEngine3D && typeof window.TrainEngine3D.setLiveSpeedMultiplier === 'function') {
      window.TrainEngine3D.setLiveSpeedMultiplier(getPreferredSpeedMult());
    }
    updateLiveDispatchBar(false, prefSpeedTier);

    // V12.0: Restore saved mid-level board state if reopening the same unfinished mission
    let restoredMidSession = false;
    let restoredTrain1 = false;
    let restoredTrain2 = !level.isDualTrainLevel;
    let restoredSparks = [];
    let restoredSignals = [];
    if (
      allowResumeSession &&
      !isEndlessMarathonMode &&
      !isAutoPlaytestRunning &&
      window.__HEADLESS_CI_TEST !== true &&
      gameState.activeSession &&
      gameState.activeSession.levelId === level.id &&
      Boolean(gameState.activeSession.isDailyChallenge) === Boolean(isDailyChallenge) &&
      Array.isArray(gameState.activeSession.rots) &&
      gameState.activeSession.rots.length === level.rows
    ) {
      try {
        for (let r = 0; r < level.rows; r++) {
          for (let c = 0; c < level.cols; c++) {
            const sCell = gameState.activeSession.rots[r] && gameState.activeSession.rots[r][c];
            if (sCell && boardGrid[r] && boardGrid[r][c] && boardGrid[r][c].rotatable) {
              boardGrid[r][c].rot = ((Number(sCell.rot) % 360) + 360) % 360;
              boardGrid[r][c].visualRot = Number(sCell.visualRot || sCell.rot || 0);
              if (sCell.hintLocked) boardGrid[r][c].hintLocked = true;
            }
          }
        }
        const savedRem = Number(gameState.activeSession.remainingMoves);
        if (Number.isFinite(savedRem) && savedRem >= 0) {
          remainingMoves = savedRem;
        }
        movesSpentInLevel = Math.max(0, Number(gameState.activeSession.movesSpentInLevel) || 0);
        restoredTrain1 = Boolean(gameState.activeSession.train1Delivered);
        restoredTrain2 = level.isDualTrainLevel ? Boolean(gameState.activeSession.train2Delivered) : true;
        if (Array.isArray(gameState.activeSession.collectedSparks)) {
          restoredSparks = gameState.activeSession.collectedSparks;
        }
        if (Array.isArray(gameState.activeSession.deliveredSignals)) {
          restoredSignals = gameState.activeSession.deliveredSignals;
        }
        restoredMidSession = true;
      } catch (_) {}
    }

    // Initialize 2-Step Zero-Friction Interactive Spotlight Coach on Mission 1 (first play)
    if (level.id === 1 && !gameState.tutorialSeen && !gameState.tutorialCompleted && !isAutoPlaytestRunning && !isDailyChallenge && !isEndlessMarathonMode) {
      tutorialStep = 1;
      lastTrackedTutStep = 0;
    } else {
      tutorialStep = 0;
    }

    train1Delivered = restoredMidSession ? restoredTrain1 : false;
    train2Delivered = restoredMidSession ? restoredTrain2 : !level.isDualTrainLevel;
    collectedSparksSet.clear();
    if (restoredMidSession) {
      restoredSparks.forEach(sk => collectedSparksSet.add(sk));
      restoredSignals.forEach(sg => deliveredUnlockedSignals.add(sg));
    }
    doubleCoinsClaimed = false;

    comboMultiplier = 1;
    maxComboReached = 1;
    lastCorrectRotateTime = 0;

    window.AdMobBridge.resetLevelAdTracker();
    levelStartTimestampMs = Date.now();
    trackAnalyticsEvent('level_start', {
      level_id: level.id,
      sector_id: level.stationId,
      mode: isDailyChallengeMode ? 'daily' : (isEndlessMarathonMode ? 'endless' : 'campaign'),
      is_dual: level.isDualTrainLevel ? 1 : 0,
      lang: (gameState && gameState.lang) || 'ar',
      skin: effSkinId,
      resumed: restoredMidSession ? 1 : 0
    });
    showScreen('screen-game');
    if (window.GameAudio) {
      if (typeof window.GameAudio.setTrainDispatchState === 'function') {
        window.GameAudio.setTrainDispatchState(false);
      }
      window.GameAudio.startBGM(level.stationId, level.id);
    }

    // V13.0.1: Always reset camera mode out of 1st-Person Cab View when starting a new mission so the puzzle board opens in full 3D view!
    if (window.TrainEngine3D && window.TrainEngine3D.cameraMode === 'CAB_1ST') {
      if (typeof window.TrainEngine3D.toggleCabCamera === 'function') {
        window.TrainEngine3D.toggleCabCamera(false);
      } else {
        window.TrainEngine3D.cameraMode = 'ISO_25D';
      }
    }
    updateLiveDispatchBar(false);

    renderGameplayHUD();
    renderBoardDOM();

    const rentBtn = document.getElementById('btn-rent-train');
    if (rentBtn) {
      const superTrainIds = ['bullet_shinkansen', 'haramain_express', 'maglev_600', 'gold_vip'];
      const alreadyUsingSuper = superTrainIds.includes(effSkinId);
      rentBtn.hidden = alreadyUsingSuper;
    }

    if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
      const activeSkin = TRAIN_SKINS.find(s => s.id === effSkinId) || TRAIN_SKINS[0];
      window.TrainEngine3D.zoomFactor = 1.00;
      window.TrainEngine3D.onResize();
      window.TrainEngine3D.buildLevelScene(level, boardGrid, activeSkin);
      window.TrainEngine3D.updateCameraFramingForGrid(true);
      setTimeout(() => {
        if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
          window.TrainEngine3D.onResize();
          updateLevel1TutorialPointer();
    updateUndoButtonState();
    showMechanicDiscoveryIfNeeded(currentLevel);
        }
      }, 16);
    } else if (window.TrainEngine3D) {
      window.TrainEngine3D.currentLevel = level;
    }

    // Apply locomotive auto-lock perk at level start (skip on Mission 1 while 4-Step Tutorial is active so Step 1 rail rotation is playable!)
    if (!restoredMidSession && perks.autoLockCount > 0 && !(level.id === 1 && tutorialStep > 0)) {
      applySmartHintEffect(perks.autoLockCount, true);
    } else {
      if (restoredMidSession && window.TrainEngine3D && window.TrainEngine3D.enabled) {
        for (let rr = 0; rr < level.rows; rr++) {
          for (let cc = 0; cc < level.cols; cc++) {
            if (boardGrid[rr][cc] && boardGrid[rr][cc].hintLocked) {
              window.TrainEngine3D.lockTile3D(rr, cc);
            }
          }
        }
      }
      evaluateBoardConnectivity(false);
    }
    if (window.TrainEngine3D && window.TrainEngine3D.assetSystem && typeof window.TrainEngine3D.assetSystem.onReady === 'function') {
      window.TrainEngine3D.assetSystem.onReady(() => {
        if (currentLevel && currentLevel.id === level.id) {
          evaluateBoardConnectivity(false);
          updateLevel1TutorialPointer();
    updateUndoButtonState();
    showMechanicDiscoveryIfNeeded(currentLevel);
        }
      });
    }

    updateLevel1TutorialPointer();
    updateUndoButtonState();
    showMechanicDiscoveryIfNeeded(currentLevel);

    const bossBannerEl = document.getElementById('boss-stage-banner');
    const bossTextEl = document.getElementById('boss-banner-text');
    if (bossBannerTimer) {
      clearTimeout(bossBannerTimer);
      bossBannerTimer = null;
    }
    if (bossBannerEl) {
      if (isBossLevel(level.id) && !isAutoPlaytestRunning) {
        if (bossTextEl) {
          bossTextEl.textContent = tf('bossStageBanner', { id: level.id });
        }
        bossBannerEl.hidden = false;
        bossBannerTimer = setTimeout(() => {
          if (bossBannerEl) bossBannerEl.hidden = true;
        }, 3200);
      } else {
        bossBannerEl.hidden = true;
      }
    }

    trainAnimator.resetToStart();
    startStormTimer((level.timeLimit || 65) + (perks.extraTimeSec || 0) + (hubPerks.extraStormSec || 0));
    if ((perks.autoFreezeSec || 0) > 0) {
      stormFrozenUntil = Date.now() + (perks.autoFreezeSec * 1000);
      const stripEl = document.getElementById('storm-timer-strip');
      if (stripEl) stripEl.classList.add('timer-frozen');
    }

    const toastEl = document.getElementById('ui-toast');
    if (toastEl) toastEl.hidden = true;

    // V12.0: Automatically present Sector Character Introductions (`preDialogue`) on first visit
    // to Sector opening missions (1, 11, 21, 31, 41, 51, 61, 71, 81, 91) and Mission 8 (Dual-Train debut)!
    let suppressAutoDialogue = Boolean(isAutoPlaytestRunning || window.__HEADLESS_CI_TEST === true || isDailyChallenge || isEndlessMarathonMode);
    try {
      const qStr = (typeof window !== 'undefined' && window.location) ? (window.location.search || '') : '';
      if (qStr.includes('nomodal=1') || qStr.includes('autoplaytest=1') || qStr.includes('solve=1') || qStr.includes('ready=1')) {
        suppressAutoDialogue = true;
      }
    } catch (_) {}

    if (!gameState.seenDialogues || typeof gameState.seenDialogues !== 'object') {
      gameState.seenDialogues = {};
    }

    if (
      !suppressAutoDialogue &&
      SECTOR_OPENING_DIALOGUE_LEVELS.has(level.id) &&
      !gameState.seenDialogues[level.id] &&
      Array.isArray(level.preDialogue) &&
      level.preDialogue.length > 0
    ) {
      gameState.seenDialogues[level.id] = true;
      saveState();
      const coachEl = document.getElementById('tutorial-spotlight-coach');
      if (coachEl) coachEl.hidden = true;
      openDialogueModal(level.stationId, buildMissionCrewDialogue(level, level.preDialogue), () => {
        updateLevel1TutorialPointer();
      });
    } else if (restoredMidSession) {
      showToast(tf('toastResumedFmt', { id: level.id }));
    } else if (showStory && level.id === 1) {
      showToast(t('toastMission1Intro'));
    } else if (isBossLevel(level.id)) {
      showToast(tf('toastBossIntroFmt', { id: level.id }));
    } else if (level.isDualTrainLevel) {
      showToast(t('toastDualIntro'));
    } else if (perks.autoLockCount > 0 || (perks.autoFreezeSec || 0) > 0) {
      const skinTitle = getSkinName(perks.skin);
      const freezeSuffix = (perks.autoFreezeSec || 0) > 0
        ? tf('toastSkinFreezeSuffixFmt', { sec: perks.autoFreezeSec })
        : '';
      showToast(tf('toastSkinPerkFmt', {
        skin: skinTitle,
        locks: perks.autoLockCount || 0,
        freeze: freezeSuffix
      }));
    }
  }

  function completeMission1Tutorial() {
    const wasCompleted = Boolean(gameState && gameState.tutorialCompleted);
    tutorialStep = 0;
    if (gameState) {
      gameState.tutorialSeen = true;
      gameState.tutorialCompleted = true;
      saveState();
    }
    if (!wasCompleted) {
      trackAnalyticsEvent('tutorial_completed', {
        level_id: 1,
        lang: (gameState && gameState.lang) || 'ar'
      });
    }
    const coachEl = document.getElementById('tutorial-spotlight-coach');
    if (coachEl) coachEl.hidden = true;
    const pointerEl = document.getElementById('tutorial-hand-pointer');
    if (pointerEl) pointerEl.hidden = true;
  }

  function positionSpotlightRingOverElement(ringEl, targetEl, padPx = 8) {
    if (!ringEl || !targetEl) return false;
    const rect = targetEl.getBoundingClientRect();
    if (!rect || rect.width < 8 || rect.height < 8) return false;
    ringEl.style.left = `${Math.round(rect.left - padPx)}px`;
    ringEl.style.top = `${Math.round(rect.top - padPx)}px`;
    ringEl.style.width = `${Math.round(rect.width + padPx * 2)}px`;
    ringEl.style.height = `${Math.round(rect.height + padPx * 2)}px`;
    return true;
  }

  function updateLevel1TutorialPointer() {
    const pointerEl = document.getElementById('tutorial-hand-pointer');
    const labelEl = document.getElementById('tutorial-hand-label');
    const coachEl = document.getElementById('tutorial-spotlight-coach');
    const ringEl = document.getElementById('tutorial-spotlight-ring');
    const cardEl = document.getElementById('tutorial-coach-card');
    const badgeEl = document.getElementById('tutorial-step-badge');
    const titleEl = document.getElementById('tutorial-coach-title');
    const descEl = document.getElementById('tutorial-coach-desc');
    const actionsEl = document.getElementById('tutorial-coach-actions');
    const skipBtn = document.getElementById('btn-tutorial-skip');
    const nextBtn = document.getElementById('btn-tutorial-next');
    const dlgModal = document.getElementById('modal-dialogue');

    if (
      !currentLevel ||
      currentLevel.id !== 1 ||
      isTrainRunning ||
      isAutoPlaytestRunning ||
      (gameState && (gameState.tutorialSeen || gameState.tutorialCompleted)) ||
      tutorialStep <= 0 ||
      (dlgModal && !dlgModal.hidden)
    ) {
      if (pointerEl) pointerEl.hidden = true;
      if (coachEl) coachEl.hidden = true;
      return;
    }

    // Streamlined 2-Step First-Minute Tutorial: stay on Step 1 (rotate rails) until path connects, then Step 4 (Launch!)
    if (isPathComplete && tutorialStep < 4) {
      tutorialStep = 4;
    }

    let targetCell = null;
    for (const sp of (currentLevel.solutionPath || [])) {
      const cell = boardGrid[sp.r] && boardGrid[sp.r][sp.c];
      if (cell && cell.rotatable && !cell.hintLocked && !isTileAtSolution(cell)) {
        targetCell = cell;
        break;
      }
    }

    const effectiveStep = (tutorialStep >= 4 && isPathComplete) ? 4 : 1;

    if (skipBtn) skipBtn.textContent = t('dialogueSkip');
    if (nextBtn) nextBtn.textContent = `${t('dialogueNext')} ◀`;
    if (cardEl) cardEl.setAttribute('dir', isEn() ? 'ltr' : 'rtl');

    if (lastTrackedTutStep !== effectiveStep) {
      lastTrackedTutStep = effectiveStep;
      trackAnalyticsEvent('tutorial_step', {
        step: effectiveStep === 4 ? 2 : 1,
        raw_step: effectiveStep,
        skipped: 0,
        moves_used: movesSpentInLevel,
        lang: (gameState && gameState.lang) || 'en'
      });
    }

    if (effectiveStep === 1) {
      if (!targetCell) {
        tutorialStep = 4;
        updateLevel1TutorialPointer();
        return;
      }
      if (badgeEl) badgeEl.textContent = '1 / 2';
      if (titleEl) titleEl.textContent = t('tutStep1Title');
      if (descEl) descEl.textContent = t('tutStep1Desc');
      if (actionsEl) actionsEl.hidden = true;
      if (cardEl) cardEl.classList.remove('dock-above-bottom');

      let xPct = ((targetCell.c + 0.5) / Math.max(1, currentLevel.cols)) * 100;
      let yPct = ((targetCell.r + 0.5) / Math.max(1, currentLevel.rows)) * 100;
      if (window.TrainEngine3D && window.TrainEngine3D.enabled && typeof window.TrainEngine3D.getCellScreenPercent === 'function') {
        const proj = window.TrainEngine3D.getCellScreenPercent(targetCell.r, targetCell.c);
        if (proj && typeof proj.xPct === 'number' && typeof proj.yPct === 'number') {
          xPct = proj.xPct;
          yPct = proj.yPct;
        }
      }
      if (pointerEl) {
        if (labelEl) labelEl.textContent = t('tutorialTapToRotate');
        pointerEl.style.left = `${xPct.toFixed(1)}%`;
        pointerEl.style.top = `${yPct.toFixed(1)}%`;
        pointerEl.hidden = false;
      }
      const domCell = document.getElementById(`cell-${targetCell.r}-${targetCell.c}`);
      const frameEl = document.getElementById('board-frame');
      if (ringEl && frameEl) {
        const fRect = frameEl.getBoundingClientRect();
        const cx = fRect.left + (xPct / 100) * fRect.width;
        const cy = fRect.top + (yPct / 100) * fRect.height;
        ringEl.style.left = `${Math.round(cx - 34)}px`;
        ringEl.style.top = `${Math.round(cy - 34)}px`;
        ringEl.style.width = '68px';
        ringEl.style.height = '68px';
      } else if (ringEl && domCell) {
        positionSpotlightRingOverElement(ringEl, domCell, 6);
      }
      if (coachEl) coachEl.hidden = false;
    } else {
      if (pointerEl) pointerEl.hidden = true;
      if (badgeEl) badgeEl.textContent = '2 / 2';
      if (titleEl) titleEl.textContent = t('tutStep4Title');
      if (descEl) descEl.textContent = t('tutStep4Desc');
      if (actionsEl) actionsEl.hidden = true;
      if (cardEl) cardEl.classList.add('dock-above-bottom');
      positionSpotlightRingOverElement(ringEl, document.getElementById('btn-launch-train'), 6);
      if (coachEl) coachEl.hidden = false;
    }
  }

  function renderGameplayHUD() {
    if (!currentLevel) return;
    const station = window.GameLevels.STATIONS.find(s => s.id === currentLevel.stationId);

    const appShell = document.getElementById('app-shell');
    if (appShell && station) {
      appShell.setAttribute('data-sector-theme', String(station.id));
    }

    const stNameEl = document.getElementById('hud-station-name');
    if (stNameEl) {
      stNameEl.textContent = station
        ? tf('hudSectorFmt', { icon: station.icon, id: station.id, name: getStationName(station) })
        : t('gameTitle');
    }
    const lvlTitleEl = document.getElementById('hud-level-title');
    if (lvlTitleEl) {
      const isSpecialHud = Boolean(currentLevel.isDualTrainLevel || isBossLevel(currentLevel.id));
      const stIcon = (!isSpecialHud && station) ? `${station.icon} ` : '';
      const rawBadges = ((currentLevel.isDualTrainLevel ? '🚆×2' : '') + (isBossLevel(currentLevel.id) ? (currentLevel.isDualTrainLevel ? ' 👑' : '👑') : '')).trim();
      const isArHud = ((gameState && gameState.lang) || 'ar') === 'ar';
      const badges = rawBadges ? (isArHud ? `\u200F • \u200F\u2066${rawBadges}\u2069` : ` • ${rawBadges}`) : '';
      lvlTitleEl.textContent = tf('hudLevelFmt', { icon: stIcon, id: currentLevel.id, badges });
    }
    const camLabelEl = document.getElementById('camera-mode-label');
    if (camLabelEl && window.TrainEngine3D) {
      const cm = window.TrainEngine3D.cameraMode;
      camLabelEl.textContent = (cm === 'TOP_TACTICAL') ? t('hudCamTop') : (cm === 'CAB_1ST' ? t('hudCamCab') : t('hudCam3D'));
    }
    syncCabViewOverlayHUD();

    updateMovesHUD();
    updateComboHUD();

    const avatarBox = document.getElementById('hud-char-avatar');
    if (avatarBox) avatarBox.innerHTML = getCharacterPortraitSVG(currentLevel.tipSpeaker || 'amal');
    const charNameEl = document.getElementById('hud-char-name');
    if (charNameEl) {
      charNameEl.textContent = getNpcDisplayName(
        currentLevel.tipSpeaker || 'amal',
        currentLevel.tipSpeakerName || 'المهندسة أمل',
        currentLevel.tipSpeakerNameEn || 'Engineer Amal'
      );
    }
    const tipTextEl = document.getElementById('hud-tip-text');
    if (tipTextEl) {
      const curTipLang = (gameState && gameState.lang) || 'ar';
      tipTextEl.textContent = curTipLang === 'ar'
        ? (currentLevel.tipText || '')
        : (curTipLang === 'en'
          ? (currentLevel.tipTextEn || currentLevel.tipText || '')
          : tf('hudCrewTipFmt', { rows: currentLevel.rows, cols: currentLevel.cols }));
    }

    const boardFrame = document.getElementById('board-frame');
    const is3D = Boolean(window.TrainEngine3D && window.TrainEngine3D.enabled);
    boardFrame.className = `board-frame ${station ? station.themeClass : 'station-theme-1'}${is3D ? ' mode-3d-active' : ''}`;

    const launchBtn = document.getElementById('btn-launch-train');
    launchBtn.classList.remove('path-ready-pulse');
    document.getElementById('btn-launch-label').textContent = t('btnLaunchReady');
    const sparksInitEl = document.getElementById('hud-sparks-count');
    if (sparksInitEl) sparksInitEl.textContent = `${Math.min(3, collectedSparksSet.size)}/3`;

    updateHintButtonBadge();
  }

  function updateMovesHUD() {
    const movesEl = document.getElementById('hud-moves-count');
    const pillEl = document.getElementById('hud-moves-pill');
    const iconEl = document.getElementById('hud-moves-icon') || (pillEl && pillEl.querySelector('.cap-icon'));
    if (!movesEl || !pillEl) return;
    movesEl.textContent = String(remainingMoves);

    pillEl.classList.remove('moves-open', 'moves-warn', 'moves-danger');
    if (remainingMoves <= 0) {
      pillEl.classList.add('moves-danger');
      if (iconEl) iconEl.textContent = '🔒';
    } else if (remainingMoves <= 3) {
      pillEl.classList.add('moves-warn');
      if (iconEl) iconEl.textContent = '🔄';
    } else {
      pillEl.classList.add('moves-open');
      if (iconEl) iconEl.textContent = '🔓';
    }
  }

  function updateComboHUD() {
    const comboEl = document.getElementById('hud-combo-count');
    const pillEl = document.getElementById('hud-combo-pill');
    if (!comboEl || !pillEl) return;
    comboEl.textContent = `×${comboMultiplier}`;
    pillEl.classList.toggle('combo-active', comboMultiplier > 1);
  }

  function updateHintButtonBadge() {
    const badge = document.getElementById('hint-btn-badge');
    if (!badge) return;
    if (gameState.hints > 0) {
      badge.textContent = `${gameState.hints} 💡`;
    } else {
      badge.textContent = t('badgeFreeAd');
    }
  }

  function renderBoardDOM() {
    const gridEl = document.getElementById('puzzle-grid');
    if (!gridEl || !currentLevel) return;

    gridEl.className = `puzzle-grid grid-${currentLevel.rows}x${currentLevel.cols}`;
    gridEl.innerHTML = '';

    for (let r = 0; r < currentLevel.rows; r++) {
      for (let c = 0; c < currentLevel.cols; c++) {
        const cell = boardGrid[r][c];
        const cellDiv = document.createElement('div');
        cellDiv.id = `cell-${r}-${c}`;
        cellDiv.className = 'grid-cell';

        if (cell.rotatable) cellDiv.classList.add('rotatable');
        if (cell.type === 'FIXED_STRAIGHT' || cell.type === 'CROSS') cellDiv.classList.add('cell-fixed');
        if (cell.type === 'OBSTACLE') cellDiv.classList.add('cell-obstacle');
        if (cell.type === 'START' || cell.type === 'START_2') cellDiv.classList.add('cell-start');
        if (cell.type === 'END' || cell.type === 'END_2') cellDiv.classList.add('cell-end');

        const rotator = document.createElement('div');
        rotator.id = `rotator-${r}-${c}`;
        rotator.className = 'tile-rotator';
        rotator.style.transform = `rotate(${cell.visualRot}deg)`;
        rotator.innerHTML = renderTileSVG(cell);
        cellDiv.appendChild(rotator);

        if (cell.hasSpark) {
          const sparkDiv = document.createElement('div');
          sparkDiv.id = `spark-${r}-${c}`;
          sparkDiv.className = 'cell-spark-marker';
          sparkDiv.innerHTML = renderSparkStarSVG();
          cellDiv.appendChild(sparkDiv);
        }

        cellDiv.addEventListener('click', () => onCellTapped(r, c));
        gridEl.appendChild(cellDiv);
      }
    }
  }

  function onCellTapped(r, c) {
    if (!currentLevel || isTrainRunning) return;
    const cell = boardGrid[r][c];

    if (!cell.rotatable || cell.hintLocked) {
      if (window.GameAudio) window.GameAudio.playFixedBump();
      if (cell.hintLocked) {
        showToast(t('toastTileLocked'));
      } else if (cell.type === 'FIXED_STRAIGHT') {
        showToast(t('toastTileFixed'));
      } else if (cell.type === 'CROSS') {
        showToast(t('toastTileCross'));
      }
      return;
    }

    const isHumanInteractive = (!isAutoPlaytestRunning && window.__HEADLESS_CI_TEST !== true);
    const cellKey = `${r},${c}`;
    const nowTapMs = Date.now();
    const isSameTileConsecutive = Boolean(
      isHumanInteractive &&
      lastHumanTappedKey === cellKey &&
      (nowTapMs - lastHumanTapTime) <= 3800
    );
    const moveCost = isSameTileConsecutive ? 0 : 1;

    if (remainingMoves < moveCost) {
      openOutOfMovesModal();
      return;
    }

    const linkedPartners = [];
    if (cell.gearLinkId) {
      for (let pr = 0; pr < currentLevel.rows; pr++) {
        for (let pc = 0; pc < currentLevel.cols; pc++) {
          if (pr === r && pc === c) continue;
          const pCell = boardGrid[pr] && boardGrid[pr][pc];
          if (pCell && pCell.gearLinkId === cell.gearLinkId && pCell.rotatable && !pCell.hintLocked) {
            linkedPartners.push(pCell);
          }
        }
      }
    }

    if (isHumanInteractive) {
      undoMoveStack.push({
        r,
        c,
        prevRot: cell.rot,
        prevVisualRot: cell.visualRot,
        costMove: moveCost,
        partners: linkedPartners.map(p => ({ r: p.r, c: p.c, prevRot: p.rot, prevVisualRot: p.visualRot }))
      });
      if (undoMoveStack.length > 30) undoMoveStack.shift();
      lastHumanTappedKey = cellKey;
      lastHumanTapTime = nowTapMs;
    }

    cell.rot = (cell.rot + 90) % 360;
    cell.visualRot += 90;
    linkedPartners.forEach(pCell => {
      pCell.rot = (pCell.rot + 90) % 360;
      pCell.visualRot += 90;
    });
    remainingMoves = Math.max(0, remainingMoves - moveCost);
    movesSpentInLevel += moveCost;
    updateUndoButtonState();

    if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
      window.TrainEngine3D.rotateTile3D(r, c, cell.visualRot);
      linkedPartners.forEach(pCell => {
        window.TrainEngine3D.rotateTile3D(pCell.r, pCell.c, pCell.visualRot);
      });
    } else {
      const rotator = document.getElementById(`rotator-${r}-${c}`);
      if (rotator) {
        rotator.style.transform = `rotate(${cell.visualRot}deg)`;
      }
      linkedPartners.forEach(pCell => {
        const pRot = document.getElementById(`rotator-${pCell.r}-${pCell.c}`);
        if (pRot) pRot.style.transform = `rotate(${pCell.visualRot}deg)`;
      });
    }

    // Check Combo Multiplier (Rotating a solution tile into its correct angle within 3.8s)
    const now = Date.now();
    if (cell.isSolutionTile && isTileAtSolution(cell)) {
      if (now - lastCorrectRotateTime <= 3800) {
        comboMultiplier = Math.min(4, comboMultiplier + 1);
      } else {
        comboMultiplier = 2;
      }
      lastCorrectRotateTime = now;
      if (comboMultiplier > maxComboReached) {
        maxComboReached = comboMultiplier;
      }
      if (comboMultiplier > (gameState.maxComboEver || 1)) {
        gameState.maxComboEver = comboMultiplier;
        saveState();
      }
      triggerHaptic(20);
      if (window.GameAudio) {
        if (isOwnerAutoSolveActive) {
          window.GameAudio.playRotate();
        } else {
          window.GameAudio.playCombo(comboMultiplier);
        }
      }
    } else {
      if (now - lastCorrectRotateTime > 3800) {
        comboMultiplier = 1;
      }
      triggerHaptic(10);
      if (window.GameAudio) window.GameAudio.playRotate();
    }

    updateComboHUD();
    updateMovesHUD();
    updateUndoButtonState();
    saveMidLevelSession();
    evaluateBoardConnectivity(true);
    updateLevel1TutorialPointer();
  }

  function evaluateBoardConnectivity(afterPlayerMove = false) {
    const trace = traceConnectedPath();
    connectedSteps = trace.steps;
    connectedSecondarySteps = trace.secondarySteps || [];

    const canDispatchTrain1 = Boolean(trace.primaryComplete && !train1Delivered);
    const canDispatchTrain2 = Boolean(currentLevel && currentLevel.isDualTrainLevel && trace.secondaryComplete && !train2Delivered);

    isPathComplete = currentLevel && currentLevel.isDualTrainLevel
      ? Boolean(canDispatchTrain1 || canDispatchTrain2)
      : Boolean(trace.primaryComplete);

    const sparksEl = document.getElementById('hud-sparks-count');
    if (sparksEl) sparksEl.textContent = `${Math.min(3, collectedSparksSet.size)}/3`;

    const primarySet = new Set();
    const secondarySet = new Set();
    const connectedSet = new Set();
    if (!train1Delivered) {
      trace.steps.forEach(s => {
        const k = `${s.r},${s.c}`;
        primarySet.add(k);
        connectedSet.add(k);
      });
    }
    if (!train2Delivered) {
      connectedSecondarySteps.forEach(s => {
        const k = `${s.r},${s.c}`;
        secondarySet.add(k);
        connectedSet.add(k);
      });
    }

    const nowUnlockedCount = trace.unlockedSignals ? trace.unlockedSignals.size : 0;
    if (afterPlayerMove && !isAutoPlaytestRunning && nowUnlockedCount > lastUnlockedSignalCount && !isPathComplete) {
      if (window.GameAudio) window.GameAudio.playSparkCollect(2);
      showToast(t('toastSignalUnlocked'));
    }
    lastUnlockedSignalCount = nowUnlockedCount;

    if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
      window.TrainEngine3D.updateConduitHighlights(primarySet, isPathComplete, secondarySet, trace.unlockedSignals || null);
    } else {
      for (let r = 0; r < currentLevel.rows; r++) {
        for (let c = 0; c < currentLevel.cols; c++) {
          const el = document.getElementById(`cell-${r}-${c}`);
          if (!el) continue;
          el.classList.remove('path-connected', 'path-complete');
          if (connectedSet.has(`${r},${c}`)) {
            el.classList.add(isPathComplete ? 'path-complete' : 'path-connected');
          }
        }
      }
    }

    const launchBtn = document.getElementById('btn-launch-train');
    const launchLabelEl = document.getElementById('btn-launch-label');

    if (isPathComplete) {
      const allRequiredTrainsReady = currentLevel.isDualTrainLevel
        ? Boolean((train1Delivered || canDispatchTrain1) && (train2Delivered || canDispatchTrain2))
        : Boolean(canDispatchTrain1);
      const effectiveSparks = Math.min(3, Math.max(
        collectedSparksSet.size,
        typeof trace.sparksOnCompleteRoute === 'number' ? trace.sparksOnCompleteRoute : trace.sparksOnPath
      ));

      launchBtn.disabled = false;
      launchBtn.classList.add('path-ready-pulse');
      if (launchLabelEl && !isTrainRunning) {
        if (effectiveSparks < 3) {
          const baseLaunch = (currentLevel.isDualTrainLevel && canDispatchTrain1 && !canDispatchTrain2 && !train2Delivered)
            ? t('btnLaunchTrain1')
            : ((currentLevel.isDualTrainLevel && canDispatchTrain2 && !canDispatchTrain1 && !train1Delivered)
              ? t('btnLaunchTrain2')
              : t('btnLaunchReady'));
          launchLabelEl.textContent = `${baseLaunch.replace(/[!！]/g, '').trim()} (\u2066⭐ ${effectiveSparks}/3\u2069)`;
        } else if (currentLevel.isDualTrainLevel && canDispatchTrain1 && !canDispatchTrain2 && !train2Delivered) {
          launchLabelEl.textContent = t('btnLaunchTrain1');
        } else if (currentLevel.isDualTrainLevel && canDispatchTrain2 && !canDispatchTrain1 && !train1Delivered) {
          launchLabelEl.textContent = t('btnLaunchTrain2');
        } else {
          launchLabelEl.textContent = t('btnLaunchReady');
        }
      }

      if (currentLevel && currentLevel.id === 1 && tutorialStep > 0 && tutorialStep < 4) {
        tutorialStep = 4;
        updateLevel1TutorialPointer();
      }

      if (afterPlayerMove) {
        triggerHaptic([18, 35, 25]);
        const isMission1CoachActive = Boolean(currentLevel && currentLevel.id === 1 && tutorialStep > 0 && !(gameState && (gameState.tutorialSeen || gameState.tutorialCompleted)));
        const readyToAutoLaunch = Boolean(!isAutoPlaytestRunning && allRequiredTrainsReady && effectiveSparks >= 3 && !isMission1CoachActive);
        if (window.GameAudio) {
          window.GameAudio.playPathComplete();
        }
        if (window.TrainEngine3D && window.TrainEngine3D.enabled && typeof window.TrainEngine3D.triggerPathCompletePulse === 'function') {
          window.TrainEngine3D.triggerPathCompletePulse(connectedSteps, connectedSecondarySteps);
        }
        if (autoLaunchTimer) clearTimeout(autoLaunchTimer);
        if (!isAutoPlaytestRunning) {
          if (!isMission1CoachActive && !isOwnerAutoSolveActive) {
            if (trace.sparksOnPath < 3) {
              showToast(tf('toastRouteShortcutFmt', { sparks: effectiveSparks }));
            } else {
              showToast(t('toastRouteFull3Star'));
            }
          }
          if (readyToAutoLaunch) {
            autoLaunchTimer = setTimeout(() => {
              if (isPathComplete && !isTrainRunning) {
                launchTrainSequence();
              }
            }, 380);
          }
        }
      }
    } else {
      launchBtn.disabled = false;
      launchBtn.classList.remove('path-ready-pulse');
      if (launchLabelEl && !isTrainRunning) {
        launchLabelEl.textContent = t('btnLaunchReady');
      }

      if (afterPlayerMove && remainingMoves <= 0) {
        if (window.GameAudio) window.GameAudio.playOutOfMoves();
        setTimeout(() => {
          if (!isPathComplete && remainingMoves <= 0 && !isTrainRunning) {
            openOutOfMovesModal();
          }
        }, 350);
      }
    }
  }

  function checkAndCollectSparkAt(r, c) {
    if (!currentLevel) return;
    const perks = getActiveSkinPerks();

    currentLevel.sparks.forEach(([sr, sc]) => {
      const key = `${sr},${sc}`;
      if (collectedSparksSet.has(key)) return;

      const isDirectHit = (sr === r && sc === c);
      const isMagnetHit = perks.starMagnet && Math.abs(sr - r) <= 1 && Math.abs(sc - c) <= 1;
      if (!isDirectHit && !isMagnetHit) return;

      collectedSparksSet.add(key);
      const sparkEl = document.getElementById(`spark-${sr}-${sc}`);
      if (sparkEl) {
        sparkEl.classList.add('spark-collected');
      }
      if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
        window.TrainEngine3D.collectSpark3D(sr, sc);
      }

      const count = collectedSparksSet.size;
      const sparksEl = document.getElementById('hud-sparks-count');
      if (sparksEl) sparksEl.textContent = `${count}/3`;
      if (window.GameAudio) window.GameAudio.playSparkCollect(count);

      const center = trainAnimator.getCellCenter(sr, sc);
      for (let i = 0; i < 8; i++) {
        trainAnimator.spawnExhaustAndSparks(center.x, center.y, 0, true);
      }
    });
  }

  function launchTrainSequence() {
    if (!currentLevel || isTrainRunning) return;

    const trace = traceConnectedPath();
    const dispatchPrimary = Boolean(trace.primaryComplete && !train1Delivered && trace.steps.length >= 2);
    const dispatchSecondary = Boolean(
      currentLevel.isDualTrainLevel &&
      trace.secondaryComplete &&
      !train2Delivered &&
      trace.secondarySteps &&
      trace.secondarySteps.length >= 2
    );

    if (!dispatchPrimary && !dispatchSecondary) return;

    if (currentLevel.id === 1 && tutorialStep > 0) {
      completeMission1Tutorial();
    }

    if (autoLaunchTimer) {
      clearTimeout(autoLaunchTimer);
      autoLaunchTimer = null;
    }
    if (liveAutoPlayTimer) {
      clearTimeout(liveAutoPlayTimer);
      liveAutoPlayTimer = null;
    }

    isTrainRunning = true;
    undoMoveStack = [];
    updateUndoButtonState();
    if (!train1Delivered && (!currentLevel.isDualTrainLevel || !train2Delivered)) {
      collectedSparksSet.clear();
    }
    triggerHaptic(35);
    triggerScreenShake();

    const rentBtn = document.getElementById('btn-rent-train');
    if (rentBtn) rentBtn.hidden = true;

    const launchBtn = document.getElementById('btn-launch-train');
    launchBtn.disabled = true;
    launchBtn.classList.remove('path-ready-pulse');
    document.getElementById('btn-launch-label').textContent = t('btnTrainRunning');

    const activeTier = getPreferredSpeedTier();
    const activeMult = getPreferredSpeedMult();
    if (window.TrainEngine3D && window.TrainEngine3D.enabled && typeof window.TrainEngine3D.setLiveSpeedMultiplier === 'function') {
      window.TrainEngine3D.setLiveSpeedMultiplier(activeMult);
    }
    trainAnimator.setSpeedMult(activeMult);
    updateLiveDispatchBar(true, activeTier);

    if (window.GameAudio) {
      if (typeof window.GameAudio.setTrainDispatchState === 'function') {
        window.GameAudio.setTrainDispatchState(true);
      }
      window.GameAudio.playWhistle(getEffectiveSkinId(), { isDeparture: true });
    }

    const handleJourneyComplete = () => {
      updateLiveDispatchBar(false, getPreferredSpeedTier());
      if (window.GameAudio) {
        if (typeof window.GameAudio.setTrainDispatchState === 'function') {
          window.GameAudio.setTrainDispatchState(false);
        }
        if (typeof window.GameAudio.playAirBrakeRelease === 'function') {
          window.GameAudio.playAirBrakeRelease();
        }
      }
      if (dispatchPrimary) {
        train1Delivered = true;
        (trace.steps || []).forEach(st => {
          const bCell = boardGrid[st.r] && boardGrid[st.r][st.c];
          if (bCell && bCell.signalTriggerColor) deliveredUnlockedSignals.add(bCell.signalTriggerColor);
        });
      }
      if (dispatchSecondary) {
        train2Delivered = true;
        (trace.secondarySteps || []).forEach(st => {
          const bCell = boardGrid[st.r] && boardGrid[st.r][st.c];
          if (bCell && bCell.signalTriggerColor) deliveredUnlockedSignals.add(bCell.signalTriggerColor);
        });
      }

      if (!currentLevel.isDualTrainLevel || (train1Delivered && train2Delivered)) {
        onTrainArrivedAtStation();
      } else {
        // Sequential Dispatch: one train arrived safely, level continues seamlessly for the remaining train!
        isTrainRunning = false;
        undoMoveStack = [];
        updateUndoButtonState();
        if (window.TrainEngine3D && (window.TrainEngine3D.cameraMode === 'CAB_1ST' || window.TrainEngine3D.cameraMode === 'CHASE_3D')) {
          if (typeof window.TrainEngine3D.toggleCabCamera === 'function') {
            window.TrainEngine3D.toggleCabCamera(false);
          }
          window.TrainEngine3D.cameraMode = 'ISO_25D';
          renderGameplayHUD();
        }
        launchBtn.disabled = false;
        if (train1Delivered && !train2Delivered) {
          showToast(t('toastSeqTrain1Arrived'));
        } else if (train2Delivered && !train1Delivered) {
          showToast(t('toastSeqTrain2Arrived'));
        }
        saveMidLevelSession();
        evaluateBoardConnectivity(false);
      }
    };

    if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
      const launchPerks = getActiveSkinPerks();
      const effectiveSpeed = (currentLevel.trainSpeed || 3.85) * (launchPerks.speedMult || 1.0);
      window.TrainEngine3D.startJourney(
        dispatchPrimary ? trace.steps : [],
        (_stepIdx, r, c) => {
          // 3D mode audio is driven 100% by updateTrainSpatialAudio() • zero duplicate playChug!
          checkAndCollectSparkAt(r, c);
        },
        handleJourneyComplete,
        effectiveSpeed,
        dispatchSecondary ? trace.secondarySteps : null
      );
    } else if (dispatchPrimary && dispatchSecondary) {
      trainAnimator.startJourney(trace.steps, () => {
        trainAnimator.startJourney(trace.secondarySteps, handleJourneyComplete);
      });
    } else {
      trainAnimator.startJourney(dispatchPrimary ? trace.steps : trace.secondarySteps, handleJourneyComplete);
    }
  }

  function onTrainArrivedAtStation() {
    stopStormTimer();
    clearMidLevelSession();
    triggerHaptic([30, 50, 45]);
    triggerScreenShake();

    const boardFrame = document.getElementById('board-frame');
    const wave = document.getElementById('board-color-wave');
    if (boardFrame) boardFrame.classList.add('board-restored');
    if (wave) {
      wave.classList.remove('burst');
      void wave.offsetWidth;
      wave.classList.add('burst');
    }

    if (window.GameAudio) {
      window.GameAudio.playVictoryFanfare();
    }

    const perks = getActiveSkinPerks();
    const sparksCount = collectedSparksSet.size;
    const reqMovesFor3Stars = Math.max(1, 3 - (perks.threeStarMoveGrace || 0));
    let starsEarned = 1;
    if (sparksCount >= 3 && remainingMoves >= reqMovesFor3Stars) {
      starsEarned = 3;
    } else if (sparksCount === 2 || (sparksCount >= 3 && remainingMoves < reqMovesFor3Stars)) {
      starsEarned = 2;
    } else {
      starsEarned = 1;
    }

    const wasDailyChallenge = Boolean(isDailyChallengeMode);
    const wasEndless = Boolean(isEndlessMarathonMode);
    completedWasDailyChallenge = wasDailyChallenge;
    completedWasEndless = wasEndless;

    if (wasEndless) {
      endlessSessionKm = Number((endlessSessionKm + 2.5 + currentLevel.rows * 0.2).toFixed(1));
      if (endlessSessionKm > Number(gameState.bestEndlessKm || 0)) {
        gameState.bestEndlessKm = endlessSessionKm;
      }
    }

    if (!wasDailyChallenge && !wasEndless) {
      const prevBest = gameState.levelStars[currentLevel.id] || 0;
      if (starsEarned > prevBest) {
        gameState.levelStars[currentLevel.id] = starsEarned;
      }
      if (currentLevel.id >= gameState.unlockedLevel && currentLevel.id < TOTAL_LEVELS_COUNT) {
        gameState.unlockedLevel = currentLevel.id + 1;
      }
      gameState.lastPlayedLevel = Math.min(TOTAL_LEVELS_COUNT, currentLevel.id + 1);
    } else if (currentLevel.id <= gameState.unlockedLevel) {
      const prevBest = gameState.levelStars[currentLevel.id] || 0;
      if (starsEarned > prevBest) {
        gameState.levelStars[currentLevel.id] = starsEarned;
      }
    }

    if (currentLevel.isDualTrainLevel) {
      gameState.dualTrainWins = (gameState.dualTrainWins || 0) + 1;
    }
    if (maxComboReached > (gameState.maxComboEver || 1)) {
      gameState.maxComboEver = maxComboReached;
    }
    gameState.winStreak = (gameState.winStreak || 0) + 1;

    // Coins & XP Formula (with Combo, Storm Timer Speed Bonus, Perfect Conductor Bonus, Boss Bonus, Equipped Locomotive Bonus & 3x Daily Challenge!)
    const baseCoins = (starsEarned * 22) + Math.min(35, remainingMoves * 4);
    const comboBonus = (maxComboReached > 1) ? (maxComboReached * 4) : 0;
    const speedBonus = (stormTimeRemaining > 0) ? 10 : 0;
    const perfectBonus = (sparksCount >= 3 && movesSpentInLevel <= (currentLevel.optimalMoves || 0) + 2) ? 35 : 0;
    const bossBonus = isBossLevel(currentLevel.id) ? 80 : 0;
    lastPerfectBonus = perfectBonus;
    lastBossBonus = bossBonus;
    const subtotalCoins = baseCoins + comboBonus + speedBonus + perfectBonus + bossBonus;
    const hubGoldPct = (!isAutoPlaytestRunning) ? (getStationHubPerks().victoryCoinPct || 0) : 0;
    const skinBonus = Math.round(subtotalCoins * (((perks.coinBonusPct || 0) + hubGoldPct) / 100));
    lastEarnedCoins = subtotalCoins + skinBonus;

    let dailyBonusMultiplier = 1;
    if (wasDailyChallenge) {
      const todayStr = getTodayDateString();
      dailyBonusMultiplier = (gameState.lastDailyChallengeDate !== todayStr) ? 3 : 2;
      gameState.lastDailyChallengeDate = todayStr;
      lastEarnedCoins = lastEarnedCoins * dailyBonusMultiplier;
      isDailyChallengeMode = false;
    }

    gameState.chestWinProgress = Math.min(3, (gameState.chestWinProgress || 0) + 1);

    const xpEarned = (starsEarned * 50) + (stormTimeRemaining > 0 ? 50 : 20);
    gameState.coins += lastEarnedCoins;
    gameState.xp = (gameState.xp || 0) + xpEarned;

    saveState();
    updateGlobalTopBar();

    const finishArrivalModal = () => {
      isTrainRunning = false;
      trialSkinIdForCurrentLevel = null;
      trialSkinLevelId = null;
      document.getElementById('btn-launch-train').disabled = true;
      if (!isAutoPlaytestRunning && !completedWasDailyChallenge && !completedWasEndless && currentLevel.postDialogue && currentLevel.postDialogue.length > 0) {
        const lgNow = (gameState && gameState.lang) || 'ar';
        const postLines = (lgNow === 'ar' || lgNow === 'en')
          ? currentLevel.postDialogue
          : [{
            speakerId: (currentLevel.postDialogue[0] && currentLevel.postDialogue[0].speakerId) || 'fouad',
            speakerName: getNpcDisplayName((currentLevel.postDialogue[0] && currentLevel.postDialogue[0].speakerId) || 'fouad'),
            speakerNameEn: getNpcDisplayName((currentLevel.postDialogue[0] && currentLevel.postDialogue[0].speakerId) || 'fouad'),
            text: `${t('vicTitleWin')} ⭐ \u2066${starsEarned}/3\u2069 — ${getLvlTitle(currentLevel)}!`,
            textEn: `${t('vicTitleWin')} ⭐ \u2066${starsEarned}/3\u2069 — ${getLvlTitle(currentLevel)}!`
          }];
        openDialogueModal(currentLevel.stationId, postLines, () => {
          openVictoryModal(starsEarned, sparksCount, comboBonus, speedBonus + skinBonus, xpEarned);
        }, true);
      } else {
        openVictoryModal(starsEarned, sparksCount, comboBonus, speedBonus + skinBonus, xpEarned);
      }
    };

    if (isAutoPlaytestRunning) {
      finishArrivalModal();
    } else {
      setTimeout(finishArrivalModal, 800);
    }
  }

  // ==========================================================================
  // 9. SMART RADAR HINT SYSTEM (Supports 1, 2, or 4 Super Golden Key Tiles)
  // ==========================================================================
  function getUnsolvedSolutionCells() {
    if (!currentLevel || !boardGrid.length) return [];
    const list = [];
    const seen = new Set();
    const centerR = (currentLevel.rows - 1) * 0.5;
    const centerC = (currentLevel.cols - 1) * 0.5;

    const scorePathCandidates = (pathArr, routeId) => {
      if (!Array.isArray(pathArr) || pathArr.length === 0) return;
      const denom = Math.max(1, pathArr.length - 1);
      for (let idx = 0; idx < pathArr.length; idx++) {
        const sp = pathArr[idx];
        const key = `${sp.r},${sp.c}`;
        if (seen.has(key)) continue;
        const cell = boardGrid[sp.r] && boardGrid[sp.r][sp.c];
        if (!cell || !cell.rotatable || cell.hintLocked) continue;
        seen.add(key);

        const t = idx / denom;
        const centerDist = Math.hypot(cell.r - centerR, cell.c - centerC);
        const isEndNeighbor = (idx === 1 || idx === pathArr.length - 2);
        let score = 0;
        if (!isTileAtSolution(cell)) {
          score += 1000;
        }
        if (t >= 0.30 && t <= 0.75) {
          score += 300;
        }
        if (isEndNeighbor) {
          score -= 1500;
        }
        if (cell.type === 'Y_SWITCH' || cell.type === 'SWITCH') {
          score += 360;
        } else if (cell.type === 'CURVE') {
          score += 120;
        }
        score -= centerDist * 15;

        cell._hintScore = score;
        cell._hintRouteId = routeId;
        cell._hintPathT = t;
        cell._isEndNeighbor = isEndNeighbor;
        list.push(cell);
      }
    };

    scorePathCandidates(currentLevel.solutionPath || [], 1);
    if (currentLevel.isDualTrainLevel && Array.isArray(currentLevel.secondarySolutionPath)) {
      scorePathCandidates(currentLevel.secondarySolutionPath, 2);
    }

    list.sort((a, b) => (b._hintScore || 0) - (a._hintScore || 0));
    return list;
  }

  function applySmartHintEffect(count = 2, isAutoPerk = false) {
    const candidates = getUnsolvedSolutionCells();
    if (candidates.length === 0) {
      if (!isAutoPerk) {
        showToast(t('toastHintAllAligned'));
      }
      return false;
    }

    const toFix = [];
    const seenFixed = new Set();

    const pickFirst = candidates[0];
    toFix.push(pickFirst);
    seenFixed.add(`${pickFirst.r},${pickFirst.c}`);

    while (toFix.length < count && toFix.length < candidates.length) {
      let bestNext = null;

      // On Dual-Train levels, when picking the 2nd tile, prefer an unsolved mid-map tile on the secondary route if available
      if (currentLevel && currentLevel.isDualTrainLevel && toFix.length === 1) {
        const firstRoute = toFix[0]._hintRouteId || 1;
        for (const cand of candidates) {
          const k = `${cand.r},${cand.c}`;
          if (seenFixed.has(k) || cand._isEndNeighbor) continue;
          const farEnough = toFix.every(p => (Math.abs(cand.r - p.r) + Math.abs(cand.c - p.c)) >= 2);
          if (cand._hintRouteId !== firstRoute && farEnough && !isTileAtSolution(cand)) {
            bestNext = cand;
            break;
          }
        }
      }

      // Otherwise pick the highest-scoring non-endpoint candidate with Manhattan distance >= 2 from already selected tiles
      if (!bestNext) {
        for (const cand of candidates) {
          const k = `${cand.r},${cand.c}`;
          if (seenFixed.has(k) || cand._isEndNeighbor) continue;
          const farEnough = toFix.every(p => (Math.abs(cand.r - p.r) + Math.abs(cand.c - p.c)) >= 2);
          if (farEnough) {
            bestNext = cand;
            break;
          }
        }
      }

      // Next fallback: any remaining non-endpoint candidate (even if adjacent to an already locked mid-map tile)
      if (!bestNext) {
        for (const cand of candidates) {
          const k = `${cand.r},${cand.c}`;
          if (!seenFixed.has(k) && !cand._isEndNeighbor) {
            bestNext = cand;
            break;
          }
        }
      }

      // Final fallback if only endpoint neighbors remain
      if (!bestNext) {
        for (const cand of candidates) {
          const k = `${cand.r},${cand.c}`;
          if (!seenFixed.has(k)) {
            bestNext = cand;
            break;
          }
        }
      }

      if (!bestNext) break;
      seenFixed.add(`${bestNext.r},${bestNext.c}`);
      toFix.push(bestNext);
    }
    const expandedToFix = [...toFix];
    const expandedSeen = new Set(toFix.map(c => `${c.r},${c.c}`));
    toFix.forEach(cell => {
      if (cell.gearLinkId && currentLevel) {
        for (let pr = 0; pr < currentLevel.rows; pr++) {
          for (let pc = 0; pc < currentLevel.cols; pc++) {
            const pk = `${pr},${pc}`;
            if (expandedSeen.has(pk)) continue;
            const pCell = boardGrid[pr] && boardGrid[pr][pc];
            if (pCell && pCell.gearLinkId === cell.gearLinkId && pCell.rotatable && !pCell.hintLocked) {
              expandedSeen.add(pk);
              expandedToFix.push(pCell);
            }
          }
        }
      }
    });
    expandedToFix.forEach(cell => {
      const currentNorm = ((cell.rot % 360) + 360) % 360;
      const targetNorm = ((cell.solRot % 360) + 360) % 360;
      let diff = (targetNorm - currentNorm + 360) % 360;

      if ((cell.type === 'STRAIGHT' || cell.type === 'BRIDGE' || cell.type === 'SWITCH') && diff === 270) {
        diff = 90;
      }

      cell.rot = (currentNorm + diff) % 360;
      cell.visualRot += diff;
      cell.hintLocked = true;

      const rotator = document.getElementById(`rotator-${cell.r}-${cell.c}`);
      if (rotator) {
        rotator.style.transform = `rotate(${cell.visualRot}deg)`;
      }
      if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
        window.TrainEngine3D.rotateTile3D(cell.r, cell.c, cell.visualRot);
        window.TrainEngine3D.lockTile3D(cell.r, cell.c);
      }

      const cellEl = document.getElementById(`cell-${cell.r}-${cell.c}`);
      if (cellEl) {
        cellEl.classList.add('hint-locked');
        if (!cellEl.querySelector('.hint-lock-badge')) {
          const lockBadge = document.createElement('span');
          lockBadge.className = 'hint-lock-badge';
          lockBadge.textContent = '🔒';
          cellEl.appendChild(lockBadge);
        }
      }
    });

    if (!isAutoPerk) {
      if (window.GameAudio) window.GameAudio.playHintLock();
      showToast(tf('toastHintLockedFmt', { n: toFix.length }));
    }
    evaluateBoardConnectivity(!isAutoPerk);
    return true;
  }

  // ==========================================================================
  // 10. SCREENS, HORIZONTAL SECTOR CAROUSEL & MODALS RENDERING
  // ==========================================================================
  let activeSectorIndex = -1;

  function showScreen(screenId) {
    const appShell = document.getElementById('app-shell');
    if (appShell) {
      appShell.setAttribute('data-active-screen', screenId);
    }
    if (screenId !== 'screen-game') {
      stopStormTimer();
      stopCabHudTicker();
      const cabOv = document.getElementById('cab-view-overlay');
      if (cabOv) cabOv.hidden = true;
      trialSkinIdForCurrentLevel = null;
      trialSkinLevelId = null;
      if (window.GameAudio) {
        if (typeof window.GameAudio.setTrainDispatchState === 'function') {
          window.GameAudio.setTrainDispatchState(false);
        }
        window.GameAudio.stopTrainEngineLoop();
        if (window.GameAudio.ctx) {
          window.GameAudio.startBGM('menu');
        } else {
          window.GameAudio.currentSector = 'menu';
        }
      }
    }

    document.querySelectorAll('.screen').forEach(s => {
      if (s.id === screenId) {
        s.classList.remove('active');
        void s.offsetWidth; // trigger smooth entrance animation
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });

    updateGlobalTopBar();
    if (screenId === 'screen-menu') renderMainMenu();
    if (screenId === 'screen-map') {
      const focusLvlId = getMapFocusLevelId();
      const maxSecIdx = Math.max(0, ((window.GameLevels && window.GameLevels.STATIONS) ? window.GameLevels.STATIONS.length : 15) - 1);
      activeSectorIndex = Math.max(0, Math.min(maxSecIdx, Math.floor((focusLvlId - 1) / 10)));
      renderStationsMap();
    }
  }

  function updateAchievementNotifBadge() {
    const badgeEl = document.getElementById('ui-ach-badge');
    if (!badgeEl) return;
    const claimed = gameState.claimedAchievements || [];
    const readyCount = ACHIEVEMENTS.filter(a => !claimed.includes(a.id) && a.getProgress(gameState) >= a.target).length;
    badgeEl.hidden = readyCount <= 0;
  }

  function getConductorRankInfo(totalStars) {
    const s = Number(totalStars) || 0;
    const lg = (gameState && gameState.lang) || 'ar';
    for (let i = 0; i < CONDUCTOR_RANKS_I18N.length; i++) {
      const r = CONDUCTOR_RANKS_I18N[i];
      if (s >= r.minStars) {
        return { icon: r.icon, label: r[lg] || r.en, ar: r.ar, en: r.en };
      }
    }
    const last = CONDUCTOR_RANKS_I18N[CONDUCTOR_RANKS_I18N.length - 1];
    return { icon: last.icon, label: last[lg] || last.en, ar: last.ar, en: last.en };
  }

  function updateLiveDispatchBar(_isRunningNow, activeSpeed = null) {
    const bar = document.getElementById('live-dispatch-bar');
    if (!bar) return;
    // V12.1: ONE permanent sleek control bar ([1] [2] [3] [🎥 Chase]) — zero duplicate bars & zero layout jump!
    bar.hidden = false;
    bar.setAttribute('dir', isEn() ? 'ltr' : 'rtl');
    const chosenTier = activeSpeed || getPreferredSpeedTier();
    const titleEl = document.getElementById('live-dispatch-title');
    if (titleEl) titleEl.textContent = t('speedBarLabel');
    const chaseLbl = document.getElementById('btn-live-chase-label');
    if (chaseLbl) chaseLbl.textContent = t('chaseCamLabel');
    [1, 2, 3].forEach(m => {
      const b = document.getElementById(`btn-speed-${m}x`);
      if (b) {
        b.textContent = String(m);
        b.classList.toggle('active', m === chosenTier);
      }
    });
    const chaseBtn = document.getElementById('btn-live-chase-cam');
    if (chaseBtn) {
      chaseBtn.hidden = false;
      if (window.TrainEngine3D) {
        chaseBtn.classList.toggle('active', Boolean(window.TrainEngine3D.cameraMode === 'CHASE_3D'));
      }
    }
    const cabLbl = document.getElementById('btn-live-cab-label');
    if (cabLbl) cabLbl.textContent = t('cabCamLabel');
    const cabBtn = document.getElementById('btn-live-cab-cam');
    if (cabBtn) {
      cabBtn.hidden = false;
      if (window.TrainEngine3D) {
        cabBtn.classList.toggle('active', Boolean(window.TrainEngine3D.cameraMode === 'CAB_1ST'));
      }
    }
    syncCabViewOverlayHUD();
  }

  function stopCabHudTicker() {
    if (cabHudInterval) {
      clearInterval(cabHudInterval);
      cabHudInterval = null;
    }
  }

  function syncCabViewOverlayHUD() {
    const cabOv = document.getElementById('cab-view-overlay');
    const cabVisorBtn = document.getElementById('cab-hud-top-visor');
    const cabBadge = document.getElementById('cab-hud-badge');
    const cabSpeed = document.getElementById('cab-hud-speed');
    const camLabelEl = document.getElementById('camera-mode-label');
    const isCab = Boolean(window.TrainEngine3D && window.TrainEngine3D.enabled && window.TrainEngine3D.cameraMode === 'CAB_1ST');
    if (cabVisorBtn) {
      cabVisorBtn.setAttribute('aria-label', t('cabVisorCloseAria'));
    }
    if (camLabelEl && window.TrainEngine3D) {
      const cm = window.TrainEngine3D.cameraMode;
      camLabelEl.textContent = (cm === 'TOP_TACTICAL') ? t('hudCamTop') : (cm === 'CAB_1ST' ? t('hudCamCab') : t('hudCam3D'));
    }
    if (!cabOv) return;
    cabOv.hidden = !isCab;
    if (!isCab) {
      stopCabHudTicker();
      return;
    }
    if (cabBadge) cabBadge.textContent = t('cabHudBadge');
    const refreshSpeed = () => {
      if (!window.TrainEngine3D || window.TrainEngine3D.cameraMode !== 'CAB_1ST') {
        cabOv.hidden = true;
        stopCabHudTicker();
        return;
      }
      if (cabSpeed && typeof window.TrainEngine3D.getLiveCabTelemetry === 'function') {
        const tel = window.TrainEngine3D.getLiveCabTelemetry();
        cabSpeed.textContent = `${tel.kmh || 0} km/h`;
      }
    };
    refreshSpeed();
    if (!cabHudInterval) {
      cabHudInterval = setInterval(refreshSpeed, 110);
    }
  }

  function updateGlobalTopBar() {
    const coinsEl = document.getElementById('ui-coins-count');
    if (coinsEl) coinsEl.textContent = String(gameState.coins);
    const hintsEl = document.getElementById('ui-hints-count');
    if (hintsEl) hintsEl.textContent = String(gameState.hints);
    const audioEl = document.getElementById('ui-audio-icon');
    if (audioEl) {
      audioEl.textContent = (window.GameAudio && window.GameAudio.muted) ? '🔇' : '🔊';
    }
    const langEl = document.getElementById('ui-lang-label');
    if (langEl) {
      const curL = (gameState && gameState.lang) || 'ar';
      langEl.textContent = SUPPORTED_LANG_BADGES[curL] || curL.toUpperCase();
    }

    const totalStars = Object.values(gameState.levelStars).reduce((a, b) => a + b, 0);
    const starsTopEl = document.getElementById('ui-stars-count');
    if (starsTopEl) {
      starsTopEl.textContent = `${totalStars}/${TOTAL_LEVELS_COUNT * 3}`;
    }
    const rankPillEl = document.getElementById('ui-conductor-rank-pill');
    if (rankPillEl) {
      const rInfo = getConductorRankInfo(totalStars);
      rankPillEl.textContent = tf('rankPillFmt', { icon: rInfo.icon, rank: rInfo.label, stars: totalStars });
    }

    const pct = getOverallColorRestorationPercent();
    const pctEl = document.getElementById('menu-color-percent');
    if (pctEl) pctEl.textContent = `${pct}%`;
    const barEl = document.getElementById('menu-color-bar');
    if (barEl) barEl.style.width = `${pct}%`;

    const vipBadge = document.getElementById('ui-vip-badge');
    if (vipBadge) {
      vipBadge.hidden = !gameState.isVip;
      vipBadge.textContent = t('vipBadgeTop');
    }

    window.AdMobBridge.updateBannerVisibility(gameState.isVip);
    updateHintButtonBadge();
    updateAchievementNotifBadge();

    const todayStr = getTodayDateString();
    const dailyChalDot = document.getElementById('ui-daily-challenge-dot');
    if (dailyChalDot) {
      dailyChalDot.hidden = (gameState.lastDailyChallengeDate === todayStr);
    }
    const dailyGiftDot = document.getElementById('ui-daily-gift-dot');
    if (dailyGiftDot) {
      dailyGiftDot.hidden = (gameState.lastLoginDate === todayStr);
    }
  }

  function getStationRestorationPercent(stationId) {
    const station = window.GameLevels.STATIONS.find(s => s.id === stationId);
    if (!station) return 0;
    const completedCount = station.levels.filter(lid => (gameState.levelStars[lid] || 0) > 0).length;
    return Math.round((completedCount / station.levels.length) * 100);
  }

  function getOverallColorRestorationPercent() {
    const totalLevels = window.GameLevels.LEVELS.length;
    const completed = window.GameLevels.LEVELS.filter(l => (gameState.levelStars[l.id] || 0) > 0).length;
    return Math.round((completed / totalLevels) * 100);
  }

  function renderMainMenu() {
    const previewEl = document.getElementById('menu-train-preview');
    if (previewEl) previewEl.innerHTML = getCharacterPortraitSVG('saffar');

    const targetLvlId = IS_OWNER_TEST_BUILD
      ? Math.max(1, Math.min(TOTAL_LEVELS_COUNT, Number(gameState.lastPlayedLevel || 1)))
      : Math.min(TOTAL_LEVELS_COUNT, gameState.unlockedLevel);
    const targetLvl = window.GameLevels.LEVELS.find(l => l.id === targetLvlId) || window.GameLevels.LEVELS[0];

    const mainLabelEl = document.getElementById('btn-play-mainlabel');
    if (mainLabelEl) {
      const lvlDisplay = !isEn() ? `\u2066${targetLvl.id}\u2069` : `${targetLvl.id}`;
      mainLabelEl.textContent = `${t('btnPlayNowPrefix')}${lvlDisplay})`;
    }
    const subLabelEl = document.getElementById('btn-play-sublabel');
    if (subLabelEl) {
      subLabelEl.textContent = getLvlTitle(targetLvl);
    }

    const appShell = document.getElementById('app-shell');
    const isMenuActive = !appShell || appShell.getAttribute('data-active-screen') === 'screen-menu';
    if (isMenuActive) {
      if (appShell && targetLvl) {
        appShell.setAttribute('data-sector-theme', String(targetLvl.stationId || 1));
      }

      // Mount Full-Screen Live 3D Showcase inside Main Menu Hero Card (only when menu screen is active)
      if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
        const heroCard = document.querySelector('.menu-hero-card');
        if (heroCard) heroCard.classList.add('has-3d-showcase');
        const activeSkin = TRAIN_SKINS.find(s => s.id === gameState.equippedSkin) || TRAIN_SKINS[0];
        window.TrainEngine3D.startMenuShowcase(activeSkin);
        setTimeout(() => {
          if (window.TrainEngine3D && window.TrainEngine3D.enabled && (!appShell || appShell.getAttribute('data-active-screen') === 'screen-menu')) {
            window.TrainEngine3D.onResize();
          }
        }, 16);
      }
    }
  }

  const SECTOR_ACCENTS = {
    1: '#10B981',
    2: '#F59E0B',
    3: '#06B6D4',
    4: '#38BDF8',
    5: '#EC4899',
    6: '#D97706',
    7: '#0284C7',
    8: '#A855F7',
    9: '#EF4444',
    10: '#FACC15',
    11: '#F472B6',
    12: '#2DD4BF',
    13: '#FBBF24',
    14: '#60A5FA',
    15: '#C084FC'
  };

  function buildSerpentineRailwaySVG(pct, accentColor = '#38BDF8') {
    const strokeColor = accentColor || '#38BDF8';
    const conduitOpacity = pct > 0 ? '0.94' : '0.58';
    const pathD = 'M 85 42 L 275 42 A 44 44 0 0 1 275 130 L 85 130 A 44 44 0 0 0 85 218 L 275 218 A 44 44 0 0 1 275 306 L 85 306 A 44 44 0 0 0 85 394 L 275 394';
    return `<svg class="railway-track-svg" viewBox="0 0 360 436" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Outer Steel Rail Bed -->
      <path d="${pathD}"
        fill="none" stroke="rgba(9, 13, 22, 0.85)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Timber Sleepers / Cross Ties -->
      <path d="${pathD}"
        fill="none" stroke="rgba(148, 163, 184, 0.45)" stroke-width="12" stroke-dasharray="4 9" stroke-linecap="butt"/>
      <!-- Glowing Biome-Themed Energy Conduit Rail -->
      <path d="${pathD}"
        fill="none" stroke="${strokeColor}" stroke-width="3.8" stroke-linecap="round" opacity="${conduitOpacity}"/>
    </svg>`;
  }

  function getMapFocusLevelId() {
    const maxAllowed = IS_OWNER_TEST_BUILD
      ? TOTAL_LEVELS_COUNT
      : Math.max(1, Math.min(TOTAL_LEVELS_COUNT, Number(gameState.unlockedLevel || 1)));
    let candidate = null;
    if ((isDailyChallengeMode || completedWasDailyChallenge) && lastCampaignLevelId) {
      candidate = lastCampaignLevelId;
    } else if (gameState && Number(gameState.lastPlayedLevel) >= 1) {
      candidate = Number(gameState.lastPlayedLevel);
    } else if (lastCampaignLevelId) {
      candidate = lastCampaignLevelId;
    } else if (currentLevel && currentLevel.id && !isDailyChallengeMode && !isEndlessMarathonMode) {
      candidate = currentLevel.id;
    } else {
      candidate = maxAllowed;
    }
    return Math.max(1, Math.min(maxAllowed, Math.round(candidate)));
  }

  function setActiveMapSector(index) {
    const stations = window.GameLevels.STATIONS;
    activeSectorIndex = Math.max(0, Math.min(stations.length - 1, index));

    const listEl = document.getElementById('stations-list');
    if (listEl) {
      listEl.style.transform = `translateX(-${activeSectorIndex * 100}%)`;
    }

    const activeSt = stations[activeSectorIndex];
    const indicatorEl = document.getElementById('map-sector-indicator');
    if (indicatorEl && activeSt) {
      indicatorEl.textContent = tf('mapSectorOfFmt', { icon: activeSt.icon, id: activeSt.id, total: stations.length });
    }

    const appShell = document.getElementById('app-shell');
    if (appShell && activeSt) {
      appShell.setAttribute('data-sector-theme', String(activeSt.id));
    }

    let activeTabEl = null;
    document.querySelectorAll('.sector-tab-pill').forEach((tab, idx) => {
      const isAct = (idx === activeSectorIndex);
      tab.classList.toggle('active', isAct);
      if (isAct) activeTabEl = tab;
    });
    if (activeTabEl && typeof activeTabEl.scrollIntoView === 'function') {
      try {
        activeTabEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch (_) {}
    }

    const prevBtn = document.getElementById('btn-sector-prev');
    const nextBtn = document.getElementById('btn-sector-next');
    if (prevBtn) prevBtn.disabled = (activeSectorIndex <= 0);
    if (nextBtn) nextBtn.disabled = (activeSectorIndex >= stations.length - 1);
  }

  function renderStarMilestoneRoad() {
    const nodesEl = document.getElementById('star-road-nodes');
    const titleEl = document.getElementById('star-road-title');
    const progTextEl = document.getElementById('star-road-prog-text');
    const barFillEl = document.getElementById('star-road-bar-fill');
    if (titleEl) titleEl.textContent = t('starRoadTitle');

    const totalStars = Object.values(gameState.levelStars || {}).reduce((a, b) => a + b, 0);
    const maxStars = TOTAL_LEVELS_COUNT * 3;
    if (progTextEl) {
      progTextEl.textContent = ltr(`${totalStars} / ${maxStars} ⭐`);
    }
    if (barFillEl) {
      barFillEl.style.width = `${Math.min(100, Math.round((totalStars / maxStars) * 100))}%`;
    }
    if (!nodesEl) return;

    if (!Array.isArray(gameState.claimedStarMilestones)) {
      gameState.claimedStarMilestones = [];
    }

    nodesEl.innerHTML = '';
    STAR_MILESTONES.forEach(ms => {
      const isClaimed = gameState.claimedStarMilestones.includes(ms.stars);
      const isReady = !isClaimed && totalStars >= ms.stars;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `star-milestone-btn${isClaimed ? ' sm-claimed' : ''}${isReady ? ' sm-ready' : ''}`;
      const iconStr = isClaimed ? '✅' : (isReady ? '🎁' : '🔒');
      const rewardStr = `🪙\u2066+${ms.coins}\u2069 💡\u2066+${ms.hints}\u2069`;
      btn.innerHTML = `
        <span class="sm-icon">${iconStr}</span>
        <span class="sm-stars">\u2066${ms.stars} ⭐\u2069</span>
        <span class="sm-reward">${rewardStr}</span>
      `;
      btn.addEventListener('click', () => {
        claimStarMilestone(ms.stars);
      });
      nodesEl.appendChild(btn);
    });

    const focusMilestoneEl =
      nodesEl.querySelector('.star-milestone-btn.sm-ready') ||
      nodesEl.querySelector('.star-milestone-btn:not(.sm-claimed)') ||
      nodesEl.lastElementChild;
    if (focusMilestoneEl && typeof focusMilestoneEl.scrollIntoView === 'function') {
      try {
        focusMilestoneEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch (_) {}
    }
  }

  function claimStarMilestone(starsReq, forceTestUnlock = false) {
    const ms = STAR_MILESTONES.find(m => m.stars === Number(starsReq));
    if (!ms) return;
    if (!Array.isArray(gameState.claimedStarMilestones)) {
      gameState.claimedStarMilestones = [];
    }
    const totalStars = Object.values(gameState.levelStars || {}).reduce((a, b) => a + b, 0);
    if (gameState.claimedStarMilestones.includes(ms.stars)) {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      showToast(tf('toastMilestoneAlreadyFmt', { stars: ms.stars }));
      return;
    }
    if (totalStars < ms.stars && !forceTestUnlock) {
      if (window.GameAudio) window.GameAudio.playFixedBump();
      const needed = ms.stars - totalStars;
      showToast(tf('toastMilestoneNeedFmt', { needed, coins: ms.coins, hints: ms.hints }));
      return;
    }

    gameState.claimedStarMilestones.push(ms.stars);
    gameState.coins += ms.coins;
    gameState.hints += ms.hints;
    saveState();
    triggerHaptic([20, 40, 30]);
    if (window.GameAudio) {
      window.GameAudio.playVictoryFanfare();
    }
    updateGlobalTopBar();
    renderStarMilestoneRoad();
    showToast(tf('toastMilestoneClaimedFmt', { stars: ms.stars, coins: ms.coins, hints: ms.hints }));
  }

  window.renderStarMilestoneRoad = renderStarMilestoneRoad;
  window.claimStarMilestone = claimStarMilestone;

  function renderStationsMap() {
    const listEl = document.getElementById('stations-list');
    const tabsBar = document.getElementById('sector-tabs-bar');
    if (!listEl) return;
    listEl.innerHTML = '';
    if (tabsBar) tabsBar.innerHTML = '';

    const totalStars = Object.values(gameState.levelStars).reduce((a, b) => a + b, 0);
    const mapStarsEl = document.getElementById('map-stars-total');
    if (mapStarsEl) mapStarsEl.textContent = `${totalStars}/${TOTAL_LEVELS_COUNT * 3}`;
    renderStarMilestoneRoad();

    window.GameLevels.STATIONS.forEach((st, sectorIdx) => {
      const pct = getStationRestorationPercent(st.id);
      const isSectorUnlocked = IS_OWNER_TEST_BUILD || (st.levels[0] <= gameState.unlockedLevel);
      const stName = getStationName(st);

      // 1. Sector Quick-Switch Pill Tab
      if (tabsBar) {
        const tabBtn = document.createElement('button');
        tabBtn.className = `sector-tab-pill${isSectorUnlocked ? ' unlocked' : ''}${sectorIdx === activeSectorIndex ? ' active' : ''}`;
        tabBtn.textContent = String(st.id);
        tabBtn.title = tf('hudSectorFmt', { icon: '', id: st.id, name: stName }).trim();
        tabBtn.addEventListener('click', () => {
          if (window.GameAudio) window.GameAudio.playButtonTap();
          setActiveMapSector(sectorIdx);
        });
        tabsBar.appendChild(tabBtn);
      }

      // 2. Horizontal Carousel Slide containing ONE Luxury Glassmorphic Sector Card
      const slide = document.createElement('div');
      slide.className = 'sector-slide';
      slide.setAttribute('dir', isEn() ? 'ltr' : 'rtl');

      const card = document.createElement('div');
      card.className = `station-card sector-card-${st.id}`;
      const sectorAccent = SECTOR_ACCENTS[st.id] || '#10B981';
      card.style.setProperty('--card-accent', sectorAccent);
      const kickerTxt = tf('mapSectorLevelsFmt', { id: st.id, from: st.levels[0], to: st.levels[st.levels.length - 1] });
      const powerTxt = t('mapPowerLabel');
      const playNowTxt = t('mapPlayNowBtn');
      const bannerArtSvg = getStationSceneSVG(st.id);

      card.innerHTML = `
        <div class="station-card-banner">
          <div class="station-banner-art" aria-hidden="true">${bannerArtSvg}</div>
          <div class="station-icon-badge">${st.icon}</div>
          <div class="station-meta">
            <span class="station-sector-kicker">${kickerTxt}</span>
            <h3>${stName}</h3>
          </div>
          <div class="station-color-pill">
            <span>${powerTxt}</span>
            <strong>${pct}%</strong>
          </div>
        </div>

        <div class="sector-railway-board">
          <div class="railway-nodes-stage">
            ${buildSerpentineRailwaySVG(pct, sectorAccent)}
            <div class="station-levels-row" id="st-levels-${st.id}"></div>
          </div>
        </div>

        <div class="sector-selected-dock" id="st-dock-${st.id}">
          <div class="sel-level-meta">
            <span class="sel-level-tag" id="st-dock-tag-${st.id}">${tf('hudMissionTitleFmt', { id: st.levels[0] })}</span>
            <strong class="sel-level-title" id="st-dock-title-${st.id}"></strong>
          </div>
          <button class="btn-launch-selected" id="st-dock-play-${st.id}">${playNowTxt}</button>
        </div>
      `;

      slide.appendChild(card);
      listEl.appendChild(slide);

      const rowEl = card.querySelector(`#st-levels-${st.id}`);
      const dockEl = card.querySelector(`#st-dock-${st.id}`);
      const dockTagEl = card.querySelector(`#st-dock-tag-${st.id}`);
      const dockTitleEl = card.querySelector(`#st-dock-title-${st.id}`);
      const dockPlayBtn = card.querySelector(`#st-dock-play-${st.id}`);
      let selectedLevelIdInCard = null;

      const updateDockForLevel = (lvl, isUnlocked) => {
        if (!dockEl || !dockTagEl || !dockTitleEl || !dockPlayBtn) return;
        dockTagEl.textContent = tf('mapLevelGridFmt', { id: lvl.id, rows: lvl.rows, cols: lvl.cols });
        dockTitleEl.textContent = getLvlTitle(lvl);
        dockEl.hidden = false;
        if (isUnlocked) {
          dockPlayBtn.disabled = false;
          dockPlayBtn.textContent = t('mapPlayNowBtn');
          dockPlayBtn.onclick = () => {
            if (window.GameAudio) window.GameAudio.playButtonTap();
            startLevel(lvl.id, true);
          };
        } else {
          dockPlayBtn.disabled = true;
          dockPlayBtn.textContent = t('mapLockedBtn');
          dockPlayBtn.onclick = null;
        }
      };

      const focusLvlId = getMapFocusLevelId();
      const defaultTargetId = st.levels.includes(focusLvlId)
        ? focusLvlId
        : (st.levels.includes(gameState.unlockedLevel)
            ? gameState.unlockedLevel
            : st.levels[0]);

      st.levels.forEach((lvlId, idxInSector) => {
        const lvl = window.GameLevels.LEVELS.find(l => l.id === lvlId);
        const stars = gameState.levelStars[lvlId] || 0;
        const isUnlocked = IS_OWNER_TEST_BUILD || (lvlId <= gameState.unlockedLevel);
        const isCurrent = lvlId === gameState.unlockedLevel;

        const btn = document.createElement('button');
        btn.className = 'level-node-btn';
        if (stars > 0) btn.classList.add('completed');
        else if (isCurrent) btn.classList.add('current');
        else if (!isUnlocked) btn.classList.add('locked');

        // Position along the 2-column × 5-row vertical serpentine railway grid to fill the card center
        const rowNum = Math.floor(idxInSector / 2) + 1;
        const colNum = (rowNum % 2 === 1) ? ((idxInSector % 2) + 1) : (2 - (idxInSector % 2));
        btn.style.gridRow = String(rowNum);
        btn.style.gridColumn = String(colNum);

        btn.disabled = !isUnlocked;
        const starsStr = isUnlocked
          ? ('⭐'.repeat(stars) + '☆'.repeat(3 - stars))
          : '🔒';

        btn.innerHTML = `
          <span class="level-num">#${lvl.id}</span>
          <span class="level-stars-mini">${starsStr}</span>
        `;

        if (lvl.id === defaultTargetId) {
          selectedLevelIdInCard = lvl.id;
          btn.classList.add('selected');
          updateDockForLevel(lvl, isUnlocked);
        }

        btn.addEventListener('click', () => {
          if (window.GameAudio) window.GameAudio.playButtonTap();
          if (selectedLevelIdInCard === lvl.id && isUnlocked) {
            startLevel(lvl.id, true);
            return;
          }
          selectedLevelIdInCard = lvl.id;
          rowEl.querySelectorAll('.level-node-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          updateDockForLevel(lvl, isUnlocked);
        });

        rowEl.appendChild(btn);
      });
    });

    setActiveMapSector(activeSectorIndex);
  }

  function openDialogueModal(stationId, dialogueLines, onFinish, isPostVictory = false) {
    if (!dialogueLines || dialogueLines.length === 0) {
      if (typeof onFinish === 'function') onFinish();
      return;
    }

    const modal = document.getElementById('modal-dialogue');
    const badgeEl = document.getElementById('dialogue-chapter-badge');
    const portraitBox = document.getElementById('dialogue-portrait-box');
    const speakerEl = document.getElementById('dialogue-speaker-name');
    const textEl = document.getElementById('dialogue-text');
    const dotsEl = document.getElementById('dialogue-dots');
    const nextBtn = document.getElementById('btn-next-dialogue');
    const nextLabel = document.getElementById('btn-next-dialogue-label');
    const skipBtn = document.getElementById('btn-skip-dialogue');

    const station = window.GameLevels.STATIONS.find(s => s.id === stationId);
    badgeEl.textContent = station
      ? tf('hudSectorFmt', { icon: station.icon, id: station.id, name: getStationName(station) })
      : t('gameTitle');
    if (skipBtn) skipBtn.textContent = t('dialogueSkip');

    let idx = 0;

    function renderLine() {
      const line = dialogueLines[idx];
      portraitBox.innerHTML = getCharacterPortraitSVG(line.speakerId);
      if (window.TrainEngine3D && typeof window.TrainEngine3D.mountDialoguePortrait === 'function') {
        window.TrainEngine3D.mountDialoguePortrait(line.speakerId, portraitBox);
      }
      speakerEl.textContent = getNpcDisplayName(line.speakerId, line.speakerName, line.speakerNameEn);
      const lgDlg = (gameState && gameState.lang) || 'ar';
      textEl.textContent = line[`text_${lgDlg}`]
        || (isEn() ? (line.textEn || line.text || '') : (line.text || ''));

      dotsEl.innerHTML = dialogueLines
        .map((_, i) => `<span class="dialogue-dot ${i === idx ? 'active' : ''}"></span>`)
        .join('');

      nextLabel.textContent = (idx === dialogueLines.length - 1)
        ? (isPostVictory ? t('dialogueViewResults') : t('dialogueStartMission'))
        : t('dialogueNext');
    }

    function closeAndFinish(actionName = 'completed') {
      modal.hidden = true;
      trackAnalyticsEvent('dialogue_action', {
        action: actionName || 'completed',
        level_id: currentLevel ? currentLevel.id : 0,
        sector_id: stationId || 0,
        page_reached: idx + 1,
        total_pages: dialogueLines.length,
        post_victory: isPostVictory ? 1 : 0,
        lang: (gameState && gameState.lang) || 'en'
      });
      if (typeof onFinish === 'function') onFinish();
    }

    nextBtn.onclick = () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      if (idx < dialogueLines.length - 1) {
        idx += 1;
        renderLine();
      } else {
        closeAndFinish('completed');
      }
    };

    skipBtn.onclick = () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      closeAndFinish('skipped');
    };

    renderLine();
    modal.hidden = false;
  }

  function openSmartHintModal() {
    if (!currentLevel || isTrainRunning) return;
    const modal = document.getElementById('modal-hint');
    const hintAvatarEl = document.getElementById('hint-modal-avatar');
    if (hintAvatarEl) {
      hintAvatarEl.innerHTML = getCharacterPortraitSVG('amal');
      if (window.TrainEngine3D && typeof window.TrainEngine3D.mountDialoguePortrait === 'function') {
        window.TrainEngine3D.mountDialoguePortrait('amal', hintAvatarEl);
      }
    }

    const titleEl = modal ? modal.querySelector('.modal-title') : null;
    const descEl = modal ? modal.querySelector('.modal-desc') : null;
    if (titleEl) titleEl.textContent = t('hintModalTitle');
    if (descEl) descEl.innerHTML = t('hintModalDesc');

    const freeBtn = document.getElementById('btn-use-free-hint');
    if (freeBtn) {
      freeBtn.disabled = gameState.hints <= 0;
      freeBtn.innerHTML = `<span>💡</span><span>${t('hintUseFreePrefix')}<span id="modal-hint-stock">${gameState.hints}</span>)</span>`;
    }
    const watchAdBtn = document.getElementById('btn-watch-ad-hint');
    if (watchAdBtn) {
      watchAdBtn.innerHTML = `<span>🎬</span><span>${t('hintWatchAd')}</span>`;
    }
    const buyCoinsBtn = document.getElementById('btn-buy-hint-coins');
    if (buyCoinsBtn) {
      buyCoinsBtn.innerHTML = `<span>🪙</span><span>${t('hintBuyCoins')}</span>`;
    }
    const buySuperBtn = document.getElementById('btn-buy-super-hint-coins');
    if (buySuperBtn) {
      buySuperBtn.innerHTML = `<span>🔧</span><span>${t('hintBuySuper')}</span>`;
    }

    modal.hidden = false;
  }

  let oomModalMode = 'MOVES';

  function getRemainingOptimalClicksOnBoard() {
    if (!currentLevel || !boardGrid || !boardGrid.length) return 0;
    const allSol = [
      ...(currentLevel.solutionPath || []),
      ...((currentLevel.isDualTrainLevel && currentLevel.secondarySolutionPath) ? currentLevel.secondarySolutionPath : [])
    ];
    const seen = new Set();
    const seenGears = new Set();
    let totalClicks = 0;
    for (const sp of allSol) {
      const key = `${sp.r},${sp.c}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const cell = boardGrid[sp.r] && boardGrid[sp.r][sp.c];
      if (!cell || !cell.rotatable || cell.hintLocked) continue;
      if (cell.gearLinkId) {
        if (seenGears.has(cell.gearLinkId)) continue;
        seenGears.add(cell.gearLinkId);
      }
      const currentNorm = ((cell.rot % 360) + 360) % 360;
      const targetNorm = ((cell.solRot % 360) + 360) % 360;
      if (cell.type === 'STRAIGHT' || cell.type === 'BRIDGE' || cell.type === 'SWITCH') {
        if ((currentNorm % 180) !== (targetNorm % 180)) {
          totalClicks += 1;
        }
      } else if (cell.type === 'CURVE' || cell.type === 'Y_SWITCH') {
        const diff = (targetNorm - currentNorm + 360) % 360;
        totalClicks += Math.round(diff / 90);
      }
    }
    return totalClicks;
  }

  function getRescueMovesOffer() {
    const lvlId = currentLevel ? currentLevel.id : 1;
    let baseMin = 9;
    if (lvlId >= 71) {
      baseMin = 13;
    } else if (lvlId >= 26) {
      baseMin = 11;
    }
    if (currentLevel && currentLevel.isDualTrainLevel) {
      baseMin += 2;
    }
    const neededClicks = getRemainingOptimalClicksOnBoard();
    return Math.min(18, Math.max(baseMin, neededClicks + 5));
  }

  function getRescueTimeOffer() {
    const lvlId = currentLevel ? currentLevel.id : 1;
    let baseSec = 35;
    if (lvlId >= 71) {
      baseSec = 45;
    } else if (lvlId >= 31) {
      baseSec = 40;
    }
    if (currentLevel && currentLevel.isDualTrainLevel) {
      baseSec += 5;
    }
    return baseSec;
  }

  if (IS_OWNER_TEST_BUILD || window.__HEADLESS_CI_TEST === true) {
    window.getRemainingOptimalClicksOnBoard = getRemainingOptimalClicksOnBoard;
    window.getRescueMovesOffer = getRescueMovesOffer;
    window.getRescueTimeOffer = getRescueTimeOffer;
  }

  function openOutOfMovesModal() {
    oomModalMode = 'MOVES';
    const modal = document.getElementById('modal-out-of-moves');
    const oomAvatarEl = document.getElementById('oom-modal-avatar');
    if (oomAvatarEl) {
      oomAvatarEl.innerHTML = getCharacterPortraitSVG('saffar');
      if (window.TrainEngine3D && typeof window.TrainEngine3D.mountDialoguePortrait === 'function') {
        window.TrainEngine3D.mountDialoguePortrait('saffar', oomAvatarEl);
      }
    }
    const titleEl = modal ? modal.querySelector('.modal-title') : null;
    const descEl = modal ? modal.querySelector('.modal-desc') : null;
    const adBtn = document.getElementById('btn-watch-ad-moves');
    const coinsBtn = document.getElementById('btn-buy-oom-coins');
    const retryBtn = document.getElementById('btn-oom-retry');
    const rescueMoves = getRescueMovesOffer();
    if (titleEl) titleEl.textContent = t('oomTitleMoves');
    if (descEl) {
      descEl.textContent = t('oomDescMoves') + t('oomTipSuffix');
    }
    if (adBtn) {
      adBtn.innerHTML = `<span>🎬</span><span>${tf('oomAdMoves', { n: rescueMoves })}</span>`;
    }
    if (coinsBtn) {
      coinsBtn.innerHTML = `<span>🪙</span><span id="btn-buy-oom-coins-label">${tf('oomCoinsMoves', { n: rescueMoves })}</span>`;
    }
    if (retryBtn) {
      retryBtn.innerHTML = `<span>🔄</span><span>${t('oomRetryFree')}</span>`;
    }
    if (modal) modal.hidden = false;
    if (currentLevel) {
      trackAnalyticsEvent('level_fail', {
        level_id: currentLevel.id,
        sector_id: currentLevel.stationId,
        reason: 'out_of_moves',
        moves_used: movesSpentInLevel,
        mode: isDailyChallengeMode ? 'daily' : (isEndlessMarathonMode ? 'endless' : 'campaign'),
        lang: (gameState && gameState.lang) || 'ar'
      });
    }
  }

  function openStormTimeUpModal() {
    oomModalMode = 'TIMER';
    const modal = document.getElementById('modal-out-of-moves');
    const oomAvatarEl = document.getElementById('oom-modal-avatar');
    if (oomAvatarEl) {
      oomAvatarEl.innerHTML = getCharacterPortraitSVG('saffar');
      if (window.TrainEngine3D && typeof window.TrainEngine3D.mountDialoguePortrait === 'function') {
        window.TrainEngine3D.mountDialoguePortrait('saffar', oomAvatarEl);
      }
    }
    const titleEl = modal ? modal.querySelector('.modal-title') : null;
    const descEl = modal ? modal.querySelector('.modal-desc') : null;
    const adBtn = document.getElementById('btn-watch-ad-moves');
    const coinsBtn = document.getElementById('btn-buy-oom-coins');
    const retryBtn = document.getElementById('btn-oom-retry');
    const rescueSec = getRescueTimeOffer();
    if (titleEl) titleEl.textContent = t('oomTitleTimer');
    if (descEl) {
      descEl.textContent = t('oomDescTimer') + t('oomTipSuffix');
    }
    if (adBtn) {
      adBtn.innerHTML = `<span>🎬</span><span>${tf('oomAdTimer', { n: rescueSec })}</span>`;
    }
    if (coinsBtn) {
      coinsBtn.innerHTML = `<span>🪙</span><span id="btn-buy-oom-coins-label">${tf('oomCoinsTimer', { n: rescueSec })}</span>`;
    }
    if (retryBtn) {
      retryBtn.innerHTML = `<span>🔄</span><span>${t('oomRetryFree')}</span>`;
    }
    if (modal) modal.hidden = false;
    if (currentLevel) {
      trackAnalyticsEvent('level_fail', {
        level_id: currentLevel.id,
        sector_id: currentLevel.stationId,
        reason: 'storm_timeout',
        moves_used: movesSpentInLevel,
        mode: isDailyChallengeMode ? 'daily' : (isEndlessMarathonMode ? 'endless' : 'campaign'),
        lang: (gameState && gameState.lang) || 'ar'
      });
    }
  }

  if (IS_OWNER_TEST_BUILD || window.__HEADLESS_CI_TEST === true) {
    window.openOutOfMovesModal = openOutOfMovesModal;
    window.openStormTimeUpModal = openStormTimeUpModal;
  }

  function triggerVoluntaryStoreReview(source) {
    if (window.GameAudio) window.GameAudio.playButtonTap();
    trackAnalyticsEvent('voluntary_review_clicked', {
      source: source || 'unknown',
      level_id: currentLevel ? currentLevel.id : 0,
      unlocked_level: Number((gameState && gameState.unlockedLevel) || 1),
      lang: (gameState && gameState.lang) || 'en'
    });
    const playUrl = 'https://play.google.com/store/apps/details?id=com.dreamexpress.puzzletracks';
    try {
      if (window.AndroidReview && typeof window.AndroidReview.openPlayStoreListing === 'function') {
        window.AndroidReview.openPlayStoreListing();
        return;
      }
      window.open(playUrl, '_blank', 'noopener,noreferrer');
    } catch (_) {}
  }

  function openVictoryModal(starsEarned, sparksCount, comboBonus, speedBonus, xpEarned) {
    const modal = document.getElementById('modal-victory');
    const station = window.GameLevels.STATIONS.find(s => s.id === currentLevel.stationId);
    const stPct = getStationRestorationPercent(currentLevel.stationId);
    const totalStarsNow = Object.values(gameState.levelStars || {}).reduce((a, b) => a + b, 0);
    const rankInfo = getConductorRankInfo(totalStarsNow);

    const ribbonEl = modal ? modal.querySelector('.victory-header-ribbon') : null;
    if (ribbonEl) ribbonEl.textContent = t('victoryRibbon');

    [1, 2, 3].forEach(i => {
      const starEl = document.getElementById(`v-star-${i}`);
      starEl.classList.remove('earned');
      if (i <= starsEarned) {
        setTimeout(() => starEl.classList.add('earned'), i * 150);
      }
    });

    document.getElementById('victory-level-title').textContent = tf('victoryLevelDoneFmt', {
      id: currentLevel.id,
      title: getLvlTitle(currentLevel)
    });

    const streakCount = Math.max(1, Number(gameState.winStreak || 1));
    if (completedWasDailyChallenge) {
      const extraM = Math.max(0, movesSpentInLevel - (currentLevel.optimalMoves || 8));
      const worldTopPct = Math.max(2, Math.min(22, 4 + extraM * 2 + (stormTimeRemaining > 20 ? 0 : 4)));
      document.getElementById('victory-perf-text').textContent = tf('victoryDailyRankFmt', {
        pct: worldTopPct,
        badge: rankInfo.icon,
        xp: xpEarned
      });
    } else if (completedWasEndless) {
      document.getElementById('victory-perf-text').textContent = tf('victoryEndlessFmt', {
        wave: endlessWaveNumber,
        km: endlessSessionKm.toFixed(1),
        best: Number(gameState.bestEndlessKm || 0).toFixed(1)
      });
    } else {
      document.getElementById('victory-perf-text').textContent = tf('victoryPerfFmt', {
        badge: rankInfo.icon,
        rank: rankInfo.label,
        xp: xpEarned,
        combo: maxComboReached,
        streak: streakCount
      });
    }

    document.getElementById('victory-station-label').textContent = station
      ? tf('victorySectorPowerFmt', { icon: station.icon, sector: getStationName(station) })
      : t('mapPowerLabel');
    document.getElementById('victory-station-pct').textContent = `${stPct}%`;
    document.getElementById('victory-station-bar').style.width = `${stPct}%`;

    const totalRewardLabel = modal ? modal.querySelector('.coins-earned-main span') : null;
    if (totalRewardLabel) totalRewardLabel.textContent = t('victoryTotalRewardLabel');

    document.getElementById('victory-coins-amount').textContent = tf('victoryCoinsFmt', { coins: lastEarnedCoins });
    const extraBonusVal = (lastPerfectBonus || 0) + (lastBossBonus || 0);
    const extraSuffix = extraBonusVal > 0 ? ` + ${t('victoryExtraLabel')} (\u2066+${extraBonusVal}\u2069)` : '';
    document.getElementById('victory-coins-formula').textContent = tf('victoryFormulaFmt', {
      combo: comboBonus,
      speed: speedBonus,
      extra: extraSuffix
    });

    const doubleBtn = document.getElementById('btn-watch-ad-double');
    const doubleLabel = document.getElementById('btn-double-label');
    doubleBtn.disabled = false;
    doubleLabel.textContent = tf('victoryDoubleFmt', { coins: lastEarnedCoins });

    // 3-Win Mystery Supply Chest in Victory Modal
    const chestProg = Math.min(3, Math.max(0, Number(gameState.chestWinProgress || 0)));
    const chestLabelEl = document.getElementById('victory-chest-label');
    const chestPctEl = document.getElementById('victory-chest-pct');
    const chestBarEl = document.getElementById('victory-chest-bar');
    const openChestBtn = document.getElementById('btn-open-mystery-chest');
    const openChestLbl = document.getElementById('btn-open-mystery-chest-label');
    if (chestLabelEl) chestLabelEl.textContent = t('chestLabelPrefix');
    if (chestPctEl) chestPctEl.textContent = `${chestProg}/3`;
    if (chestBarEl) chestBarEl.style.width = `${Math.round((chestProg / 3) * 100)}%`;
    if (openChestLbl) openChestLbl.textContent = t('btnOpenChest');
    if (openChestBtn) {
      openChestBtn.hidden = (chestProg < 3);
      openChestBtn.disabled = false;
    }

    // Viral Share Button in Victory Modal
    const shareBtn = document.getElementById('btn-victory-share');
    const shareLbl = document.getElementById('btn-victory-share-label');
    const alreadySharedToday = (gameState.lastShareRewardDate === getTodayDateString());
    if (shareLbl) {
      shareLbl.textContent = alreadySharedToday ? t('btnVictoryShareDone') : t('btnVictoryShare');
    }
    if (shareBtn) {
      shareBtn.disabled = false;
    }

    const mapBtnSpans = document.querySelectorAll('#btn-victory-map span');
    if (mapBtnSpans.length >= 2) {
      mapBtnSpans[1].textContent = t('victorySectorsBtn');
    }

    const vicRateBtn = document.getElementById('btn-victory-rate');
    const vicRateLbl = document.getElementById('btn-victory-rate-label');
    if (vicRateLbl) vicRateLbl.textContent = t('victoryRateBtn');
    if (vicRateBtn) {
      vicRateBtn.hidden = Boolean(!currentLevel || currentLevel.id < 2 || isAutoPlaytestRunning);
    }

    const upsellBtn = document.getElementById('btn-victory-upsell-chip');
    const upsellIcon = document.getElementById('btn-victory-upsell-icon');
    const upsellLbl = document.getElementById('btn-victory-upsell-label');
    if (upsellBtn) {
      upsellBtn.hidden = true;
      upsellBtn.classList.remove('is-steam-nudge');
      upsellBtn.dataset.upsellOffer = '';
      if (!isAutoPlaytestRunning && gameState.coins >= 600 && Array.isArray(gameState.ownedSkins) && gameState.ownedSkins.length === 1) {
        upsellBtn.hidden = false;
        upsellBtn.classList.add('is-steam-nudge');
        upsellBtn.dataset.upsellOffer = 'steam_train_600';
        if (upsellIcon) upsellIcon.textContent = '🚄';
        if (upsellLbl) upsellLbl.textContent = t('victoryNudgeSteam');
      } else if (isRealMoneyIapAllowedInUi() && !isAutoPlaytestRunning && !gameState.starterPackClaimed && !gameState.isVip && currentLevel && currentLevel.id >= 2 && currentLevel.id <= 5) {
        upsellBtn.hidden = false;
        upsellBtn.dataset.upsellOffer = 'starter_pack';
        if (upsellIcon) upsellIcon.textContent = '🎁';
        if (upsellLbl) upsellLbl.textContent = t('victoryNudgeStarter');
      }
    }

    const nextLabel = document.getElementById('btn-victory-next-label');
    if (completedWasEndless) {
      nextLabel.textContent = tf('victoryNextWaveFmt', { wave: endlessWaveNumber + 1 });
    } else if (completedWasDailyChallenge) {
      const campTarget = Math.min(TOTAL_LEVELS_COUNT, gameState.unlockedLevel || 1);
      nextLabel.textContent = tf('victoryCampaignFmt', { id: campTarget });
    } else {
      nextLabel.textContent = currentLevel.id < TOTAL_LEVELS_COUNT
        ? tf('victoryNextMissionFmt', { id: currentLevel.id + 1 })
        : t('victoryFinalMap');
    }

    // Preload next biome region in background during victory screens
    if (window.TrainEngine3D && typeof window.TrainEngine3D.preloadNextBiomeRegion === 'function') {
      const nextLvl = window.GameLevels.LEVELS.find(l => l.id === currentLevel.id + 1);
      if (nextLvl) {
        window.TrainEngine3D.preloadNextBiomeRegion(nextLvl.stationId);
      }
    }

    modal.hidden = false;

    if (currentLevel) {
      const durationSec = levelStartTimestampMs > 0
        ? Math.max(1, Math.min(3600, Math.round((Date.now() - levelStartTimestampMs) / 1000)))
        : 0;
      trackAnalyticsEvent('level_complete', {
        level_id: currentLevel.id,
        sector_id: currentLevel.stationId,
        stars: starsEarned,
        sparks: sparksCount,
        moves_used: movesSpentInLevel,
        moves_left: remainingMoves,
        duration_sec: durationSec,
        mode: completedWasDailyChallenge ? 'daily' : (completedWasEndless ? 'endless' : 'campaign'),
        is_dual: currentLevel.isDualTrainLevel ? 1 : 0,
        lang: (gameState && gameState.lang) || 'ar',
        skin: getEffectiveSkinId()
      });
    }

    // Post-Reward Happy-Moment In-App Review (100% Google Play Policy Compliant: triggered 1.5s after Boss 3-Star Victory & unconditional +100 🪙 Boss Gift — timing unchanged per founder directive)
    if (
      currentLevel &&
      (currentLevel.id % 10 === 0) &&
      starsEarned === 3 &&
      !isAutoPlaytestRunning &&
      window.__HEADLESS_CI_TEST !== true &&
      gameState.lastInAppReviewSector !== currentLevel.stationId
    ) {
      gameState.lastInAppReviewSector = currentLevel.stationId;
      saveState();
      trackAnalyticsEvent('review_prompt_requested', {
        level_id: currentLevel.id,
        sector_id: currentLevel.stationId,
        stars: starsEarned
      });
      setTimeout(() => {
        try {
          if (window.AndroidReview && typeof window.AndroidReview.requestInAppReview === 'function') {
            window.AndroidReview.requestInAppReview();
          }
        } catch (_) {}
      }, 1500);
    }
  }

  function renderLocomotivePreviewSVG(skin) {
    const hull = skin.hullColor || '#DC2626';
    const armor = skin.armorColor || '#1E293B';
    const trim = skin.trimColor || '#FACC15';
    const core = skin.coreColor || '#38BDF8';
    const isMaglev = skin.id === 'maglev_600' || skin.id === 'gold_vip';

    if (isMaglev) {
      // Sleek Needle-Wedge Futuristic Maglev / Gold VIP Plasma Locomotive SVG
      return `<svg class="shop-loco-svg" viewBox="0 0 128 80" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="magGrad_${skin.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${hull}"/>
            <stop offset="100%" stop-color="${armor}"/>
          </linearGradient>
        </defs>
        <!-- Magnetic Guideway & Levitation Cushion -->
        <rect x="6" y="66" width="116" height="5" rx="2.5" fill="#1E293B"/>
        <line x1="10" y1="62" x2="114" y2="62" stroke="${core}" stroke-width="2.6" stroke-dasharray="8 4"/>
        <!-- Rear Stabilizer Fins -->
        <polygon points="10,36 4,18 20,24 22,36" fill="${armor}" stroke="${trim}" stroke-width="1.6"/>
        <!-- Glowing Roof Plasma Core Spine -->
        <rect x="24" y="19" width="52" height="5" rx="2.5" fill="${core}" stroke="${trim}" stroke-width="1.2"/>
        <!-- Sleek Needle-Wedge Aerodynamic Hull -->
        <path d="M 10 54 L 12 26 Q 14 22 22 22 L 72 22 Q 100 22 122 48 Q 124 54 114 54 Z"
          fill="url(#magGrad_${skin.id})" stroke="${trim}" stroke-width="2.2"/>
        <!-- Wide Glowing Visor Windshield -->
        <path d="M 70 25 Q 92 25 108 41 L 68 41 Z" fill="#0F172A" stroke="${core}" stroke-width="1.6"/>
        <!-- Illuminated Cabin Windows -->
        <rect x="22" y="29" width="14" height="8" rx="3" fill="${core}" opacity="0.9"/>
        <rect x="40" y="29" width="14" height="8" rx="3" fill="${core}" opacity="0.9"/>
        <!-- Trim Livery & Side Magnetic Pods -->
        <path d="M 14 44 L 114 44" stroke="${trim}" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="16" y="50" width="84" height="7" rx="3.5" fill="${armor}" stroke="${core}" stroke-width="1.5"/>
        <line x1="22" y1="53.5" x2="94" y2="53.5" stroke="${core}" stroke-width="2.2" stroke-dasharray="10 5"/>
      </svg>`;
    }

    if (skin.silhouette === 'bullet') {
      // Sleek Aerodynamic High-Speed Bullet Train (Silver Falcon / Emerald Oasis / Azure Arrow) SVG
      return `<svg class="shop-loco-svg" viewBox="0 0 128 80" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bulletGrad_${skin.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${hull}"/>
            <stop offset="100%" stop-color="${armor}"/>
          </linearGradient>
        </defs>
        <rect x="6" y="66" width="116" height="5" rx="2.5" fill="#334155"/>
        <line x1="10" y1="68.5" x2="118" y2="68.5" stroke="${core}" stroke-width="2" stroke-dasharray="6 4"/>
        <!-- High-Voltage Rooftop Pantograph -->
        <polyline points="24,22 33,12 44,22" fill="none" stroke="${trim}" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="28" y1="12" x2="39" y2="12" stroke="${core}" stroke-width="2.2"/>
        <!-- Lofted Aerodynamic Duckbill Bullet Body -->
        <path d="M 10 56 L 10 25 Q 10 20 18 20 L 68 20 Q 96 20 116 44 Q 123 50 120 56 Z"
          fill="url(#bulletGrad_${skin.id})" stroke="${trim}" stroke-width="2.2"/>
        <!-- Flush Wrap-Around Cockpit Canopy -->
        <path d="M 68 23 Q 88 23 103 37 L 65 37 Z" fill="#0F172A" stroke="${core}" stroke-width="1.5"/>
        <!-- Continuous Passenger Window Band -->
        <rect x="16" y="27" width="44" height="9" rx="3.5" fill="#0F172A"/>
        <rect x="19" y="28.5" width="10" height="6" rx="2" fill="${core}" opacity="0.9"/>
        <rect x="32" y="28.5" width="10" height="6" rx="2" fill="${core}" opacity="0.9"/>
        <rect x="45" y="28.5" width="10" height="6" rx="2" fill="${core}" opacity="0.9"/>
        <!-- Twin Racing Livery Stripes -->
        <path d="M 12 43 L 114 43" stroke="${trim}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 12 47.5 L 112 47.5" stroke="${core}" stroke-width="2" stroke-linecap="round"/>
        <!-- Lower Aerodynamic Bogie Skirt & Recessed Wheels -->
        <rect x="14" y="53" width="88" height="7" rx="3.5" fill="#0F172A" stroke="${trim}" stroke-width="1.3"/>
        <circle cx="26" cy="61" r="5" fill="#1E293B" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="42" cy="61" r="5" fill="#1E293B" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="72" cy="61" r="5" fill="#1E293B" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="88" cy="61" r="5" fill="#1E293B" stroke="#CBD5E1" stroke-width="2"/>
      </svg>`;
    }

    if (skin.silhouette === 'steam') {
      // Classic 1880 Steam & Royal Palace Luxury Locomotive SVG with Tall Smokestack, Brass Domes & Spoked Wheels
      return `<svg class="shop-loco-svg" viewBox="0 0 128 80" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="66" width="116" height="5" rx="2.5" fill="#475569"/>
        <!-- Steam Puffs -->
        <circle cx="76" cy="8" r="5" fill="#E2E8F0" opacity="0.6"/>
        <circle cx="87" cy="6" r="6.5" fill="#F8FAFC" opacity="0.78"/>
        <!-- Tall Flared Chimney Smokestack & Brass Steam/Sand Domes -->
        <polygon points="81,26 77,10 92,10 88,26" fill="${armor}" stroke="${trim}" stroke-width="2"/>
        <path d="M 52 26 A 8.5 8.5 0 0 1 69 26 Z" fill="${trim}" stroke="#090D16" stroke-width="1.5"/>
        <path d="M 69 26 A 5.5 5.5 0 0 1 80 26 Z" fill="${armor}" stroke="${trim}" stroke-width="1.4"/>
        <!-- Arched Engineer Cab -->
        <rect x="12" y="16" width="35" height="38" rx="4" fill="${armor}" stroke="${trim}" stroke-width="2.2"/>
        <path d="M 8 16 Q 29 10 50 16 Z" fill="${trim}"/>
        <rect x="18" y="22" width="18" height="14" rx="2.5" fill="#FEF08A" opacity="0.92"/>
        <!-- Cylindrical Riveted Boiler & Brass Boiler Bands -->
        <rect x="45" y="25" width="52" height="27" rx="6" fill="${hull}" stroke="${trim}" stroke-width="2"/>
        <line x1="58" y1="25" x2="58" y2="52" stroke="${trim}" stroke-width="2.6"/>
        <line x1="72" y1="25" x2="72" y2="52" stroke="${trim}" stroke-width="2.6"/>
        <line x1="86" y1="25" x2="86" y2="52" stroke="${trim}" stroke-width="2.6"/>
        <!-- Angled Cowcatcher Grille & Brass Lantern Headlamp -->
        <polygon points="97,40 118,57 97,57" fill="${trim}" stroke="#090D16" stroke-width="1.5"/>
        <circle cx="100" cy="32" r="5.5" fill="#FEF08A" stroke="${trim}" stroke-width="2.2"/>
        <!-- 3 Large Spoked Driving Wheels & Side Piston Connecting Rod -->
        <circle cx="28" cy="57" r="9.5" fill="#1E293B" stroke="${trim}" stroke-width="2.6"/>
        <circle cx="54" cy="57" r="9.5" fill="#1E293B" stroke="${trim}" stroke-width="2.6"/>
        <circle cx="80" cy="57" r="9.5" fill="#1E293B" stroke="${trim}" stroke-width="2.6"/>
        <circle cx="100" cy="59" r="6.5" fill="#1E293B" stroke="${trim}" stroke-width="2"/>
        <rect x="24" y="55.5" width="60" height="3.4" rx="1.7" fill="${trim}"/>
      </svg>`;
    }

    // Modern Heavy Armored Diesel-Electric Freight & Express Locomotive SVG
    return `<svg class="shop-loco-svg" viewBox="0 0 128 80" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hullGrad_${skin.id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${hull}"/>
          <stop offset="100%" stop-color="${armor}"/>
        </linearGradient>
      </defs>
      <!-- Railway Track Base -->
      <rect x="6" y="66" width="116" height="5" rx="2.5" fill="#475569"/>
      <line x1="12" y1="68.5" x2="116" y2="68.5" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 6"/>
      <!-- Recessed Roof Radiator Grilles & Cooling Fans -->
      <rect x="18" y="18" width="42" height="5" rx="2" fill="${armor}" stroke="${trim}" stroke-width="1.4"/>
      <circle cx="30" cy="20.5" r="2" fill="${core}"/>
      <circle cx="46" cy="20.5" r="2" fill="${core}"/>
      <!-- Main Diesel Engine Hood + Elevated Armored Forward Cab & Sloped Nose -->
      <path d="M 12 54 L 12 22 L 62 22 L 66 16 L 94 16 L 102 30 L 114 35 L 114 54 Z"
        fill="url(#hullGrad_${skin.id})" stroke="${trim}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Wrap-Around Angled Windshield with Center Pillar -->
      <polygon points="70,19 92,19 98,30 70,30" fill="#0F172A" stroke="${core}" stroke-width="1.5"/>
      <line x1="84" y1="19" x2="86" y2="30" stroke="${trim}" stroke-width="2"/>
      <!-- Side Louvers & Trim Stripe + Safety Handrail -->
      <rect x="18" y="27" width="42" height="9" rx="2" fill="${armor}" stroke="${trim}" stroke-width="1.2"/>
      <rect x="14" y="41" width="98" height="4" rx="2" fill="${trim}"/>
      <polyline points="16,49 16,44 96,44 96,49" fill="none" stroke="${trim}" stroke-width="1.4"/>
      <!-- Twin Front Headlamps & V-Angled Snowplow -->
      <circle cx="112" cy="39" r="4" fill="#FEF08A" stroke="${trim}" stroke-width="1.5"/>
      <polygon points="104,47 121,58 104,58" fill="${armor}" stroke="${trim}" stroke-width="1.8"/>
      <!-- Dual-Axle Heavy Bogie Trucks -->
      <rect x="16" y="54" width="34" height="5" rx="2" fill="#0F172A" stroke="${trim}" stroke-width="1.2"/>
      <rect x="64" y="54" width="34" height="5" rx="2" fill="#0F172A" stroke="${trim}" stroke-width="1.2"/>
      <circle cx="24" cy="60" r="6" fill="#1E293B" stroke="#E2E8F0" stroke-width="2.2"/>
      <circle cx="42" cy="60" r="6" fill="#1E293B" stroke="#E2E8F0" stroke-width="2.2"/>
      <circle cx="72" cy="60" r="6" fill="#1E293B" stroke="#E2E8F0" stroke-width="2.2"/>
      <circle cx="90" cy="60" r="6" fill="#1E293B" stroke="#E2E8F0" stroke-width="2.2"/>
    </svg>`;
  }

  function applyEquippedSkinTo3D() {
    const activeSkin = TRAIN_SKINS.find(s => s.id === getEffectiveSkinId()) || TRAIN_SKINS[0];
    if (window.GameAudio && typeof window.GameAudio.setLocomotiveSkin === 'function') {
      window.GameAudio.setLocomotiveSkin(activeSkin.id);
    }
    if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
      if (typeof window.TrainEngine3D.updateTrainSkin3D === 'function') {
        window.TrainEngine3D.updateTrainSkin3D(activeSkin);
      }
      const appShell = document.getElementById('app-shell');
      const activeScreen = appShell ? appShell.getAttribute('data-active-screen') : 'screen-menu';
      if (activeScreen === 'screen-menu') {
        renderMainMenu();
      }
    }
  }

  function openDailyLoginModal() {
    const modal = document.getElementById('modal-daily-login');
    const gridEl = document.getElementById('daily-streak-grid');
    if (!modal || !gridEl) return;

    const titleEl = document.getElementById('daily-login-title');
    const subEl = document.getElementById('daily-login-subtitle');
    if (titleEl) titleEl.textContent = t('dailyLoginTitle');
    if (subEl) subEl.textContent = t('dailyLoginSub');

    const todayStr = getTodayDateString();
    const alreadyClaimedToday = (gameState.lastLoginDate === todayStr);
    const activeDay = alreadyClaimedToday
      ? Math.max(1, Math.min(7, Number(gameState.loginStreak || 1)))
      : (((Number(gameState.loginStreak || 0)) % 7) + 1);

    gridEl.innerHTML = '';
    DAILY_REWARDS.forEach(item => {
      const card = document.createElement('div');
      const isClaimed = alreadyClaimedToday ? (item.day <= activeDay) : (item.day < activeDay);
      const isToday = !alreadyClaimedToday && (item.day === activeDay);
      card.className = `daily-day-card${item.day === 7 ? ' day-7-grand' : ''}${isClaimed ? ' day-claimed' : ''}${isToday ? ' day-today' : ''}`;
      const dayTitle = tf('dailyDayFmt', { day: item.day });
      const rLabel = item.day === 7
        ? t('dailyGrandLabel')
        : (item.coins > 0 ? tf('dailyCoinsFmt', { n: item.coins }) : tf('dailyHintsFmt', { n: item.hints }));
      card.innerHTML = `
        <span class="daily-day-num">${dayTitle}${isClaimed ? ' ✅' : ''}</span>
        <span class="daily-day-icon">${item.icon}</span>
        <span class="daily-day-reward">${rLabel}</span>
      `;
      gridEl.appendChild(card);
    });

    const btn1x = document.getElementById('btn-claim-daily-1x');
    const btn2x = document.getElementById('btn-claim-daily-2x');
    const lbl1x = document.getElementById('btn-claim-daily-1x-label');
    const lbl2x = document.getElementById('btn-claim-daily-2x-label');

    if (alreadyClaimedToday) {
      if (btn1x) btn1x.disabled = true;
      if (btn2x) btn2x.disabled = true;
      if (lbl1x) lbl1x.textContent = t('btnDailyAlreadyClaimed');
      if (lbl2x) lbl2x.textContent = t('btnDailyAlreadyClaimed');
    } else {
      if (btn1x) btn1x.disabled = false;
      if (btn2x) btn2x.disabled = false;
      if (lbl1x) lbl1x.textContent = t('btnClaimDaily1x');
      if (lbl2x) lbl2x.textContent = t('btnClaimDaily2x');
    }

    modal.hidden = false;
    pauseEngine3DForOverlay();
  }

  function claimDailyLoginReward(multiplier = 1) {
    const todayStr = getTodayDateString();
    if (gameState.lastLoginDate === todayStr) {
      closeModalById('modal-daily-login');
      showToast(t('btnDailyAlreadyClaimed'));
      return;
    }

    const nextDay = ((Number(gameState.loginStreak || 0)) % 7) + 1;
    const reward = DAILY_REWARDS[nextDay - 1] || DAILY_REWARDS[0];
    const hubDailyMult = 1 + ((getStationHubPerks().dailyCoinPct || 0) / 100);
    const coinsWon = Math.round((reward.coins || 0) * multiplier * hubDailyMult);
    const hintsWon = (reward.hints || 0) * multiplier;

    gameState.coins += coinsWon;
    gameState.hints += hintsWon;
    gameState.loginStreak = nextDay;
    gameState.lastLoginDate = todayStr;
    saveState();
    trackAnalyticsEvent('daily_login_claimed', {
      day: nextDay,
      multiplier,
      coins_won: coinsWon,
      hints_won: hintsWon,
      lang: (gameState && gameState.lang) || 'en'
    });
    updateGlobalTopBar();

    closeModalById('modal-daily-login');

    triggerHaptic(25);
    if (window.GameAudio) {
      window.GameAudio.playVictoryFanfare();
    }

    const parts = [];
    if (coinsWon > 0) parts.push(tf('toastDailyCoinsPartFmt', { n: coinsWon }));
    if (hintsWon > 0) parts.push(tf('toastDailyHintsPartFmt', { n: hintsWon }));
    showToast(tf('toastDailyClaimedFmt', { day: nextDay, mult: multiplier, parts: parts.join(' + ') }));
  }

  function needsEarlySectorDailyBriefing() {
    if (IS_OWNER_TEST_BUILD || isAutoPlaytestRunning || window.__HEADLESS_CI_TEST === true) {
      return false;
    }
    const unlocked = Number((gameState && gameState.unlockedLevel) || 1);
    return unlocked < 41;
  }

  function syncDailyChallengeBriefingLabels() {
    const titleEl = document.getElementById('daily-briefing-title');
    const descEl = document.getElementById('daily-briefing-desc');
    const confirmLbl = document.getElementById('btn-daily-challenge-confirm-label');
    const cancelLbl = document.getElementById('btn-daily-challenge-cancel-label');
    if (titleEl) titleEl.textContent = t('dailyBriefingTitle');
    if (descEl) descEl.textContent = t('dailyBriefingDesc');
    if (confirmLbl) confirmLbl.textContent = t('dailyBriefingConfirm');
    if (cancelLbl) cancelLbl.textContent = t('dailyBriefingCancel');
  }

  function openDailyChallengeBriefingModal() {
    const modal = document.getElementById('modal-daily-challenge-briefing');
    if (!modal) {
      startDailyChallengeLevel({ skipBriefing: true });
      return;
    }
    syncDailyChallengeBriefingLabels();
    modal.hidden = false;
  }

  function startDailyChallengeLevel(options = {}) {
    if (!options || !options.skipBriefing) {
      if (needsEarlySectorDailyBriefing()) {
        openDailyChallengeBriefingModal();
        return;
      }
    }
    if (currentLevel && !isDailyChallengeMode && !isEndlessMarathonMode) {
      lastCampaignLevelId = currentLevel.id;
    } else if (!lastCampaignLevelId) {
      lastCampaignLevelId = Math.max(
        1,
        Math.min(
          TOTAL_LEVELS_COUNT,
          Number(gameState.lastPlayedLevel || gameState.unlockedLevel || 1)
        )
      );
    }
    const todayNum = Number(getTodayDateString().replace(/-/g, '')) || 20261104;
    const candidates = window.GameLevels.LEVELS.filter(l => l.rows === 7 && l.cols === 6);
    const pool = candidates.length > 0 ? candidates : window.GameLevels.LEVELS;
    const chosen = pool[todayNum % pool.length] || window.GameLevels.LEVELS[40];
    startLevel(chosen.id, false, true);
    showToast(tf('toastDailyChallengeStartFmt', { id: chosen.id }));
  }

  function openShopModal() {
    const modal = document.getElementById('modal-shop');
    const wasHidden = Boolean(!modal || modal.hidden);
    if (wasHidden) {
      trackAnalyticsEvent('shop_opened', {
        level_id: currentLevel ? currentLevel.id : 0,
        coins: Number((gameState && gameState.coins) || 0),
        is_vip: (gameState && gameState.isVip) ? 1 : 0
      });
    }
    const vipBtn = document.getElementById('btn-buy-vip-pack');
    const vipLabel = document.getElementById('vip-buy-label');
    readNativeStorePrices();

    const shopTitleEl = modal ? modal.querySelector('.shop-header .modal-title') : null;
    const shopSubEl = modal ? modal.querySelector('.shop-header .shop-subtitle') : null;
    if (shopTitleEl) shopTitleEl.textContent = t('shopTitle');
    if (shopSubEl) shopSubEl.textContent = t('shopSubtitle');

    const vipBadgeTop = document.querySelector('#shop-vip-card .vip-badge-top');
    const vipH4 = document.querySelector('#shop-vip-card h4');
    const vipLis = document.querySelectorAll('#shop-vip-card .vip-perks-list li');
    if (vipBadgeTop) vipBadgeTop.textContent = t('vipBadgeCard');
    if (vipH4) vipH4.textContent = t('vipCardTitle');
    if (vipLis.length >= 3) {
      vipLis[0].innerHTML = t('vipPerk1');
      vipLis[1].innerHTML = t('vipPerk2');
      vipLis[2].innerHTML = t('vipPerk3');
    }

    const sectionTitles = modal ? modal.querySelectorAll('.shop-section-title') : [];
    if (sectionTitles.length >= 2) {
      sectionTitles[0].textContent = t('shopHintsSectionTitle');
      sectionTitles[1].textContent = t('shopSkinsSectionTitle');
    }

    if (gameState.isVip) {
      vipBtn.disabled = true;
      vipLabel.textContent = t('vipActiveLabel');
    } else {
      vipBtn.disabled = false;
      vipLabel.textContent = t('vipBuyLabel');
    }

    const restoreLbl = document.getElementById('restore-purchases-label');
    if (restoreLbl) restoreLbl.textContent = t('btnRestorePurchases');
    const shopPrivLbl = document.getElementById('btn-shop-privacy-label');
    if (shopPrivLbl) shopPrivLbl.textContent = t('btnShopPrivacy');

    // Sync Starter Pack & Radar Hint Rows inside openShopModal() for all 8 languages!
    const shopCard = modal ? modal.querySelector('.shop-modal-card') : null;
    const vipCard = document.getElementById('shop-vip-card');
    const starterCard = document.getElementById('shop-starter-card');
    const starterBtn = document.getElementById('btn-buy-starter-pack');
    if (starterCard && vipCard && shopCard) {
      if (gameState.starterPackClaimed) {
        starterCard.hidden = true;
        starterCard.classList.remove('is-featured-offer');
        if (starterBtn) starterBtn.disabled = true;
      } else if (!gameState.isVip) {
        starterCard.hidden = false;
        starterCard.classList.add('is-featured-offer');
        if (starterBtn) starterBtn.disabled = false;
        if (typeof shopCard.insertBefore === 'function') {
          shopCard.insertBefore(starterCard, vipCard);
        }
      } else {
        starterCard.hidden = false;
        starterCard.classList.remove('is-featured-offer');
        if (starterBtn) starterBtn.disabled = false;
        if (typeof vipCard.insertAdjacentElement === 'function') {
          vipCard.insertAdjacentElement('afterend', starterCard);
        }
      }
    }
    const stBadgeTop = document.getElementById('starter-badge-top') || document.querySelector('#shop-starter-card .starter-badge-top');
    const stPackTitle = document.getElementById('starter-pack-title');
    const stPackDesc = document.getElementById('starter-pack-desc');
    const stPackBuy = document.getElementById('starter-buy-label');
    if (stBadgeTop) stBadgeTop.textContent = t('starterBadgeTop');
    if (stPackTitle) stPackTitle.textContent = t('starterPackTitle');
    if (stPackDesc) stPackDesc.textContent = t('starterPackDesc');
    if (stPackBuy) stPackBuy.textContent = t('starterBuyLabel');

    const r1T = document.getElementById('shop-hint-row-1-title');
    const r1D = document.getElementById('shop-hint-row-1-desc');
    const r2T = document.getElementById('shop-hint-row-2-title');
    const r2D = document.getElementById('shop-hint-row-2-desc');
    const r2B = document.getElementById('shop-hint-row-2-badge');
    const r3T = document.getElementById('shop-hint-row-3-title');
    const r3D = document.getElementById('shop-hint-row-3-desc');
    if (r1T) r1T.textContent = t('shopHintRow1Title');
    if (r1D) r1D.textContent = t('shopHintRow1Desc');
    if (r2T) r2T.textContent = t('shopHintRow2Title');
    if (r2D) r2D.textContent = t('shopHintRow2Desc');
    if (r2B) r2B.textContent = t('badgeFreeAd');
    if (r3T) r3T.textContent = t('shopHintRow3Title');
    if (r3D) r3D.textContent = t('shopHintRow3Desc');

    const coinsSmallTitle = document.getElementById('coins-small-title');
    const coinsSmallDesc = document.getElementById('coins-small-desc');
    const coinsSmallBtnLbl = document.getElementById('btn-buy-coins-small-label');
    if (coinsSmallTitle) coinsSmallTitle.textContent = t('coinsSmallTitle');
    if (coinsSmallDesc) coinsSmallDesc.textContent = t('coinsSmallDesc');
    if (coinsSmallBtnLbl) coinsSmallBtnLbl.textContent = t('coinsSmallPrice');

    const coinsMegaTitle = document.getElementById('coins-mega-title');
    const coinsMegaDesc = document.getElementById('coins-mega-desc');
    const coinsMegaBtnLbl = document.getElementById('btn-buy-coins-mega-label');
    if (coinsMegaTitle) coinsMegaTitle.textContent = t('coinsMegaTitle');
    if (coinsMegaDesc) coinsMegaDesc.textContent = t('coinsMegaDesc');
    if (coinsMegaBtnLbl) coinsMegaBtnLbl.textContent = t('coinsMegaPrice');
    applyLiveStorePricesToShopLabels();
    syncStorefrontIapVisibility();

    const skinsList = document.getElementById('shop-skins-list');
    skinsList.innerHTML = '';

    TRAIN_SKINS.forEach(skin => {
      const owned = gameState.ownedSkins.includes(skin.id) || (gameState.isVip && skin.vipIncluded);
      const equipped = gameState.equippedSkin === skin.id;
      const curLv = getSkinLevel(skin.id);
      const upgradeCost = 250 * curLv;
      const perks = getActiveSkinPerks(skin.id);
      const sName = getSkinName(skin);
      const sDesc = getSkinDesc(skin);
      const sPerk = getSkinPerkBadge(skin);

      const row = document.createElement('div');
      row.className = `shop-item-row${equipped ? ' is-equipped' : ''}`;

      let actionLabel = '';
      let btnClass = 'btn-secondary';
      if (equipped) {
        actionLabel = t('skinEquipped');
        btnClass = 'btn-primary';
      } else if (owned) {
        actionLabel = t('skinEquip');
        btnClass = 'btn-secondary';
      } else {
        actionLabel = tf('skinBuyFmt', { price: skin.price });
        btnClass = 'btn-gold';
      }

      const upgradeHtml = owned
        ? (curLv < 5
            ? `<button class="btn btn-gold btn-sm shop-upgrade-btn" data-upgrade-skin="${skin.id}"><span>${tf('skinUpgradeFmt', { cur: curLv, next: curLv + 1, cost: upgradeCost })}</span></button>`
            : `<span class="skin-level-badge">${t('skinMaxLv')}</span>`)
        : '';

      const perkSummary = tf('perkSummaryFmt', {
        perk: sPerk,
        locks: perks.autoLockCount,
        freeze: perks.autoFreezeSec || 0,
        moves: perks.extraMoves,
        time: perks.extraTimeSec,
        gold: perks.coinBonusPct
      });

      const spdPct = Math.min(100, Math.round(((perks.speedMult || 1.0) - 0.85) / 0.65 * 100));
      const movPct = Math.min(100, Math.round(25 + (perks.extraMoves || 0) * 10 + (perks.autoLockCount || 0) * 15));
      const timPct = Math.min(100, Math.round(25 + (perks.extraTimeSec || 0) * 2.2 + (perks.autoFreezeSec || 0) * 3));
      const gldPct = Math.min(100, Math.round(20 + (perks.coinBonusPct || 0) * 1.4));

      row.innerHTML = `
        <div class="shop-skin-preview" style="border-color:${skin.trimColor}">
          ${renderLocomotivePreviewSVG(skin)}
        </div>
        <div class="shop-item-info">
          <div class="skin-header-row">
            <strong>${sName}</strong>
            <span class="skin-level-badge">\u2066Lv.${curLv}/5\u2069</span>
          </div>
          <small>${sDesc}</small>
          <div class="skin-perk-chip">${perkSummary}</div>
          <div class="skin-stats-grid">
            <div class="skin-stat-bar-item">
              <div class="skin-stat-bar-meta"><span>⚡ ${t('statSpeed')}</span><span>\u2066${Math.round((perks.speedMult || 1.0) * 100)}%\u2069</span></div>
              <div class="skin-stat-bar-track"><div class="skin-stat-bar-fill" style="width:${spdPct}%"></div></div>
            </div>
            <div class="skin-stat-bar-item">
              <div class="skin-stat-bar-meta"><span>🎯 ${t('statMoves')}</span><span>\u2066+${perks.extraMoves}\u2069</span></div>
              <div class="skin-stat-bar-track"><div class="skin-stat-bar-fill" style="width:${movPct}%"></div></div>
            </div>
            <div class="skin-stat-bar-item">
              <div class="skin-stat-bar-meta"><span>🛡️ ${t('statTime')}</span><span>${isEn() ? `\u2066+${perks.extraTimeSec}s\u2069` : `\u2066+${perks.extraTimeSec}\u2069 ث`}</span></div>
              <div class="skin-stat-bar-track"><div class="skin-stat-bar-fill" style="width:${timPct}%"></div></div>
            </div>
            <div class="skin-stat-bar-item">
              <div class="skin-stat-bar-meta"><span>🪙 ${t('statGold')}</span><span>\u2066+${perks.coinBonusPct}%\u2069</span></div>
              <div class="skin-stat-bar-track"><div class="skin-stat-bar-fill" style="width:${gldPct}%"></div></div>
            </div>
          </div>
        </div>
        <div class="skin-actions-col">
          <button class="btn ${btnClass} btn-sm shop-equip-btn" data-skin-id="${skin.id}">
            <span>${actionLabel}</span>
          </button>
          ${upgradeHtml}
          <button class="btn btn-secondary btn-sm shop-whistle-btn" data-whistle-skin="${skin.id}" title="${t('btnHearHorn')}">
            <span>🔊 ${t('btnHearHorn')}</span>
          </button>
        </div>
      `;

      const whistleBtn = row.querySelector('.shop-whistle-btn');
      if (whistleBtn) {
        whistleBtn.addEventListener('click', () => {
          triggerHaptic(16);
          if (shopPreviewUiTimer) {
            clearTimeout(shopPreviewUiTimer);
            shopPreviewUiTimer = null;
          }
          document.querySelectorAll('.shop-whistle-btn.is-previewing').forEach(b => b.classList.remove('is-previewing'));
          whistleBtn.classList.add('is-previewing');
          shopPreviewUiTimer = setTimeout(() => {
            shopPreviewUiTimer = null;
            whistleBtn.classList.remove('is-previewing');
          }, 3050);
          if (window.GameAudio && typeof window.GameAudio.playLocomotivePreview === 'function') {
            window.GameAudio.playLocomotivePreview(skin.id);
          } else if (window.GameAudio && typeof window.GameAudio.playWhistle === 'function') {
            window.GameAudio.playWhistle(skin.id, { isDeparture: true });
          }
          showToast(tf('toastShopPreviewFmt', { skin: sName }));
        });
      }

      const actionBtn = row.querySelector('.shop-equip-btn');
      actionBtn.addEventListener('click', () => {
        if (owned) {
          gameState.equippedSkin = skin.id;
          saveState();
          trackAnalyticsEvent('skin_action', { action: 'equip', skin_id: skin.id, level: curLv });
          if (window.GameAudio) window.GameAudio.playButtonTap();
          applyEquippedSkinTo3D();
          updateGlobalTopBar();
          openShopModal();
          showToast(tf('toastShopEquippedFmt', { skin: sName }));
        } else if (gameState.coins >= skin.price) {
          gameState.coins -= skin.price;
          if (!gameState.ownedSkins.includes(skin.id)) {
            gameState.ownedSkins.push(skin.id);
          }
          if (!gameState.skinLevels) gameState.skinLevels = {};
          if (!gameState.skinLevels[skin.id]) gameState.skinLevels[skin.id] = 1;
          gameState.equippedSkin = skin.id;
          saveState();
          trackAnalyticsEvent('skin_action', { action: 'buy', skin_id: skin.id, level: 1 });
          if (window.GameAudio) window.GameAudio.playCoinChime();
          applyEquippedSkinTo3D();
          updateGlobalTopBar();
          openShopModal();
          showToast(tf('toastShopBoughtFmt', { skin: sName }));
        } else {
          const needed = Math.max(1, skin.price - gameState.coins);
          if (window.GameAudio) window.GameAudio.playFixedBump();
          showToast(tf('toastShopNeedBuyFmt', { needed, skin: sName }));
        }
      });

      const upgBtn = row.querySelector('.shop-upgrade-btn');
      if (upgBtn) {
        upgBtn.addEventListener('click', () => {
          if (curLv >= 5) return;
          if (gameState.coins < upgradeCost) {
            if (window.GameAudio) window.GameAudio.playFixedBump();
            showToast(tf('toastShopNeedUpgFmt', { needed: upgradeCost - gameState.coins, skin: sName, lv: curLv + 1 }));
            return;
          }
          gameState.coins -= upgradeCost;
          if (!gameState.skinLevels) gameState.skinLevels = {};
          gameState.skinLevels[skin.id] = curLv + 1;
          saveState();
          if (window.GameAudio) {
      window.GameAudio.playVictoryFanfare();
    }
          updateGlobalTopBar();
          openShopModal();
          showToast(tf('toastShopUpgradedFmt', { skin: sName, lv: curLv + 1 }));
        });
      }

      skinsList.appendChild(row);
    });

    modal.hidden = false;
    pauseEngine3DForOverlay();
  }

  function openAchievementsModal() {
    const modal = document.getElementById('modal-achievements');
    const listEl = document.getElementById('achievements-list');
    if (!modal || !listEl) return;

    const achTitleEl = modal.querySelector('.shop-header .modal-title');
    const achSubEl = modal.querySelector('.shop-header .shop-subtitle');
    const achSumSpan = modal.querySelector('.ach-summary-banner span');
    if (achTitleEl) achTitleEl.textContent = t('achModalTitle');
    if (achSubEl) achSubEl.textContent = t('achModalSubtitle');
    if (achSumSpan) achSumSpan.textContent = t('achSummaryLabel');

    listEl.innerHTML = '';
    const claimed = gameState.claimedAchievements || [];
    const summaryCountEl = document.getElementById('ach-summary-count');
    if (summaryCountEl) summaryCountEl.textContent = ltr(`${claimed.length} / ${ACHIEVEMENTS.length}`);

    ACHIEVEMENTS.forEach(ach => {
      const prog = Math.min(ach.target, ach.getProgress(gameState));
      const pct = Math.min(100, Math.round((prog / ach.target) * 100));
      const isUnlocked = prog >= ach.target;
      const isClaimed = claimed.includes(ach.id);
      const lgAch = (gameState && gameState.lang) || 'ar';
      const achLoc = (ACH_I18N[ach.id] && ACH_I18N[ach.id][lgAch]) ? ACH_I18N[ach.id][lgAch] : null;
      const aTitle = achLoc ? achLoc[0] : (isEn() ? (ach.titleEn || ach.title) : ach.title);
      const aDesc = achLoc ? achLoc[1] : (isEn() ? (ach.descEn || ach.desc) : ach.desc);

      const row = document.createElement('div');
      row.className = `ach-card${isUnlocked && !isClaimed ? ' ach-ready' : ''}${isClaimed ? ' ach-claimed' : ''}`;

      let btnHtml = '';
      if (isClaimed) {
        btnHtml = `<button class="btn btn-secondary btn-sm" disabled><span>${t('achClaimed')}</span></button>`;
      } else if (isUnlocked) {
        btnHtml = `<button class="btn btn-gold btn-sm ach-claim-btn"><span>${t('achClaim')}</span></button>`;
      } else {
        btnHtml = `<button class="btn btn-secondary btn-sm" disabled><span>\u2066${prog}/${ach.target}\u2069</span></button>`;
      }

      row.innerHTML = `
        <div class="ach-card-top">
          <div class="ach-icon-box">${ach.icon}</div>
          <div class="ach-meta">
            <strong>${aTitle}</strong>
            <small>${aDesc}</small>
            <div class="ach-reward-pill">🪙 \u2066+${ach.rewardCoins}\u2069 • 💡 \u2066+${ach.rewardHints}\u2069</div>
          </div>
          ${btnHtml}
        </div>
        <div class="ach-progress-row">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span class="ach-progress-text">\u2066${prog}/${ach.target}\u2069</span>
        </div>
      `;

      const claimBtn = row.querySelector('.ach-claim-btn');
      if (claimBtn) {
        claimBtn.addEventListener('click', () => {
          if (!gameState.claimedAchievements) gameState.claimedAchievements = [];
          if (gameState.claimedAchievements.includes(ach.id)) return;
          gameState.claimedAchievements.push(ach.id);
          gameState.coins += ach.rewardCoins;
          gameState.hints += ach.rewardHints;
          saveState();
          if (window.GameAudio) {
      window.GameAudio.playVictoryFanfare();
    }
          updateGlobalTopBar();
          openAchievementsModal();
          showToast(tf('toastAchClaimedFmt', { title: aTitle, coins: ach.rewardCoins, hints: ach.rewardHints }));
        });
      }

      listEl.appendChild(row);
    });

    modal.hidden = false;
    pauseEngine3DForOverlay();
  }

  function openPrivacyPolicyModal() {
    const modal = document.getElementById('modal-privacy');
    if (!modal) return;
    const titleEl = document.getElementById('privacy-modal-title');
    const subEl = document.getElementById('privacy-modal-subtitle');
    const linkLbl = document.getElementById('privacy-full-link-label');
    const linkAnchor = document.getElementById('privacy-full-link-anchor');
    const closeLbl = document.getElementById('privacy-close-btn-label');
    if (titleEl) titleEl.textContent = t('privacyModalTitle');
    if (subEl) subEl.textContent = t('privacyModalSubtitle');
    if (linkLbl) linkLbl.textContent = t('privacyFullLinkLabel');
    if (linkAnchor) {
      const isOff = (typeof navigator !== 'undefined' && navigator.onLine === false);
      linkAnchor.setAttribute('href', isOff ? 'privacy_policy.html' : PUBLIC_PRIVACY_POLICY_URL);
    }
    const locSum = document.getElementById('privacy-localized-summary');
    const summaryHtml = t('privacySummaryHtml');
    if (locSum) {
      if (summaryHtml) {
        locSum.innerHTML = summaryHtml;
        locSum.hidden = false;
      } else {
        locSum.hidden = true;
      }
    }
    if (closeLbl) closeLbl.textContent = t('privacyCloseBtnLabel');
    modal.hidden = false;
    pauseEngine3DForOverlay();
  }

  window.openPrivacyPolicyModal = openPrivacyPolicyModal;

  function applyLanguage(lang) {
    const fallbackLang = detectInitialLanguage();
    const normLang = normalizeLangCode(lang) || fallbackLang;
    gameState.lang = SUPPORTED_LANGS.indexOf(normLang) >= 0 ? normLang : 'en';
    saveState();

    const docEl = document.documentElement;
    if (docEl) {
      docEl.setAttribute('lang', gameState.lang);
      docEl.setAttribute('dir', isEn() ? 'ltr' : 'rtl');
    }

    const langLabelEl = document.getElementById('ui-lang-label');
    if (langLabelEl) {
      langLabelEl.textContent = SUPPORTED_LANG_BADGES[gameState.lang] || gameState.lang.toUpperCase();
    }

    document.querySelectorAll('.lang-opt-btn').forEach(btn => {
      btn.classList.toggle('active-lang', btn.getAttribute('data-lang-code') === gameState.lang);
    });

    const tpLabel = document.querySelector('.topbar-progress-meta .tp-label');
    if (tpLabel) tpLabel.textContent = t('topProgress');

    const gTitle = document.querySelector('.menu-logo-badge .game-title');
    if (gTitle) gTitle.textContent = t('gameTitle');
    const gSub = document.getElementById('menu-game-subtitle') || document.querySelector('.menu-logo-badge .game-subtitle');
    if (gSub) gSub.textContent = t('gameSubtitle');
    const chasePreLbl = document.getElementById('btn-live-chase-label');
    if (chasePreLbl) chasePreLbl.textContent = t('chaseCamLabel');
    const cabPreLbl = document.getElementById('btn-live-cab-label');
    if (cabPreLbl) cabPreLbl.textContent = t('cabCamLabel');

    const bootTitleEl = document.getElementById('boot-loader-title');
    if (bootTitleEl) bootTitleEl.textContent = t('bootLoaderTitle');
    const ownerPillEl = document.getElementById('owner-build-pill');
    if (ownerPillEl) {
      if (IS_OWNER_TEST_BUILD) {
        ownerPillEl.hidden = false;
        ownerPillEl.textContent = t('ownerPillText');
      } else {
        ownerPillEl.remove();
      }
    }
    const next3StarLbl = document.getElementById('btn-map-next-3star-label');
    if (next3StarLbl) {
      next3StarLbl.textContent = t('btnNext3Star');
    }
    const starterBadgeEl = document.getElementById('starter-badge-top') || document.querySelector('#shop-starter-card .starter-badge-top');
    if (starterBadgeEl) starterBadgeEl.textContent = t('starterBadgeTop');
    const starterTitleEl = document.getElementById('starter-pack-title');
    if (starterTitleEl) starterTitleEl.textContent = t('starterPackTitle');
    const starterDescEl = document.getElementById('starter-pack-desc');
    if (starterDescEl) starterDescEl.textContent = t('starterPackDesc');
    const starterBuyEl = document.getElementById('starter-buy-label');
    if (starterBuyEl) starterBuyEl.textContent = t('starterBuyLabel');
    updateUndoButtonState();
    updateStationEmpireUI();
    syncSettingsModalLabels();
    const bootSubEl = document.getElementById('boot-loader-subtitle');
    if (bootSubEl) bootSubEl.textContent = t('bootLoaderSub');
    const bootStatusEl = document.getElementById('boot-loader-status');
    if (bootStatusEl) bootStatusEl.textContent = t('bootLoaderStatus');
    const vicRateLbl = document.getElementById('btn-victory-rate-label');
    if (vicRateLbl) vicRateLbl.textContent = t('victoryRateBtn');
    const starRoadTitleEl = document.getElementById('star-road-title');
    if (starRoadTitleEl) starRoadTitleEl.textContent = t('starRoadTitle');
    const tutHandLbl = document.getElementById('tutorial-hand-label');
    if (tutHandLbl) tutHandLbl.textContent = t('tutorialTapToRotate');
    const bossBannerTxt = document.getElementById('boss-banner-text');
    if (bossBannerTxt) bossBannerTxt.textContent = tf('bossStageBanner', { id: currentLevel ? currentLevel.id : 10 });

    const mapBtnLabel = document.querySelector('#btn-goto-map .btn-sec-label');
    if (mapBtnLabel) mapBtnLabel.textContent = t('btnSectorMap');
    const shopBtnLabel = document.querySelector('#btn-goto-shop .btn-sec-label');
    if (shopBtnLabel) shopBtnLabel.textContent = t('btnLocomotiveShop');

    const dailyChalLbl = document.getElementById('btn-daily-challenge-label');
    if (dailyChalLbl) dailyChalLbl.textContent = t('btnDailyChallenge');
    const dailyStreakLbl = document.getElementById('btn-daily-rewards-label');
    if (dailyStreakLbl) dailyStreakLbl.textContent = t('btnDailyStreak');
    const rentTrainLbl = document.getElementById('rent-train-label');
    if (rentTrainLbl) rentTrainLbl.textContent = t('btnRentTrain');
    const openChestLbl = document.getElementById('btn-open-mystery-chest-label');
    if (openChestLbl) openChestLbl.textContent = t('btnOpenChest');

    const mapBackSpans = document.querySelectorAll('#btn-map-back span');
    if (mapBackSpans.length >= 2) mapBackSpans[1].textContent = t('btnBackHome');

    const movesCapLabel = document.querySelector('#hud-moves-pill .cap-label');
    if (movesCapLabel) movesCapLabel.textContent = t('hudMoves');
    const sparksCapLabel = document.querySelector('.sparks-pill .cap-label');
    if (sparksCapLabel) sparksCapLabel.textContent = t('hudEnergy');

    const camLabelEl = document.getElementById('camera-mode-label');
    if (camLabelEl && window.TrainEngine3D) {
      const cm = window.TrainEngine3D.cameraMode;
      camLabelEl.textContent = (cm === 'TOP_TACTICAL') ? t('hudCamTop') : (cm === 'CAB_1ST' ? t('hudCamCab') : t('hudCam3D'));
    }
    const freezeSub = document.querySelector('#btn-freeze-time .float-sub');
    if (freezeSub) freezeSub.textContent = t('hudFreeze');
    const quickGarageSub = document.getElementById('quick-garage-label');
    if (quickGarageSub) quickGarageSub.textContent = t('hudTrains');
    const crew3dSub = document.getElementById('crew-3d-label');
    if (crew3dSub) crew3dSub.textContent = t('hudCrew');
    if (IS_OWNER_TEST_BUILD) {
      const autoSub = document.querySelector('#btn-auto-play .float-sub, #btn-dev-autoplay .float-sub');
      if (autoSub) autoSub.textContent = t('hudAutoPlay');
    }

    const resetLbl = document.querySelector('#btn-reset-level .action-label');
    if (resetLbl) resetLbl.textContent = t('btnReset');
    const hintLbl = document.querySelector('#btn-smart-hint .action-label');
    if (hintLbl) hintLbl.textContent = t('btnSmartHint');

    const exitTitleEl = document.getElementById('exit-modal-title');
    if (exitTitleEl) exitTitleEl.textContent = t('exitModalTitle');
    const exitDescEl = document.getElementById('exit-modal-desc');
    if (exitDescEl) exitDescEl.textContent = t('exitModalDesc');
    const exitStayLbl = document.getElementById('btn-exit-stay-label');
    if (exitStayLbl) exitStayLbl.textContent = t('btnExitStay');
    const exitConfLbl = document.getElementById('btn-exit-confirm-label');
    if (exitConfLbl) exitConfLbl.textContent = t('btnExitConfirm');

    const bannerText = document.getElementById('admob-banner-text');
    if (bannerText) bannerText.textContent = t('adBannerCopy');
    const bannerCta = document.getElementById('btn-banner-vip');
    if (bannerCta) bannerCta.textContent = t('adBannerCta');

    // Update shop static hint rows via explicit V12.1 IDs
    const sh1T = document.getElementById('shop-hint-row-1-title');
    const sh1D = document.getElementById('shop-hint-row-1-desc');
    const sh2T = document.getElementById('shop-hint-row-2-title');
    const sh2D = document.getElementById('shop-hint-row-2-desc');
    const sh2B = document.getElementById('shop-hint-row-2-badge');
    const sh3T = document.getElementById('shop-hint-row-3-title');
    const sh3D = document.getElementById('shop-hint-row-3-desc');
    if (sh1T) sh1T.textContent = t('shopHintRow1Title');
    if (sh1D) sh1D.textContent = t('shopHintRow1Desc');
    if (sh2T) sh2T.textContent = t('shopHintRow2Title');
    if (sh2D) sh2D.textContent = t('shopHintRow2Desc');
    if (sh2B) sh2B.textContent = t('badgeFreeAd');
    if (sh3T) sh3T.textContent = t('shopHintRow3Title');
    if (sh3D) sh3D.textContent = t('shopHintRow3Desc');

    updateGlobalTopBar();
    renderMainMenu();

    const appShell = document.getElementById('app-shell');
    const activeScreen = appShell ? appShell.getAttribute('data-active-screen') : 'screen-menu';
    if (activeScreen === 'screen-map') {
      renderStationsMap();
    } else if (activeScreen === 'screen-game' && currentLevel) {
      const station = window.GameLevels.STATIONS.find(s => s.id === currentLevel.stationId);
      const stEl = document.getElementById('hud-station-name');
      if (stEl) {
        stEl.textContent = station
          ? tf('hudSectorFmt', { icon: station.icon, id: station.id, name: getStationName(station) })
          : t('gameTitle');
      }
      const titleEl = document.getElementById('hud-level-title');
      if (titleEl) {
        const isSpecialHud = Boolean(currentLevel.isDualTrainLevel || isBossLevel(currentLevel.id));
        const stIcon = (!isSpecialHud && station) ? `${station.icon} ` : '';
        const rawBadges = ((currentLevel.isDualTrainLevel ? '🚆×2' : '') + (isBossLevel(currentLevel.id) ? (currentLevel.isDualTrainLevel ? ' 👑' : '👑') : '')).trim();
        const isArHud = ((gameState && gameState.lang) || 'ar') === 'ar';
        const badges = rawBadges ? (isArHud ? `\u200F • \u200F\u2066${rawBadges}\u2069` : ` • ${rawBadges}`) : '';
        titleEl.textContent = tf('hudLevelFmt', { icon: stIcon, id: currentLevel.id, badges });
      }
      updateLiveDispatchBar(isTrainRunning, getPreferredSpeedTier());
      updateLevel1TutorialPointer();
      updateUndoButtonState();
      showMechanicDiscoveryIfNeeded(currentLevel);
      evaluateBoardConnectivity(false);
    }

    applyLiveStorePricesToShopLabels();
    const shopModal = document.getElementById('modal-shop');
    if (shopModal && !shopModal.hidden) openShopModal();
    const achModal = document.getElementById('modal-achievements');
    if (achModal && !achModal.hidden) openAchievementsModal();
    const dailyModal = document.getElementById('modal-daily-login');
    if (dailyModal && !dailyModal.hidden) openDailyLoginModal();
    const dailyBriefModal = document.getElementById('modal-daily-challenge-briefing');
    if (dailyBriefModal && !dailyBriefModal.hidden) syncDailyChallengeBriefingLabels();
    const hintModal = document.getElementById('modal-hint');
    if (hintModal && !hintModal.hidden) openSmartHintModal();
    const privModal = document.getElementById('modal-privacy');
    if (privModal && !privModal.hidden) openPrivacyPolicyModal();
    const hubModal = document.getElementById('modal-station-hub');
    if (hubModal && !hubModal.hidden) renderStationHubModalContent();
  }

  window.applyLanguage = applyLanguage;

  // ==========================================================================
  // 11. EVENT BINDINGS & INITIALIZATION
  // ==========================================================================
  let toastTimeout = null;
  function showToast(msg) {
    const toast = document.getElementById('ui-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.hidden = true;
    }, 2100);
  }

  function bindEvents() {
    document.getElementById('btn-home-logo').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      showScreen('screen-menu');
    });

    document.getElementById('btn-open-shop-top').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      openShopModal();
    });

    document.getElementById('btn-open-shop-hints').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      openShopModal();
    });

    const quickGarageBtn = document.getElementById('btn-quick-garage');
    if (quickGarageBtn) {
      quickGarageBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        openShopModal();
      });
    }

    const topProgressPill = document.querySelector('.topbar-progress-pill');
    if (topProgressPill) {
      topProgressPill.style.cursor = 'pointer';
      topProgressPill.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        showScreen('screen-map');
      });
    }

    const topStarsPill = document.querySelector('.stat-pill.stat-stars');
    if (topStarsPill) {
      topStarsPill.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        showScreen('screen-map');
      });
    }

    const achTopBtn = document.getElementById('btn-open-achievements');
    if (achTopBtn) {
      achTopBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        openAchievementsModal();
      });
    }

    const privTopBtn = document.getElementById('btn-open-privacy');
    if (privTopBtn) {
      privTopBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        openPrivacyPolicyModal();
      });
    }

    const shopPrivBtn = document.getElementById('btn-shop-privacy');
    if (shopPrivBtn) {
      shopPrivBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        stopShopLocomotivePreviewUi();
        openPrivacyPolicyModal();
      });
    }

    const langToggleBtn = document.getElementById('btn-toggle-lang');
    if (langToggleBtn) {
      langToggleBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const langModal = document.getElementById('modal-language');
        if (langModal) {
          document.querySelectorAll('.lang-opt-btn').forEach(btn => {
            btn.classList.toggle('active-lang', btn.getAttribute('data-lang-code') === gameState.lang);
          });
          langModal.hidden = false;
        } else {
          const nextLang = isEn() ? 'ar' : 'en';
          applyLanguage(nextLang);
        }
      });
    }

    document.querySelectorAll('.lang-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const code = btn.getAttribute('data-lang-code') || 'ar';
        applyLanguage(code);
        closeModalById('modal-language');
        showToast(tf('toastLangChangedFmt', { lang: btn.textContent.trim() }));
      });
    });

    const endlessBtn = document.getElementById('btn-endless-mode');
    if (endlessBtn) {
      endlessBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        triggerHaptic(15);
        startEndlessMarathonWave(1);
      });
    }

    const empireBtn = document.getElementById('btn-station-empire');
    if (empireBtn) {
      empireBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        triggerHaptic(14);
        openStationHubModal();
      });
    }

    const hubClaimBtn = document.getElementById('btn-hub-claim-tickets');
    if (hubClaimBtn) {
      hubClaimBtn.addEventListener('click', () => {
        claimStationEmpireTickets();
      });
    }

    const next3StarBtn = document.getElementById('btn-map-next-3star');
    if (next3StarBtn) {
      next3StarBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        triggerHaptic(14);
        const maxLvl = IS_OWNER_TEST_BUILD ? TOTAL_LEVELS_COUNT : Math.min(TOTAL_LEVELS_COUNT, gameState.unlockedLevel);
        let targetId = maxLvl;
        for (let lid = 1; lid <= maxLvl; lid++) {
          if ((gameState.levelStars[lid] || 0) < 3) {
            targetId = lid;
            break;
          }
        }
        startLevel(targetId, false);
        showToast(tf('toastJump3StarFmt', { id: targetId }));
      });
    }

    [1, 2, 3].forEach(tier => {
      const sBtn = document.getElementById(`btn-speed-${tier}x`);
      if (sBtn) {
        sBtn.addEventListener('click', () => {
          triggerHaptic(12);
          gameState.preferredTrainSpeed = tier;
          saveState();
          const mult = SPEED_MULT_MAP[tier] || 1.00;
          trainAnimator.setSpeedMult(mult);
          if (window.TrainEngine3D && typeof window.TrainEngine3D.setLiveSpeedMultiplier === 'function') {
            window.TrainEngine3D.setLiveSpeedMultiplier(mult);
          }
          if (window.GameAudio) {
            window.GameAudio.playButtonTap();
          }
          updateLiveDispatchBar(isTrainRunning, tier);
          showToast(tf('toastSpeedSetFmt', { tier }));
        });
      }
    });

    const liveChaseBtn = document.getElementById('btn-live-chase-cam');
    if (liveChaseBtn) {
      liveChaseBtn.addEventListener('click', () => {
        if (!window.TrainEngine3D || !window.TrainEngine3D.enabled) return;
        triggerHaptic(14);
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const isChase = window.TrainEngine3D.toggleChaseCamera();
        updateLiveDispatchBar(isTrainRunning);
        showToast(isChase ? t('toastChaseOn') : t('toastChaseOff'));
      });
    }

    const liveCabBtn = document.getElementById('btn-live-cab-cam');
    if (liveCabBtn) {
      liveCabBtn.addEventListener('click', () => {
        if (!window.TrainEngine3D || !window.TrainEngine3D.enabled) return;
        triggerHaptic(16);
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const isCab = window.TrainEngine3D.toggleCabCamera();
        updateLiveDispatchBar(isTrainRunning);
        showToast(isCab ? t('toastCabOn') : t('toastCabOff'));
      });
    }

    const cabVisorCloseBtn = document.getElementById('cab-hud-top-visor');
    if (cabVisorCloseBtn) {
      cabVisorCloseBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (!window.TrainEngine3D || !window.TrainEngine3D.enabled) return;
        triggerHaptic(14);
        if (window.GameAudio) window.GameAudio.playButtonTap();
        window.TrainEngine3D.toggleCabCamera(false);
        updateLiveDispatchBar(isTrainRunning);
        showToast(t('toastCabOff'));
      });
    }

    document.getElementById('btn-toggle-audio').addEventListener('click', () => {
      if (window.GameAudio) {
        window.GameAudio.toggleMute();
        updateGlobalTopBar();
      }
    });

    document.getElementById('btn-play-now').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      const targetLvlId = IS_OWNER_TEST_BUILD
        ? Math.max(1, Math.min(TOTAL_LEVELS_COUNT, Number(gameState.lastPlayedLevel || 1)))
        : Math.min(TOTAL_LEVELS_COUNT, gameState.unlockedLevel);
      startLevel(targetLvlId, true);
    });

    document.getElementById('btn-goto-map').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      showScreen('screen-map');
    });

    document.getElementById('btn-goto-shop').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      openShopModal();
    });

    const dailyChallengeBtn = document.getElementById('btn-daily-challenge');
    if (dailyChallengeBtn) {
      dailyChallengeBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        triggerHaptic(15);
        startDailyChallengeLevel();
      });
    }

    const dailyChallengeConfirmBtn = document.getElementById('btn-daily-challenge-confirm');
    if (dailyChallengeConfirmBtn) {
      dailyChallengeConfirmBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        closeModalById('modal-daily-challenge-briefing');
        startDailyChallengeLevel({ skipBriefing: true });
      });
    }

    const openDailyRewardsBtn = document.getElementById('btn-open-daily-rewards');
    if (openDailyRewardsBtn) {
      openDailyRewardsBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        triggerHaptic(12);
        openDailyLoginModal();
      });
    }

    const claimDaily1xBtn = document.getElementById('btn-claim-daily-1x');
    if (claimDaily1xBtn) {
      claimDaily1xBtn.addEventListener('click', () => {
        claimDailyLoginReward(1);
      });
    }

    const claimDaily2xBtn = document.getElementById('btn-claim-daily-2x');
    if (claimDaily2xBtn) {
      claimDaily2xBtn.addEventListener('click', () => {
        if (gameState.lastLoginDate === getTodayDateString()) return;
        window.AdMobBridge.showRewardedAd(t('adTitleDoubleDaily'), () => {
          claimDailyLoginReward(2);
        });
      });
    }

    const rentTrainBtn = document.getElementById('btn-rent-train');
    if (rentTrainBtn) {
      rentTrainBtn.addEventListener('click', () => {
        if (!currentLevel || isTrainRunning || trialSkinIdForCurrentLevel) return;
        if (window.GameAudio) window.GameAudio.playButtonTap();
        window.AdMobBridge.showRewardedAd(t('adTitleRentTrain'), () => {
          trialSkinIdForCurrentLevel = 'maglev_600';
          trialSkinLevelId = currentLevel.id;
          rentTrainBtn.hidden = true;
          applyEquippedSkinTo3D();
          remainingMoves += 6;
          stormTimeRemaining += 20;
          updateMovesHUD();
          updateStormTimerHUD();
          applySmartHintEffect(1, true);
          evaluateBoardConnectivity(false);
          triggerHaptic(30);
          if (window.GameAudio) {
      window.GameAudio.playVictoryFanfare();
    }
          showToast(t('toastRentActivated'));
        });
      });
    }

    const watchIntroBtn = document.getElementById('btn-watch-intro');
    if (watchIntroBtn) {
      watchIntroBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        openDialogueModal(1, window.GameLevels.INTRO_DIALOGUE);
      });
    }

    document.getElementById('btn-map-back').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      showScreen('screen-menu');
    });

    // Horizontal Sector Carousel Prev / Next & Touch Swipe Gesture
    const prevSectorBtn = document.getElementById('btn-sector-prev');
    if (prevSectorBtn) {
      prevSectorBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        setActiveMapSector(activeSectorIndex - 1);
      });
    }

    const nextSectorBtn = document.getElementById('btn-sector-next');
    if (nextSectorBtn) {
      nextSectorBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        setActiveMapSector(activeSectorIndex + 1);
      });
    }

    const carouselViewport = document.getElementById('sectors-carousel-viewport');
    if (carouselViewport) {
      let swipeStartX = 0;
      let swipeStartY = 0;
      let isSwiping = false;

      carouselViewport.addEventListener('pointerdown', (e) => {
        swipeStartX = e.clientX;
        swipeStartY = e.clientY;
        isSwiping = true;
      });

      carouselViewport.addEventListener('pointerup', (e) => {
        if (!isSwiping) return;
        isSwiping = false;
        const dx = e.clientX - swipeStartX;
        const dy = e.clientY - swipeStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (window.GameAudio) window.GameAudio.playButtonTap();
          if (dx < 0) {
            setActiveMapSector(activeSectorIndex + 1);
          } else {
            setActiveMapSector(activeSectorIndex - 1);
          }
        }
      });

      carouselViewport.addEventListener('pointercancel', () => {
        isSwiping = false;
      });
    }

    document.getElementById('btn-game-to-map').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      if (autoLaunchTimer) clearTimeout(autoLaunchTimer);
      isTrainRunning = false;
      showScreen('screen-map');
    });

    // 3D Camera Mode Switcher Button (3D <-> علوي)
    const camBtn = document.getElementById('btn-camera-mode');
    if (camBtn) {
      camBtn.addEventListener('click', () => {
        if (!window.TrainEngine3D || !window.TrainEngine3D.enabled) {
          showToast(t('toastNo3DBrowser'));
          return;
        }
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const mode = window.TrainEngine3D.cycleCameraMode();
        const labelEl = document.getElementById('camera-mode-label');
        if (mode === 'TOP_TACTICAL') {
          if (labelEl) labelEl.textContent = t('hudCamTop');
          showToast(`🎥 ${t('hudCamTop')}`);
        } else if (mode === 'CAB_1ST') {
          if (labelEl) labelEl.textContent = t('hudCamCab');
          showToast(t('toastCabOn'));
        } else {
          if (labelEl) labelEl.textContent = t('hudCam3D');
          showToast(t('toastCabOff'));
        }
        updateLiveDispatchBar(isTrainRunning);
      });
    }

    // Unlock & start steady Main Menu BGM on first user click outside gameplay (after button handlers update screen)
    const unlockMenuAudioOnce = () => {
      if (!window.GameAudio || window.GameAudio.muted) return;
      const shell = document.getElementById('app-shell');
      const activeScr = shell ? shell.getAttribute('data-active-screen') : 'screen-menu';
      if (activeScr !== 'screen-game' && !window.GameAudio.bgmTimer) {
        window.GameAudio.startBGM('menu');
      }
      document.removeEventListener('click', unlockMenuAudioOnce);
      document.removeEventListener('keydown', unlockMenuAudioOnce);
    };
    document.addEventListener('click', unlockMenuAudioOnce, { passive: true });
    document.addEventListener('keydown', unlockMenuAudioOnce, { passive: true });

    // Cryo-Freeze Time Shield Button (❄️ +20s)
    document.getElementById('btn-freeze-time').addEventListener('click', () => {
      if (!currentLevel || isTrainRunning) return;
      if (!freezeUsedFreeThisLevel) {
        freezeUsedFreeThisLevel = true;
        stormTimeRemaining += 20;
        stormFrozenUntil = Date.now() + 8000;
        updateStormTimerHUD();
        if (window.GameAudio) window.GameAudio.playFreezeShield();
        showToast(t('toastCryoActive'));
      } else {
        window.AdMobBridge.showRewardedAd(t('adTitleCryoFreeze'), () => {
          stormTimeRemaining += 20;
          stormFrozenUntil = Date.now() + 8000;
          updateStormTimerHUD();
          if (window.GameAudio) window.GameAudio.playFreezeShield();
          showToast(t('toastCryoAdded'));
        });
      }
    });

    const devAutoPlayBtn = document.getElementById('btn-auto-play') || document.getElementById('btn-dev-autoplay');
    if (devAutoPlayBtn) {
      if (!IS_OWNER_TEST_BUILD) {
        devAutoPlayBtn.remove();
      } else {
        devAutoPlayBtn.hidden = false;
        devAutoPlayBtn.addEventListener('click', () => {
          if (!IS_OWNER_TEST_BUILD) return;
          if (!currentLevel || isTrainRunning) return;
          if (window.GameAudio) window.GameAudio.playButtonTap();
          ensureQaHarnessLoaded((loaded) => {
            if (loaded && typeof window.autoSolveAndPlayCurrentLevel === 'function') {
              window.autoSolveAndPlayCurrentLevel();
            } else {
              console.error('[Dream Express QA] Failed to load js/qa_harness.js for Owner Auto-Solve.');
              showToast('⚠️ QA Auto-Solve harness failed to load (js/qa_harness.js)');
            }
          });
        });
      }
    }

    const replayDialogueBtn = document.getElementById('btn-replay-dialogue');
    if (replayDialogueBtn) {
      replayDialogueBtn.addEventListener('click', () => {
        if (!currentLevel) return;
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const lines = buildMissionCrewDialogue(currentLevel);
        openDialogueModal(currentLevel.stationId, lines);
      });
    }

    document.getElementById('btn-reset-level').addEventListener('click', () => {
      if (!currentLevel || isTrainRunning) return;
      if (window.GameAudio) window.GameAudio.playButtonTap();
      clearMidLevelSession();
      if (isEndlessMarathonMode) {
        startEndlessMarathonWave(endlessWaveNumber);
      } else {
        startLevel(currentLevel.id, false, isDailyChallengeMode, false);
      }
      showToast(t('toastResetGrid'));
    });

    const undoBtn = document.getElementById('btn-undo-move');
    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        undoLastMove();
      });
    }

    document.getElementById('btn-smart-hint').addEventListener('click', () => {
      if (!currentLevel || isTrainRunning) return;
      if (window.GameAudio) window.GameAudio.playButtonTap();
      openSmartHintModal();
    });

    document.getElementById('btn-launch-train').addEventListener('click', () => {
      if (!currentLevel) return;
      if (!isPathComplete) {
        if (window.GameAudio) window.GameAudio.playFixedBump();
        if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
          window.TrainEngine3D.triggerShake(0.18);
        }
        showToast(tf('toastTrackIncompleteFmt', { n: connectedSteps.length }));
        return;
      }
      launchTrainSequence();
    });

    const zoomInBtn = document.getElementById('btn-3d-zoom-in');
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
          window.TrainEngine3D.zoomCamera(-0.12);
        }
      });
    }

    const zoomOutBtn = document.getElementById('btn-3d-zoom-out');
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
          window.TrainEngine3D.zoomCamera(0.12);
        }
      });
    }

    const qualityBtn = document.getElementById('btn-quality-tier');
    if (qualityBtn) {
      qualityBtn.addEventListener('click', () => {
        if (!window.TrainEngine3D || !window.TrainEngine3D.quality) return;
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const order = ['LOW', 'MID', 'HIGH', 'ULTRA'];
        const cur = window.TrainEngine3D.quality.activeTier || 'HIGH';
        const nextTier = order[(order.indexOf(cur) + 1) % order.length];
        window.TrainEngine3D.setQualityTier(nextTier);
        const qLabel = document.getElementById('quality-tier-label');
        if (qLabel) qLabel.textContent = nextTier;
        showToast(tf('toastQualityFmt', { tier: nextTier }));
      });
    }

    const debugHudBtn = document.getElementById('btn-debug-hud');
    if (debugHudBtn) {
      debugHudBtn.addEventListener('click', () => {
        if (!window.TrainEngine3D) return;
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const visible = window.TrainEngine3D.toggleDebugHUD();
        showToast(visible ? t('toastDebugOn') : t('toastDebugOff'));
      });
    }

    document.getElementById('btn-banner-vip').addEventListener('click', () => {
      if (window.GameAudio) window.GameAudio.playButtonTap();
      openShopModal();
    });

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-close-modal');
        closeModalById(targetId);
      });
    });

    BACKDROP_CLOSABLE_MODAL_IDS.forEach(modalId => {
      const backdropEl = document.getElementById(modalId);
      if (!backdropEl) return;
      backdropEl.addEventListener('click', (ev) => {
        if (ev.target !== backdropEl) return;
        if (window.GameAudio) window.GameAudio.playButtonTap();
        closeModalById(modalId);
      });
    });

    const closeTopmostClosableModal = () => {
      const closableIds = [
        'modal-exit-confirm',
        'modal-settings',
        'modal-language',
        'modal-privacy',
        'modal-hint',
        'modal-daily-challenge-briefing',
        'modal-daily-login',
        'modal-achievements',
        'modal-shop',
        'modal-station-hub'
      ];
      for (let i = 0; i < closableIds.length; i++) {
        const el = document.getElementById(closableIds[i]);
        if (el && !el.hidden) {
          closeModalById(closableIds[i]);
          return true;
        }
      }
      const dialogueEl = document.getElementById('modal-dialogue');
      if (dialogueEl && !dialogueEl.hidden) {
        const skipBtn = document.getElementById('btn-skip-dialogue');
        if (skipBtn) skipBtn.click();
        if (!dialogueEl.hidden) closeModalById('modal-dialogue');
        return true;
      }
      return false;
    };

    window.handleEscapeOrBackKey = () => {
      const simModal = document.getElementById('modal-ad-simulator');
      if (simModal && !simModal.hidden) {
        return 'BLOCKED_AD';
      }
      if (closeTopmostClosableModal()) {
        return 'HANDLED';
      }
      const victoryEl = document.getElementById('modal-victory');
      if (victoryEl && !victoryEl.hidden) {
        const mapBtn = document.getElementById('btn-victory-map');
        if (mapBtn) { mapBtn.click(); return 'HANDLED'; }
      }
      const oomEl = document.getElementById('modal-out-of-moves');
      if (oomEl && !oomEl.hidden) {
        const retryBtn = document.getElementById('btn-oom-retry');
        if (retryBtn) { retryBtn.click(); return 'HANDLED'; }
      }
      const dialogueEl = document.getElementById('modal-dialogue');
      if (dialogueEl && !dialogueEl.hidden) {
        const skipDlgBtn = document.getElementById('btn-skip-dialogue');
        if (skipDlgBtn) skipDlgBtn.click();
        if (!dialogueEl.hidden) closeModalById('modal-dialogue');
        return 'HANDLED';
      }
      const gameScreen = document.getElementById('screen-game');
      if (gameScreen && gameScreen.classList.contains('active')) {
        const backBtn = document.getElementById('btn-game-to-map');
        if (backBtn) { backBtn.click(); return 'HANDLED'; }
      }
      const mapScreen = document.getElementById('screen-map');
      if (mapScreen && mapScreen.classList.contains('active')) {
        const mapBackBtn = document.getElementById('btn-map-back');
        if (mapBackBtn) { mapBackBtn.click(); return 'HANDLED'; }
      }
      return 'EXIT';
    };

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        if (closeTopmostClosableModal()) {
          ev.preventDefault();
          if (window.GameAudio) window.GameAudio.playButtonTap();
        }
      }
    });

    document.getElementById('btn-use-free-hint').addEventListener('click', () => {
      if (gameState.hints <= 0) return;
      closeModalById('modal-hint');
      if (applySmartHintEffect(2)) {
        gameState.hints -= 1;
        saveState();
        updateGlobalTopBar();
      }
    });

    document.getElementById('btn-watch-ad-hint').addEventListener('click', () => {
      closeModalById('modal-hint');
      window.AdMobBridge.showRewardedAd(t('adTitleSmartHint'), () => {
        applySmartHintEffect(2);
      });
    });

    document.getElementById('btn-buy-hint-coins').addEventListener('click', () => {
      if (gameState.coins < 150) {
        showToast(t('toastNeed150Hint'));
        return;
      }
      if (applySmartHintEffect(2)) {
        gameState.coins -= 150;
        saveState();
        updateGlobalTopBar();
        closeModalById('modal-hint');
      }
    });

    const superHintBtn = document.getElementById('btn-buy-super-hint-coins');
    if (superHintBtn) {
      superHintBtn.addEventListener('click', () => {
        if (gameState.coins < 250) {
          if (window.GameAudio) window.GameAudio.playFixedBump();
          showToast(t('toastNeed250Super'));
          return;
        }
        if (applySmartHintEffect(4)) {
          gameState.coins -= 250;
          saveState();
          updateGlobalTopBar();
          closeModalById('modal-hint');
        }
      });
    }

    document.getElementById('btn-watch-ad-moves').addEventListener('click', () => {
      closeModalById('modal-out-of-moves');
      if (oomModalMode === 'TIMER') {
        const addSec = getRescueTimeOffer();
        window.AdMobBridge.showRewardedAd(
          tf('adTitleExtraSecFmt', { n: addSec }),
          () => {
            startStormTimer(addSec);
            trackAnalyticsEvent('rescue_used', { level_id: currentLevel ? currentLevel.id : 0, mode: 'timer', source: 'rewarded_ad', bonus_amount: addSec });
            showToast(tf('toastRescueSecAdFmt', { n: addSec }));
          },
          () => {
            if (currentLevel && !isTrainRunning && stormTimeRemaining <= 0) {
              openStormTimeUpModal();
            }
          }
        );
      } else {
        const addMoves = getRescueMovesOffer();
        window.AdMobBridge.showRewardedAd(
          tf('adTitleExtraMovesFmt', { n: addMoves }),
          () => {
            remainingMoves += addMoves;
            updateMovesHUD();
            applySmartHintEffect(1, true);
            evaluateBoardConnectivity(false);
            trackAnalyticsEvent('rescue_used', { level_id: currentLevel ? currentLevel.id : 0, mode: 'moves', source: 'rewarded_ad', bonus_amount: addMoves });
            showToast(tf('toastRescueMovesAdFmt', { n: addMoves }));
          },
          () => {
            if (currentLevel && !isTrainRunning && remainingMoves <= 0 && !isPathComplete) {
              openOutOfMovesModal();
            }
          }
        );
      }
    });

    const buyOomCoinsBtn = document.getElementById('btn-buy-oom-coins');
    if (buyOomCoinsBtn) {
      buyOomCoinsBtn.addEventListener('click', () => {
        if (gameState.coins < 100) {
          if (window.GameAudio) window.GameAudio.playFixedBump();
          showToast(t('toastNeed100Rescue'));
          return;
        }
        gameState.coins -= 100;
        saveState();
        updateGlobalTopBar();
        closeModalById('modal-out-of-moves');
        if (oomModalMode === 'TIMER') {
          const addSec = getRescueTimeOffer();
          startStormTimer(addSec);
          trackAnalyticsEvent('rescue_used', { level_id: currentLevel ? currentLevel.id : 0, mode: 'timer', source: 'coins', bonus_amount: addSec });
          if (window.GameAudio) window.GameAudio.playCoinChime();
          showToast(tf('toastRescueSecCoinsFmt', { n: addSec }));
        } else {
          const addMoves = getRescueMovesOffer();
          remainingMoves += addMoves;
          updateMovesHUD();
          applySmartHintEffect(1, true);
          evaluateBoardConnectivity(false);
          trackAnalyticsEvent('rescue_used', { level_id: currentLevel ? currentLevel.id : 0, mode: 'moves', source: 'coins', bonus_amount: addMoves });
          if (window.GameAudio) window.GameAudio.playCoinChime();
          showToast(tf('toastRescueMovesCoinsFmt', { n: addMoves }));
        }
      });
    }

    document.getElementById('btn-oom-retry').addEventListener('click', () => {
      closeModalById('modal-out-of-moves');
      clearMidLevelSession();
      if (isEndlessMarathonMode) {
        startEndlessMarathonWave(endlessWaveNumber);
      } else if (currentLevel) {
        startLevel(currentLevel.id, false, isDailyChallengeMode, false);
      }
    });

    // V12.5.5: 2-Step Interactive Spotlight Coach Buttons & Dedicated Settings Modal
    const tutSkipBtn = document.getElementById('btn-tutorial-skip');
    if (tutSkipBtn) {
      tutSkipBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        trackAnalyticsEvent('tutorial_step', {
          step: tutorialStep === 4 ? 2 : 1,
          raw_step: tutorialStep || 1,
          skipped: 1,
          moves_used: movesSpentInLevel,
          lang: (gameState && gameState.lang) || 'en'
        });
        completeMission1Tutorial();
      });
    }
    const tutNextBtn = document.getElementById('btn-tutorial-next');
    if (tutNextBtn) {
      tutNextBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        tutorialStep = isPathComplete ? 4 : 1;
        updateLevel1TutorialPointer();
      });
    }

    const openSettingsBtnTop = document.getElementById('btn-open-settings');
    if (openSettingsBtnTop) {
      openSettingsBtnTop.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        openSettingsModal();
      });
    }
    const openSettingsBtnHud = document.getElementById('btn-hud-settings');
    if (openSettingsBtnHud) {
      openSettingsBtnHud.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        openSettingsModal();
      });
    }
    const sfxSlider = document.getElementById('slider-sfx-vol');
    if (sfxSlider) {
      sfxSlider.addEventListener('input', () => {
        const pct = Math.max(0, Math.min(100, Number(sfxSlider.value) || 0));
        const pctLbl = document.getElementById('label-sfx-vol-pct');
        if (pctLbl) pctLbl.textContent = `${pct}%`;
        if (window.GameAudio && typeof window.GameAudio.setSfxVolume === 'function') {
          window.GameAudio.setSfxVolume(pct / 100);
          if (pct > 0 && window.GameAudio.muted) {
            window.GameAudio.toggleMute();
            updateGlobalTopBar();
          }
        }
      });
    }
    const bgmSlider = document.getElementById('slider-bgm-vol');
    if (bgmSlider) {
      bgmSlider.addEventListener('input', () => {
        const pct = Math.max(0, Math.min(100, Number(bgmSlider.value) || 0));
        const pctLbl = document.getElementById('label-bgm-vol-pct');
        if (pctLbl) pctLbl.textContent = `${pct}%`;
        if (window.GameAudio && typeof window.GameAudio.setBgmVolume === 'function') {
          window.GameAudio.setBgmVolume(pct / 100);
          if (pct > 0 && window.GameAudio.muted) {
            window.GameAudio.toggleMute();
            updateGlobalTopBar();
          }
        }
      });
    }
    document.querySelectorAll('.qual-opt-btn').forEach(qBtn => {
      qBtn.addEventListener('click', () => {
        const mode = qBtn.getAttribute('data-qual-mode') || 'AUTO';
        triggerHaptic(12);
        if (window.GameAudio) window.GameAudio.playButtonTap();
        if (window.TrainEngine3D && typeof window.TrainEngine3D.setQualityPresetMode === 'function') {
          window.TrainEngine3D.setQualityPresetMode(mode);
        }
        document.querySelectorAll('.qual-opt-btn').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-qual-mode') === mode);
        });
      });
    });
    const hapticsBtn = document.getElementById('btn-toggle-haptics');
    if (hapticsBtn) {
      hapticsBtn.addEventListener('click', () => {
        gameState.hapticsEnabled = !(gameState.hapticsEnabled !== false);
        saveState();
        if (window.GameAudio) window.GameAudio.playButtonTap();
        if (gameState.hapticsEnabled) triggerHaptic(18);
        syncSettingsModalLabels();
      });
    }
    const settingsLangBtn = document.getElementById('btn-settings-lang');
    if (settingsLangBtn) {
      settingsLangBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        closeModalById('modal-settings');
        const langModal = document.getElementById('modal-language');
        if (langModal) langModal.hidden = false;
      });
    }
    const replayTutorialBtn = document.getElementById('btn-replay-tutorial');
    if (replayTutorialBtn) {
      replayTutorialBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        gameState.tutorialSeen = false;
        gameState.tutorialCompleted = false;
        if (!gameState.seenDialogues || typeof gameState.seenDialogues !== 'object') {
          gameState.seenDialogues = {};
        }
        gameState.seenDialogues[1] = true;
        clearMidLevelSession();
        saveState();
        closeModalById('modal-settings');
        closeModalById('modal-dialogue');
        startLevel(1, false, false, false);
        tutorialStep = 1;
        updateLevel1TutorialPointer();
      });
    }
    const settingsPrivBtn = document.getElementById('btn-settings-privacy');
    if (settingsPrivBtn) {
      settingsPrivBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        closeModalById('modal-settings');
        openPrivacyPolicyModal();
      });
    }
    const settingsRateBtn = document.getElementById('btn-settings-rate');
    if (settingsRateBtn) {
      settingsRateBtn.addEventListener('click', () => {
        triggerVoluntaryStoreReview('settings');
      });
    }
    const victoryRateBtn = document.getElementById('btn-victory-rate');
    if (victoryRateBtn) {
      victoryRateBtn.addEventListener('click', () => {
        triggerVoluntaryStoreReview('victory');
      });
    }
    const victoryUpsellBtn = document.getElementById('btn-victory-upsell-chip');
    if (victoryUpsellBtn) {
      victoryUpsellBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const offer = victoryUpsellBtn.dataset.upsellOffer || 'shop';
        trackAnalyticsEvent('victory_upsell_clicked', {
          offer,
          level_id: currentLevel ? currentLevel.id : 0
        });
        openShopModal();
        if (offer === 'steam_train_600') {
          const skinsSection = document.getElementById('shop-skins-list');
          if (skinsSection && typeof skinsSection.scrollIntoView === 'function') {
            setTimeout(() => {
              try { skinsSection.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
            }, 60);
          }
        }
      });
    }

    document.getElementById('btn-watch-ad-double').addEventListener('click', () => {
      if (doubleCoinsClaimed) return;
      const doubleBtn = document.getElementById('btn-watch-ad-double');
      window.AdMobBridge.showRewardedAd(t('adTitleDoubleCoins'), () => {
        doubleCoinsClaimed = true;
        gameState.coins += lastEarnedCoins;
        saveState();
        updateGlobalTopBar();
        doubleBtn.disabled = true;
        document.getElementById('btn-double-label').textContent = tf('victoryDoubledFmt', { coins: lastEarnedCoins * 2 });
        document.getElementById('victory-coins-amount').textContent = tf('victoryCoinsFmt', { coins: lastEarnedCoins * 2 });
        showToast(tf('toastDoubleEarnedFmt', { coins: lastEarnedCoins }));
      });
    });

    document.getElementById('btn-victory-map').addEventListener('click', () => {
      closeModalById('modal-victory');
      const finishedId = currentLevel ? currentLevel.id : 1;
      isDailyChallengeMode = false;
      completedWasDailyChallenge = false;
      isEndlessMarathonMode = false;
      completedWasEndless = false;
      window.AdMobBridge.maybeShowInterstitial(finishedId, gameState.isVip, () => {
        showScreen('screen-map');
      });
    });

    const openChestBtn = document.getElementById('btn-open-mystery-chest');
    if (openChestBtn) {
      openChestBtn.addEventListener('click', () => {
        if ((gameState.chestWinProgress || 0) < 3) return;
        window.AdMobBridge.showRewardedAd(t('adTitleMysteryChest'), () => {
          gameState.coins += 150;
          gameState.hints += 1;
          gameState.chestWinProgress = 0;
          saveState();
          updateGlobalTopBar();
          const chestPctEl = document.getElementById('victory-chest-pct');
          const chestBarEl = document.getElementById('victory-chest-bar');
          if (chestPctEl) chestPctEl.textContent = '0/3';
          if (chestBarEl) chestBarEl.style.width = '0%';
          openChestBtn.hidden = true;
          triggerHaptic(30);
          if (window.GameAudio) {
      window.GameAudio.playVictoryFanfare();
    }
          showToast(t('toastChestOpened'));
        });
      });
    }

    const victoryShareBtn = document.getElementById('btn-victory-share');
    if (victoryShareBtn) {
      victoryShareBtn.addEventListener('click', async () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        const lvlId = currentLevel ? currentLevel.id : 1;
        const storeShareUrl = isRealMoneyIapAllowedInUi()
          ? 'https://play.google.com/store/apps/details?id=com.dreamexpress.puzzletracks'
          : 'https://www.amazon.com/gp/mas/dl/android?p=com.dreamexpress.puzzletracks';
        const shareTitle = t('bootLoaderTitle');
        const shareText = tf('shareVictoryTextFmt', { id: lvlId, combo: maxComboReached, url: storeShareUrl });
        trackAnalyticsEvent('victory_share_clicked', { level_id: lvlId, lang: (gameState && gameState.lang) || 'ar' });
        let shareCompleted = false;
        try {
          if (window.AndroidReview && typeof window.AndroidReview.shareVictory === 'function') {
            window.AndroidReview.shareVictory(shareTitle, shareText);
            shareCompleted = true;
          } else if (navigator.share) {
            await navigator.share({ title: shareTitle, text: shareText, url: storeShareUrl });
            shareCompleted = true;
          } else if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareText);
            shareCompleted = true;
          }
        } catch (err) {
          if (err && (err.name === 'AbortError' || String(err.message || '').toLowerCase().includes('cancel'))) {
            return;
          }
        }
        if (!shareCompleted) return;

        const todayStr = getTodayDateString();
        if (gameState.lastShareRewardDate !== todayStr) {
          gameState.lastShareRewardDate = todayStr;
          gameState.coins += 100;
          saveState();
          updateGlobalTopBar();
          const shareLbl = document.getElementById('btn-victory-share-label');
          if (shareLbl) shareLbl.textContent = t('btnVictoryShareDone');
          if (window.GameAudio) window.GameAudio.playCoinChime();
          showToast(t('toastShareReward'));
        } else {
          showToast(t('toastShareDone'));
        }
      });
    }

    document.getElementById('btn-victory-next').addEventListener('click', () => {
      document.getElementById('modal-victory').hidden = true;
      const finishedId = currentLevel ? currentLevel.id : 1;
      const wasDaily = Boolean(completedWasDailyChallenge || isDailyChallengeMode);
      const wasEndless = Boolean(completedWasEndless || isEndlessMarathonMode);
      isDailyChallengeMode = false;
      completedWasDailyChallenge = false;
      isEndlessMarathonMode = false;
      completedWasEndless = false;
      window.AdMobBridge.maybeShowInterstitial(finishedId, gameState.isVip, () => {
        if (wasEndless) {
          startEndlessMarathonWave(endlessWaveNumber + 1);
        } else if (wasDaily) {
          const campaignNextId = Math.min(TOTAL_LEVELS_COUNT, gameState.unlockedLevel || 1);
          startLevel(campaignNextId, true, false);
        } else if (finishedId < TOTAL_LEVELS_COUNT) {
          startLevel(finishedId + 1, true, false);
        } else {
          showScreen('screen-map');
          showToast(t('toastCampaign100Done'));
        }
      });
    });

    window.addEventListener('online', () => {
      window.AdMobBridge.updateBannerVisibility(gameState.isVip);
      if (window.AndroidAdMob && typeof window.AndroidAdMob.onNetworkOnline === 'function') {
        try { window.AndroidAdMob.onNetworkOnline(); } catch (_) {}
      }
    });
    window.addEventListener('offline', () => {
      window.AdMobBridge.updateBannerVisibility(gameState.isVip);
    });

    const activateVipPassNow = () => {
      const isFirstActivation = !gameState.vipPurchased;
      gameState.isVip = true;
      gameState.vipPurchased = true;
      if (!gameState.ownedSkins.includes('gold_vip')) {
        gameState.ownedSkins.push('gold_vip');
      }
      if (isFirstActivation) {
        gameState.equippedSkin = 'gold_vip';
        gameState.coins += 1500;
        gameState.hints += 10;
      }
      saveState();
      trackAnalyticsEvent('iap_vip_granted', {
        product_id: 'vip_no_ads_pack',
        restored: isFirstActivation ? 0 : 1,
        level_id: currentLevel ? currentLevel.id : (gameState.unlockedLevel || 1),
        lang: (gameState && gameState.lang) || 'en'
      });
      if (isFirstActivation && window.GameAudio) window.GameAudio.playVictoryFanfare();
      applyEquippedSkinTo3D();
      updateGlobalTopBar();
      const shopModal = document.getElementById('modal-shop');
      if (shopModal && !shopModal.hidden) openShopModal();
      if (isFirstActivation) {
        showToast(t('toastVipActivated'));
      }
    };
    window.__onVipIapSuccess = activateVipPassNow;
    window.__onVipRestoreResult = (found) => {
      if (found) {
        activateVipPassNow();
        showToast(t('toastVipRestored'));
      } else {
        showToast(t('toastVipNotFound'));
      }
    };
    window.__onVipIapUnavailable = () => {
      pendingStarterPackBonus = false;
      syncStorefrontIapVisibility();
      showToast(t('toastVipConnecting'));
    };

    const grantPurchasedCoinsPack = (amount, productId) => {
      const safeAmount = Math.max(0, Number(amount) || 0);
      if (safeAmount <= 0) return;
      gameState.coins += safeAmount;
      let starterBonusHints = 0;
      const isStarterSku = (
        productId === 'starter_conductor_pack' ||
        (pendingStarterPackBonus && (!productId || productId === 'coins_pack_small'))
      );
      pendingStarterPackBonus = false;
      if (isStarterSku && !gameState.starterPackClaimed) {
        gameState.starterPackClaimed = true;
        starterBonusHints = 3;
        gameState.hints += 3;
      }
      saveState();
      if (window.GameAudio) {
        if (safeAmount >= 10000 || starterBonusHints > 0) window.GameAudio.playVictoryFanfare();
        else window.GameAudio.playCoinChime();
      }
      updateGlobalTopBar();
      updateStationEmpireUI();
      const shopModal = document.getElementById('modal-shop');
      if (shopModal && !shopModal.hidden) openShopModal();
      trackAnalyticsEvent('iap_coins_granted', {
        product_id: productId || 'coins_pack',
        amount: safeAmount,
        starter_bonus_hints: starterBonusHints
      });
      showToast(starterBonusHints > 0
        ? tf('toastStarterGrantedFmt', { amount: safeAmount.toLocaleString() })
        : tf('toastCoinsGrantedFmt', { amount: safeAmount.toLocaleString() }));
    };
    window.__onCoinsIapSuccess = grantPurchasedCoinsPack;
    window.__onIapFlowCanceled = () => {
      pendingStarterPackBonus = false;
    };

    const buyStarterBtn = document.getElementById('btn-buy-starter-pack');
    if (buyStarterBtn) {
      buyStarterBtn.addEventListener('click', () => {
        if (gameState.starterPackClaimed) return;
        if (window.GameAudio) window.GameAudio.playButtonTap();
        trackAnalyticsEvent('iap_initiated', {
          product_id: 'starter_conductor_pack',
          level_id: currentLevel ? currentLevel.id : (gameState.unlockedLevel || 1),
          coins: Number(gameState.coins || 0),
          lang: (gameState && gameState.lang) || 'en'
        });
        pendingStarterPackBonus = true;
        if (window.AndroidIAP && typeof window.AndroidIAP.purchaseStarterPack === 'function') {
          try {
            window.AndroidIAP.purchaseStarterPack();
            return;
          } catch (_) {}
        }
        if (window.AndroidIAP && typeof window.AndroidIAP.purchaseCoinsSmall === 'function') {
          try {
            window.AndroidIAP.purchaseCoinsSmall();
            return;
          } catch (_) {}
        }
        if (IS_OWNER_TEST_BUILD) {
          grantPurchasedCoinsPack(2500, 'starter_conductor_pack');
          return;
        }
        pendingStarterPackBonus = false;
        showToast(t('toastStarterIapInfo'));
      });
    }
    updateStationEmpireUI();

    const buyCoinsSmallBtn = document.getElementById('btn-buy-coins-small');
    if (buyCoinsSmallBtn) {
      buyCoinsSmallBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        trackAnalyticsEvent('iap_initiated', {
          product_id: 'coins_pack_small',
          level_id: currentLevel ? currentLevel.id : (gameState.unlockedLevel || 1),
          coins: Number(gameState.coins || 0),
          lang: (gameState && gameState.lang) || 'en'
        });
        pendingStarterPackBonus = false;
        if (window.AndroidIAP && typeof window.AndroidIAP.purchaseCoinsSmall === 'function') {
          try {
            window.AndroidIAP.purchaseCoinsSmall();
            return;
          } catch (_) {}
        }
        if (IS_OWNER_TEST_BUILD) {
          grantPurchasedCoinsPack(2500, 'coins_pack_small');
          return;
        }
        showToast(t('toastSmallCoinsIapInfo'));
      });
    }

    const buyCoinsMegaBtn = document.getElementById('btn-buy-coins-mega');
    if (buyCoinsMegaBtn) {
      buyCoinsMegaBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        trackAnalyticsEvent('iap_initiated', {
          product_id: 'coins_pack_mega',
          level_id: currentLevel ? currentLevel.id : (gameState.unlockedLevel || 1),
          coins: Number(gameState.coins || 0),
          lang: (gameState && gameState.lang) || 'en'
        });
        pendingStarterPackBonus = false;
        if (window.AndroidIAP && typeof window.AndroidIAP.purchaseCoinsMega === 'function') {
          try {
            window.AndroidIAP.purchaseCoinsMega();
            return;
          } catch (_) {}
        }
        if (IS_OWNER_TEST_BUILD) {
          grantPurchasedCoinsPack(15000, 'coins_pack_mega');
          return;
        }
        showToast(t('toastMegaCoinsIapInfo'));
      });
    }

    window.addEventListener('error', (ev) => {
      if (window.AndroidFirebase && typeof window.AndroidFirebase.recordNonFatalError === 'function') {
        try {
          window.AndroidFirebase.recordNonFatalError('window.error', `${ev.message || 'JS Error'} @ ${ev.filename || ''}:${ev.lineno || 0}`);
        } catch (_) {}
      }
    });

    document.getElementById('btn-buy-vip-pack').addEventListener('click', () => {
      if (gameState.isVip) return;
      trackAnalyticsEvent('iap_initiated', {
        product_id: 'vip_no_ads_pack',
        level_id: currentLevel ? currentLevel.id : (gameState.unlockedLevel || 1),
        coins: Number(gameState.coins || 0),
        lang: (gameState && gameState.lang) || 'en'
      });
      if (window.AndroidIAP && typeof window.AndroidIAP.purchaseVipPass === 'function') {
        try {
          window.AndroidIAP.purchaseVipPass();
          return;
        } catch (_) {}
      }
      if (IS_OWNER_TEST_BUILD) {
        activateVipPassNow();
        return;
      }
      if (window.GameAudio) window.GameAudio.playButtonTap();
      showToast(t('toastVipIapInfo'));
    });

    const restorePurchasesBtn = document.getElementById('btn-restore-purchases');
    if (restorePurchasesBtn) {
      restorePurchasesBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playButtonTap();
        if (window.AndroidIAP && typeof window.AndroidIAP.restorePurchases === 'function') {
          try {
            window.AndroidIAP.restorePurchases();
            return;
          } catch (_) {}
        }
        if (gameState.vipPurchased || gameState.isVip) {
          window.__onVipRestoreResult(true);
        } else {
          window.__onVipRestoreResult(false);
        }
      });
    }

    const shopAdCoinsBtn = document.getElementById('btn-shop-ad-coins');
    if (shopAdCoinsBtn) {
      shopAdCoinsBtn.addEventListener('click', () => {
        window.AdMobBridge.showRewardedAd(t('adTitleFreeCoins'), () => {
          gameState.coins += 100;
          saveState();
          if (window.GameAudio) window.GameAudio.playCoinChime();
          updateGlobalTopBar();
          openShopModal();
          showToast(t('toastFree100Earned'));
        });
      });
    }

    document.getElementById('btn-shop-buy-hint').addEventListener('click', () => {
      if (gameState.coins < 150) {
        showToast(t('toastNeed150ShopHint'));
        return;
      }
      gameState.coins -= 150;
      gameState.hints += 1;
      saveState();
      if (window.GameAudio) window.GameAudio.playCoinChime();
      updateGlobalTopBar();
      showToast(t('toastAdded1Hint'));
    });

    document.getElementById('btn-shop-ad-hint').addEventListener('click', () => {
      window.AdMobBridge.showRewardedAd(t('adTitleFreeHint'), () => {
        gameState.hints += 1;
        saveState();
        updateGlobalTopBar();
        showToast(t('toastFree1HintEarned'));
      });
    });
  }

  // ==========================================================================
  // 12. 100-LEVEL MATHEMATICAL SELF-TEST & DIFFICULTY CURVE VERIFICATION
  // ==========================================================================
  function ensurePortraitRectangularGrids() {
    // V5.6: Exact grid dimensions (5x4, 6x5, 7x5, 7x6, 8x6, 9x6, 9x7) and
    // Dual-Train synchronized paths are defined directly in js/levels.js.
  }

  function verifyAllLevelsMathematically() {
    ensurePortraitRectangularGrids();
    const results = [];
    window.GameLevels.LEVELS.forEach(lvl => {
      currentLevel = lvl;
      boardGrid = buildLevelBoard(lvl);

      let totalClicksRequired = 0;
      const allSol = [
        ...(lvl.solutionPath || []),
        ...((lvl.isDualTrainLevel && lvl.secondarySolutionPath) ? lvl.secondarySolutionPath : [])
      ];
      const seenSol = new Set();
      const seenGearVerify = new Set();
      allSol.forEach(sp => {
        const key = `${sp.r},${sp.c}`;
        if (seenSol.has(key)) return;
        seenSol.add(key);
        const cell = boardGrid[sp.r][sp.c];
        if (cell && cell.rotatable) {
          let diff = (sp.solRot - sp.initRot + 360) % 360;
          if ((cell.type === 'STRAIGHT' || cell.type === 'BRIDGE' || cell.type === 'SWITCH') && diff === 270) {
            diff = 90;
          }
          if (!cell.gearLinkId || !seenGearVerify.has(cell.gearLinkId)) {
            if (cell.gearLinkId) seenGearVerify.add(cell.gearLinkId);
            totalClicksRequired += diff / 90;
          }
          cell.rot = sp.solRot;
        }
      });

      const trace = traceConnectedPath();
      results.push({
        levelId: lvl.id,
        title: lvl.title,
        grid: `${lvl.rows}x${lvl.cols}`,
        isDual: Boolean(lvl.isDualTrainLevel),
        complete: trace.complete,
        sparks: trace.sparksOnPath,
        clicks: totalClicksRequired,
        optimalMoves: lvl.optimalMoves,
        stepsCount: trace.steps.length
      });
    });
    currentLevel = null;
    boardGrid = [];
    return results;
  }

  if (IS_OWNER_TEST_BUILD || window.__HEADLESS_CI_TEST === true) {
    window.verifyDreamExpressLevels = verifyAllLevelsMathematically;
  }

  let isOwnerAutoSolveActive = false;
  let qaHarnessLoadPromise = null;

  function isQaHarnessAttached() {
    return (
      typeof window.autoSolveAndPlayCurrentLevel === 'function' &&
      typeof window.runFull100LevelAutoPlaytest === 'function' &&
      typeof window.runHumanPlayerExperienceAudit === 'function'
    );
  }

  function ensureQaHarnessLoaded(onReady) {
    if (!IS_OWNER_TEST_BUILD && window.__HEADLESS_CI_TEST !== true) return;
    if (isQaHarnessAttached()) {
      if (typeof onReady === 'function') onReady(true);
      return;
    }
    if (typeof window.__attachDreamExpressQaHarness === 'function' && window.__DreamExpressQaBridge) {
      window.__attachDreamExpressQaHarness(window.__DreamExpressQaBridge);
      if (typeof onReady === 'function') onReady(isQaHarnessAttached());
      return;
    }
    if (typeof document === 'undefined' || !document.createElement) {
      if (typeof onReady === 'function') onReady(false);
      return;
    }
    const host = document.head || document.body;
    if (!host || typeof host.appendChild !== 'function') {
      if (typeof onReady === 'function') onReady(false);
      return;
    }
    if (!qaHarnessLoadPromise) {
      qaHarnessLoadPromise = new Promise((resolve) => {
        const finalize = (scEl, ok) => {
          if (ok && !isQaHarnessAttached() && typeof window.__attachDreamExpressQaHarness === 'function' && window.__DreamExpressQaBridge) {
            window.__attachDreamExpressQaHarness(window.__DreamExpressQaBridge);
          }
          const attached = isQaHarnessAttached();
          if (!attached) {
            if (scEl && scEl.parentNode) {
              try { scEl.parentNode.removeChild(scEl); } catch (_) {}
            }
            qaHarnessLoadPromise = null;
          } else if (scEl) {
            scEl.setAttribute('data-qa-loaded', '1');
          }
          resolve(attached);
        };

        const existing = document.querySelector && document.querySelector('script[data-qa-harness="1"]');
        if (existing) {
          if (existing.getAttribute('data-qa-loaded') === '1') {
            finalize(existing, true);
            return;
          }
          existing.addEventListener('load', () => finalize(existing, true), { once: true });
          existing.addEventListener('error', () => finalize(existing, false), { once: true });
          return;
        }
        const sc = document.createElement('script');
        sc.charset = 'UTF-8';
        sc.src = 'js/qa_harness.js';
        sc.setAttribute('data-qa-harness', '1');
        sc.onload = () => finalize(sc, true);
        sc.onerror = () => finalize(sc, false);
        host.appendChild(sc);
      });
    }
    if (typeof onReady === 'function') {
      qaHarnessLoadPromise.then((loaded) => onReady(Boolean(loaded && isQaHarnessAttached())));
    }
  }

  if (IS_OWNER_TEST_BUILD || window.__HEADLESS_CI_TEST === true) {
    window.__DreamExpressQaBridge = {
      IS_OWNER_TEST_BUILD,
      TOTAL_LEVELS_COUNT,
      getGameState: () => gameState,
      setGameState: (next) => { gameState = next; },
      getCurrentLevel: () => currentLevel,
      getBoardGrid: () => boardGrid,
      isTrainRunning: () => isTrainRunning,
      getRemainingMoves: () => remainingMoves,
      setRemainingMoves: (val) => { remainingMoves = val; },
      isPathComplete: () => isPathComplete,
      getConnectedSteps: () => connectedSteps,
      getConnectedSecondarySteps: () => connectedSecondarySteps,
      getCollectedSparksSet: () => collectedSparksSet,
      setAutoPlaytestRunning: (val) => { isAutoPlaytestRunning = Boolean(val); },
      setOwnerAutoSolveActive: (val) => { isOwnerAutoSolveActive = Boolean(val); },
      getLiveAutoPlayTimer: () => liveAutoPlayTimer,
      setLiveAutoPlayTimer: (val) => { liveAutoPlayTimer = val; },
      clearLiveAutoPlayTimer: () => {
        if (liveAutoPlayTimer) {
          clearTimeout(liveAutoPlayTimer);
          liveAutoPlayTimer = null;
        }
      },
      clearAutoLaunchTimer: () => {
        if (autoLaunchTimer) {
          clearTimeout(autoLaunchTimer);
          autoLaunchTimer = null;
        }
      },
      showToast,
      tf,
      updateMovesHUD,
      isTileAtSolution,
      onCellTapped,
      evaluateBoardConnectivity,
      launchTrainSequence,
      stopStormTimer,
      startLevel,
      saveState,
      updateGlobalTopBar
    };
    if (typeof window.__attachDreamExpressQaHarness === 'function') {
      window.__attachDreamExpressQaHarness(window.__DreamExpressQaBridge);
    }
  }

  function initGame() {
    ensurePortraitRectangularGrids();
    if (IS_OWNER_TEST_BUILD || window.__HEADLESS_CI_TEST === true) {
      const verification = verifyAllLevelsMathematically();
      const allValid = verification.every(v => v.complete && v.sparks === 3);
      console.log('[Dream Express V7.0 3D] 100-Level Mathematical Verification:', verification.length, 'All 100 Valid:', allValid);
    }

    const boardFrame = document.getElementById('board-frame');
    if (window.TrainEngine3D && boardFrame) {
      const ok3d = window.TrainEngine3D.init(boardFrame, (r, c) => onCellTapped(r, c));
      if (window.TrainEngine3D.currentLevel === undefined) {
        window.TrainEngine3D.currentLevel = null;
      }
      if (ok3d) {
        boardFrame.classList.add('mode-3d-active');
      } else {
        boardFrame.classList.remove('mode-3d-active');
      }
    }

    bindEvents();
    applyLanguage(getQueryLangOverride() || gameState.lang || detectInitialLanguage());
    readNativeStorePrices();
    applyLiveStorePricesToShopLabels();
    if (window.GameAudio && typeof window.GameAudio.syncNativeAdAudio === 'function') {
      window.GameAudio.syncNativeAdAudio();
    }
    updateGlobalTopBar();
    renderMainMenu();
    trainAnimator.startLoop();

    const logBootReadyOnce = () => {
      if (bootReadyLogged) return;
      bootReadyLogged = true;
      const bootMs = Math.max(
        0,
        Number(window.__BOOT_COMPLETED_MS !== undefined
          ? window.__BOOT_COMPLETED_MS
          : (Date.now() - (window.__BOOT_START_MS || Date.now())))
      );
      trackAnalyticsEvent('boot_ready', {
        boot_ms: bootMs,
        lang: (gameState && gameState.lang) || 'en',
        is_first_session: isFreshInstallSession ? 1 : 0,
        webgl_enabled: (window.TrainEngine3D && window.TrainEngine3D.enabled) ? 1 : 0,
        quality_tier: (window.TrainEngine3D && window.TrainEngine3D.quality && window.TrainEngine3D.quality.activeTier) || 'UNKNOWN'
      });
    };
    window.__onBootLoaderDismissed = logBootReadyOnce;
    if (window.__BOOT_COMPLETED_MS !== undefined) {
      logBootReadyOnce();
    }
    if (isFreshInstallSession) {
      trackAnalyticsEvent('game_first_open', {
        lang: (gameState && gameState.lang) || 'en',
        detected_locale: detectDeviceLocale(),
        has_query_lang: getQueryLangOverride() ? 1 : 0
      });
    }

    const isFreshSession0 = Boolean(
      !gameState.tutorialCompleted &&
      !gameState.tutorialSeen &&
      Number(gameState.unlockedLevel || 1) <= 1
    );

    const isNativeAndroidAssetHost = Boolean(
      (window.location && window.location.hostname === 'appassets.androidplatform.net') ||
      window.AndroidAdMob ||
      window.AndroidIAP
    );
    if (isNativeAndroidAssetHost && typeof navigator !== 'undefined' && navigator.serviceWorker) {
      // On Android APK, WebViewAssetLoader already serves all 238 assets from local uncompressed APK storage in <1ms.
      // Unregister any redundant Service Worker & purge duplicate CacheStorage to save ~120MB RAM and ~114MB disk!
      setTimeout(() => {
        try {
          navigator.serviceWorker.getRegistrations().then((regs) => {
            (regs || []).forEach((reg) => { try { reg.unregister(); } catch (_) {} });
          }).catch(() => {});
          if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
            caches.keys().then((keys) => {
              (keys || []).forEach((k) => { try { caches.delete(k); } catch (_) {} });
            }).catch(() => {});
          }
        } catch (_) {}
      }, 2500);
    } else if (typeof navigator !== 'undefined' && navigator.serviceWorker && window.location && (window.location.protocol === 'https:' || window.location.protocol === 'http:')) {
      const registerOfflineSw = () => {
        const audioReady = (window.GameAudio && typeof window.GameAudio.whenSamplesReady === 'function')
          ? Promise.race([window.GameAudio.whenSamplesReady(), new Promise((r) => setTimeout(r, 10000))]).catch(() => {})
          : Promise.resolve();
        const assetSys = (window.TrainEngine3D && window.TrainEngine3D.enabled)
          ? window.TrainEngine3D.assetSystem
          : null;
        const engineReady = (assetSys && typeof assetSys.whenInitialNetworkSettled === 'function')
          ? Promise.race([assetSys.whenInitialNetworkSettled(), new Promise((r) => setTimeout(r, 16000))]).catch(() => {})
          : ((assetSys && typeof assetSys.onReady === 'function')
              ? new Promise((r) => {
                  const t = setTimeout(r, 4500);
                  assetSys.onReady(() => {
                    clearTimeout(t);
                    r();
                  });
                })
              : Promise.resolve());
        Promise.all([audioReady, engineReady]).then(() => {
          const doReg = () => {
            try {
              /* Offline SW intentionally disabled in web portal builds (sw.js excluded) */
            } catch (_) {}
          };
          if (typeof requestIdleCallback === 'function') {
            requestIdleCallback(doReg, { timeout: 2000 });
          } else {
            setTimeout(doReg, 300);
          }
        });
      };
      if (document.readyState === 'complete') {
        registerOfflineSw();
      } else {
        window.addEventListener('load', registerOfflineSw, { once: true });
      }
    }

    // Strict Production Lockdown: Only allow test/debug URL query parameters in Owner Build or Headless CI Harness!
    if (IS_OWNER_TEST_BUILD || window.__HEADLESS_CI_TEST === true) {
      if (IS_OWNER_TEST_BUILD) ensureQaHarnessLoaded();
      try {
        const rawQuery = window.location.search || window.location.hash.replace(/^#/, '?');
        const params = new URLSearchParams(rawQuery);
        const qLang = params.get('lang');
        if (qLang && I18N[qLang]) {
          applyLanguage(qLang);
        }
        const qSkin = params.get('skin');
        if (qSkin && TRAIN_SKINS.some(s => s.id === qSkin)) {
          if (!gameState.ownedSkins.includes(qSkin)) {
            gameState.ownedSkins.push(qSkin);
          }
          gameState.equippedSkin = qSkin;
          applyEquippedSkinTo3D();
        }
        const qUnlock = parseInt(params.get('unlock') || '', 10);
        if (qUnlock >= 1 && qUnlock <= TOTAL_LEVELS_COUNT) {
          gameState.unlockedLevel = qUnlock;
          for (let i = 1; i < qUnlock; i++) {
            if (!gameState.levelStars[i]) gameState.levelStars[i] = (i % 3 === 0) ? 2 : 3;
          }
          updateGlobalTopBar();
        }
        const qScreen = params.get('screen');
        if (qScreen === 'map') {
          showScreen('screen-map');
          const qSector = parseInt(params.get('sector') || '', 10);
          if (qSector >= 1 && qSector <= 15) {
            setActiveMapSector(qSector - 1);
          }
          const qSelect = parseInt(params.get('select') || '', 10);
          if (qSelect >= 1 && qSelect <= TOTAL_LEVELS_COUNT) {
            const stIdx = Math.floor((qSelect - 1) / 10);
            setActiveMapSector(stIdx);
            const posInSector = (qSelect - 1) % 10;
            const rowEl = document.getElementById(`st-levels-${stIdx + 1}`);
            if (rowEl && rowEl.children[posInSector]) {
              rowEl.children[posInSector].click();
            }
          }
        }
        const qLevel = parseInt(params.get('level') || '', 10);
        if (qLevel >= 1 && qLevel <= TOTAL_LEVELS_COUNT) {
          startLevel(qLevel, false);
          const qCam = params.get('cam');
          if (qCam && window.TrainEngine3D && window.TrainEngine3D.enabled) {
            window.TrainEngine3D.cameraMode = qCam;
          }
          const qTier = params.get('tier');
          if (qTier && window.TrainEngine3D) {
            window.TrainEngine3D.setQualityTier(qTier.toUpperCase());
            const qLabel = document.getElementById('quality-tier-label');
            if (qLabel) qLabel.textContent = qTier.toUpperCase();
          }
          if (params.get('hud') === '1' && window.TrainEngine3D) {
            window.TrainEngine3D.toggleDebugHUD(true);
          }
          if (params.get('dialog') === '1' && currentLevel) {
            openDialogueModal(currentLevel.stationId, buildMissionCrewDialogue(currentLevel));
          }
          if ((params.get('solve') === '1' || params.get('ready') === '1') && currentLevel) {
            const allSol = [
              ...(currentLevel.solutionPath || []),
              ...((currentLevel.isDualTrainLevel && currentLevel.secondarySolutionPath) ? currentLevel.secondarySolutionPath : [])
            ];
            allSol.forEach(sp => {
              const cell = boardGrid[sp.r][sp.c];
              if (cell && cell.rotatable) {
                cell.rot = sp.solRot;
                cell.visualRot = sp.solRot;
                if (window.TrainEngine3D && window.TrainEngine3D.enabled) {
                  window.TrainEngine3D.rotateTile3D(sp.r, sp.c, cell.visualRot);
                }
              }
            });
            evaluateBoardConnectivity(params.get('solve') === '1');
            const qFreeze = parseFloat(params.get('freeze') || '');
            if (!isNaN(qFreeze) && window.TrainEngine3D && window.TrainEngine3D.enabled && connectedSteps.length > 1) {
              window.TrainEngine3D.startJourney(connectedSteps, 0.0001, null, null);
              if (window.TrainEngine3D.runState) {
                window.TrainEngine3D.runState.progress = Math.max(0.05, Math.min(0.95, qFreeze));
                window.TrainEngine3D.stepFixedSimulation(0.016);
                window.TrainEngine3D.interpolateRenderTransforms(1.0);
                if (qCam) window.TrainEngine3D.cameraMode = qCam;
              }
            }
          }
        }
        if (params.get('autoplaytest') === '1') {
          ensureQaHarnessLoaded(() => {
            if (typeof window.runFull100LevelAutoPlaytest !== 'function') return;
            const summary = window.runFull100LevelAutoPlaytest();
            let reportEl = document.getElementById('e2e-playtest-report');
            if (!reportEl) {
              reportEl = document.createElement('pre');
              reportEl.id = 'e2e-playtest-report';
              document.body.appendChild(reportEl);
            }
            const jsonStr = JSON.stringify(summary);
            reportEl.textContent = jsonStr;
            if (typeof fetch === 'function' && window.location.protocol.startsWith('http')) {
              fetch('/__e2e_report__', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: jsonStr
              }).catch(() => {});
            }
          });
        } else if (!qLevel && !qScreen && params.get('nomodal') !== '1' && !isAutoPlaytestRunning) {
          if (gameState.activeSession && gameState.activeSession.levelId) {
            startLevel(gameState.activeSession.levelId, false, Boolean(gameState.activeSession.isDailyChallenge), true);
          } else if (!isFreshSession0 && gameState.lastLoginDate !== getTodayDateString()) {
            setTimeout(() => {
              const appShell = document.getElementById('app-shell');
              const activeScreen = appShell ? appShell.getAttribute('data-active-screen') : 'screen-menu';
              const anyOpen0 = Array.from(document.querySelectorAll('.modal-backdrop')).some(m => !m.hidden);
              if (activeScreen === 'screen-menu' && !anyOpen0 && !isAutoPlaytestRunning && gameState.lastLoginDate !== getTodayDateString()) {
                openDailyLoginModal();
              }
            }, 450);
          }
        }
      } catch (_) {}
    } else if (!isAutoPlaytestRunning && window.__HEADLESS_CI_TEST !== true) {
      if (gameState.activeSession && gameState.activeSession.levelId) {
        startLevel(gameState.activeSession.levelId, false, Boolean(gameState.activeSession.isDailyChallenge), true);
      } else if (!isFreshSession0 && gameState.lastLoginDate !== getTodayDateString()) {
        setTimeout(() => {
          const appShell = document.getElementById('app-shell');
          const activeScreen = appShell ? appShell.getAttribute('data-active-screen') : 'screen-menu';
          if (activeScreen === 'screen-menu' && !isAutoPlaytestRunning && gameState.lastLoginDate !== getTodayDateString()) {
            openDailyLoginModal();
          }
        }, 450);
      }
    }
  }

  function openExitConfirmModal() {
    const modal = document.getElementById('modal-exit-confirm');
    if (!modal) return;
    const exitTitleEl = document.getElementById('exit-modal-title');
    if (exitTitleEl) exitTitleEl.textContent = t('exitModalTitle');
    const exitDescEl = document.getElementById('exit-modal-desc');
    if (exitDescEl) exitDescEl.textContent = t('exitModalDesc');
    const exitStayLbl = document.getElementById('btn-exit-stay-label');
    if (exitStayLbl) exitStayLbl.textContent = t('btnExitStay');
    const exitConfLbl = document.getElementById('btn-exit-confirm-label');
    if (exitConfLbl) exitConfLbl.textContent = t('btnExitConfirm');
    modal.hidden = false;

    const confirmBtn = document.getElementById('btn-exit-confirm');
    if (confirmBtn && !confirmBtn.dataset.boundExit) {
      confirmBtn.dataset.boundExit = '1';
      confirmBtn.addEventListener('click', () => {
        saveState();
        closeModalById('modal-exit-confirm');
        if (window.AndroidReview && typeof window.AndroidReview.confirmExitApp === 'function') {
          window.AndroidReview.confirmExitApp();
        }
      });
    }
  }

  function syncSettingsModalLabels() {
    const titleEl = document.getElementById('settings-modal-title');
    const subEl = document.getElementById('settings-modal-subtitle');
    const sfxLbl = document.getElementById('settings-sfx-label');
    const bgmLbl = document.getElementById('settings-bgm-label');
    const qualLbl = document.getElementById('settings-quality-label');
    const qAuto = document.getElementById('btn-qual-auto');
    const qMid = document.getElementById('btn-qual-mid');
    const qHigh = document.getElementById('btn-qual-high');
    const hapLbl = document.getElementById('settings-haptics-label');
    const doneLbl = document.getElementById('settings-done-label');
    const privBtn = document.getElementById('btn-settings-privacy');
    const hudSetLbl = document.getElementById('hud-settings-label');

    const replayTutLbl = document.getElementById('settings-replay-tutorial-label');
    const langSetBtn = document.getElementById('btn-settings-lang');
    if (hudSetLbl) hudSetLbl.textContent = t('hudSettings');
    if (titleEl) titleEl.textContent = t('settingsTitle');
    if (subEl) subEl.textContent = t('settingsSubtitle');
    if (sfxLbl) sfxLbl.textContent = t('settingsSfx');
    if (bgmLbl) bgmLbl.textContent = t('settingsBgm');
    if (qualLbl) qualLbl.textContent = t('settingsQuality');
    if (qAuto) qAuto.textContent = t('qualAuto');
    if (qMid) qMid.textContent = t('qualMid');
    if (qHigh) qHigh.textContent = t('qualHigh');
    const hapOn = (gameState && gameState.hapticsEnabled !== false);
    if (hapLbl) {
      hapLbl.textContent = hapOn ? t('hapticsOn') : t('hapticsOff');
    }
    if (replayTutLbl) replayTutLbl.textContent = t('btnReplayTutorial');
    if (langSetBtn) langSetBtn.textContent = t('settingsLangBtn');
    if (doneLbl) doneLbl.textContent = t('settingsDoneBtn');
    if (privBtn) privBtn.textContent = t('settingsPrivBtn');
    const settingsRateLbl = document.getElementById('settings-rate-label');
    if (settingsRateLbl) settingsRateLbl.textContent = t('settingsRateBtn');

    const sfxPct = Math.round(((window.GameAudio && typeof window.GameAudio.sfxVolume === 'number') ? window.GameAudio.sfxVolume : 1.0) * 100);
    const bgmPct = Math.round(((window.GameAudio && typeof window.GameAudio.bgmVolume === 'number') ? window.GameAudio.bgmVolume : 0.42) * 100);
    const sfxSlider = document.getElementById('slider-sfx-vol');
    const bgmSlider = document.getElementById('slider-bgm-vol');
    const sfxPctLbl = document.getElementById('label-sfx-vol-pct');
    const bgmPctLbl = document.getElementById('label-bgm-vol-pct');
    if (sfxSlider) sfxSlider.value = String(sfxPct);
    if (bgmSlider) bgmSlider.value = String(bgmPct);
    if (sfxPctLbl) sfxPctLbl.textContent = `${sfxPct}%`;
    if (bgmPctLbl) bgmPctLbl.textContent = `${bgmPct}%`;

    const activeQual = (window.TrainEngine3D && typeof window.TrainEngine3D.getQualityPresetMode === 'function')
      ? window.TrainEngine3D.getQualityPresetMode()
      : 'AUTO';
    document.querySelectorAll('.qual-opt-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-qual-mode') === activeQual);
    });
  }

  function openSettingsModal() {
    const modal = document.getElementById('modal-settings');
    if (!modal) return;
    syncSettingsModalLabels();
    modal.hidden = false;
  }

  window.openSettingsModal = openSettingsModal;
  window.openExitConfirmModal = openExitConfirmModal;
  window.openDailyLoginModal = openDailyLoginModal;
  window.claimDailyLoginReward = claimDailyLoginReward;
  window.startDailyChallengeLevel = startDailyChallengeLevel;
  if (IS_OWNER_TEST_BUILD || window.__HEADLESS_CI_TEST === true) {
    window.startLevel = startLevel;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
})();
