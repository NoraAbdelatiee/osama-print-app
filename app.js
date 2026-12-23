/* ============================================================
   مركز أسامة للطباعة والتصوير — App Logic
   Complete client-side print ordering, real file preview & PDF
   page detection, stationery upsell, checkout, WhatsApp handoff,
   order tracking, and center owner settings panel.
   ============================================================ */

(() => {
  'use strict';

  const STORAGE_KEY = 'osama_print_app_v1';
  const ALL_ORDERS_KEY = 'osama_print_all_orders_v1';
  const USER_PREFIX = 'osama_print_user_v1_';
  const ADMIN_EMAIL = 'noraabdelatiee@gmail.com';

  /* ----------------------------------------------------------
     Default Editable Center Config
     ---------------------------------------------------------- */
  const DEFAULT_CONFIG = {
    brandName: 'مركز أسامة',
    fullName: 'مركز أسامة للطباعة والتصوير',
    whatsapp: '201061080300',
    centerPhone: '01061080300',
    etaText: 'توصيل خلال 30 دقيقة',
    deliveryNotice: 'التوصيل السريع متاح خلال 25 - 40 دقيقة داخل نطاق المركز',
    deliveryFee: 15,
    freeDeliveryThreshold: 150,
    priceBw: 0.65,
    priceColor: 0.65,
    priceDoubleSided: 1.0,
    pricePhotoExtra: 3.0,
    finishingFees: { none: 0, staple: 2, spiral: 15, folder: 5 },
    instapayPhone: '01286111015',
    instapayHandle: 'pay33@instapay',
    couponCode: 'OSAMA10',
    couponPercent: 10,
    pointsPerEgp: 1,
    pointsBlockSize: 1000,
    pointsBlockValueEgp: 50,
    googleClientId: ''
  };

  /* ----------------------------------------------------------
     Static Catalog Data
     ---------------------------------------------------------- */
  const STATIONERY_ITEMS = [
    {
      id: 'st-pen-blue',
      name: 'قلم جاف أزرق BIC',
      price: 10,
      oldPrice: 12,
      discountPct: 14,
      svg: `<svg viewBox="0 0 64 64" fill="none"><g transform="rotate(-35 32 32)"><rect x="26" y="10" width="12" height="36" rx="4" fill="#2563eb"/><rect x="28" y="14" width="3" height="28" rx="1.5" fill="#60a5fa"/><path d="M26 44h12l-6 12-6-12Z" fill="#f3f4f6"/><path d="M30.2 52h3.6L32 56l-1.8-4Z" fill="#1e293b"/><rect x="26" y="8" width="12" height="7" rx="2" fill="#1d4ed8"/></g></svg>`
    },
    {
      id: 'st-pencil-hb',
      name: 'قلم رصاص HB ستدلر',
      price: 12,
      oldPrice: 13.5,
      discountPct: 9,
      svg: `<svg viewBox="0 0 64 64" fill="none"><g transform="rotate(-35 32 32)"><rect x="27" y="14" width="10" height="32" fill="#fbbf24"/><rect x="27" y="14" width="3.5" height="32" fill="#f59e0b"/><rect x="27" y="9" width="10" height="5" rx="1.5" fill="#f472b6"/><rect x="27" y="12" width="10" height="3" fill="#94a3b8"/><path d="M27 46h10l-5 10-5-10Z" fill="#fde68a"/><path d="M30.3 52.6h3.4L32 56l-1.7-3.4Z" fill="#334155"/></g></svg>`
    },
    {
      id: 'st-folder-a4',
      name: 'حزمة 5 دوسيه شفاف A4',
      price: 25,
      oldPrice: 25,
      discountPct: 0,
      svg: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="10" width="36" height="44" rx="5" fill="#dbeafe" stroke="#3b82f6" stroke-width="2.5"/><path d="M14 20h36" stroke="#60a5fa" stroke-width="2"/><rect x="21" y="28" width="22" height="4" rx="2" fill="#93c5fd"/><rect x="21" y="36" width="16" height="4" rx="2" fill="#93c5fd"/><circle cx="19" cy="15" r="1.8" fill="#2563eb"/></svg>`
    },
    {
      id: 'st-stapler',
      name: 'دباسة صغيرة + دبابيس',
      price: 45,
      oldPrice: 51,
      discountPct: 12,
      svg: `<svg viewBox="0 0 64 64" fill="none"><rect x="10" y="38" width="44" height="10" rx="4" fill="#334155"/><path d="M12 32c0-6 5-11 11-11h25a6 6 0 0 1 6 6v6H12v-1Z" fill="#e61e53"/><rect x="16" y="33" width="30" height="5" fill="#cbd5e1"/></svg>`
    },
    {
      id: 'st-notebook',
      name: 'نوت بوك سلك A5',
      price: 35,
      oldPrice: 35,
      discountPct: 0,
      svg: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="9" width="34" height="46" rx="5" fill="#ffe4e6" stroke="#f43f5e" stroke-width="2.2"/><path d="M13 16h6M13 24h6M13 32h6M13 40h6M13 48h6" stroke="#475569" stroke-width="2.8" stroke-linecap="round"/><rect x="25" y="21" width="18" height="4" rx="2" fill="#fb7185"/><rect x="25" y="29" width="14" height="3" rx="1.5" fill="#fda4af"/></svg>`
    },
    {
      id: 'st-sticky',
      name: 'ملاحظات لاصقة ملونة',
      price: 20,
      oldPrice: 20,
      discountPct: 0,
      svg: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="34" height="34" rx="4" fill="#fef08a"/><path d="M48 38 38 48V38h10Z" fill="#eab308"/><rect x="20" y="22" width="22" height="3.5" rx="1.7" fill="#ca8a04"/><rect x="20" y="29" width="16" height="3.5" rx="1.7" fill="#eab308"/><rect x="18" y="10" width="30" height="6" rx="2" fill="#fb7185" opacity=".75"/></svg>`
    }
  ];

  const FAQ_ITEMS = [
    {
      q: 'ما صيغ الملفات المتاحة للطباعة؟',
      a: 'نقبل جميع صيغ الصور (JPG, JPEG, JFIF, PNG, WEBP, HEIC, HEIF, BMP, GIF, TIFF, AVIF, DNG) والمستندات (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, RTF). نوصي بصيغة PDF أو JPG/PNG لأفضل معاينة.'
    },
    {
      q: 'ما خيارات الطباعة المتوفرة؟',
      a: 'أبيض وأسود أو ملوّن بسعر موحد 0.65 ج.م. للوجه الواحد و1.00 ج.م. للوجهين (وش وظهر)، اتجاه عمودي أو أفقي، ورق قياسي أو ورق صور، مع خدمات التدبيس والسلك الحلزوني وملفات البلاستيك.'
    },
    {
      q: 'كيف يمكنني إضافة مستنداتي؟',
      a: 'اضغط على "مستندات وصور" من الصفحة الرئيسية، ثم اختر التصوير بالكاميرا أو رفع صورة من المعرض أو مستند من جهازك.'
    },
    {
      q: 'هل يتم حفظ مستنداتي بشكل آمن؟',
      a: 'خصوصيتك أولويتنا في مركز أسامة. تُستخدم الملفات لإتمام الطباعة فقط ويتم حذفها تلقائيًا بعد تسليم الطلب، ولا يتم مشاركتها مع أي طرف خارجي.'
    },
    {
      q: 'هل يوجد حد أقصى لعدد أو حجم الملفات؟',
      a: 'لا يوجد حد أقصى لعدد الملفات في الدفعة الواحدة ولا لحجم الملف — يمكنك رفع أي عدد من الملفات بالأحجام التي تحتاجها. للكميات الكبيرة جدًا أو الملازم الكاملة يمكنك أيضًا التواصل معنا عبر واتساب.'
    },
    {
      q: 'أواجه مشكلة في طلبي، ماذا أفعل؟',
      a: 'يمكنك التواصل مباشرة مع فريق مركز أسامة للطباعة والتصوير عبر زر واتساب أسفل الصفحة الرئيسية أو من صفحة تتبع الطلب، وسنساعدك فورًا.'
    }
  ];

  const STATUS_META = [
    { key: 'received', label: 'تم استلام الطلب', sub: 'وصل طلبك إلى مركز أسامة وجاري مراجعته', cls: 'status-received' },
    { key: 'printing', label: 'جاري الطباعة والتجهيز', sub: 'تتم طباعة وتغليف مستنداتك بدقة الآن', cls: 'status-printing' },
    { key: 'delivering', label: 'مع المندوب في الطريق', sub: 'المندوب خرج بالطلب ومتجه لعنوانك', cls: 'status-delivering' },
    { key: 'delivered', label: 'تم التوصيل بنجاح', sub: 'شكرًا لتعاملك مع مركز أسامة!', cls: 'status-delivered' }
  ];

  const FINISHING_LABELS = {
    none: 'بدون تشطيب',
    staple: 'تدبيس',
    spiral: 'سلك حلزوني',
    folder: 'ملف بلاستيك'
  };

  /* ----------------------------------------------------------
     State & Persistence
     ---------------------------------------------------------- */
  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  const DEFAULT_ADDRESSES = [
    {
      id: 'addr-default',
      label: 'المنزل',
      street: 'شارع بورسعيد، بجوار السوق الرئيسي',
      details: 'عمارة 7، الدور 3، شقة 6',
      phone: '01012345678',
      note: 'اتصل قبل الوصول بـ 5 دقائق'
    }
  ];

  function loadJsonKey(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function userDataKey(email) {
    return `${USER_PREFIX}${String(email || '').trim().toLowerCase()}`;
  }

  function isAdminUser() {
    return Boolean(state.user && String(state.user.email || '').trim().toLowerCase() === ADMIN_EMAIL);
  }

  function decodeJwtPayload(token) {
    try {
      const base64Url = String(token || '').split('.')[1];
      if (!base64Url) return null;
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const bin = atob(padded);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder('utf-8').decode(bytes));
    } catch {
      return null;
    }
  }

  const fbCfg = window.OSAMA_FIREBASE_CONFIG || {};
  const fbEnabled = Boolean(fbCfg.apiKey && fbCfg.projectId && window.firebase && typeof window.firebase.initializeApp === 'function');
  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let fbOrdersUnsub = null;
  let fbUserUnsub = null;
  if (fbEnabled) {
    try {
      fbApp = firebase.apps?.length ? firebase.app() : firebase.initializeApp(fbCfg);
      fbAuth = firebase.auth();
      fbDb = firebase.firestore();
    } catch {
      fbApp = null; fbAuth = null; fbDb = null;
    }
  }

  const saved = loadPersisted();
  const savedUser = fbAuth ? null : (saved?.user?.email ? saved.user : null);
  const savedUserBucket = savedUser ? loadJsonKey(userDataKey(savedUser.email)) : saved;
  // Always load fresh DEFAULT_CONFIG when offline/static so GitHub updates reach every browser immediately
  const migratedConfig = { ...DEFAULT_CONFIG };

  const state = {
    config: migratedConfig,
    user: savedUser,
    currentView: 'home',
    previousView: 'home',
    activeService: 'docs',
    draftFiles: [],
    activeDraftIndex: 0,
    editingCartItemId: null,
    cart: savedUserBucket?.cart || [],
    appliedCoupon: savedUserBucket?.appliedCoupon || '',
    addresses: savedUserBucket?.addresses || DEFAULT_ADDRESSES.map((a) => ({ ...a })),
    selectedAddressId: savedUserBucket?.selectedAddressId || 'addr-default',
    paymentMethod: 'cod',
    codChange: 'المبلغ بالضبط',
    orders: savedUserBucket?.orders || [],
    allOrders: loadJsonKey(ALL_ORDERS_KEY) || saved?.orders || [],
    bonusPoints: Number.isFinite(Number(savedUserBucket?.bonusPoints))
      ? Math.max(0, Math.round(Number(savedUserBucket.bonusPoints)))
      : 0,
    bonusHistory: (savedUserBucket?.bonusHistory || []).filter((h) => typeof h?.points === 'number'),
    useBonus: false,
    activeOrderId: null,
    adminTab: 'orders',
    uploadCancelled: false
  };

  function buildLeanCart() {
    return state.cart.map((item) => {
      if (
        item.type === 'print' &&
        item.previewUrl &&
        (item.previewUrl.length > 180000 || item.previewUrl.startsWith('blob:'))
      ) {
        return { ...item, previewUrl: '' };
      }
      return item;
    });
  }

  function persist() {
    try {
      const leanCart = buildLeanCart();
      const userPayload = {
        cart: leanCart,
        appliedCoupon: state.appliedCoupon,
        addresses: state.addresses,
        selectedAddressId: state.selectedAddressId,
        orders: state.orders.slice(0, 40),
        bonusPoints: Math.max(0, Math.round(Number(state.bonusPoints || 0))),
        bonusHistory: (state.bonusHistory || []).slice(0, 40)
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          config: state.config,
          user: state.user,
          ...(state.user ? {} : userPayload)
        })
      );

      if (state.user?.email) {
        localStorage.setItem(userDataKey(state.user.email), JSON.stringify(userPayload));
        if (fbDb && fbAuth?.currentUser) {
          fbDb.collection('users').doc(state.user.email.toLowerCase()).set({
            email: state.user.email.toLowerCase(),
            name: state.user.name,
            picture: state.user.picture || '',
            addresses: state.addresses,
            selectedAddressId: state.selectedAddressId,
            bonusPoints: userPayload.bonusPoints,
            bonusHistory: userPayload.bonusHistory,
            updatedAtMs: Date.now()
          }, { merge: true }).catch(() => {});
        }
      }

      localStorage.setItem(ALL_ORDERS_KEY, JSON.stringify((state.allOrders || []).slice(0, 100)));
    } catch {
      // Silently ignore quota errors
    }
  }

  function applyUserBucket(bucket, carryGuestCart = null) {
    state.cart = carryGuestCart && carryGuestCart.length > 0 ? carryGuestCart : bucket?.cart || [];
    state.appliedCoupon = bucket?.appliedCoupon || '';
    state.addresses = bucket?.addresses || DEFAULT_ADDRESSES.map((a) => ({ ...a }));
    state.selectedAddressId = bucket?.selectedAddressId || state.addresses[0]?.id || 'addr-default';
    state.orders = bucket?.orders || [];
    state.bonusPoints = Number.isFinite(Number(bucket?.bonusPoints))
      ? Math.max(0, Math.round(Number(bucket.bonusPoints)))
      : 0;
    state.bonusHistory = (bucket?.bonusHistory || []).filter((h) => typeof h?.points === 'number');
    state.useBonus = false;
  }

  function signInUser(profile) {
    const email = String(profile?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      showToast('من فضلك أدخل إيميل Google صحيح');
      return false;
    }
    const guestCart = !state.user && state.cart.length > 0 ? [...state.cart] : null;
    state.user = {
      email,
      name: String(profile.name || email.split('@')[0]).trim(),
      picture: String(profile.picture || ''),
      provider: profile.provider || 'demo'
    };
    const bucket = loadJsonKey(userDataKey(email));
    applyUserBucket(bucket, bucket?.cart?.length ? null : guestCart);
    persist();
    renderAuthUI();
    renderHome();
    if (state.currentView === 'admin') renderAdmin();
    if (state.currentView === 'orders') renderOrders();
    if (state.currentView === 'cart') renderCart();
    if (state.currentView === 'payment') renderPayment();
    showToast(
      isAdminUser()
        ? `أهلاً ${state.user.name} — تم تفعيل صلاحية صاحب المركز!`
        : `تم تسجيل الدخول باسم ${state.user.name}`
    );
    return true;
  }

  function signOutUser() {
    if (fbOrdersUnsub) { try { fbOrdersUnsub(); } catch {} fbOrdersUnsub = null; }
    if (fbUserUnsub) { try { fbUserUnsub(); } catch {} fbUserUnsub = null; }
    if (fbAuth) {
      fbAuth.signOut().catch(() => {});
    }
    if (window.google?.accounts?.id?.disableAutoSelect) {
      try { window.google.accounts.id.disableAutoSelect(); } catch {}
    }
    persist();
    state.user = null;
    const guest = loadJsonKey(STORAGE_KEY) || {};
    applyUserBucket(guest);
    persist();
    renderAuthUI();
    if (state.currentView === 'admin') showView('home');
    else renderHome();
    closeSheet('sheet-auth');
    showToast('تم تسجيل الخروج بنجاح');
  }

  /* ----------------------------------------------------------
     DOM Helpers
     ---------------------------------------------------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  function fmt(num) {
    return `${Number(num || 0).toFixed(2)} ج.م.`;
  }

  function uid(prefix = 'id') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ----------------------------------------------------------
     Navigation & Sheets
     ---------------------------------------------------------- */
  function showView(name) {
    if (state.currentView !== name) {
      state.previousView = state.currentView;
    }
    state.currentView = name;
    $$('.view').forEach((v) => v.classList.toggle('is-active', v.id === `view-${name}`));
    const shell = $('#app-shell');
    if (shell) shell.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (name === 'home') renderHome();
    if (name === 'details') renderDetails();
    if (name === 'cart') renderCart();
    if (name === 'payment') renderPayment();
    if (name === 'tracking') renderTracking();
    if (name === 'orders') renderOrders();
    if (name === 'admin') renderAdmin();
  }

  function openSheet(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('is-open');
    if (id === 'sheet-address') renderAddresses();
    if (id === 'sheet-bonus') renderBonusWallet();
    if (id === 'sheet-track') renderTrackSheet();
    if (id === 'sheet-auth') renderAuthSheet();
  }

  function closeSheet(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('is-open');
  }

  /* ----------------------------------------------------------
     Pricing Engine
     ---------------------------------------------------------- */
  function getPointValueEgp() {
    const cfg = state.config;
    const blockSize = Math.max(1, Number(cfg.pointsBlockSize || 1000));
    const blockValue = Math.max(0, Number(cfg.pointsBlockValueEgp ?? 50));
    return blockValue / blockSize;
  }

  function pointsToEgp(pts) {
    return Math.round(Math.max(0, Number(pts || 0)) * getPointValueEgp() * 100) / 100;
  }

  function calcPrintItemPrice(item) {
    const cfg = state.config;
    const baseSingle = item.colorMode === 'color' ? Number(cfg.priceColor) : Number(cfg.priceBw);
    const paperExtra = item.paperQuality === 'photo' ? Number(cfg.pricePhotoExtra) : 0;
    const singleSheetRate = baseSingle + paperExtra;
    const doubleSheetRate = Number(cfg.priceDoubleSided ?? 1.0) + paperExtra;

    let rawSingleTotal = singleSheetRate * item.pages * item.copies;
    let pagesCost = rawSingleTotal;
    let doubleSavings = 0;

    if (item.sides === 'double') {
      if (item.pages === 1) {
        pagesCost = doubleSheetRate * item.copies;
        doubleSavings = 0;
      } else {
        const fullDoubleSheets = Math.floor(item.pages / 2);
        const remSingle = item.pages % 2;
        pagesCost = (fullDoubleSheets * doubleSheetRate + remSingle * singleSheetRate) * item.copies;
        doubleSavings = Math.max(0, Math.round((rawSingleTotal - pagesCost) * 100) / 100);
      }
    }

    const finishFee = Number(cfg.finishingFees?.[item.finishing] ?? 0) * item.copies;
    const total = Math.max(0, Math.round((pagesCost + finishFee) * 100) / 100);
    return {
      unit: total / Math.max(1, item.copies),
      total,
      savings: doubleSavings
    };
  }

  function calcCartTotals() {
    const cfg = state.config;
    let printSubtotal = 0;
    let stationerySubtotal = 0;
    let itemSavings = 0;

    state.cart.forEach((item) => {
      if (item.type === 'print') {
        const res = calcPrintItemPrice(item);
        printSubtotal += res.total;
        itemSavings += res.savings;
      } else {
        stationerySubtotal += Number(item.price) * Number(item.qty);
        if (item.oldPrice && item.oldPrice > item.price) {
          itemSavings += (item.oldPrice - item.price) * item.qty;
        }
      }
    });

    const subtotal = Math.round((printSubtotal + stationerySubtotal) * 100) / 100;
    let couponDiscount = 0;
    if (
      state.appliedCoupon &&
      state.appliedCoupon.toUpperCase() === cfg.couponCode.toUpperCase() &&
      printSubtotal > 0
    ) {
      couponDiscount = Math.round(printSubtotal * (Number(cfg.couponPercent || 10) / 100) * 100) / 100;
    }

    let deliveryFee = state.cart.length > 0 ? Number(cfg.deliveryFee) : 0;
    let deliverySavings = 0;
    if (subtotal >= Number(cfg.freeDeliveryThreshold) && subtotal > 0) {
      deliverySavings = deliveryFee;
      deliveryFee = 0;
    }

    const payableBeforeBonus = Math.max(0, Math.round((subtotal - couponDiscount + deliveryFee) * 100) / 100);
    const pointValue = getPointValueEgp();
    const availablePoints = Math.max(0, Math.floor(Number(state.bonusPoints || 0)));

    let pointsUsed = 0;
    let bonusUsed = 0;
    if (state.useBonus && availablePoints > 0 && pointValue > 0) {
      const maxPtsForBill = Math.floor(payableBeforeBonus / pointValue);
      pointsUsed = Math.min(availablePoints, maxPtsForBill);
      bonusUsed = Math.min(payableBeforeBonus, pointsToEgp(pointsUsed));
    }

    const totalSavings = Math.round((itemSavings + couponDiscount + deliverySavings + bonusUsed) * 100) / 100;
    const grandTotal = Math.max(0, Math.round((payableBeforeBonus - bonusUsed) * 100) / 100);

    // Points earned on net print + stationery spend (1 EGP = 1 point by default; 1000 EGP = 1000 pts = 50 EGP)
    const netSpendForBonus = Math.max(0, subtotal - couponDiscount - bonusUsed);
    const earnedPoints =
      netSpendForBonus > 0 ? Math.round(netSpendForBonus * Number(cfg.pointsPerEgp || 1)) : 0;
    const earnedBonusEgp = pointsToEgp(earnedPoints);

    return {
      printSubtotal,
      stationerySubtotal,
      subtotal,
      deliveryFee,
      couponDiscount,
      pointsUsed,
      bonusUsed,
      earnedPoints,
      earnedBonusEgp,
      totalSavings,
      grandTotal
    };
  }

  /* ----------------------------------------------------------
     HOME VIEW
     ---------------------------------------------------------- */
  function renderAuthUI() {
    const owner = isAdminUser();
    const adminBtn = $('#btn-open-admin');
    const adminFooterBtn = $('#btn-footer-admin');
    if (adminBtn) adminBtn.hidden = !owner;
    if (adminFooterBtn) adminFooterBtn.hidden = !owner;

    const chipAvatar = $('#auth-chip-avatar');
    const chipLabel = $('#auth-chip-label');
    if (!chipAvatar || !chipLabel) return;

    if (state.user) {
      const initial = escapeHtml((state.user.name || state.user.email || 'U').trim().charAt(0).toUpperCase());
      chipAvatar.innerHTML = state.user.picture
        ? `<img src="${escapeHtml(state.user.picture)}" alt="${escapeHtml(state.user.name)}" />`
        : initial;
      chipLabel.textContent = (state.user.name || state.user.email).split(' ')[0];
    } else {
      chipAvatar.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5A9.5 9.5 0 0 0 2.5 12 9.5 9.5 0 0 0 12 21.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.1-1.6H12Z"/></svg>`;
      chipLabel.textContent = 'دخول';
    }
  }

  function renderAuthSheet() {
    const container = $('#auth-sheet-content');
    if (!container) return;

    if (state.user) {
      const owner = isAdminUser();
      const initial = escapeHtml((state.user.name || state.user.email).trim().charAt(0).toUpperCase());
      container.innerHTML = `
        <div class="auth-profile-card">
          <div class="auth-profile-avatar">${
            state.user.picture
              ? `<img src="${escapeHtml(state.user.picture)}" alt="${escapeHtml(state.user.name)}" />`
              : initial
          }</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:15px;font-weight:900;color:var(--text-main);">${escapeHtml(state.user.name)}</div>
            <div style="font-size:12px;font-weight:600;color:var(--text-muted);direction:ltr;text-align:right;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(state.user.email)}</div>
            ${owner ? `<span class="owner-badge">صاحب المركز (صلاحية الإدارة)</span>` : `<span style="display:inline-block;margin-top:3px;font-size:11px;font-weight:700;color:var(--green);">حساب عميل مسجّل</span>`}
          </div>
        </div>

        <div class="panel-card" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:13px;font-weight:700;color:var(--text-secondary);">رصيد نقاطك الحالي</span>
          <strong style="font-size:14px;color:var(--brand-red);">${state.bonusPoints} نقطة (${fmt(pointsToEgp(state.bonusPoints))})</strong>
        </div>

        ${
          owner
            ? `<button id="btn-auth-go-admin" type="button" class="btn-primary is-full" style="margin-bottom:8px;">فتح لوحة إدارة المركز</button>`
            : ''
        }
        <button id="btn-auth-go-orders" type="button" class="btn-secondary" style="width:100%;margin-bottom:8px;">عرض طلباتي السابقة (${state.orders.length})</button>
        <button id="btn-auth-logout" type="button" class="btn-secondary" style="width:100%;color:#dc2626;border-color:#fecaca;background:#fef2f2;">تسجيل الخروج</button>
      `;

      $('#btn-auth-go-admin')?.addEventListener('click', () => {
        closeSheet('sheet-auth');
        showView('admin');
      });
      $('#btn-auth-go-orders')?.addEventListener('click', () => {
        closeSheet('sheet-auth');
        showView('orders');
      });
      $('#btn-auth-logout')?.addEventListener('click', signOutUser);
      return;
    }

    const clientId = String(state.config.googleClientId || '').trim();
    if (fbAuth) {
      container.innerHTML = `
        <div class="panel-card" style="display:flex;flex-direction:column;gap:12px;text-align:center;">
          <p style="margin:0;font-size:12.5px;color:var(--text-secondary);font-weight:600;line-height:1.6;">
            سجّل دخول بحساب Google الرسمي لمزامنة طلباتك ونقاطك وعناوينك على كل أجهزتك عبر <strong>Firebase</strong>.
          </p>
          <button id="btn-firebase-google-login" type="button" class="google-signin-btn">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5A9.5 9.5 0 0 0 2.5 12 9.5 9.5 0 0 0 12 21.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.1-1.6H12Z"/>
            </svg>
            <span>المتابعة بحساب Google</span>
          </button>
          <p style="margin:0;font-size:11px;color:var(--text-muted);font-weight:600;">
            لوحة الإدارة محمية من السيرفر لصالح إيميل صاحب المركز فقط.
          </p>
        </div>
      `;
      $('#btn-firebase-google-login')?.addEventListener('click', () => {
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        fbAuth.signInWithPopup(provider)
          .then(() => {
            closeSheet('sheet-auth');
          })
          .catch((err) => {
            if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
              fbAuth.signInWithRedirect(provider);
            } else if (err && err.code !== 'auth/popup-closed-by-user') {
              showToast('تعذر تسجيل الدخول: ' + (err.message || err.code));
            }
          });
      });
      return;
    }

    container.innerHTML = `
      <div class="panel-card" style="display:flex;flex-direction:column;gap:10px;">
        <div id="gis-btn-wrap" class="google-btn-wrap" ${clientId ? '' : 'hidden'}></div>

        <div id="google-setup-note" style="font-size:11.8px;line-height:1.6;color:var(--text-secondary);background:var(--sky-tint);padding:10px 12px;border-radius:12px;border:1px solid #cce7f7;" ${clientId ? 'hidden' : ''}>
          <strong>وضع تجريبي (قبل ربط Firebase):</strong>
          لتفعيل تسجيل الدخول الرسمي بـ Google ومزامنة الأسعار والطلبات أونلاين، أضف إعدادات Firebase في ملف <strong>firebase-config.js</strong> (راجع <strong>FIREBASE_SETUP.md</strong>). وحتى ذلك الحين يمكنك التجربة فوراً:
        </div>

        <form id="form-google-demo" style="display:flex;flex-direction:column;gap:9px;">
          <div class="field-group">
            <label class="field-label" for="input-auth-email">البريد الإلكتروني (Google / Gmail)</label>
            <input id="input-auth-email" type="email" class="text-input" style="direction:ltr;" placeholder="name@gmail.com" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="input-auth-name">الاسم (اختياري)</label>
            <input id="input-auth-name" type="text" class="text-input" placeholder="مثال: سارة أحمد" />
          </div>
          <button type="submit" class="google-signin-btn">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5A9.5 9.5 0 0 0 2.5 12 9.5 9.5 0 0 0 12 21.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.1-1.6H12Z"/>
            </svg>
            <span>المتابعة بحساب Google</span>
          </button>
        </form>

        <p style="margin:2px 0 0;font-size:11px;color:var(--text-muted);text-align:center;font-weight:600;">
          لوحة إدارة المركز تظهر فقط عند الدخول بإيميل صاحب المركز المعتمد.
        </p>
      </div>
    `;

    $('#form-google-demo')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#input-auth-email').value.trim();
      const name = $('#input-auth-name').value.trim();
      if (signInUser({ email, name, provider: 'demo' })) {
        closeSheet('sheet-auth');
      }
    });

    if (clientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (resp) => {
            const payload = decodeJwtPayload(resp?.credential);
            if (payload?.email) {
              signInUser({
                email: payload.email,
                name: payload.name || payload.given_name || payload.email.split('@')[0],
                picture: payload.picture || '',
                provider: 'google'
              });
              closeSheet('sheet-auth');
            } else {
              showToast('تعذّر قراءة بيانات حساب Google');
            }
          }
        });
        const target = $('#gis-btn-wrap');
        if (target) {
          target.innerHTML = '';
          window.google.accounts.id.renderButton(target, {
            theme: 'outline',
            size: 'large',
            width: 320,
            text: 'continue_with',
            locale: 'ar'
          });
        }
      } catch {
        // Fallback form remains visible
      }
    }
  }

  function renderHome() {
    const cfg = state.config;
    const pts = Math.max(0, Math.round(Number(state.bonusPoints || 0)));
    const blockSize = Math.max(1, Number(cfg.pointsBlockSize || 1000));
    const blockVal = Number(cfg.pointsBlockValueEgp ?? 50);

    const heroName = $('#hero-brand-name');
    if (heroName) heroName.textContent = cfg.fullName;
    $('#hero-eta-text').textContent = cfg.etaText;
    $('#trust-heading-text').textContent = `التزام ${cfg.brandName} للطباعة`;
    $('#footer-brand-line').textContent = cfg.fullName;
    $('#home-docs-price').textContent = `ابتداءً من ${cfg.priceBw.toFixed(2)} ج.م./صفحة • وجهين ${Number(cfg.priceDoubleSided ?? 1).toFixed(2)} ج.م.`;
    $('#home-bonus-sub').textContent = `كل ${blockSize} ج.م. = ${blockSize} نقطة • الـ ${blockSize} نقطة بـ ${blockVal} ج.م.`;
    $('#home-bonus-balance').textContent = `${pts} نقطة`;

    // Home Address Bar
    const addr = getSelectedAddress();
    const homeAddrEl = $('#home-address-label');
    if (homeAddrEl) {
      homeAddrEl.textContent = addr
        ? `التوصيل إلى: ${addr.label} - ${addr.street}`
        : 'اختر عنوان التوصيل';
    }

    // Home Track Order Card
    const latestOrder = state.orders[0];
    const trackTitle = $('#home-track-title');
    const trackSub = $('#home-track-sub');
    const trackCta = $('#home-track-cta');
    if (trackTitle && trackSub && trackCta) {
      if (latestOrder) {
        const st = STATUS_META[latestOrder.statusIndex] || STATUS_META[0];
        trackTitle.textContent = `تتبع طلبك: ${latestOrder.code}`;
        trackSub.textContent = st.label;
        trackCta.textContent = 'تتبع الآن';
      } else {
        trackTitle.textContent = 'تتبع طلبك';
        trackSub.textContent = 'تابع حالة التوصيل أو ابحث برقم الطلب';
        trackCta.textContent = 'بحث برقم';
      }
    }

    // Customer service call button
    const callBtn = $('#btn-footer-call');
    const callLbl = $('#footer-call-label');
    const cPhone = String(cfg.centerPhone || '01061080300').trim();
    if (callBtn && callLbl) {
      callBtn.href = `tel:${cPhone.replace(/[^\d+]/g, '')}`;
      callLbl.textContent = cPhone;
    }

    renderAuthUI();

    // Orders count dot
    const activeCount = state.orders.length;
    const dot = $('#orders-count-dot');
    dot.textContent = String(activeCount);
    dot.hidden = activeCount === 0;

    // Floating cart bar
    const floatBar = $('#floating-cart-bar');
    if (state.cart.length > 0) {
      const totals = calcCartTotals();
      $('#floating-cart-count-badge').textContent = String(state.cart.length);
      $('#floating-cart-total').textContent = fmt(totals.grandTotal);
      floatBar.classList.add('is-visible');
    } else {
      floatBar.classList.remove('is-visible');
    }

    renderFaq($('#input-faq-search')?.value || '');
  }

  function renderBonusWallet() {
    const cfg = state.config;
    const pts = Math.max(0, Math.round(Number(state.bonusPoints || 0)));
    const cashEq = pointsToEgp(pts);
    const blockSize = Math.max(1, Number(cfg.pointsBlockSize || 1000));
    const blockVal = Number(cfg.pointsBlockValueEgp ?? 50);
    const progressPts = pts % blockSize;
    const remainingPts = blockSize - progressPts;
    const progressPct = Math.min(100, Math.round((progressPts / blockSize) * 100));
    const unlockedBlocks = Math.floor(pts / blockSize);
    const totalEarnedPts = (state.bonusHistory || [])
      .filter((h) => h.points > 0)
      .reduce((sum, h) => sum + Number(h.points), 0);

    const historyHtml =
      (state.bonusHistory || []).length === 0
        ? `<div style="text-align:center; padding:12px 0; font-size:12.5px; color:var(--text-muted); font-weight:700;">لسه مفيش حركات نقاط — اطلب أول مستند واجمع نقاطك!</div>`
        : state.bonusHistory
            .map(
              (h) => `
          <div class="bonus-log-row">
            <div style="min-width:0;">
              <div style="font-weight:800; color:var(--text-main);">${escapeHtml(h.title)}</div>
              <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(h.date)}</div>
            </div>
            <span class="bonus-log-val ${h.points >= 0 ? 'is-plus' : 'is-minus'}">${
                h.points >= 0 ? '+' : ''
              }${h.points} نقطة</span>
          </div>`
            )
            .join('');

    $('#bonus-wallet-content').innerHTML = `
      <div class="bonus-wallet-hero">
        <div class="bonus-wallet-label">رصيد نقاطك المتاح</div>
        <div class="bonus-wallet-amount">${pts} نقطة</div>
        <div class="bonus-wallet-meta">تساوي ${fmt(cashEq)} • إجمالي ما جمعته: ${totalEarnedPts} نقطة</div>
      </div>

      <div class="panel-card" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <h3 class="panel-title" style="font-size:14px;">مكافأة الـ ${blockSize} نقطة (${blockVal} ج.م.)</h3>
          <span style="font-size:12px;font-weight:800;color:var(--primary);">${progressPct}%</span>
        </div>
        <p style="margin:5px 0 0; font-size:12px; color:var(--text-secondary); font-weight:600;">
          ${
            unlockedBlocks > 0
              ? `مبروك! معاك <strong>${unlockedBlocks}</strong> مكافأة جاهزة (${fmt(unlockedBlocks * blockVal)}) • وباقي <strong>${remainingPts}</strong> نقطة للمكافأة التالية.`
              : `باقي لك <strong>${remainingPts}</strong> نقطة وتوصل لـ <strong>${blockVal} ج.م.</strong> خصم!`
          }
        </p>
        <div class="points-progress-track">
          <div class="points-progress-fill" style="width:${progressPct}%;"></div>
        </div>
      </div>

      <div class="panel-card" style="margin-bottom:12px;">
        <h3 class="panel-title" style="font-size:14px; margin-bottom:6px;">سجل النقاط</h3>
        ${historyHtml}
      </div>

      <div class="panel-card" style="font-size:12px; color:var(--text-secondary); line-height:1.7; font-weight:600;">
        <strong style="color:var(--text-main); display:block; margin-bottom:4px;">إزاي نظام النقاط شغال؟</strong>
        <div>• كل <strong>1 ج.م.</strong> بتنفقه في الطباعة والأدوات المكتبية = <strong>${cfg.pointsPerEgp} نقطة</strong> (الـ <strong>${blockSize} ج.م.</strong> = <strong>${blockSize * cfg.pointsPerEgp} نقطة</strong>).</div>
        <div>• كل <strong>${blockSize} نقطة</strong> = <strong>${blockVal} ج.م.</strong> (قيمة النقطة الواحدة <strong>${getPointValueEgp().toFixed(2)} ج.م.</strong>).</div>
        <div>• تقدر تفعل خصم نقاطك مباشرة في صفحة الدفع.</div>
      </div>
    `;
  }

  function renderFaq(query = '') {
    const list = $('#faq-list');
    const q = query.trim().toLowerCase();
    const filtered = q
      ? FAQ_ITEMS.filter((item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q))
      : FAQ_ITEMS;

    if (filtered.length === 0) {
      list.innerHTML = `<div style="padding:18px; text-align:center; font-size:13px; color:var(--text-muted); font-weight:700;">لا توجد نتائج مطابقة للبحث.</div>`;
      return;
    }

    list.innerHTML = filtered
      .map(
        (item, idx) => `
      <div class="faq-item ${idx === 0 && q ? 'is-open' : ''}">
        <button class="faq-question" type="button" aria-expanded="${idx === 0 && q ? 'true' : 'false'}">
          <span>${escapeHtml(item.q)}</span>
          <svg class="faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </button>
        <div class="faq-answer" style="${idx === 0 && q ? 'max-height:220px;' : ''}">
          <div class="faq-answer-inner">${escapeHtml(item.a)}</div>
        </div>
      </div>`
      )
      .join('');

    list.querySelectorAll('.faq-question').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const ans = item.querySelector('.faq-answer');
        const isOpen = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
        ans.style.maxHeight = isOpen ? `${ans.scrollHeight}px` : '0px';
      });
    });
  }

  /* ----------------------------------------------------------
     FILE READING & AUTOMATIC PAGE COUNT DETECTION
     Supports: PDF (exact via pdf.js + Page 1 preview + regex fallback),
     DOCX, PPTX, XLSX, ODT, ODP, ODS (via JSZip), TXT/CSV, and Images.
     ---------------------------------------------------------- */
  const PDFJS_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const PDFJS_LIB_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const JSZIP_LIB_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';

  function waitForGlobal(prop, fallbackUrl, timeoutMs = 4500) {
    return new Promise((resolve) => {
      if (window[prop]) {
        resolve(window[prop]);
        return;
      }
      // Inject fallback script only if not already present in DOM
      if (fallbackUrl && !document.querySelector(`script[src="${fallbackUrl}"]`)) {
        const s = document.createElement('script');
        s.src = fallbackUrl;
        s.async = true;
        document.head.appendChild(s);
      }
      const start = Date.now();
      const timer = setInterval(() => {
        if (window[prop]) {
          clearInterval(timer);
          resolve(window[prop]);
        } else if (Date.now() - start >= timeoutMs) {
          clearInterval(timer);
          resolve(null);
        }
      }, 60);
    });
  }

  function estimatePdfPagesRegex(arrayBuffer) {
    try {
      const bytes = new Uint8Array(arrayBuffer);
      const maxScan = Math.min(bytes.length, 4000000);
      let text = '';
      const chunk = 16384;
      for (let i = 0; i < maxScan; i += chunk) {
        text += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + chunk, maxScan)));
      }
      // Prefer /Type /Pages ... /Count N (supports up to 6-digit textbooks)
      const pageTreeCounts = [...text.matchAll(/\/Type\s*\/Pages\b[\s\S]{0,220}?\/Count\s+(\d{1,6})/g)]
        .map((m) => parseInt(m[1], 10))
        .filter((n) => n > 0 && n <= 10000);
      if (pageTreeCounts.length > 0) return Math.max(...pageTreeCounts);

      const counts = [...text.matchAll(/\/Count\s+(\d{1,6})/g)]
        .map((m) => parseInt(m[1], 10))
        .filter((n) => n > 0 && n <= 10000);
      if (counts.length > 0) return Math.max(...counts);

      const pages = text.match(/\/Type\s*\/Page\b(?!s)/g);
      if (pages && pages.length > 0) return pages.length;
    } catch {
      // Ignore parse failures
    }
    return 0;
  }

  async function detectPdfInfo(file) {
    let tempUrl = '';
    let pdfDoc = null;
    try {
      const pdfjsLib = await waitForGlobal('pdfjsLib', PDFJS_LIB_URL, 5000);
      if (pdfjsLib && typeof pdfjsLib.getDocument === 'function') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
        let source;
        if (file.size > 8 * 1024 * 1024) {
          tempUrl = URL.createObjectURL(file);
          source = { url: tempUrl };
        } else {
          const buf = await file.arrayBuffer();
          source = { data: new Uint8Array(buf) };
        }
        const loadingTask = pdfjsLib.getDocument({
          ...source,
          disableAutoFetch: file.size > 8 * 1024 * 1024,
          disableStream: false
        });
        pdfDoc = await loadingTask.promise;
        const numPages = Math.max(1, Number(pdfDoc.numPages) || 1);

        // Render compact Page 1 preview thumbnail (skip for extremely huge files to protect mobile RAM)
        let previewUrl = '';
        if (file.size <= 40 * 1024 * 1024) {
          try {
            const page1 = await pdfDoc.getPage(1);
            const baseVp = page1.getViewport({ scale: 1 });
            const scale = Math.min(1.1, 360 / Math.max(1, baseVp.width));
            const vp = page1.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(vp.width));
            canvas.height = Math.max(1, Math.round(vp.height));
            const ctx = canvas.getContext('2d', { alpha: false });
            if (ctx) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              await page1.render({ canvasContext: ctx, viewport: vp }).promise;
              previewUrl = canvas.toDataURL('image/jpeg', 0.78);
            }
          } catch {
            previewUrl = '';
          }
        }
        return { pages: numPages, previewUrl, pageSource: 'auto' };
      }
    } catch (err) {
      if (err && (err.name === 'PasswordException' || String(err.message || '').toLowerCase().includes('password'))) {
        return { pages: 1, previewUrl: '', pageSource: 'password' };
      }
      // Fall through to regex parser
    } finally {
      if (pdfDoc) {
        try { await pdfDoc.destroy(); } catch {}
      }
      if (tempUrl) {
        try { URL.revokeObjectURL(tempUrl); } catch {}
      }
    }

    // Offline / fallback regex scan (head + tail for huge PDFs)
    try {
      let count = 0;
      if (file.size > 8 * 1024 * 1024) {
        const [head, tail] = await Promise.all([
          file.slice(0, 4 * 1024 * 1024).arrayBuffer(),
          file.slice(Math.max(0, file.size - 2 * 1024 * 1024)).arrayBuffer()
        ]);
        count = Math.max(estimatePdfPagesRegex(head), estimatePdfPagesRegex(tail));
      } else {
        count = estimatePdfPagesRegex(await file.arrayBuffer());
      }
      if (count > 0) return { pages: count, previewUrl: '', pageSource: 'estimated' };
    } catch {
      // Ignore
    }
    return { pages: 1, previewUrl: '', pageSource: 'manual' };
  }

  async function detectOfficeZipPages(file, ext) {
    // Skip unzipping extremely huge office archives (> 25 MB) to keep mobile browsers responsive
    if (file.size > 25 * 1024 * 1024) {
      return { pages: 1, pageSource: 'manual' };
    }
    try {
      const JSZip = await waitForGlobal('JSZip', JSZIP_LIB_URL, 4500);
      if (!JSZip) return { pages: 1, pageSource: 'manual' };
      const buf = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(buf);

      if (ext === 'pptx') {
        const slideFiles = Object.keys(zip.files).filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k));
        if (slideFiles.length > 0) return { pages: slideFiles.length, pageSource: 'auto' };
        const appXml = await zip.file('docProps/app.xml')?.async('string');
        const m = appXml && appXml.match(/<Slides>(\d+)<\/Slides>/i);
        if (m && parseInt(m[1], 10) > 0) return { pages: parseInt(m[1], 10), pageSource: 'auto' };
      }

      if (ext === 'docx') {
        const appXml = await zip.file('docProps/app.xml')?.async('string');
        const m = appXml && appXml.match(/<Pages>(\d+)<\/Pages>/i);
        if (m && parseInt(m[1], 10) > 0) return { pages: parseInt(m[1], 10), pageSource: 'auto' };

        const docXml = await zip.file('word/document.xml')?.async('string');
        if (docXml) {
          const breaks =
            (docXml.match(/<w:lastRenderedPageBreak\b/g) || []).length +
            (docXml.match(/<w:br[^>]*w:type="page"/g) || []).length;
          if (breaks > 0) return { pages: breaks + 1, pageSource: 'estimated' };

          // Fallback word-count estimate (~280 words per A4 page)
          const plain = docXml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const words = plain ? plain.split(' ').length : 0;
          if (words > 0) return { pages: Math.max(1, Math.ceil(words / 280)), pageSource: 'estimated' };
        }
      }

      if (ext === 'xlsx') {
        const sheets = Object.keys(zip.files).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k));
        if (sheets.length > 0) return { pages: sheets.length, pageSource: 'estimated' };
      }

      if (ext === 'odt' || ext === 'odp' || ext === 'ods') {
        const metaXml = await zip.file('meta.xml')?.async('string');
        const m = metaXml && metaXml.match(/meta:page-count="(\d+)"/i);
        if (m && parseInt(m[1], 10) > 0) return { pages: parseInt(m[1], 10), pageSource: 'auto' };

        const contentXml = await zip.file('content.xml')?.async('string');
        if (contentXml && ext === 'odp') {
          const slides = (contentXml.match(/<draw:page\b/g) || []).length;
          if (slides > 0) return { pages: slides, pageSource: 'auto' };
        }
        if (contentXml && ext === 'ods') {
          const tables = (contentXml.match(/<table:table\b/g) || []).length;
          if (tables > 0) return { pages: tables, pageSource: 'estimated' };
        }
      }
    } catch {
      // Ignore corrupt/unreadable archives
    }
    return { pages: 1, pageSource: 'manual' };
  }

  async function detectTextPages(file) {
    try {
      const slice = file.size > 4 * 1024 * 1024 ? file.slice(0, 4 * 1024 * 1024) : file;
      const text = await slice.text();
      if (!text.trim()) return { pages: 1, pageSource: 'estimated' };
      const lines = text.split(/\r?\n/);
      let wrappedLines = 0;
      for (const ln of lines) {
        wrappedLines += Math.max(1, Math.ceil(ln.length / 75));
      }
      const scale = file.size > 4 * 1024 * 1024 ? file.size / (4 * 1024 * 1024) : 1;
      return { pages: Math.max(1, Math.ceil((wrappedLines * scale) / 42)), pageSource: 'estimated' };
    } catch {
      return { pages: 1, pageSource: 'manual' };
    }
  }

  const IMAGE_EXTS = ['jpg', 'jpeg', 'jfif', 'pjpeg', 'pjp', 'png', 'webp', 'heic', 'heif', 'bmp', 'gif', 'tif', 'tiff', 'avif', 'svg', 'ico', 'dng', 'raw'];

  function getFileExt(name) {
    const parts = String(name || '').split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  }

  function isImageFile(name, mime) {
    const m = String(mime || '').toLowerCase();
    return m.startsWith('image/') || IMAGE_EXTS.includes(getFileExt(name));
  }

  function makeDraftFromFile({ name, mime, size, previewUrl, pages, pageSource }) {
    const ext = getFileExt(name);
    const isImage = isImageFile(name, mime);
    return {
      id: uid('file'),
      name,
      ext: ext || (isImage ? 'jpg' : 'pdf'),
      isImage,
      size,
      previewUrl: previewUrl || '',
      service: 'docs',
      pages: Math.max(1, Math.min(10000, Number(pages) || 1)),
      pageSource: pageSource || (isImage ? 'image' : 'auto'),
      copies: 1,
      colorMode: isImage ? 'color' : 'bw',
      sides: 'single',
      orientation: 'portrait',
      paperQuality: isImage ? 'photo' : 'standard',
      finishing: 'none',
      note: ''
    };
  }

  function getPageSourceMeta(source) {
    switch (source) {
      case 'auto':
        return { text: 'تم الحساب تلقائياً ✓', cls: 'is-auto' };
      case 'image':
        return { text: 'صورة = صفحة واحدة ✓', cls: 'is-auto' };
      case 'estimated':
        return { text: 'تقدير تلقائي — راجع العدد', cls: 'is-estimated' };
      case 'password':
        return { text: 'ملف محمي بكلمة سر — أدخل العدد', cls: 'is-manual' };
      case 'manual_edited':
        return { text: 'تم تعديل العدد يدوياً', cls: 'is-manual' };
      case 'manual':
      default:
        return { text: 'أدخل عدد الصفحات يدوياً', cls: 'is-manual' };
    }
  }

  function readFileToDraft(file) {
    return new Promise((resolve) => {
      const ext = getFileExt(file.name);
      const isImage = isImageFile(file.name, file.type);
      const isPdf = String(file.type || '').toLowerCase() === 'application/pdf' || ext === 'pdf';
      const isOfficeZip = ['docx', 'pptx', 'xlsx', 'odt', 'odp', 'ods'].includes(ext);
      const isPlainText = ['txt', 'csv'].includes(ext) || String(file.type || '').toLowerCase().startsWith('text/');

      if (isImage) {
        if (file.size > 4 * 1024 * 1024) {
          resolve(
            makeDraftFromFile({
              name: file.name,
              mime: file.type,
              size: file.size,
              previewUrl: URL.createObjectURL(file),
              pages: 1,
              pageSource: 'image'
            })
          );
          return;
        }
        const reader = new FileReader();
        reader.onerror = () =>
          resolve(makeDraftFromFile({ name: file.name, mime: file.type, size: file.size, pages: 1, pageSource: 'image' }));
        reader.onload = () =>
          resolve(
            makeDraftFromFile({
              name: file.name,
              mime: file.type,
              size: file.size,
              previewUrl: String(reader.result || ''),
              pages: 1,
              pageSource: 'image'
            })
          );
        reader.readAsDataURL(file);
        return;
      }

      if (isPdf) {
        detectPdfInfo(file)
          .catch(() => ({ pages: 1, previewUrl: '', pageSource: 'manual' }))
          .then(({ pages, previewUrl, pageSource }) =>
            resolve(
              makeDraftFromFile({
                name: file.name,
                mime: file.type || 'application/pdf',
                size: file.size,
                previewUrl,
                pages,
                pageSource
              })
            )
          );
        return;
      }

      if (isOfficeZip) {
        detectOfficeZipPages(file, ext)
          .catch(() => ({ pages: 1, pageSource: 'manual' }))
          .then(({ pages, pageSource }) =>
            resolve(
              makeDraftFromFile({
                name: file.name,
                mime: file.type || 'application/octet-stream',
                size: file.size,
                previewUrl: '',
                pages,
                pageSource
              })
            )
          );
        return;
      }

      if (isPlainText) {
        detectTextPages(file)
          .catch(() => ({ pages: 1, pageSource: 'manual' }))
          .then(({ pages, pageSource }) =>
            resolve(
              makeDraftFromFile({
                name: file.name,
                mime: file.type || 'text/plain',
                size: file.size,
                previewUrl: '',
                pages,
                pageSource
              })
            )
          );
        return;
      }

      // Legacy binary formats (.doc, .ppt, .xls, .rtf) cannot be reliably counted client-side
      resolve(
        makeDraftFromFile({
          name: file.name,
          mime: file.type || 'application/octet-stream',
          size: file.size,
          previewUrl: '',
          pages: 1,
          pageSource: 'manual'
        })
      );
    });
  }

  async function handleFilesSelected(fileList, append = false) {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const batch = incoming;
    closeSheet('sheet-upload');
    state.uploadCancelled = false;
    state.editingCartItemId = null;
    showView('uploading');

    const percentText = $('#upload-percent-text');
    const fillBar = $('#upload-fill-bar');
    const caption = $('#upload-file-caption');

    percentText.textContent = '0% تمت الإضافة';
    fillBar.style.width = '0%';
    caption.textContent = `جاري قراءة عدد صفحات ${batch[0].name}...`;

    let doneCount = 0;
    const totalCount = batch.length;
    const parsed = [];
    // Process files cleanly while updating progress & detected page count
    for (const file of batch) {
      if (state.uploadCancelled) return;
      caption.textContent = `جاري تحليل وحساب صفحات: ${file.name}...`;
      const draft = await readFileToDraft(file);
      if (state.uploadCancelled) return;
      if (draft) parsed.push(draft);
      doneCount += 1;
      const pct = Math.min(95, Math.round((doneCount / totalCount) * 95));
      percentText.textContent = `${pct}% • ${doneCount} من ${totalCount}`;
      fillBar.style.width = `${pct}%`;
    }

    if (state.uploadCancelled) return;
    if (parsed.length === 0) {
      showView(append && state.draftFiles.length > 0 ? 'details' : 'home');
      return;
    }

    const totalDetectedPages = parsed.reduce((sum, f) => sum + (f.pages || 1), 0);
    percentText.textContent = '100% تمت الإضافة';
    fillBar.style.width = '100%';
    caption.textContent =
      parsed.length === 1
        ? `تم تحديد ${totalDetectedPages} صفحة تلقائياً`
        : `تم إضافة ${parsed.length} ملفات بإجمالي ${totalDetectedPages} صفحة`;
    await new Promise((r) => setTimeout(r, 420));

    if (append) {
      state.draftFiles.push(...parsed);
      state.activeDraftIndex = state.draftFiles.length - 1;
    } else {
      state.draftFiles = parsed;
      state.activeDraftIndex = 0;
    }
    showView('details');

    if (parsed.some((f) => f.pageSource === 'manual' || f.pageSource === 'password')) {
      showToast('بعض الملفات تحتاج إدخال عدد الصفحات يدوياً');
    } else {
      showToast(`تم تحديد عدد الصفحات تلقائياً (${totalDetectedPages} صفحة)`);
    }
  }

  async function addDemoFile() {
    closeSheet('sheet-upload');
    state.uploadCancelled = false;
    state.editingCartItemId = null;
    showView('uploading');

    const percentText = $('#upload-percent-text');
    const fillBar = $('#upload-fill-bar');
    const caption = $('#upload-file-caption');

    caption.textContent = 'ملخص-محاضرة-أسامة.pdf';

    for (let p = 0; p <= 100; p += 20) {
      if (state.uploadCancelled) return;
      percentText.textContent = `${p}% تمت الإضافة`;
      fillBar.style.width = `${p}%`;
      await new Promise((r) => setTimeout(r, 110));
    }

    const demoDraft = makeDraftFromFile({
      name: 'مستند-تجريبي-A4.pdf',
      mime: 'application/pdf',
      size: 540000,
      previewUrl: '',
      pages: 3,
      pageSource: 'auto'
    });
    demoDraft.service = 'docs';
    state.draftFiles = [demoDraft];
    state.activeDraftIndex = 0;
    showView('details');
  }

  /* ----------------------------------------------------------
     VIEW 3: PRINT DETAILS / CONFIGURATION
     ---------------------------------------------------------- */
  function renderDetails() {
    const draft = state.draftFiles[state.activeDraftIndex];
    if (!draft) {
      showView('home');
      return;
    }

    const cfg = state.config;

    $('#details-header-title').textContent = 'تفاصيل الطباعة';
    $('#btn-details-add-more').style.display = state.editingCartItemId ? 'none' : 'inline-flex';
    $('#doc-pages-adjust-row').style.display = 'flex';
    $('#docs-options-block').style.display = 'flex';
    $('#copies-label').textContent = 'عدد النسخ';
    $('#btn-add-to-cart').textContent = state.editingCartItemId ? 'حفظ التعديلات' : 'أضف للسلة';

    // Price Labels
    $('#price-lbl-bw').textContent = `${cfg.priceBw.toFixed(2)} ج.م./صفحة`;
    $('#price-lbl-color').textContent = `${cfg.priceColor.toFixed(2)} ج.م./صفحة`;
    const dblLbl = $('#price-lbl-double');
    if (dblLbl) dblLbl.textContent = `${Number(cfg.priceDoubleSided ?? 1).toFixed(2)} ج.م.`;
    $('#price-lbl-photo').textContent = `+${cfg.pricePhotoExtra.toFixed(2)} ج.م./صفحة`;

    // Finishing chips labels
    const finLabels = {
      none: 'بدون',
      staple: `تدبيس (+${cfg.finishingFees.staple} ج.م.)`,
      spiral: `سلك حلزوني (+${cfg.finishingFees.spiral} ج.م.)`,
      folder: `ملف بلاستيك (+${cfg.finishingFees.folder} ج.م.)`
    };
    $$('#finishing-chips .choice-chip').forEach((chip) => {
      const val = chip.dataset.val;
      chip.textContent = finLabels[val];
      chip.classList.toggle('is-selected', draft.finishing === val);
    });

    // Preview Card
    const card = $('#preview-card');
    card.classList.toggle('is-landscape', draft.orientation === 'landscape');

    const media = $('#preview-media-area');
    media.classList.toggle('is-bw', draft.colorMode === 'bw');

    const makeAttachedFallbackHtml = (label = 'مرفق جاهز للطباعة') => `
      <div class="mock-doc-sheet">
        <div class="mock-doc-header">
          <span class="mock-doc-ext ${['doc', 'docx'].includes(draft.ext) ? 'is-docx' : ''}">${escapeHtml((draft.ext || 'FILE').toUpperCase())}</span>
          <span style="font-size:10px;font-weight:800;color:var(--green);">تم الإرفاق ✓</span>
        </div>
        <p class="mock-doc-name" style="font-size:11.5px;margin:8px 0 4px;">${escapeHtml(draft.name)}</p>
        <p style="margin:0;font-size:10px;font-weight:700;color:var(--text-muted);text-align:center;">${escapeHtml(label)}</p>
      </div>`;

    if (draft.previewUrl) {
      media.innerHTML = `<img src="${escapeHtml(draft.previewUrl)}" alt="${escapeHtml(draft.name)}" class="preview-uploaded-img" />`;
      const imgEl = media.querySelector('img');
      if (imgEl) {
        imgEl.addEventListener(
          'error',
          () => {
            media.innerHTML = makeAttachedFallbackHtml('تم إرفاق الصورة وجاهزة للطباعة');
          },
          { once: true }
        );
      }
      $('#preview-pill-caption').textContent = `${draft.name} • الصفحة 1 من ${draft.pages}`;
    } else {
      const isDocx = ['doc', 'docx'].includes(draft.ext);
      media.innerHTML = `
        <div class="mock-doc-sheet">
          <div class="mock-doc-header">
            <span class="mock-doc-ext ${isDocx ? 'is-docx' : ''}">${escapeHtml((draft.ext || 'FILE').toUpperCase())}</span>
            <span style="font-size:10px;font-weight:800;color:var(--text-muted);">${draft.pages} صفحة</span>
          </div>
          <div class="mock-doc-lines">
            <div class="mock-bar is-dark" style="width:76%;"></div>
            <div class="mock-bar is-accent"></div>
            <div class="mock-bar" style="width:94%;"></div>
            <div class="mock-bar" style="width:82%;"></div>
            <div class="mock-bar" style="width:90%;"></div>
            <div class="mock-bar" style="width:65%;"></div>
          </div>
          <p class="mock-doc-name">${escapeHtml(draft.name)}</p>
        </div>`;
      $('#preview-pill-caption').textContent = `${draft.name} • الصفحة 1 من ${draft.pages}`;
    }

    // Carousel controls
    const hasMany = state.draftFiles.length > 1;
    $('#btn-prev-file').style.visibility = hasMany ? 'visible' : 'hidden';
    $('#btn-next-file').style.visibility = hasMany ? 'visible' : 'hidden';
    $('#btn-prev-file').disabled = state.activeDraftIndex <= 0;
    $('#btn-next-file').disabled = state.activeDraftIndex >= state.draftFiles.length - 1;
    if (!hasMany) {
      $('#preview-dots').innerHTML = '';
    } else if (state.draftFiles.length > 8) {
      $('#preview-dots').innerHTML = `<span style="font-size:12px;font-weight:800;color:var(--text-secondary);background:#fff;padding:3px 12px;border-radius:99px;border:1px solid var(--border);">ملف ${state.activeDraftIndex + 1} من ${state.draftFiles.length}</span>`;
    } else {
      $('#preview-dots').innerHTML = state.draftFiles
        .map(
          (_, idx) =>
            `<button type="button" class="preview-dot ${idx === state.activeDraftIndex ? 'is-active' : ''}" data-slide="${idx}" aria-label="ملف ${idx + 1}"></button>`
        )
        .join('');
      $$('#preview-dots .preview-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          state.activeDraftIndex = Number(dot.dataset.slide);
          renderDetails();
        });
      });
    }

    // Copies & pages
    $('#copies-val').textContent = String(draft.copies);
    $('#input-doc-pages').value = String(draft.pages);
    $('#copies-sublabel').textContent = `صفحة ${draft.pages} × ${draft.copies}`;
    const pageBadge = $('#doc-pages-source');
    if (pageBadge) {
      const meta = getPageSourceMeta(draft.pageSource || (draft.isImage ? 'image' : 'auto'));
      pageBadge.className = `page-source-badge ${meta.cls}`;
      pageBadge.textContent = meta.text;
    }
    $('#input-print-note').value = draft.note || '';

    // Highlight selected option cards
    $$('#view-details [data-opt]').forEach((btn) => {
      const opt = btn.dataset.opt;
      if (opt === 'finishing') return;
      const val = btn.dataset.val;
      btn.classList.toggle('is-selected', String(draft[opt]) === String(val));
    });

    // Total across all draft files
    const totals = state.draftFiles.reduce(
      (acc, f) => {
        const res = calcPrintItemPrice(f);
        acc.price += res.total;
        acc.pages += f.pages * f.copies;
        return acc;
      },
      { price: 0, pages: 0 }
    );

    $('#details-total-price').textContent = fmt(totals.price);
    const countLabel =
      state.draftFiles.length === 1
        ? `1 مستند، ${totals.pages} صفحة`
        : `${state.draftFiles.length} ملفات، ${totals.pages} صفحة`;
    $('#details-total-sub').textContent = countLabel;
  }

  function commitDraftToCart() {
    if (state.draftFiles.length === 0) return;

    if (state.editingCartItemId) {
      const idx = state.cart.findIndex((i) => i.id === state.editingCartItemId);
      if (idx !== -1) {
        state.cart[idx] = { ...state.draftFiles[0], type: 'print', id: state.editingCartItemId };
      }
      state.editingCartItemId = null;
      showToast('تم حفظ تعديلات الطباعة');
    } else {
      state.draftFiles.forEach((f) => {
        state.cart.push({ ...f, type: 'print', id: uid('print') });
      });
      showToast(
        state.draftFiles.length === 1
          ? 'تمت إضافة الملف للسلة'
          : `تمت إضافة ${state.draftFiles.length} ملفات للسلة`
      );
    }

    state.draftFiles = [];
    persist();
    showView('cart');
  }

  /* ----------------------------------------------------------
     VIEW 4: CART & UPSELL
     ---------------------------------------------------------- */
  function describePrintOptions(item) {
    const parts = [
      item.colorMode === 'color' ? 'ملوّن' : 'أبيض وأسود',
      item.sides === 'double' ? 'وجهين' : 'وجه واحد',
      item.orientation === 'landscape' ? 'أفقي' : 'عمودي',
      item.paperQuality === 'photo' ? 'ورق صور' : 'قياسي'
    ];
    if (item.finishing && item.finishing !== 'none') parts.push(FINISHING_LABELS[item.finishing]);
    return parts.join('، ');
  }

  function renderCart() {
    const cfg = state.config;
    $('#cart-eta-label').textContent = cfg.etaText;
    $('#cart-delivery-notice').textContent = cfg.deliveryNotice;

    const totals = calcCartTotals();
    const banner = $('#cart-savings-banner');
    if (totals.totalSavings >= 0.05) {
      banner.hidden = false;
      $('#cart-savings-val').textContent = `${totals.totalSavings.toFixed(totals.totalSavings % 1 === 0 ? 0 : 2)} ج.م.`;
    } else {
      banner.hidden = true;
    }

    const earnBanner = $('#cart-bonus-earn-banner');
    if (totals.earnedPoints > 0) {
      earnBanner.hidden = false;
      $('#cart-bonus-earn-text').textContent = `هتكسب +${totals.earnedPoints} نقطة على الطلب ده! (تساوي ${fmt(totals.earnedBonusEgp)})`;
    } else {
      earnBanner.hidden = true;
    }

    const list = $('#cart-items-list');
    if (state.cart.length === 0) {
      list.innerHTML = `
        <div class="empty-cart-box">
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.6">
            <path d="M6 6h15l-1.5 9h-12L6 6Z"/>
            <path d="M6 6 5 3H2"/>
            <circle cx="9" cy="20" r="1.5"/>
            <circle cx="18" cy="20" r="1.5"/>
          </svg>
          <p>سلتك فارغة حاليًا — أضف ملفاتك للطباعة</p>
          <button id="btn-empty-start" class="btn-primary" type="button">إضافة مستند للطباعة</button>
        </div>`;
      $('#btn-empty-start')?.addEventListener('click', () => {
        state.activeService = 'docs';
        openSheet('sheet-upload');
      });
    } else {
      const docThumbSvg = `<svg viewBox="0 0 36 42" fill="none"><rect x="3" y="2" width="30" height="38" rx="4" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><rect x="8" y="9" width="14" height="4" rx="2" fill="#e61e53"/><rect x="8" y="17" width="20" height="3" rx="1.5" fill="#cbd5e1"/><rect x="8" y="23" width="18" height="3" rx="1.5" fill="#e2e8f0"/><rect x="8" y="29" width="12" height="3" rx="1.5" fill="#e2e8f0"/></svg>`;
      list.innerHTML = state.cart
        .map((item) => {
          if (item.type === 'print') {
            const p = calcPrintItemPrice(item);
            const thumb = item.previewUrl
              ? `<img src="${escapeHtml(item.previewUrl)}" alt="${escapeHtml(item.name)}" />`
              : docThumbSvg;
            return `
              <div class="cart-item-row">
                <div class="cart-thumb">${thumb}</div>
                <div class="cart-item-info">
                  <p class="cart-item-name">${escapeHtml(item.name)}</p>
                  <p class="cart-item-meta">${item.pages} صفحة</p>
                  <p class="cart-item-meta">${escapeHtml(describePrintOptions(item))}</p>
                  <button type="button" class="cart-edit-btn" data-edit-item="${item.id}">تعديل</button>
                </div>
                <div class="cart-item-side">
                  <div class="stepper" style="height:32px;">
                    <button type="button" class="stepper-btn" style="width:28px;" data-qty-delta="1" data-item-id="${item.id}">+</button>
                    <span class="stepper-val" style="min-width:22px; font-size:13px;">${item.copies}</span>
                    <button type="button" class="stepper-btn" style="width:28px;" data-qty-delta="-1" data-item-id="${item.id}">−</button>
                  </div>
                  <span class="cart-item-price">${fmt(p.total)}</span>
                </div>
              </div>`;
          }
          // Stationery item
          const st = STATIONERY_ITEMS.find((s) => s.id === item.stationeryId);
          return `
            <div class="cart-item-row">
              <div class="cart-thumb">${st ? st.svg : ''}</div>
              <div class="cart-item-info">
                <p class="cart-item-name">${escapeHtml(item.name)}</p>
                <p class="cart-item-meta">أدوات مكتبية • ${fmt(item.price)} / قطعة</p>
              </div>
              <div class="cart-item-side">
                <div class="stepper" style="height:32px;">
                  <button type="button" class="stepper-btn" style="width:28px;" data-qty-delta="1" data-item-id="${item.id}">+</button>
                  <span class="stepper-val" style="min-width:22px; font-size:13px;">${item.qty}</span>
                  <button type="button" class="stepper-btn" style="width:28px;" data-qty-delta="-1" data-item-id="${item.id}">−</button>
                </div>
                <span class="cart-item-price">${fmt(item.price * item.qty)}</span>
              </div>
            </div>`;
        })
        .join('');

      list.querySelectorAll('.cart-thumb img').forEach((img) => {
        img.addEventListener(
          'error',
          () => {
            const parent = img.parentElement;
            if (parent) parent.innerHTML = docThumbSvg;
          },
          { once: true }
        );
      });

      list.querySelectorAll('[data-edit-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.editItem;
          const found = state.cart.find((i) => i.id === id);
          if (!found) return;
          state.editingCartItemId = id;
          state.draftFiles = [{ ...found }];
          state.activeDraftIndex = 0;
          showView('details');
        });
      });

      list.querySelectorAll('[data-qty-delta]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.itemId;
          const delta = Number(btn.dataset.qtyDelta);
          const idx = state.cart.findIndex((i) => i.id === id);
          if (idx === -1) return;
          const item = state.cart[idx];
          if (item.type === 'print') {
            item.copies += delta;
            if (item.copies <= 0) state.cart.splice(idx, 1);
          } else {
            item.qty += delta;
            if (item.qty <= 0) state.cart.splice(idx, 1);
          }
          persist();
          renderCart();
        });
      });
    }

    // Upsell Shelf
    const upsell = $('#upsell-carousel');
    upsell.innerHTML = STATIONERY_ITEMS.map(
      (st) => `
      <div class="upsell-card">
        ${st.discountPct > 0 ? `<div class="upsell-discount">${st.discountPct}%<br/>خصم</div>` : ''}
        <div class="upsell-art">${st.svg}</div>
        <p class="upsell-name">${escapeHtml(st.name)}</p>
        <div class="upsell-bottom">
          <span class="upsell-price">${st.price} ج.م.</span>
          <button type="button" class="upsell-add-btn" data-add-st="${st.id}" aria-label="أضف ${escapeHtml(st.name)}">+</button>
        </div>
      </div>`
    ).join('');

    upsell.querySelectorAll('[data-add-st]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = STATIONERY_ITEMS.find((s) => s.id === btn.dataset.addSt);
        if (!st) return;
        const existing = state.cart.find((i) => i.type === 'stationery' && i.stationeryId === st.id);
        if (existing) existing.qty += 1;
        else {
          state.cart.push({
            id: uid('st'),
            type: 'stationery',
            stationeryId: st.id,
            name: st.name,
            price: st.price,
            oldPrice: st.oldPrice,
            qty: 1
          });
        }
        persist();
        renderCart();
        showToast(`تمت إضافة "${st.name}"`);
      });
    });

    // Coupon input & feedback
    $('#input-coupon').value = state.appliedCoupon || '';
    const fb = $('#coupon-feedback');
    if (
      state.appliedCoupon &&
      state.appliedCoupon.toUpperCase() === cfg.couponCode.toUpperCase()
    ) {
      fb.innerHTML = `<span style="color:var(--green);font-weight:800;">تم تطبيق خصم ${cfg.couponPercent}% بنجاح!</span>`;
    } else {
      fb.innerHTML = `جرّب كود <strong>${escapeHtml(cfg.couponCode)}</strong> لخصم ${cfg.couponPercent}% على الطباعة.`;
    }

    // Address display
    const addr = getSelectedAddress();
    $('#cart-address-label').textContent = addr
      ? `${addr.label} - ${addr.street}${addr.details ? ` (${addr.details})` : ''}`
      : 'اختر عنوان التوصيل';

    const payBtn = $('#btn-go-payment');
    payBtn.disabled = state.cart.length === 0;
    payBtn.textContent =
      state.cart.length === 0
        ? 'اختيار طريقة الدفع'
        : `اختيار طريقة الدفع • ${fmt(totals.grandTotal)}`;
  }

  /* ----------------------------------------------------------
     ADDRESSES
     ---------------------------------------------------------- */
  function getSelectedAddress() {
    return state.addresses.find((a) => a.id === state.selectedAddressId) || state.addresses[0] || null;
  }

  function renderTrackSheet() {
    const box = $('#track-recent-orders');
    if (!box) return;
    const list = state.orders || [];
    if (list.length === 0) {
      box.innerHTML = `<div class="panel-card" style="text-align:center;font-size:12.5px;color:var(--text-muted);font-weight:700;">لا توجد طلبات محفوظة على هذا الحساب بعد — يمكنك البحث برقم الطلب بالأعلى أو تنفيذ طلب جديد.</div>`;
      return;
    }
    box.innerHTML = list.slice(0, 6).map((ord) => {
      const st = STATUS_META[ord.statusIndex] || STATUS_META[0];
      return `
        <button type="button" class="saved-addr-card" data-track-open="${ord.id}">
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;">
              <strong style="direction:ltr;font-size:13.5px;">${escapeHtml(ord.code)}</strong>
              <span class="order-status-badge ${st.cls}">${st.label}</span>
            </div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">${escapeHtml(ord.createdAt)} • ${fmt(ord.totals.grandTotal)}</div>
          </div>
          <span style="font-size:12px;font-weight:800;color:var(--primary);align-self:center;">عرض ←</span>
        </button>`;
    }).join('');
    box.querySelectorAll('[data-track-open]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeOrderId = b.dataset.trackOpen;
        closeSheet('sheet-track');
        showView('tracking');
      });
    });
  }

  function renderAddresses() {
    const container = $('#saved-addresses-list');
    container.innerHTML = state.addresses
      .map(
        (addr) => `
      <button type="button" class="saved-addr-card ${addr.id === state.selectedAddressId ? 'is-selected' : ''}" data-pick-addr="${addr.id}">
        <div style="flex:1; min-width:0;">
          <div style="font-size:13.5px; font-weight:800; color:var(--text-main);">${escapeHtml(addr.label)} • <span style="direction:ltr; display:inline-block;">${escapeHtml(addr.phone)}</span></div>
          <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">${escapeHtml(addr.street)} ${addr.details ? `— ${escapeHtml(addr.details)}` : ''}</div>
          ${addr.note ? `<div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(addr.note)}</div>` : ''}
        </div>
        <span class="radio-dot" style="${addr.id === state.selectedAddressId ? 'border-color:var(--primary);' : ''}"></span>
      </button>`
      )
      .join('');

    container.querySelectorAll('[data-pick-addr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedAddressId = btn.dataset.pickAddr;
        persist();
        closeSheet('sheet-address');
        renderHome();
        if (state.currentView === 'cart') renderCart();
        showToast('تم تحديث عنوان التوصيل');
      });
    });
  }

  /* ----------------------------------------------------------
     VIEW 5: PAYMENT OPTIONS
     ---------------------------------------------------------- */
  function renderPayment() {
    const cfg = state.config;
    const instaPhoneEl = $('#pay-instapay-phone');
    if (instaPhoneEl) instaPhoneEl.textContent = cfg.instapayPhone || '01286111015';
    $('#pay-instapay-handle').textContent = cfg.instapayHandle;

    if (state.paymentMethod === 'vfcash' || state.paymentMethod === 'card') state.paymentMethod = 'cod';
    $$('#view-payment [data-pay]').forEach((row) => {
      row.classList.toggle('is-selected', row.dataset.pay === state.paymentMethod);
    });
    $('#extra-instapay').hidden = state.paymentMethod !== 'instapay';
    $('#extra-cod').hidden = state.paymentMethod !== 'cod';

    const totals = calcCartTotals();
    const pts = Math.max(0, Math.round(Number(state.bonusPoints || 0)));
    const ptsCash = pointsToEgp(pts);
    const bonusToggle = $('#toggle-use-bonus');
    bonusToggle.disabled = pts <= 0;
    if (pts <= 0) state.useBonus = false;
    bonusToggle.checked = Boolean(state.useBonus && pts > 0);
    $('#pay-bonus-available').textContent =
      pts > 0
        ? `رصيدك الحالي: ${pts} نقطة (${fmt(ptsCash)}) — فعّل للخصم من الفاتورة`
        : 'رصيدك الحالي: 0 نقطة (هتكسب نقاط بعد الطلب ده!)';

    $('#bill-print').textContent = fmt(totals.printSubtotal);
    $('#bill-stationery-row').hidden = totals.stationerySubtotal <= 0;
    $('#bill-stationery').textContent = fmt(totals.stationerySubtotal);
    $('#bill-delivery').textContent = totals.deliveryFee === 0 ? 'مجاني' : fmt(totals.deliveryFee);
    $('#bill-discount-row').hidden = totals.couponDiscount <= 0;
    $('#bill-discount').innerHTML = `<span dir="ltr">-${totals.couponDiscount.toFixed(2)}</span> ج.م.`;
    $('#bill-bonus-used-row').hidden = totals.bonusUsed <= 0;
    $('#bill-bonus-used-label').textContent = `خصم نقاط البونص (${totals.pointsUsed} نقطة)`;
    $('#bill-bonus-used').innerHTML = `<span dir="ltr">-${totals.bonusUsed.toFixed(2)}</span> ج.م.`;
    $('#bill-total').textContent = fmt(totals.grandTotal);
    $('#bill-bonus-earn-note').innerHTML = `هتكسب <span dir="ltr">+${totals.earnedPoints}</span> نقطة (تساوي ${fmt(totals.earnedBonusEgp)}) بعد إتمام الطلب!`;
    $('#btn-place-order').textContent = `تأكيد وإرسال الطلب • ${fmt(totals.grandTotal)}`;
  }

  function placeOrder() {
    if (state.cart.length === 0) return;
    const addr = getSelectedAddress();
    if (!addr) {
      openSheet('sheet-address');
      showToast('من فضلك اختر عنوان التوصيل أولًا');
      return;
    }

    const totals = calcCartTotals();
    const orderNum = `OS-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowLabel = new Date().toLocaleString('ar-EG', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
    const payLabels = {
      cod: `نقداً عند الاستلام (${state.codChange})`,
      instapay: `تحويل InstaPay${$('#input-instapay-ref').value ? ` - ${$('#input-instapay-ref').value.trim()}` : ''}`,
      card: 'بطاقة ميزة / ائتمان (تجريبي)'
    };

    // Update customer Bonus Points Wallet
    if (totals.pointsUsed > 0) {
      state.bonusPoints = Math.max(0, Math.round(Number(state.bonusPoints || 0) - totals.pointsUsed));
      state.bonusHistory.unshift({
        id: uid('bh'),
        title: `استبدال نقاط في طلب ${orderNum} (خصم ${fmt(totals.bonusUsed)})`,
        date: nowLabel,
        points: -totals.pointsUsed
      });
    }

    if (totals.earnedPoints > 0) {
      state.bonusPoints = Math.max(0, Math.round(Number(state.bonusPoints || 0) + totals.earnedPoints));
      state.bonusHistory.unshift({
        id: uid('bh'),
        title: `نقاط طلب ${orderNum}`,
        date: nowLabel,
        points: totals.earnedPoints
      });
    }

    const order = {
      id: uid('ord'),
      code: orderNum,
      customerEmail: state.user?.email || 'زائر',
      customerName: state.user?.name || 'عميل زائر',
      createdAt: nowLabel,
      createdAtMs: Date.now(),
      statusIndex: 0,
      paymentLabel: payLabels[state.paymentMethod] || 'نقداً عند الاستلام',
      address: { ...addr },
      items: state.cart.map((item) => ({
        ...item,
        previewUrl: '' // Keep order history light
      })),
      totals
    };

    state.orders.unshift(order);
    state.allOrders = state.allOrders || [];
    state.allOrders.unshift(order);

    if (fbDb) {
      fbDb.collection('orders').doc(order.id).set(order).catch(() => {
        showToast('تم حفظ الطلب محلياً — تحقق من اتصال الإنترنت للمزامنة');
      });
    }
    state.activeOrderId = order.id;
    state.cart = [];
    state.appliedCoupon = '';
    state.useBonus = false;
    persist();
    showToast(`تم تسجيل طلبك ${orderNum} وكسبت +${totals.earnedPoints} نقطة!`);
    showView('tracking');
  }

  /* ----------------------------------------------------------
     VIEW 6: ORDER TRACKING & WHATSAPP MESSAGE
     ---------------------------------------------------------- */
  function buildWhatsAppUrl(order) {
    const cfg = state.config;
    const lines = [
      `السلام عليكم، طلب طباعة جديد من تطبيق ${cfg.brandName}`,
      `رقم الطلب: ${order.code}`,
      `----------------`,
      `الطلبات:`
    ];

    order.items.forEach((item, i) => {
      if (item.type === 'print') {
        lines.push(
          `${i + 1}) ${item.name} — ${describePrintOptions(item)} (${item.copies} نسخة × ${item.pages} صفحة)`
        );
        if (item.note) lines.push(`   ملاحظة: ${item.note}`);
      } else {
        lines.push(`${i + 1}) ${item.name} × ${item.qty}`);
      }
    });

    lines.push(
      `----------------`,
      `العنوان: ${order.address.label} - ${order.address.street} ${order.address.details || ''}`,
      `الموبايل: ${order.address.phone}`,
      order.address.note ? `ملاحظات المندوب: ${order.address.note}` : '',
      order.totals.pointsUsed > 0
        ? `استبدال نقاط البونص: ${order.totals.pointsUsed} نقطة (-${fmt(order.totals.bonusUsed)})`
        : '',
      `طريقة الدفع: ${order.paymentLabel}`,
      `الإجمالي: ${fmt(order.totals.grandTotal)}`,
      order.totals.earnedPoints > 0
        ? `النقاط المكتسبة للعميل: +${order.totals.earnedPoints} نقطة (تساوي ${fmt(order.totals.earnedBonusEgp)})`
        : '',
      ``,
      `(سأرسل الملفات الأصلية هنا مباشرة عند الحاجة)`
    );

    const text = encodeURIComponent(lines.filter(Boolean).join('\n'));
    const phone = String(cfg.whatsapp || '').replace(/[^\d]/g, '');
    return `https://wa.me/${phone}?text=${text}`;
  }

  function renderTracking() {
    const order = state.orders.find((o) => o.id === state.activeOrderId) || state.orders[0];
    const container = $('#tracking-content');
    if (!order) {
      container.innerHTML = `<div class="panel-card" style="text-align:center;">لا يوجد طلب حالي لعرضه.</div>`;
      return;
    }

    const waUrl = buildWhatsAppUrl(order);
    const earnedPts = Number(order.totals.earnedPoints || 0);
    const earnedEgp = Number(order.totals.earnedBonusEgp ?? pointsToEgp(earnedPts));
    container.innerHTML = `
      <div class="success-hero-card">
        <div class="success-check-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="m5 12 5 5L20 7"/>
          </svg>
        </div>
        <h2>تم استلام طلبك بنجاح!</h2>
        <p>${escapeHtml(state.config.etaText)} • ${escapeHtml(order.createdAt)}</p>
        <div class="order-code-pill">${escapeHtml(order.code)}</div>
      </div>

      ${
        earnedPts > 0
          ? `<div class="bonus-earn-banner" style="padding:11px 14px; font-size:13px;">
              <span>🎉 مبروك! كسبت <strong dir="ltr">+${earnedPts}</strong> نقطة (تساوي <strong>${fmt(earnedEgp)}</strong>)</span>
            </div>`
          : ''
      }

      <div class="panel-card">
        <div class="panel-head">
          <h3 class="panel-title">حالة الطلب</h3>
          ${(!fbDb || isAdminUser()) ? `<button id="btn-sim-next-status" type="button" class="link-dotted" style="color:var(--primary);">تحديث الحالة${fbDb ? '' : ' (تجربة)'}</button>` : ''}
        </div>
        <div class="timeline">
          ${STATUS_META.map((st, idx) => {
            const cls =
              idx < order.statusIndex
                ? 'is-done'
                : idx === order.statusIndex
                ? 'is-done is-current'
                : '';
            return `
              <div class="timeline-step ${cls}">
                <div class="timeline-marker">${idx <= order.statusIndex ? '✓' : idx + 1}</div>
                <div>
                  <p class="timeline-title">${st.label}</p>
                  <p class="timeline-sub">${st.sub}</p>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>

      <div class="panel-card">
        <h3 class="panel-title" style="margin-bottom:6px; font-size:14.5px;">عنوان التوصيل</h3>
        <div style="font-size:13px;font-weight:800;color:var(--text-main);">${escapeHtml(order.address?.label || 'العنوان')} • <span dir="ltr">${escapeHtml(order.address?.phone || '')}</span></div>
        <div style="font-size:12.2px;color:var(--text-secondary);margin-top:2px;">${escapeHtml(order.address?.street || '')}${order.address?.details ? ` — ${escapeHtml(order.address.details)}` : ''}</div>
        ${order.address?.note ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">ملاحظة للمندوب: ${escapeHtml(order.address.note)}</div>` : ''}
      </div>

      <div class="panel-card">
        <h3 class="panel-title" style="margin-bottom:8px; font-size:14.5px;">تفاصيل الطلب</h3>
        ${order.items
          .map(
            (item) => `
          <div class="summary-row" style="align-items:flex-start; gap:8px;">
            <span style="flex:1;">${escapeHtml(item.name)} <small style="color:var(--text-muted); display:block;">${
              item.type === 'print' ? escapeHtml(describePrintOptions(item)) : `الكمية: ${item.qty}`
            }</small></span>
            <strong>${
              item.type === 'print'
                ? fmt(calcPrintItemPrice(item).total)
                : fmt(item.price * item.qty)
            }</strong>
          </div>`
          )
          .join('')}
        <div class="summary-row is-total">
          <span>الإجمالي (${escapeHtml(order.paymentLabel)})</span>
          <span>${fmt(order.totals.grandTotal)}</span>
        </div>
      </div>

      <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/>
        </svg>
        <span>إرسال الطلب عبر واتساب للمركز</span>
      </a>

      <button id="btn-new-order-home" type="button" class="btn-secondary" style="width:100%;">طلب طباعة جديد</button>
    `;

    $('#btn-sim-next-status')?.addEventListener('click', () => {
      if (order.statusIndex < STATUS_META.length - 1) {
        order.statusIndex += 1;
        if (fbDb && isAdminUser()) {
          fbDb.collection('orders').doc(order.id).update({ statusIndex: order.statusIndex }).catch(() => {});
        }
        persist();
        renderTracking();
      } else {
        showToast('تم توصيل الطلب بالفعل!');
      }
    });

    $('#btn-new-order-home')?.addEventListener('click', () => showView('home'));
  }

  /* ----------------------------------------------------------
     VIEW 7: MY ORDERS
     ---------------------------------------------------------- */
  function renderOrders() {
    const container = $('#orders-list-container');
    if (state.orders.length === 0) {
      container.innerHTML = `
        <div class="panel-card empty-cart-box">
          <p>لا توجد طلبات سابقة حتى الآن.</p>
          <button id="btn-orders-go-home" type="button" class="btn-primary">ابدأ أول طلب</button>
        </div>`;
      $('#btn-orders-go-home')?.addEventListener('click', () => showView('home'));
      return;
    }

    container.innerHTML = state.orders
      .map((order) => {
        const st = STATUS_META[order.statusIndex] || STATUS_META[0];
        return `
          <div class="order-card">
            <div class="order-card-head">
              <strong style="font-size:14px; direction:ltr;">${escapeHtml(order.code)}</strong>
              <span class="order-status-badge ${st.cls}">${st.label}</span>
            </div>
            <div style="font-size:12px; color:var(--text-secondary);">
              ${escapeHtml(order.createdAt)} • ${order.items.length} عنصر • ${escapeHtml(order.address.label)}
            </div>
            <div class="order-card-head" style="margin-top:4px;">
              <strong style="font-size:14.5px;">${fmt(order.totals.grandTotal)}</strong>
              <button type="button" class="link-dotted" style="color:var(--primary);" data-open-order="${order.id}">تتبع وتفاصيل</button>
            </div>
          </div>`;
      })
      .join('');

    container.querySelectorAll('[data-open-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeOrderId = btn.dataset.openOrder;
        showView('tracking');
      });
    });
  }

  /* ----------------------------------------------------------
     ADMIN NEW-ORDER SOUND ALERT (TALABAT-STYLE)
     ---------------------------------------------------------- */
  const ORDER_SOUND_KEY = 'osama_admin_order_sound_v1';
  const BASE_DOC_TITLE = document.title;
  let adminSoundEnabled = localStorage.getItem(ORDER_SOUND_KEY) !== '0';
  let alertAudioCtx = null;
  let alertAudioUnlocked = false;
  let alertRingTimer = null;
  let alertTitleTimer = null;
  let alertActiveOrderId = null;
  let adminOrdersLoaded = false;
  let adminSeenOrderIds = new Set();

  function getAlertAudioCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!alertAudioCtx) alertAudioCtx = new AudioCtx();
    return alertAudioCtx;
  }

  function unlockAlertAudio() {
    const ctx = getAlertAudioCtx();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        alertAudioUnlocked = ctx.state === 'running';
        renderAdminSoundCard();
      }).catch(() => {});
    }
    alertAudioUnlocked = ctx.state === 'running';
    return alertAudioUnlocked;
  }

  function playBellTone(ctx, freq, startOffset, duration, peakGain = 0.24) {
    const t0 = ctx.currentTime + startOffset;
    // Fundamental + soft metallic overtone for crisp Talabat-like bell chime
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t0);
    osc2.frequency.setValueAtTime(freq * 2, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.32, t0);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + duration + 0.03);
    osc2.stop(t0 + duration + 0.03);
  }

  function playTalabatChime() {
    const ctx = getAlertAudioCtx();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    // Bright, unmistakable ascending Talabat-style triple ring + echo chime
    playBellTone(ctx, 587.33, 0.00, 0.34, 0.26);  // D5
    playBellTone(ctx, 783.99, 0.12, 0.38, 0.28);  // G5
    playBellTone(ctx, 987.77, 0.24, 0.44, 0.30);  // B5
    playBellTone(ctx, 1174.66, 0.36, 0.65, 0.32); // D6
    // Second urgent accent chime
    playBellTone(ctx, 987.77, 0.78, 0.32, 0.26);  // B5
    playBellTone(ctx, 1174.66, 0.90, 0.62, 0.32); // D6
    return true;
  }

  function renderAdminSoundCard() {
    const card = $('#admin-sound-card');
    if (!card) return;
    if (!isAdminUser()) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    card.classList.toggle('is-enabled', adminSoundEnabled);
    const btn = $('#btn-toggle-order-sound');
    const sub = $('#admin-sound-status');
    const icon = $('#admin-sound-icon');
    if (icon) icon.textContent = adminSoundEnabled ? '🔔' : '🔕';
    if (btn) {
      btn.className = `admin-sound-btn ${adminSoundEnabled ? 'is-on' : 'is-off'}`;
      btn.textContent = adminSoundEnabled ? 'مفعّل — إيقاف الصوت' : 'تفعيل الصوت';
    }
    if (sub) {
      if (!adminSoundEnabled) {
        sub.textContent = 'الصوت متوقف — اضغطي «تفعيل الصوت» للرن عند وصول طلب جديد';
      } else if (!alertAudioUnlocked) {
        sub.textContent = 'مفعّل ✓ — اضغطي «تجربة الرنة» مرة لتأكيد السماح بالصوت في المتصفح';
      } else {
        sub.textContent = 'مفعّل وجاهز ✓ — هيرن تلقائياً مثل طلبات فور وصول أي طلب جديد';
      }
    }
  }

  function stopIncomingOrderAlert() {
    if (alertRingTimer) {
      clearInterval(alertRingTimer);
      alertRingTimer = null;
    }
    if (alertTitleTimer) {
      clearInterval(alertTitleTimer);
      alertTitleTimer = null;
    }
    const wasAlerting = Boolean(alertActiveOrderId);
    alertActiveOrderId = null;
    document.title = BASE_DOC_TITLE;
    try { if (wasAlerting && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(0); } catch {}
    const overlay = $('#incoming-order-alert');
    if (overlay) overlay.hidden = true;
  }

  function showSystemOrderNotification(order) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      const n = new Notification(`🔔 طلب جديد! ${order.code || ''}`, {
        body: `${order.address?.label || 'عميل'} • ${fmt(order.totals?.grandTotal || 0)} (${order.items?.length || 1} ملف)`,
        icon: 'assets/icon-192.png',
        tag: order.id || 'osama-new-order',
        requireInteraction: true
      });
      n.onclick = () => {
        window.focus();
        stopIncomingOrderAlert();
        state.adminTab = 'orders';
        showView('admin');
        n.close();
      };
    } catch {}
  }

  function startIncomingOrderAlert(order) {
    if (!order || !isAdminUser()) return;
    stopIncomingOrderAlert();
    alertActiveOrderId = order.id;

    const overlay = $('#incoming-order-alert');
    const codeEl = $('#incoming-order-code');
    const bodyEl = $('#incoming-order-body');
    if (codeEl) codeEl.textContent = order.code || '';
    if (bodyEl) {
      const itemsCount = Array.isArray(order.items) ? order.items.length : 1;
      bodyEl.innerHTML = `
        <div><strong>العميل:</strong> ${escapeHtml(order.customerName || order.address?.label || 'عميل')}</div>
        <div><strong>الهاتف:</strong> <span dir="ltr">${escapeHtml(order.address?.phone || '—')}</span></div>
        <div><strong>العنوان:</strong> ${escapeHtml(order.address?.street || order.address?.label || '—')}</div>
        <div><strong>الإجمالي:</strong> <strong style="color:#aa0203;">${fmt(order.totals?.grandTotal || 0)}</strong> • ${itemsCount} عنصر • ${escapeHtml(order.paymentLabel || '')}</div>
      `;
    }
    if (overlay) overlay.hidden = false;

    // Flash browser tab title so owner spots it immediately even on another tab
    let toggle = false;
    alertTitleTimer = setInterval(() => {
      toggle = !toggle;
      document.title = toggle ? `🔔 طلب جديد! (${order.code || 'OS'})` : BASE_DOC_TITLE;
    }, 900);

    showSystemOrderNotification(order);

    if (adminSoundEnabled) {
      const ringOnce = () => {
        playTalabatChime();
        try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([350, 120, 350, 120, 500]); } catch {}
      };
      ringOnce();
      alertRingTimer = setInterval(ringOnce, 2600);
    }
  }

  /* ----------------------------------------------------------
     VIEW 8: ADMIN PANEL
     ---------------------------------------------------------- */
  function renderAdmin() {
    const tabsBar = $('#view-admin .admin-tabs');
    const ordersTab = $('#admin-tab-orders');
    const settingsTab = $('#admin-tab-settings');
    const fbBadge = $('#admin-fb-status');

    if (!isAdminUser()) {
      if (fbBadge) fbBadge.hidden = true;
      renderAdminSoundCard();
      if (tabsBar) tabsBar.hidden = true;
      settingsTab.hidden = true;
      ordersTab.hidden = false;
      ordersTab.innerHTML = `
        <div class="panel-card admin-lock-card">
          <div class="admin-lock-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="11" width="16" height="10" rx="2"/>
              <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
            </svg>
          </div>
          <h3 style="margin:0;font-size:16px;font-weight:900;color:var(--text-main);">لوحة الإدارة مقفولة</h3>
          <p style="margin:0;font-size:12.5px;color:var(--text-secondary);line-height:1.6;">
            هذه الصفحة مخصصة فقط لصاحب المركز (<span dir="ltr" style="font-weight:800;">${ADMIN_EMAIL}</span>).
          </p>
          <button id="btn-admin-unlock-login" type="button" class="btn-primary">تسجيل الدخول بحساب Google</button>
        </div>`;
      $('#btn-admin-unlock-login')?.addEventListener('click', () => openSheet('sheet-auth'));
      return;
    }

    if (fbBadge) {
      fbBadge.hidden = false;
      fbBadge.className = `fb-status-pill ${fbDb ? 'is-live' : 'is-local'}`;
      fbBadge.textContent = fbDb
        ? '🟢 متصل بـ Firebase لايف — التعديلات تظهر فوراً لكل العملاء'
        : '🟡 وضع محلي — أضف إعدادات Firebase في firebase-config.js للتزامن الفوري';
    }
    renderAdminSoundCard();
    if (tabsBar) tabsBar.hidden = false;
    $$('.admin-tab').forEach((t) => t.classList.toggle('is-active', t.dataset.adminTab === state.adminTab));
    ordersTab.hidden = state.adminTab !== 'orders';
    settingsTab.hidden = state.adminTab !== 'settings';

    if (state.adminTab === 'orders') {
      const allList = state.allOrders || state.orders || [];
      if (allList.length === 0) {
        ordersTab.innerHTML = `<div class="panel-card empty-cart-box"><p>لا توجد طلبات واردة بعد — أي طلب من أي عميل سيظهر هنا فورًا.</p></div>`;
        return;
      }
      ordersTab.innerHTML = allList
        .map((order) => {
          const st = STATUS_META[order.statusIndex] || STATUS_META[0];
          return `
            <div class="order-card" style="margin-bottom:10px;">
              <div class="order-card-head">
                <strong style="direction:ltr;">${escapeHtml(order.code)}</strong>
                <span class="order-status-badge ${st.cls}">${st.label}</span>
              </div>
              <div style="font-size:11.5px; color:#1d4ed8; font-weight:700;">
                العميل: ${escapeHtml(order.customerName || 'زائر')} • <span dir="ltr">${escapeHtml(order.customerEmail || '-')}</span>
              </div>
              <div style="font-size:12px; color:var(--text-secondary);">
                ${escapeHtml(order.address.label)}: ${escapeHtml(order.address.street)} — ${escapeHtml(order.address.phone)}
              </div>
              <div style="font-size:12px; color:var(--text-main); font-weight:700;">
                الإجمالي: ${fmt(order.totals.grandTotal)} • ${escapeHtml(order.paymentLabel)}
              </div>
              <div class="chips-row" style="margin-top:4px;">
                ${STATUS_META.map(
                  (m, idx) =>
                    `<button type="button" class="choice-chip ${order.statusIndex === idx ? 'is-selected' : ''}" data-set-order-status="${order.id}" data-status-idx="${idx}">${m.label}</button>`
                ).join('')}
              </div>
            </div>`;
        })
        .join('');

      ordersTab.querySelectorAll('[data-set-order-status]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const oid = btn.dataset.setOrderStatus;
          const nextIdx = Number(btn.dataset.statusIdx);
          const ordAll = (state.allOrders || []).find((o) => o.id === oid);
          const ordMine = (state.orders || []).find((o) => o.id === oid);
          if (ordAll) ordAll.statusIndex = nextIdx;
          if (ordMine) ordMine.statusIndex = nextIdx;
          if (alertActiveOrderId === oid) stopIncomingOrderAlert();
          if (fbDb) {
            fbDb.collection('orders').doc(oid).update({ statusIndex: nextIdx }).catch(() => {});
          }
          // Also sync into the customer's own localStorage bucket if stored
          if (ordAll?.customerEmail && ordAll.customerEmail.includes('@')) {
            const bk = loadJsonKey(userDataKey(ordAll.customerEmail));
            if (bk?.orders) {
              const target = bk.orders.find((o) => o.id === oid);
              if (target) {
                target.statusIndex = nextIdx;
                try { localStorage.setItem(userDataKey(ordAll.customerEmail), JSON.stringify(bk)); } catch {}
              }
            }
          }
          persist();
          renderAdmin();
          showToast(`تم تحديث حالة الطلب ${(ordAll || ordMine)?.code || ''}`);
        });
      });
    } else {
      const c = state.config;
      settingsTab.innerHTML = `
        <form id="form-admin-settings" class="panel-card" style="display:flex; flex-direction:column; gap:12px;">
          <div class="field-group">
            <label class="field-label">اسم المركز المختصر</label>
            <input name="brandName" class="text-input" value="${escapeHtml(c.brandName)}" required />
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label">رقم خدمة العملاء</label>
              <input name="centerPhone" class="text-input" value="${escapeHtml(c.centerPhone || '01061080300')}" style="direction:ltr;" required />
            </div>
            <div class="field-group">
              <label class="field-label">رقم الواتساب (بكود الدولة)</label>
              <input name="whatsapp" class="text-input" value="${escapeHtml(c.whatsapp)}" style="direction:ltr;" required />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label">سعر الوجه أبيض وأسود</label>
              <input name="priceBw" type="number" step="0.05" min="0" class="text-input" value="${c.priceBw}" />
            </div>
            <div class="field-group">
              <label class="field-label">سعر الوجه ملوّن</label>
              <input name="priceColor" type="number" step="0.05" min="0" class="text-input" value="${c.priceColor}" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label">سعر الورقة وجهين (ج.م.)</label>
              <input name="priceDoubleSided" type="number" step="0.05" min="0" class="text-input" value="${c.priceDoubleSided ?? 1}" />
            </div>
            <div class="field-group">
              <label class="field-label">إضافة ورق الصور</label>
              <input name="pricePhotoExtra" type="number" step="0.5" min="0" class="text-input" value="${c.pricePhotoExtra}" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label">رسوم التوصيل (ج.م.)</label>
              <input name="deliveryFee" type="number" step="1" min="0" class="text-input" value="${c.deliveryFee}" />
            </div>
            <div class="field-group">
              <label class="field-label">توصيل مجاني فوق (ج.م.)</label>
              <input name="freeDeliveryThreshold" type="number" step="10" min="0" class="text-input" value="${c.freeDeliveryThreshold}" />
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">كود الخصم</label>
            <input name="couponCode" class="text-input" value="${escapeHtml(c.couponCode)}" style="direction:ltr;" />
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label">رقم InstaPay</label>
              <input name="instapayPhone" class="text-input" value="${escapeHtml(c.instapayPhone || '01286111015')}" style="direction:ltr;" />
            </div>
            <div class="field-group">
              <label class="field-label">حساب InstaPay</label>
              <input name="instapayHandle" class="text-input" value="${escapeHtml(c.instapayHandle)}" style="direction:ltr;" />
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">Google OAuth Client ID (لتفعيل تسجيل الدخول الرسمي)</label>
            <input name="googleClientId" class="text-input" value="${escapeHtml(c.googleClientId || '')}" style="direction:ltr;" placeholder="xxxx.apps.googleusercontent.com" />
          </div>
          <div style="border-top:1px dashed var(--border); padding-top:10px; margin-top:2px;">
            <strong style="font-size:13px; color:#b45309; display:block; margin-bottom:8px;">إعدادات نظام النقاط والبونص</strong>
            <div class="form-grid-2">
              <div class="field-group">
                <label class="field-label">نقاط لكل 1 ج.م.</label>
                <input name="pointsPerEgp" type="number" step="0.5" min="0" class="text-input" value="${c.pointsPerEgp ?? 1}" />
              </div>
              <div class="field-group">
                <label class="field-label">باقة النقاط (مثلاً 1000)</label>
                <input name="pointsBlockSize" type="number" step="100" min="1" class="text-input" value="${c.pointsBlockSize ?? 1000}" />
              </div>
            </div>
            <div class="form-grid-2" style="margin-top:8px;">
              <div class="field-group">
                <label class="field-label">قيمة الباقة (ج.م.)</label>
                <input name="pointsBlockValueEgp" type="number" step="5" min="0" class="text-input" value="${c.pointsBlockValueEgp ?? 50}" />
              </div>
              <div class="field-group" style="justify-content:flex-end;">
                <button type="button" id="btn-admin-gift-bonus" class="btn-secondary" style="border-color:#fcd34d; background:#fffbeb; color:#b45309; font-size:12px;">+1000 نقطة (50 ج.م.)</button>
              </div>
            </div>
          </div>
          <div class="form-grid-2">
            <button type="submit" class="btn-primary">حفظ الإعدادات</button>
            <button type="button" id="btn-reset-settings" class="btn-secondary">إعادة الافتراضي</button>
          </div>
        </form>`;

      $('#btn-admin-gift-bonus').addEventListener('click', () => {
        const giftPts = Math.max(1, Math.round(Number(state.config.pointsBlockSize || 1000)));
        state.bonusPoints = Math.max(0, Math.round(Number(state.bonusPoints || 0) + giftPts));
        state.bonusHistory.unshift({
          id: uid('bh'),
          title: '🎁 هدية نقاط من إدارة المركز',
          date: new Date().toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
          points: giftPts
        });
        persist();
        renderHome();
        showToast(`تمت إضافة +${giftPts} نقطة • الرصيد الآن ${state.bonusPoints} نقطة (${fmt(pointsToEgp(state.bonusPoints))})`);
      });

      $('#form-admin-settings').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.config = {
          ...state.config,
          brandName: String(fd.get('brandName')).trim() || DEFAULT_CONFIG.brandName,
          fullName: `${String(fd.get('brandName')).trim() || DEFAULT_CONFIG.brandName} للطباعة والتصوير`,
          centerPhone: String(fd.get('centerPhone')).trim() || DEFAULT_CONFIG.centerPhone,
          whatsapp: String(fd.get('whatsapp')).trim() || DEFAULT_CONFIG.whatsapp,
          priceBw: Number(fd.get('priceBw')) || 0,
          priceColor: Number(fd.get('priceColor')) || 0,
          priceDoubleSided: Number(fd.get('priceDoubleSided')) || 0,
          pricePhotoExtra: Number(fd.get('pricePhotoExtra')) || 0,
          deliveryFee: Number(fd.get('deliveryFee')) || 0,
          freeDeliveryThreshold: Number(fd.get('freeDeliveryThreshold')) || 0,
          couponCode: String(fd.get('couponCode')).trim().toUpperCase(),
          instapayPhone: String(fd.get('instapayPhone')).trim(),
          instapayHandle: String(fd.get('instapayHandle')).trim(),
          googleClientId: String(fd.get('googleClientId')).trim(),
          pointsPerEgp: Math.max(0, Number(fd.get('pointsPerEgp')) || 0),
          pointsBlockSize: Math.max(1, Number(fd.get('pointsBlockSize')) || 1000),
          pointsBlockValueEgp: Math.max(0, Number(fd.get('pointsBlockValueEgp')) || 0)
        };
        persist();
        if (fbDb) {
          fbDb.collection('settings').doc('center').set(state.config, { merge: true })
            .then(() => showToast('تم حفظ الإعدادات ومزامنتها فوراً لكل العملاء!'))
            .catch(() => showToast('تم الحفظ محلياً — تعذرت المزامنة مع Firebase'));
        } else {
          showToast('تم حفظ الإعدادات محلياً (اربط Firebase للمزامنة لكل العملاء)');
        }
        renderHome();
      });

      $('#btn-reset-settings').addEventListener('click', () => {
        state.config = { ...DEFAULT_CONFIG };
        persist();
        renderAdmin();
        showToast('تمت استعادة الإعدادات الافتراضية');
      });
    }
  }

  /* ----------------------------------------------------------
     Event Binding
     ---------------------------------------------------------- */
  let appendMode = false;

  function bindEvents() {
    // Home service cards
    $('#card-service-docs').addEventListener('click', () => {
      state.activeService = 'docs';
      appendMode = false;
      openSheet('sheet-upload');
    });


    // Home header & search
    $('#btn-toggle-search').addEventListener('click', () => {
      const bar = $('#hero-search-bar');
      bar.classList.toggle('is-open');
      if (bar.classList.contains('is-open')) $('#input-faq-search').focus();
    });
    $('#input-faq-search').addEventListener('input', (e) => renderFaq(e.target.value));

    $('#btn-open-auth')?.addEventListener('click', () => openSheet('sheet-auth'));
    $('#btn-home-address')?.addEventListener('click', () => openSheet('sheet-address'));
    $('#btn-open-track-sheet')?.addEventListener('click', () => openSheet('sheet-track'));
    $('#btn-orders-track-code')?.addEventListener('click', () => openSheet('sheet-track'));
    $('#btn-open-orders').addEventListener('click', () => showView('orders'));

    $('#form-track-order')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawCode = $('#input-track-code').value.trim().toUpperCase();
      if (!rawCode) return;
      let match = (state.orders || []).find((o) => String(o.code).toUpperCase() === rawCode)
        || (isAdminUser() ? (state.allOrders || []).find((o) => String(o.code).toUpperCase() === rawCode) : null);
      if (!match && fbDb) {
        try {
          const snap = await fbDb.collection('orders').where('code', '==', rawCode).limit(1).get();
          if (!snap.empty) {
            const docData = { id: snap.docs[0].id, ...snap.docs[0].data() };
            match = docData;
            if (!state.orders.some((o) => o.id === docData.id)) state.orders.unshift(docData);
          }
        } catch {}
      }
      if (match) {
        state.activeOrderId = match.id;
        closeSheet('sheet-track');
        showView('tracking');
      } else {
        showToast(`لم يتم العثور على طلب برقم ${rawCode}`);
      }
    });
    $('#btn-open-bonus-sheet').addEventListener('click', () => openSheet('sheet-bonus'));
    $('#btn-footer-orders').addEventListener('click', () => showView('orders'));
    $('#btn-open-admin').addEventListener('click', () => {
      if (!isAdminUser()) { openSheet('sheet-auth'); showToast('لوحة الإدارة مخصصة لصاحب المركز فقط'); return; }
      showView('admin');
    });
    $('#btn-footer-admin').addEventListener('click', () => {
      if (!isAdminUser()) { openSheet('sheet-auth'); showToast('لوحة الإدارة مخصصة لصاحب المركز فقط'); return; }
      showView('admin');
    });
    $('#btn-footer-whatsapp').addEventListener('click', () => {
      const phone = String(state.config.whatsapp || '').replace(/[^\d]/g, '');
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(`السلام عليكم، أستفسر عن خدمات الطباعة والتوصيل في ${state.config.brandName}.`)}`, '_blank', 'noopener');
    });
    $('#btn-jump-cart').addEventListener('click', () => showView('cart'));

    // Close bottom sheets
    $$('[data-close-sheet]').forEach((btn) => {
      btn.addEventListener('click', () => closeSheet(btn.dataset.closeSheet));
    });
    $$('.sheet-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeSheet(bd.id);
      });
    });

    // File Picker options
    $('#btn-pick-camera').addEventListener('click', () => $('#input-camera').click());
    $('#btn-pick-image').addEventListener('click', () => $('#input-image').click());
    $('#btn-pick-doc').addEventListener('click', () => $('#input-doc').click());
    $('#btn-try-demo-file').addEventListener('click', addDemoFile);

    $('#input-camera').addEventListener('change', (e) => {
      handleFilesSelected(e.target.files, appendMode);
      e.target.value = '';
    });
    $('#input-image').addEventListener('change', (e) => {
      handleFilesSelected(e.target.files, appendMode);
      e.target.value = '';
    });
    $('#input-doc').addEventListener('change', (e) => {
      handleFilesSelected(e.target.files, appendMode);
      e.target.value = '';
    });

    // Cancel upload
    $('#btn-cancel-upload').addEventListener('click', () => {
      state.uploadCancelled = true;
      showView(appendMode && state.draftFiles.length > 0 ? 'details' : 'home');
    });

    // Details navigation & actions
    $('#btn-details-back').addEventListener('click', () => {
      if (state.editingCartItemId) {
        state.editingCartItemId = null;
        showView('cart');
      } else {
        showView('home');
      }
    });
    $('#btn-details-add-more').addEventListener('click', () => {
      appendMode = true;
      openSheet('sheet-upload');
    });

    $('#btn-prev-file').addEventListener('click', () => {
      if (state.activeDraftIndex > 0) {
        state.activeDraftIndex -= 1;
        renderDetails();
      }
    });
    $('#btn-next-file').addEventListener('click', () => {
      if (state.activeDraftIndex < state.draftFiles.length - 1) {
        state.activeDraftIndex += 1;
        renderDetails();
      }
    });

    $('#btn-delete-current-file').addEventListener('click', () => {
      if (state.editingCartItemId) {
        state.cart = state.cart.filter((i) => i.id !== state.editingCartItemId);
        state.editingCartItemId = null;
        persist();
        showView('cart');
        showToast('تم حذف الملف من السلة');
        return;
      }
      state.draftFiles.splice(state.activeDraftIndex, 1);
      if (state.draftFiles.length === 0) {
        showView('home');
        showToast('تم حذف الملف');
      } else {
        state.activeDraftIndex = Math.min(state.activeDraftIndex, state.draftFiles.length - 1);
        renderDetails();
      }
    });

    // Copies & pages steppers
    $('#btn-copies-plus').addEventListener('click', () => {
      const d = state.draftFiles[state.activeDraftIndex];
      if (!d) return;
      d.copies = Math.min(99, d.copies + 1);
      renderDetails();
    });
    $('#btn-copies-minus').addEventListener('click', () => {
      const d = state.draftFiles[state.activeDraftIndex];
      if (!d) return;
      d.copies = Math.max(1, d.copies - 1);
      renderDetails();
    });
    $('#btn-pages-plus').addEventListener('click', () => {
      const d = state.draftFiles[state.activeDraftIndex];
      if (!d) return;
      d.pages = Math.min(10000, d.pages + 1);
      d.pageSource = 'manual_edited';
      renderDetails();
    });
    $('#btn-pages-minus').addEventListener('click', () => {
      const d = state.draftFiles[state.activeDraftIndex];
      if (!d) return;
      d.pages = Math.max(1, d.pages - 1);
      d.pageSource = 'manual_edited';
      renderDetails();
    });
    $('#input-doc-pages').addEventListener('input', (e) => {
      const d = state.draftFiles[state.activeDraftIndex];
      if (!d) return;
      d.pages = Math.max(1, Math.min(10000, parseInt(e.target.value, 10) || 1));
      d.pageSource = 'manual_edited';
      renderDetails();
    });

    // Option Cards & Finishing Chips
    $$('#view-details [data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = state.draftFiles[state.activeDraftIndex];
        if (!d) return;
        const opt = btn.dataset.opt;
        const val = btn.dataset.val;
        d[opt] = val;
        renderDetails();
      });
    });

    $('#input-print-note').addEventListener('input', (e) => {
      const d = state.draftFiles[state.activeDraftIndex];
      if (d) d.note = e.target.value;
    });

    $('#btn-add-to-cart').addEventListener('click', commitDraftToCart);

    // Cart
    $('#btn-cart-back').addEventListener('click', () => showView('home'));
    $('#btn-cart-home').addEventListener('click', () => {
      state.activeService = 'docs';
      appendMode = false;
      openSheet('sheet-upload');
    });
    $('#btn-cart-add-more-docs').addEventListener('click', () => {
      state.activeService = 'docs';
      appendMode = false;
      openSheet('sheet-upload');
    });
    $('#btn-clear-cart').addEventListener('click', () => {
      if (state.cart.length === 0) return;
      state.cart = [];
      state.appliedCoupon = '';
      persist();
      renderCart();
      showToast('تم تفريغ العربة');
    });
    $('#btn-apply-coupon').addEventListener('click', () => {
      const code = $('#input-coupon').value.trim().toUpperCase();
      if (!code) {
        state.appliedCoupon = '';
        persist();
        renderCart();
        return;
      }
      if (code === state.config.couponCode.toUpperCase()) {
        state.appliedCoupon = code;
        persist();
        renderCart();
        showToast(`مبروك! تم خصم ${state.config.couponPercent}%`);
      } else {
        showToast('كود الخصم غير صحيح');
      }
    });
    $('#btn-open-address-sheet').addEventListener('click', () => openSheet('sheet-address'));
    $('#btn-go-payment').addEventListener('click', () => {
      if (state.cart.length > 0) showView('payment');
    });

    // Add Address Form
    $('#form-add-address').addEventListener('submit', (e) => {
      e.preventDefault();
      const addr = {
        id: uid('addr'),
        label: $('#addr-label').value.trim() || 'عنوان جديد',
        phone: $('#addr-phone').value.trim(),
        street: $('#addr-street').value.trim(),
        details: $('#addr-details').value.trim(),
        note: $('#addr-note').value.trim()
      };
      state.addresses.unshift(addr);
      state.selectedAddressId = addr.id;
      persist();
      e.target.reset();
      closeSheet('sheet-address');
      renderHome();
      if (state.currentView === 'cart') renderCart();
      showToast('تم حفظ العنوان الجديد');
    });

    // Payment Options
    $('#btn-payment-back').addEventListener('click', () => showView('cart'));
    $$('#view-payment [data-pay]').forEach((row) => {
      row.addEventListener('click', () => {
        state.paymentMethod = row.dataset.pay;
        renderPayment();
      });
    });
    $$('#cod-change-chips .choice-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.codChange = chip.dataset.change;
        $$('#cod-change-chips .choice-chip').forEach((c) =>
          c.classList.toggle('is-selected', c === chip)
        );
      });
    });
    $$('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const txt = document.getElementById(btn.dataset.copyTarget)?.textContent || '';
        try {
          await navigator.clipboard.writeText(txt);
          showToast('تم النسخ بنجاح');
        } catch {
          showToast(txt);
        }
      });
    });
    $('#btn-add-card-demo')?.addEventListener('click', () => {
      showToast('إضافة البطاقات تتفعل بعد ربط بوابة دفع (Paymob/Fawry)');
    });
    $('#toggle-use-bonus').addEventListener('change', (e) => {
      state.useBonus = Boolean(e.target.checked);
      renderPayment();
    });
    $('#btn-place-order').addEventListener('click', placeOrder);

    // Tracking / Orders / Admin Back Buttons
    $('#btn-tracking-home').addEventListener('click', () => showView('home'));
    $('#btn-tracking-orders').addEventListener('click', () => showView('orders'));
    $('#btn-orders-back').addEventListener('click', () => showView('home'));
    $('#btn-admin-back').addEventListener('click', () => showView('home'));

    $$('.admin-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.adminTab = tab.dataset.adminTab;
        renderAdmin();
      });
    });

    // Talabat-style Admin Order Sound controls
    $('#btn-toggle-order-sound')?.addEventListener('click', () => {
      adminSoundEnabled = !adminSoundEnabled;
      try { localStorage.setItem(ORDER_SOUND_KEY, adminSoundEnabled ? '1' : '0'); } catch {}
      if (adminSoundEnabled) {
        unlockAlertAudio();
        playTalabatChime();
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
        showToast('تم تفعيل صوت الطلبات الجديدة ✓');
      } else {
        stopIncomingOrderAlert();
        showToast('تم إيقاف صوت الطلبات');
      }
      renderAdminSoundCard();
    });

    $('#btn-test-order-sound')?.addEventListener('click', () => {
      unlockAlertAudio();
      playTalabatChime();
      try { navigator.vibrate?.([250, 100, 250]); } catch {}
      renderAdminSoundCard();
      showToast('🔔 هذه رنة وصول الطلب الجديد (مثل طلبات)');
    });

    $('#btn-incoming-open')?.addEventListener('click', () => {
      stopIncomingOrderAlert();
      state.adminTab = 'orders';
      showView('admin');
    });

    $('#btn-incoming-silence')?.addEventListener('click', () => {
      stopIncomingOrderAlert();
    });

    // Silently unlock Web Audio on first tap when logged in as admin
    document.addEventListener('pointerdown', () => {
      if (isAdminUser() && adminSoundEnabled && !alertAudioUnlocked) {
        unlockAlertAudio();
      }
    }, { passive: true });
  }

  // Register Service Worker if supported
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  function startFirebaseSync() {
    if (!fbDb || !fbAuth) return;

    // 1. Live center settings & prices listener (instant update on ALL devices!)
    fbDb.collection('settings').doc('center').onSnapshot((doc) => {
      if (doc.exists) {
        state.config = { ...DEFAULT_CONFIG, ...doc.data() };
        renderHome();
        if (state.currentView === 'details') renderDetails();
        if (state.currentView === 'cart') renderCart();
        if (state.currentView === 'payment') renderPayment();
        if (state.currentView === 'admin' && state.adminTab === 'settings') renderAdmin();
      }
    }, () => {});

    // 2. Real Google Auth session listener
    fbAuth.onAuthStateChanged((fbUser) => {
      if (fbOrdersUnsub) { try { fbOrdersUnsub(); } catch {} fbOrdersUnsub = null; }
      if (fbUserUnsub) { try { fbUserUnsub(); } catch {} fbUserUnsub = null; }

      if (!fbUser) {
        state.user = null;
        adminOrdersLoaded = false;
        adminSeenOrderIds = new Set();
        stopIncomingOrderAlert();
        renderAuthUI();
        renderHome();
        return;
      }

      const email = String(fbUser.email || '').trim().toLowerCase();
      state.user = {
        email,
        name: fbUser.displayName || email.split('@')[0],
        picture: fbUser.photoURL || '',
        provider: 'google'
      };
      renderAuthUI();
      renderHome();

      // Sync customer's addresses & loyalty points live
      fbUserUnsub = fbDb.collection('users').doc(email).onSnapshot((doc) => {
        if (doc.exists) {
          const data = doc.data();
          if (Array.isArray(data.addresses) && data.addresses.length > 0) {
            state.addresses = data.addresses;
            state.selectedAddressId = data.selectedAddressId || data.addresses[0].id;
          }
          if (Number.isFinite(Number(data.bonusPoints))) {
            state.bonusPoints = Math.max(0, Math.round(Number(data.bonusPoints)));
          }
          if (Array.isArray(data.bonusHistory)) {
            state.bonusHistory = data.bonusHistory.filter((h) => typeof h?.points === 'number');
          }
          renderHome();
          if (state.currentView === 'payment') renderPayment();
        }
      }, () => {});

      // Subscribe to orders (owner sees ALL orders across all devices + Talabat-style alert on NEW orders)
      if (isAdminUser()) {
        adminOrdersLoaded = false;
        adminSeenOrderIds = new Set();
        fbOrdersUnsub = fbDb.collection('orders').orderBy('createdAtMs', 'desc').limit(100).onSnapshot((snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (!adminOrdersLoaded) {
            list.forEach((o) => adminSeenOrderIds.add(o.id));
            adminOrdersLoaded = true;
          } else {
            const newlyArrived = list.filter((o) => !adminSeenOrderIds.has(o.id));
            list.forEach((o) => adminSeenOrderIds.add(o.id));
            const newestPending = newlyArrived.find((o) => Number(o.statusIndex || 0) === 0);
            if (newestPending) {
              startIncomingOrderAlert(newestPending);
            }
          }
          state.allOrders = list;
          state.orders = state.allOrders.filter((o) => String(o.customerEmail || '').toLowerCase() === email);
          renderHome();
          if (state.currentView === 'admin') renderAdmin();
          if (state.currentView === 'orders') renderOrders();
          if (state.currentView === 'tracking') renderTracking();
        }, () => {});
      } else {
        fbOrdersUnsub = fbDb.collection('orders').where('customerEmail', '==', email).onSnapshot((snap) => {
          state.orders = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
          renderHome();
          if (state.currentView === 'orders') renderOrders();
          if (state.currentView === 'tracking') renderTracking();
        }, () => {});
      }
    });
  }

  // Initialize
  bindEvents();
  renderHome();
  startFirebaseSync();
})();
