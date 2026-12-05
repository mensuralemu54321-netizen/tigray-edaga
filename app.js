// ==============================
// 0. SUPABASE CLIENT INITIALIZATION
// ==============================
const SUPABASE_URL = 'https://xrufshiunhxbaudqkpeu.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhydWZzaGl1bmh4YmF1ZHFrcGV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMTgxMDksImV4cCI6MjExMTU5NDEwOX0.ig0GMs9ueZB_a_taKo8fZF62nHc7d_TQgRKmg7HTtOU';
const ADMIN_EMAIL = 'mensuralemu123@gmail.com';

// Capture referral ID (?ref=<user_id>)
try {
  const refParam = new URLSearchParams(window.location.search).get('ref');
  if (refParam && refParam.length > 10) {
    localStorage.setItem('mchot_pending_ref', refParam);
  }
} catch (e) {}

let _lastBackPressTime = 0;
let _handlingPopState = false;

function pushAppNavState(tag) {
  if (_handlingPopState) return;
  try {
    window.history.pushState({ mchotNav: true, tag: tag || 'view' }, '');
  } catch (e) {}
}

try {
  window.history.replaceState({ mchotNav: true, tag: 'home' }, '');
} catch (e) {}

window.addEventListener('popstate', () => {
  _handlingPopState = true;
  try {
    const receiptModal = document.getElementById('receipt-lightbox-modal');
    if (receiptModal && !receiptModal.classList.contains('hidden')) {
      closeReceiptLightbox();
      return;
    }
    const digitalReceiptModal = document.getElementById('digital-receipt-modal');
    if (digitalReceiptModal && !digitalReceiptModal.classList.contains('hidden')) {
      closeDigitalReceiptModal();
      return;
    }
    const supportModal = document.getElementById('support-modal');
    if (supportModal && !supportModal.classList.contains('hidden')) {
      supportModal.classList.add('hidden');
      return;
    }
    const confirmModal = document.getElementById('confirm-modal');
    if (confirmModal && !confirmModal.classList.contains('hidden')) {
      closeConfirmModal();
      return;
    }
    if (state.authOpen) {
      state.authOpen = false;
      renderAll();
      return;
    }
    if (state.settingsOpen) {
      state.settingsOpen = false;
      renderSettingsModal();
      return;
    }
    if (state.activeChatAdId) {
      closeChatModal();
      return;
    }
    if (state.selectedSellerKey) {
      state.selectedSellerKey = null;
      renderSellerModal();
      return;
    }
    const subviewModal = document.getElementById('subview-modal');
    if (state.activeSubview || (subviewModal && !subviewModal.classList.contains('hidden'))) {
      state.activeSubview = null;
      if (subviewModal) subviewModal.classList.add('hidden');
      return;
    }
    if (state.selectedAdId) {
      closeAdModal();
      return;
    }
    if (state.activeTab !== 'home') {
      state.activeTab = 'home';
      renderBottomNav();
      renderActiveView();
      return;
    }
    const now = Date.now();
    if (now - _lastBackPressTime < 2000) {
      window.history.back();
      return;
    }
    _lastBackPressTime = now;
    try { window.history.pushState({ mchotNav: true, tag: 'home' }, ''); } catch (e) {}
    const exitMsg = state.lang === 'ti'
      ? 'ንምውጻእ ደጊምኩም ጠውቑ'
      : state.lang === 'am'
        ? 'ለመውጣት እንደገና ይጫኑ'
        : 'Press Back again to exit';
    showToast(exitMsg);
  } finally {
    _handlingPopState = false;
  }
});

const OAUTH_REDIRECT_URL = 'https://mensuralemu54321-netizen.github.io/tigray-edaga/';

async function loginWithGoogle() {
  if (!supabaseClient) {
    showToast('Supabase not connected');
    return;
  }
  try {
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: OAUTH_REDIRECT_URL }
    });
    if (error) showToast(error.message);
  } catch (err) {
    showToast('Google Sign-In error');
  }
}

async function loginWithFacebook() {
  if (!supabaseClient) {
    showToast('Supabase not connected');
    return;
  }
  try {
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'facebook',
      options: { redirectTo: OAUTH_REDIRECT_URL }
    });
    if (error) showToast(error.message);
  } catch (err) {
    showToast('Facebook Sign-In error');
  }
}
let currentUser = null;
const SHARE_BASE_URL = 'https://mensuralemu54321-netizen.github.io/tigray-edaga/';
const supabaseClient = (window.supabase && typeof window.supabase.createClient === 'function')
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

// ==============================
// 1. TRANSLATIONS (ti / am / en)
// ==============================
const I18N = {
  ti: {
    appTitle: 'ምቾት ዕዳጋ',
    appSubtitle: 'ዲጂታል ዕዳጋ — Mchot Market',
    searchPlaceholder: 'እንታይ ትደልዩ ኣለኹም...',
    categoriesHeading: 'ምድባት',
    showAllCategories: 'ኩሉ ኣርኢ',
    listingsHeading: 'ዝርዝር ማስታወቂያታት',
    resultsSuffix: 'ንብረት',
    currency: 'ብር',
    vip: 'VIP',
    verifiedBadge: 'ዝተረጋገጸ ድኳን ✓',
    verifiedShort: '✓ ዝተረጋገጸ',
    soldBadge: 'ተሸይጡ',
    condNew: 'ሓዲሽ',
    condUsed: 'ዘገልገሉ',
    sortOptions: {
      newest: 'በሓዲሽነት',
      price_asc: 'ዋጋ፦ ካብ ትሑት ናብ ልዑል',
      price_desc: 'ዋጋ፦ ካብ ልዑል ናብ ትሑት'
    },
    emptyTitle: 'ዝኾነ ማስታወቂያ ኣይተረኽበን',
    emptyDesc: 'ናይ ከተማ ወይ ድማ ናይ ፍለጋ ቃል ቀይርኩም ፈትኑ።',
    emptyReset: 'ኩሉ ኣርኢ',
    nav: {
      home: 'መበገሲ',
      saved: 'ዝተዓቀቡ',
      sell: 'ሽጥ',
      messages: 'መልእኽቲ',
      profile: 'ፕሮፋይል'
    },
    savedView: {
      heading: 'ዝተዓቀቡ ማስታወቂያታት',
      emptyTitle: 'ዝተዓቀበ ኣቕሓ የለን',
      emptyDesc: 'ኣብ ማንም ማስታወቂያ ዘሎ ❤️ ምልክት ብምጥዋቕ ንብረት ዕቀቡ።',
      browseBtn: 'ማስታወቂያታት ርአ',
      savedToast: 'ኣብ «ዝተዓቀቡ» ተዓቂቡ ኣሎ ❤️',
      removedToast: 'ካብ «ዝተዓቀቡ» ወጺኡ ኣሎ'
    },
    sellView: {
      heading: 'ሓዲሽ ኣቕሓ ለጥፍ (+ ሽጥ)',
      subheading: 'ፎቶ ብቐሊሉ ተጸሚቑ ይለጠፍ',
      photoLabel: 'ፎቶ ኣቕሓ',
      photoCta: 'ፎቶ ንምምራጽ ኣብዚ ጠውቑ (Max 800px)',
      compressionSummary: 'መጠን ፎቶ፦ {orig} → {comp} ({pct}% ቀኒሱ)',
      titleLabel: 'ርእሲ ማስታወቂያ *',
      titlePlaceholder: 'ንኣብነት፦ Samsung A54 ወይ ሶፋ...',
      categoryLabel: 'ምድብ *',
      cityLabel: 'ከተማ *',
      priceLabel: 'ዋጋ (ብር) *',
      pricePlaceholder: 'ንኣብነት፦ 15000',
      conditionLabel: 'ኩነታት *',
      phoneLabel: 'ቁጽሪ ስልኪ *',
      phonePlaceholder: '0914...',
      sellerLabel: 'ስምኩም (ኣማራጺ)',
      sellerPlaceholder: 'ንኣብነት፦ ኣብርሃ',
      descLabel: 'ሓጺር መግለጺ (ኣማራጺ)',
      descPlaceholder: 'ብዛዕባ እቲ ኣቕሓ ዝርዝር ሓበሬታ...',
      submitBtn: 'ማስታወቂያ ለጥፍ',
      postedToast: 'ማስታወቂያኹም ብዓወት ተለጢፉ ኣሎ! 🎉',
      defaultSeller: 'ተጠቃሚ ምቾት ዕዳጋ',
      justNow: 'ሕጂ'
    },
    profileView: {
      statsTemplate: '{ads} ዝተለጠፉ • {saved} ዝተዓቀቡ • {pts} ነጥቢ',
      postNewBtn: '+ ሓዲሽ ሽጥ',
      myAdsHeading: 'ናተይ ማስታወቂያታት',
      emptyTitle: 'ክሳብ ሕጂ ዝለጠፍኩምዎ ኣቕሓ የለን',
      emptyDesc: '«+ ሽጥ» ብምጥዋቕ ቀዳማይ ማስታወቂያኹም ለጥፉ።',
      markSold: 'ተሸይጡ በል',
      markAvailable: 'ገና ኣሎ በል',
      deleteBtn: 'ሰርዝ',
      soldToast: 'እቲ ኣቕሓ «ተሸይጡ» ተባሂሉ ተመዝጊቡ።',
      availableToast: 'እቲ ኣቕሓ ዳግም ንመሸጣ ክፉት ኮይኑ።',
      deletedToast: 'ማስታወቂያ ተሰሪዙ ኣሎ።',
      cards: {
        adverts: { icon: '📦', title: 'ናተይ ማስታወቂያታት', sub: '{n} ንብረት' },
        earn: { icon: '💰', title: 'ገንዘብ ርኸብ', sub: 'ኮሚሽን & Referral' },
        feedback: { icon: '⭐', title: 'ግብረመልሲ', sub: '{n} ግምገማታት' },
        faq: { icon: '❓', title: 'ተደጋገምቲ ሕቶታት', sub: '5 ሕቶን መልስን' },
        notifications: { icon: '🔔', title: 'መፍለጢታት', sub: 'ትእዛዝን ቻትን' },
        rewards: { icon: '🎮', title: 'ማእከል ጸወታን ሽልማትን', sub: '{pts} ነጥቢ' },
        followers: { icon: '👥', title: 'ተኸተልቲ', sub: '{n} ተኸተልቲ' },
        orders: { icon: '🚚', title: 'ትእዛዛተይ', sub: '{n} ትእዛዛት' }
      }
    },
    v4: {
      protectionBtn: 'ብውሕስና ኣዝዝ (Buy with Protection + Delivery)',
      orderFormTitle: 'ብውሕስና መእዘዚ ፎርም',
      buyerNamePh: 'ሙሉእ ስምኩም *',
      buyerPhonePh: 'ቁጽሪ ስልኪ *',
      deliveryAddrPh: 'ዝርዝር ኣድራሻ (ንኣብነት፦ ሓወልቲ / ሮማናት) *',
      orderTotalLabel: 'ጠቕላላ ዋጋ (ምስ መብጽሒ 250 ብር)፦',
      submitOrderBtn: 'ትእዛዝ ኣረጋግጽ',
      orderPlacedToast: 'ትእዛዝኩም ብውሕስና ተቐቢልናዮ ኣለና! ኣብ «ትእዛዛተይ» ክትከታተልዎ ትኽእሉ ኢኹም።',
      ordersHeading: 'ናተይ ትእዛዛት (Order Tracking)',
      ordersEmpty: 'ክሳብ ሕጂ ብውሕስና ዝተኣዘዘ ኣቕሓ የለን።',
      steps: ['ተቐቢሉ', 'ኣብ መንገዲ', 'ተረኪቡ'],
      advanceStepBtn: 'ቀጻሊ ደረጃ ኣሳልጥ →',
      orderCompletedLabel: '✓ ተረኪቡ ተዛዚሙ',
      reviewsHeading: 'ግምገማ ደንበኛታት (Reviews)',
      noReviews: 'ክሳብ ሕጂ ግምገማ የለን — ቀዳማይ ኩኑ!',
      rateLabel: 'ነጥብኹም፦',
      reviewAuthorPh: 'ስምኩም *',
      reviewCommentPh: 'ርእይቶኹም ጽሓፉ...',
      reviewSubmitBtn: 'ስደድ',
      reviewAddedToast: 'ግምገማኹም ተወሲኹ ኣሎ! የቐንየልና።',
      adminTitle: 'Admin Mode (ምምሕዳር)',
      adminDesc: 'ዝኾነ ማስታወቂያ Verified ወይ VIP ንምግባር',
      adminPanelHeading: 'ኩሎም ማስታወቂያታት — Verified & VIP መቆጻጸሪ',
      adminVerifiedLabel: 'Verified ✓',
      adminVipLabel: 'VIP ★'
    },
    v5: {
      earnDesc: 'ኣዕሩኽኩም ወይ ድኳናት ናብ ምቾት ዕዳጋ ብምዕዳም ካብ ነፍሲ ወከፍ ዝተረጋገጸ ሽያጭ 5% ኮሚሽን ርኸቡ!',
      referralCodeLabel: 'ናትኩም ናይ ዕድመ ኮድ፦',
      copyCodeBtn: 'ኮድ ቅዳሕ',
      copiedToast: 'ናይ ዕድመ ኮድ ተቐዲሑ ኣሎ!',
      invitedCount: 'ዝተዓደሙ ኣዕሩኽ፦ {n} • ዝተኣከበ ኮሚሽን፦ {amt} ብር',
      simulateInviteBtn: '+ ዕድመ ፈትን (+50 ብር)',
      feedbackEmpty: 'ክሳብ ሕጂ ዝተውሃበ ግብረመልሲ የለን።',
      faqs: [
        { q: 'ምቾት ዕዳጋ እንታይ እዩ?', a: 'ኣብ ትግራይ ዝርከቡ ሸየጥትን ዓደግትን ብቐጥታን ብውሕስናን ዝራኸቡሉ ዲጂታል ዕዳጋ እዩ።' },
        { q: '«ዝተረጋገጸ ድኳን ✓» እንታይ ማለት እዩ?', a: 'መንነቶምን ኣድራሻኦምን ብምቾት ዕዳጋ ዝተረጋገጹ ታማኒ ድኳናት እዮም።' },
        { q: '«ብውሕስና ኣዝዝ» ከመይ ይሰርሕ?', a: 'ዓዳጋይ እቲ ኣቕሓ ብደሓን ክሳብ ዝረክብ ገንዘቡ ብውሕስና ይተሓዝ፤ ተረኪቡ ምስ ኣረጋገጸ ጥራሕ ናብ ሸያጣይ ይመሓላለፍ።' },
        { q: 'ስልኪ ፎቶ ምጽማቕ ንምንታይ ይጠቅም?', a: 'ዝተለጠፉ ፎቶታት ብውሑድ ዳታ ቀልጢፎም ክኽፈቱን ናይ ስልኪ ቦታ ክቑጥቡን ይሕግዝ።' },
        { q: 'ከመይ ጌረ ኣቕሓ ይሸይጥ?', a: 'ካብ ታሕቲ «+ ሽጥ» ብምጥዋቕ ፎቶን ሓበሬታን መሊእኩም ብነጻ ምልጣፍ ትኽእሉ።' }
      ],
      notifEmpty: 'ኩሉ መፍለጢታት ተነቢቡ ኣሎ።',
      markAllReadBtn: 'ኩሉ ከም ዝተነበበ ምልክት ግበር',
      rewardsTitle: 'መዓልታዊ ሽልማትን ጸወታን',
      rewardsBalance: 'ጠቕላላ ነጥብኹም፦',
      dailyCheckinBtn: '🎁 መዓልታዊ ነጥቢ ውሰድ (+25)',
      dailyDoneLabel: '✓ ናይ ሎሚ መዓልታዊ ነጥቢ ወሲድኩም ኣለኹም',
      spinBtn: '🎰 ናይ ዕድል መንኰርኰር ኣዙር!',
      spinWonToast: 'እንኳዕ ደስ በለኩም! +{pts} ነጥቢ ረኺብኩም 🎉',
      checkinWonToast: 'ናይ ሎሚ +25 ነጥቢ ተወሲኹ ኣሎ! 🎁',
      followersDesc: 'ድኳንኩም ዝከታተሉ ዓማዊል፦',
      settingsTitle: 'ቅንብራት (Settings)',
      secAccount: 'ሕሳብ (Account)',
      secPrivacy: 'ብሕትውናን መፍለጢታትን',
      secApp: 'ኣፕሊኬሽንን ትርኢትን',
      secSecurity: 'ድሕንነት (Security)',
      setPersonalInfo: 'ውልቃዊ ሓበሬታ (ስም፣ ከተማ፣ ባዮ)',
      setPhones: 'ቁጽርታት ስልኪ',
      setEmail: 'ኢሜይል ቀይር',
      setLanguage: 'ቋንቋ ቀይር',
      saveBtn: 'ዓቅብ',
      savedSettingsToast: 'ቅንብር ብዓወት ተዓቂቡ ኣሎ ✓',
      allowChats: 'ቻት / ዝርርብ ፍቐድ',
      allowFeedback: 'ግብረመልሲ ፍቐድ',
      inAppCalls: 'ኣብ ውሽጢ ኣፕ ጻውዒት',
      manageNotifs: 'መፍለጢታት ኣመሓድር',
      aboutTitle: 'ብዛዕባ ምቾት ዕዳጋ',
      aboutBody: 'ምቾት ዕዳጋ (v5) ንህዝቢ ትግራይ ዝተዳለወ ዘመናዊ Hybrid ናይ ዕዳጋ መተግበሪ እዩ።',
      checkConn: 'ርክብ ኢንተርነት ኣረጋግጽ',
      connOnline: '🟢 ኢንተርነትኩም ይሰርሕ ኣሎ (Online)',
      connOffline: '🔴 ኢንተርነት የለን (Offline)',
      rateUs: 'ነጥቢ ሃቡና (Rate Us)',
      rateThanks: 'ስለ ዝሃብኩምና {n}★ ነጥቢ ነመስግን!',
      darkMode: 'ጸሊም ትርኢት (Dark Mode)',
      themeLight: 'ቀትሪ (Light)',
      themeDark: 'ጸሊም (Dark)',
      themeSystem: 'ሲስተም (System)',
      changePass: 'ፓስዎርድ ቀይር',
      currPassPh: 'ናይ ሕጂ ፓስዎርድ',
      newPassPh: 'ሓዲሽ ፓስዎርድ',
      passChangedToast: 'ፓስዎርድ ብዓወት ተቐይሩ ኣሎ 🔒',
      deleteAccount: 'ኣካውንተይ ንሓዋሩ ሰርዝ',
      deleteConfirmTitle: 'ኣካውንት ይሰረዝ ድዩ?',
      deleteConfirmDesc: 'ኩሉ ዝተዓቀበ ዳታ (ማስታወቂያታት፣ ቻት፣ ትእዛዛት) ክጠፍእ እዩ።',
      logoutBtn: 'ውጻእ (Log Out)',
      logoutConfirmTitle: 'ካብ ኣካውንት ክትወጹ ዲኹም?',
      logoutConfirmDesc: 'ብድሕሪኡ ዳግም ክትኣትዉ ትኽእሉ ኢኹም።',
      loggedOutToast: 'ካብ ኣካውንትኩም ወጺእኩም ኣለኹም።',
      deletedAccToast: 'ኣካውንትን ኩሉ ዳታን ተሰሪዙ ኣሎ።',
      cancelBtn: 'ሰርዝ',
      confirmBtn: 'እወ፣ ኣረጋግጽ',
      changePhoto: 'ፎቶ ቀይር', removePhoto: 'ፎቶ ኣጥፍእ', photoSavedToast: 'ፎቶ ፕሮፋይል ተዓቂቡ ኣሎ 📷', photoRemovedToast: 'ፎቶ ፕሮፋይል ተሰሪዙ ኣሎ', bioPh: 'ሓጺር መግለጺ (Bio)...',
      emailPh: 'email@example.com'
    },
    auth: {
      welcomeDesc: 'ኣብ ትግራይ ዝርከቡ ሸየጥትን ዓደግትን ብቐጥታን ብውሕስናን ዝራኸቡሉ ዘመናዊ ዲጂታል ዕዳጋ።',
      wlcLogin: 'እቶ (Login)',
      wlcSignup: 'ሓድሽ ኣካውንት ፍጠር',
      wlcGuest: 'ከም ጋሻ ርአ',
      continueGoogle: 'ብGoogle ቀጽል',
      continueFacebook: 'ብFacebook ቀጽል',
      continueEmail: 'ብኢሜይል ቀጽል',
      orContinueEmail: 'ወይ ብኢሜይል ቀጽል',
      noAccountCreate: 'ኣካውንት የብልካን ድዩ? ፍጠር',
      footerPrompt: 'ኣካውንት የብልካን ድዩ?',
      createBtn: 'ፍጠር',
      hasAccountPrompt: 'ኣካውንት ኣለካ ድዩ?',
      loginBackBtn: 'እቶ',
      guestTitle: 'ጋሻ ተጠቃሚ (Guest)',
      loginTitle: 'ናብ ሕሳብኩም እተዉ',
      signupTitle: 'ሓዲሽ ሕሳብ ክፈቱ',
      loginTab: 'እቶ (Login)',
      signupTab: 'ተመዝገብ (Sign Up)',
      fullNamePh: 'ሙሉእ ስም (Full Name)',
      phonePh: 'ቁጽሪ ስልኪ (Phone)',
      selectCityPrompt: 'ከተማ ምረጽ (Select City)',
      emailPh: 'ኢሜይል (Email)',
      passwordPh: 'ፓስወርድ (Password)',
      loginBtn: 'እቶ (Login)',
      signupBtn: 'ተመዝገብ (Sign Up)',
      authPromptMsg: 'ማስታወቂያ ንምልጣፍን ንምምሕዳርን ናብ ሕሳብኩም እተዉ ወይ ተመዝገቡ።',
      loginRequiredToast: 'ቅድሚ እቃ ምልጣፍ ናብ ሕሳብኩም እተዉ!',
      confirmEmailMsg: 'ናብ ኢሜይልኩም መረጋገጺ ሊንክ ተላኢኹ ኣሎ! ኢሜይልኩም ኣረጋጊጽኩም እተዉ።',
      loginSuccessToast: 'ብዓወት ኣቲኹም ኣለኹም! ✓',
      emptyDbTitle: 'ክሳብ ሕጂ ዝተለጠፈ ማስታወቂያ የለን',
      emptyDbDesc: '«+ ሽጥ» ብምጥዋቕ ቀዳማይ ኣቕሓ ኣብ ምቾት ዕዳጋ ለጥፉ!',
      postFirstBtn: '+ ቀዳማይ ኣቕሓ ለጥፍ',
      shareCopiedToast: 'ሊንክ ማስታወቂያ ተቐዲሑ ኣሎ! 🔗',
      uploadingToast: 'ኣብ ምጽዓን ኣሎ...'
    },
    mapSection: {
      heading: 'መገኛ ቦታን ካርታን',
      landmarkLabel: 'ኣብ ጥቓ ዝርከብ ምልክት (Landmark)',
      landmarkPh: 'ንኣብነት፦ ኣብ ጥቓ ሮማናት...',
      useMyLoc: '📍 ቦታይ ውሰድ',
      locCaptured: '✓ ቦታ ተወሲዱ፦ {lat}, {lng}',
      distanceText: '{km} km ርሕቀት',
      directions: 'መገዲ ምራሕ',
      openGmaps: 'ኣብ Google Maps ክፈት',
      copyCoords: 'መጋጠምታት ቅዳሕ',
      copiedToast: 'ተቐዲሑ!',
      postSimilar: '+ ተመሳሳሊ ዝርዝር ለጥፍ',
      similarHeading: 'ተመሳሰልቲ ዝርዝራት',
      relatedHeading: 'ተዛመድቲ ዝርዝራት'
    },
    sellerProfile: {
      title: 'ፕሮፋይል ሸያጢ',
      viewCue: 'ፕሮፋይል ርአ →',
      roleSeller: 'ሸያጢ',
      sellingSince: 'ካብ {year} ጀሚሩ ይሸይጥ',
      online: 'ኦንላይን 🟢',
      offline: 'ኦፍላይን ⚪',
      trusted: '🛡️ እሙን ተጠቃሚ',
      followers: 'ሰዓብቲ',
      listings: 'ዝርዝራት',
      completed: 'ዝተዛዘሙ',
      follow: '+ ተኸተል',
      following: '✓ ትኸታተል ኣለኻ',
      chatBtn: 'ቻት ግበር',
      activeListings: 'ንጡፍ ዝርዝራት',
      seeAll: 'ኩሉ ርአ',
      shareSeller: 'ሻጭን ኣጋራ',
      reportSeller: 'ሪፖርት ግበር',
      sharedToast: 'ሊንክ ፕሮፋይል ሸያጢ ተቐዲሑ!',
      reportedToast: 'ሪፖርት ሸያጢ ተላኢኹ። የቐንየልና!'
    },
    modal: {
      back: 'ተመለስ',
      descHeading: 'ዝርዝር መግለጺ',
      sellerHeading: 'ሓበሬታ ሸያጣይ',
      memberSince: 'ካብ {year} ኣባል',
      callBtn: 'ደውል (Call)',
      chatBtn: 'ቻት ግበር (Chat)',
      offerBtn: 'ዋጋ ተደራደር (Make Offer)',
      offerPriceLabel: 'ዘቕርብዎ ዋጋ (ብብር)',
      offerNotePlaceholder: 'ሓጺር መልእኽቲ (ኣማራጺ)...',
      offerSubmit: 'ዋጋ ስደድ',
      cancel: 'ሰርዝ',
      offerSentToast: 'ዋጋኹም ናብ ሸያጣይ ተላኢኹ! ኣብ «መልእኽቲ» ክትርእይዎ ትኽእሉ ኢኹም።',
      callToast: 'ቁጽሪ ስልኪ ሸያጣይ፦ {phone}',
      safetyTitle: 'ናይ ድሕንነት መጠንቀቕታ (Safety Tips)',
      safetyTips: [
        'ንብረቱ ብኣካል ከይረኣኹምን ከይመርመርኩምን ገንዘብ ኣይትኽፈሉ።',
        'ኩሉ ግዜ ሰብ ኣብ ዘለዎ ህዝባዊ ቦታ ተራኸቡ።',
        'ቅድሚ ምኽፋልኩም እቲ ኣቕሓ ብትኽክል ከም ዝሰርሕ ኣረጋግጹ።'
      ],
      reportBtn: 'ማስታወቂያ ሪፖርት ግበር (Report Ad)',
      reportPrompt: 'ምኽንያት ሪፖርት ምረጹ፦',
      reportReasons: [
        'ናይ ሓሶት ወይ ዘታልል ማስታወቂያ',
        'እቲ ኣቕሓ ድሮ ተሸይጡ እዩ',
        'ዘይምልከት ምድብ ወይ ዋጋ',
        'ስፓም / ተደጋጋሚ ማስታወቂያ'
      ],
      reportSubmit: 'ሪፖርት ስደድ',
      reportSentToast: 'ሪፖርትኹም ተቐቢልናዮ ኣለና። የቐንየልና!'
    },
    chat: {
      inputPlaceholder: 'መልእኽቲ ጽሓፉ...',
      sendBtn: 'ስደድ',
      emptyPrompt: 'ምስ ሸያጣይ ዝርርብ ንምጅማር ካብ ታሕቲ ቀልጢፍኩም ምረጹ ወይ መልእኽቲ ጽሓፉ።',
      offerPrefix: '🤝 ዝቐረበ ዋጋ፦',
      quickReplies: [
        'እዚ ኣቕሓ ገና ኣሎ ድዩ?',
        'ዋጋ ይቕንስ ድዩ?',
        'ኣበይ ክንራኸብ ንኽእል?'
      ]
    },
    messagesView: {
      heading: 'ዝተጀመሩ ቻታትን ዝርርባትን',
      emptyTitle: 'ክሳብ ሕጂ ዝኾነ መልእኽቲ የለን',
      emptyDesc: 'ኣብ ማንም ማስታወቂያ «ቻት ግበር» ወይ «ዋጋ ተደራደር» ብምጥዋቕ ምስ ሸያጣይ ዝርርብ ጀምሩ።',
      browseBtn: 'ማስታወቂያታት ርአ'
    },
    pay: {
      payMethodLabel: 'መገዲ ክፍሊት ምረጹ (Payment Method)',
      telebirrLabel: '📱 ቴሌብር — ብውሕስና (Escrow)',
      cbeLabel: '🏦 ንግድ ባንክ (CBE) — ብውሕስና (Escrow)',
      codLabel: '💵 ኣብ ኢድ ምስ በጽሐ (Cash on Delivery)',
      escrowTrustNote: '🛡️ ምቾት ዕዳጋ ክፍሊትኩም ኣብ ውሕስና (Escrow) ሒዙ ኣቕሓ ብሰላም ክሳብ ዝበጽሓኩም ይሕልዎ።',
      telebirrAccTitle: 'ቁጽሪ ቴሌብር (Telebirr Escrow)',
      cbeAccTitle: 'ቁጽሪ ሕሳብ ንግድ ባንክ (CBE Escrow)',
      copyBtn: '📋 ቅዳሕ',
      copiedToast: 'ቁጽሪ ሕሳብ ተቐዲሑ ኣሎ! ✓',
      txRefPh: 'መለለዪ ቁጽሪ ክፍሊት (ስእሊ ደረሰኝ እንተኣእቲኹም ባዶ ክተርፍ ይኽእል)',
      txRefRequiredToast: 'በጃኹም ስእሊ ደረሰኝ ወይ መለለዪ ቁጽሪ ክፍሊት (ሓደ ጥራይ) ኣእትዉ!',
      receiptLabel: 'ስእሊ ደረሰኝ ወይ መለለዪ ቁጽሪ ክፍሊት (ሓደ ጥራይ ኣእትዉ)',
      receiptBtn: '📸 ስእሊ ደረሰኝ ኣእቱ',
      receiptReady: 'ስእሊ ደረሰኝ ተዳልዩ ኣሎ ✓',
      amountDueLabel: 'ዝኽፈል ጠቕላላ ዋጋ (Amount to Pay)',
      adminAdsTab: '📦 ማስታወቂያታት',
      protectedOrdersHeading: '🛡️ ብውሕስና ትእዛዛት (Protected Orders)',
      noProtectedOrders: 'ክሳብ ሕጂ ብውሕስና ዝተኣዘዘ ትእዛዝ የለን።',
      statusPending: 'ተጸባዪ (Pending)',
      statusVerified: 'ተኸፊሉ & ተረጋጊጹ (Paid & Verified)',
      statusDelivered: 'በጺሑ (Delivered)',
      orderStatusUpdatedToast: 'ኩነታት ትእዛዝ ተሓዲሱ ኣሎ! ✓'
    },
  },
  am: {
    appTitle: 'ምቾት ገበያ',
    appSubtitle: 'የምቾት ዲጂታል ገበያ',
    searchPlaceholder: 'ምን ይፈልጋሉ...',
    categoriesHeading: 'ምድቦች',
    showAllCategories: 'ሁሉንም አሳይ',
    listingsHeading: 'የማስታወቂያ ዝርዝር',
    resultsSuffix: 'እቃዎች',
    currency: 'ብር',
    vip: 'VIP',
    verifiedBadge: 'የተረጋገጠ ሱቅ ✓',
    verifiedShort: '✓ የተረጋገጠ',
    soldBadge: 'ተሽጧል',
    condNew: 'አዲስ',
    condUsed: 'ያገለገለ',
    sortOptions: {
      newest: 'በአዲስነት',
      price_asc: 'ዋጋ፦ ከዝቅተኛ ወደ ከፍተኛ',
      price_desc: 'ዋጋ፦ ከከፍተኛ ወደ ዝቅተኛ'
    },
    emptyTitle: 'ምንም ማስታወቂያ አልተገኘም',
    emptyDesc: 'ከተማውን ወይም የፍለጋ ቃሉን ቀይረው ይሞክሩ።',
    emptyReset: 'ሁሉንም አሳይ',
    nav: {
      home: 'መነሻ',
      saved: 'የተወደዱ',
      sell: 'ሽጥ',
      messages: 'መልእክቶች',
      profile: 'ፕሮፋይል'
    },
    savedView: {
      heading: 'የተወደዱ ማስታወቂያዎች',
      emptyTitle: 'ምንም የተወደደ እቃ የለም',
      emptyDesc: 'በማንኛውም እቃ ላይ ❤️ በመጫን እዚህ ማስቀመጥ ይችላሉ።',
      browseBtn: 'ማስታወቂያዎችን ይመልከቱ',
      savedToast: 'በ«የተወደዱ» ውስጥ ተቀምጧል ❤️',
      removedToast: 'ከ«የተወደዱ» ተወግዷል'
    },
    sellView: {
      heading: 'አዲስ እቃ ለጥፍ (+ ሽጥ)',
      subheading: 'ፎቶው በራሱ ተጨምቆ ይለጠፋል',
      photoLabel: 'የእቃው ፎቶ',
      photoCta: 'ፎቶ ለመምረጥ እዚህ ይጫኑ (Max 800px)',
      compressionSummary: 'የፎቶ መጠን፦ {orig} → {comp} ({pct}% ቀንሷል)',
      titleLabel: 'የማስታወቂያ ርዕስ *',
      titlePlaceholder: 'ለምሳሌ፦ Samsung A54 ወይም ሶፋ...',
      categoryLabel: 'ምድብ *',
      cityLabel: 'ከተማ *',
      priceLabel: 'ዋጋ (ብር) *',
      pricePlaceholder: 'ለምሳሌ፦ 15000',
      conditionLabel: 'ሁኔታ *',
      phoneLabel: 'ስልክ ቁጥር *',
      phonePlaceholder: '0914...',
      sellerLabel: 'ስምዎ (አማራጭ)',
      sellerPlaceholder: 'ለምሳሌ፦ አብርሃ',
      descLabel: 'አጭር መግለጫ (አማራጭ)',
      descPlaceholder: 'ስለ እቃው ዝርዝር መረጃ...',
      submitBtn: 'ማስታወቂያውን ለጥፍ',
      postedToast: 'ማስታወቂያዎ በተሳካ ሁኔታ ተለጥፏል! 🎉',
      defaultSeller: 'የምቾት ገበያ ተጠቃሚ',
      justNow: 'አሁን'
    },
    profileView: {
      statsTemplate: '{ads} የተለጠፉ • {saved} የተወደዱ • {pts} ነጥብ',
      postNewBtn: '+ አዲስ ሽጥ',
      myAdsHeading: 'የእኔ ማስታወቂያዎች',
      emptyTitle: 'እስካሁን የለጠፉት እቃ የለም',
      emptyDesc: '«+ ሽጥ»ን በመጫን የመጀመሪያ ማስታወቂያዎን ይለጥፉ።',
      markSold: 'ተሽጧል በል',
      markAvailable: 'ገና አለ በል',
      deleteBtn: 'ሰርዝ',
      soldToast: 'እቃው «ተሽጧል» ተብሎ ተመዝግቧል።',
      availableToast: 'እቃው እንደገና ለሽያጭ ክፍት ሆኗል።',
      deletedToast: 'ማስታወቂያው ተሰርዟል።',
      cards: {
        adverts: { icon: '📦', title: 'የእኔ ማስታወቂያዎች', sub: '{n} እቃዎች' },
        earn: { icon: '💰', title: 'ገንዘብ ያግኙ', sub: 'ኮሚሽን & Referral' },
        feedback: { icon: '⭐', title: 'ግብረመልስ', sub: '{n} ግምገማዎች' },
        faq: { icon: '❓', title: 'ተደጋጋሚ ጥያቄዎች', sub: '5 ጥያቄና መልስ' },
        notifications: { icon: '🔔', title: 'ማሳወቂያዎች', sub: 'ትዕዛዝና ቻት' },
        rewards: { icon: '🎮', title: 'የሽልማት/ጨዋታ ማዕከል', sub: '{pts} ነጥብ' },
        followers: { icon: '👥', title: 'ተከታታዮች', sub: '{n} ተከታታዮች' },
        orders: { icon: '🚚', title: 'ትዕዛዞቼ', sub: '{n} ትዕዛዞች' }
      }
    },
    v4: {
      protectionBtn: 'በዋስትና እዘዝ (Buy with Protection + Delivery)',
      orderFormTitle: 'በዋስትና የማዘዣ ፎርም',
      buyerNamePh: 'ሙሉ ስምዎ *',
      buyerPhonePh: 'ስልክ ቁጥር *',
      deliveryAddrPh: 'ዝርዝር አድራሻ (ለምሳሌ፦ ሀወልቲ / ሮማናት) *',
      orderTotalLabel: 'ጠቅላላ ዋጋ (ከማድረሻ 250 ብር ጋር)፦',
      submitOrderBtn: 'ትዕዛዙን አረጋግጥ',
      orderPlacedToast: 'ትዕዛዝዎ በዋስትና ተቀብለናል! በ«ትዕዛዞቼ» ውስጥ መከታተል ይችላሉ።',
      ordersHeading: 'የእኔ ትዕዛዞች (Order Tracking)',
      ordersEmpty: 'እስካሁን በዋስትና የታዘዘ እቃ የለም።',
      steps: ['ተቀብሏል', 'በመንገድ ላይ', 'ተረክቧል'],
      advanceStepBtn: 'ቀጣይ ደረጃ አሳልፍ →',
      orderCompletedLabel: '✓ ተረክቧል ተጠናቋል',
      reviewsHeading: 'የደንበኞች ግምገማ (Reviews)',
      noReviews: 'እስካሁን ግምገማ የለም — የመጀመሪያው ይሁኑ!',
      rateLabel: 'ደረጃ ይስጡ፦',
      reviewAuthorPh: 'ስምዎ *',
      reviewCommentPh: 'አስተያየትዎን ይጻፉ...',
      reviewSubmitBtn: 'ላክ',
      reviewAddedToast: 'ግምገማዎ ተጨምሯል! እናመሰግናለን።',
      adminTitle: 'Admin Mode (አስተዳዳሪ)',
      adminDesc: 'ማንኛውንም እቃ Verified ወይም VIP ለማድረግ',
      adminPanelHeading: 'ሁሉም ማስታወቂያዎች — Verified & VIP መቆጣጠሪያ',
      adminVerifiedLabel: 'Verified ✓',
      adminVipLabel: 'VIP ★'
    },
    v5: {
      earnDesc: 'ጓደኞችዎን ወይም ሱቆችን ወደ ምቾት ገበያ በመጋበዝ ከእያንዳንዱ የተረጋገጠ ሽያጭ 5% ኮሚሽን ያግኙ!',
      referralCodeLabel: 'የእርስዎ የግብዣ ኮድ፦',
      copyCodeBtn: 'ኮድ ቅዳ',
      copiedToast: 'የግብዣ ኮድ ተቀድቷል!',
      invitedCount: 'የተጋበዙ ጓደኞች፦ {n} • የተሰበሰበ ኮሚሽን፦ {amt} ብር',
      simulateInviteBtn: '+ ግብዣ ሞክር (+50 ብር)',
      feedbackEmpty: 'እስካሁን የተሰጠ ግብረመልስ የለም።',
      faqs: [
        { q: 'ምቾት ገበያ ምንድን ነው?', a: 'በኢትዮጵያና በትግራይ የሚገኙ ሻጮችና ገዢዎች በቀጥታና በዋስትና የሚገናኙበት ዲጂታል የገበያ መድረክ ነው።' },
        { q: '«የተረጋገጠ ሱቅ ✓» ምን ማለት ነው?', a: 'ማንነታቸውና አድራሻቸው በምቾት ገበያ የተረጋገጡ ታማኝ ሱቆች ናቸው።' },
        { q: '«በዋስትና እዘዝ» እንዴት ይሰራል?', a: 'ገዢው እቃውን በደህና እስኪረከብ ድረስ ክፍያው በዋስትና ይያዛል፤ ተረክቦ ሲያረጋግጥ ለሻጩ ይተላለፋል።' },
        { q: 'የፎቶ መጭመቂያ ለምን ይጠቅማል?', a: 'የተለጠፉ ፎቶዎች በትንሽ ዳታ በፍጥነት እንዲከፈቱና የስልክ ቦታ እንዲቆጥቡ ይረዳል።' },
        { q: 'እቃ እንዴት መሸጥ እችላለሁ?', a: 'ከታች «+ ሽጥ»ን በመጫን ፎቶና መረጃ አስገብተው በነጻ መለጠፍ ይችላሉ።' }
      ],
      notifEmpty: 'ሁሉም ማሳወቂያዎች ተነበዋል።',
      markAllReadBtn: 'ሁሉንም እንደተነበበ ምልክት አድርግ',
      rewardsTitle: 'ዕለታዊ ሽልማት እና ጨዋታ',
      rewardsBalance: 'ጠቅላላ ነጥብዎ፦',
      dailyCheckinBtn: '🎁 ዕለታዊ ነጥብ ውሰድ (+25)',
      dailyDoneLabel: '✓ የዛሬውን ዕለታዊ ነጥብ ወስደዋል',
      spinBtn: '🎰 የዕድል መንኮራኩር አዙር!',
      spinWonToast: 'እንኳን ደስ ያለዎት! +{pts} ነጥብ አግኝተዋል 🎉',
      checkinWonToast: 'የዛሬው +25 ነጥብ ተጨምሯል! 🎁',
      followersDesc: 'ሱቅዎን የሚከተሉ ደንበኞች፦',
      settingsTitle: 'ቅንብሮች (Settings)',
      secAccount: 'መለያ (Account)',
      secPrivacy: 'ግላዊነት እና ማሳወቂያዎች',
      secApp: 'አፕሊኬሽን እና ገጽታ',
      secSecurity: 'ደህንነት (Security)',
      setPersonalInfo: 'የግል መረጃ (ስም፣ ከተማ፣ ባዮ)',
      setPhones: 'የስልክ ቁጥሮች',
      setEmail: 'ኢሜይል ቀይር',
      setLanguage: 'ቋንቋ ይለውጡ',
      saveBtn: 'አስቀምጥ',
      savedSettingsToast: 'ቅንብሩ በተሳካ ሁኔታ ተቀምጧል ✓',
      allowChats: 'ውይይቶችን ፍቀድ',
      allowFeedback: 'ግብረመልስ ፍቀድ',
      inAppCalls: 'በመተግበሪያ ጥሪዎች',
      manageNotifs: 'ማሳወቂያዎችን ያስተዳድሩ',
      aboutTitle: 'ስለ ምቾት ገበያ',
      aboutBody: 'ምቾት ገበያ (v5) ለምቾት ገበያ የተዘጋጀ ዘመናዊ የHybrid የንግድ መተግበሪያ ነው።',
      checkConn: 'ግንኙነት ያረጋግጡ',
      connOnline: '🟢 ኢንተርኔትዎ እየሰራ ነው (Online)',
      connOffline: '🔴 ኢንተርኔት የለም (Offline)',
      rateUs: 'እኛን ደረጃ ይስጡን',
      rateThanks: 'ለሰጡን {n}★ ደረጃ እናመሰግናለን!',
      darkMode: 'ጨለማ ሁኔታ (Dark Mode)',
      themeLight: 'ቀን (Light)',
      themeDark: 'ጨለማ (Dark)',
      themeSystem: 'ስርዓት (System)',
      changePass: 'የይለፍ ቃል ይቀይሩ',
      currPassPh: 'የአሁኑ የይለፍ ቃል',
      newPassPh: 'አዲስ የይለፍ ቃል',
      passChangedToast: 'የይለፍ ቃልዎ ተቀይሯል 🔒',
      deleteAccount: 'አካውንቴን በቋሚነት ሰርዝ',
      deleteConfirmTitle: 'አካውንትዎ ይሰረዝ?',
      deleteConfirmDesc: 'ሁሉም የተቀመጠ ዳታ (ማስታወቂያዎች፣ ቻቶች፣ ትዕዛዞች) ይጠፋል።',
      logoutBtn: 'ውጣ (Log Out)',
      logoutConfirmTitle: 'ከአካውንትዎ መውጣት ይፈልጋሉ?',
      logoutConfirmDesc: 'በኋላ እንደገና መግባት ይችላሉ።',
      loggedOutToast: 'ከአካውንትዎ ወጥተዋል።',
      deletedAccToast: 'አካውንቱ እና ሁሉም ዳታ ተሰርዟል።',
      cancelBtn: 'ሰርዝ',
      confirmBtn: 'አዎ፣ አረጋግጥ',
      changePhoto: 'ፎቶ ቀይር', removePhoto: 'ፎቶ አስወግድ', photoSavedToast: 'የፕሮፋይል ፎቶ ተቀምጧል 📷', photoRemovedToast: 'የፕሮፋይል ፎቶ ተወግዷል', bioPh: 'አጭር መግለጫ (Bio)...',
      emailPh: 'email@example.com'
    },
    auth: {
      welcomeDesc: 'በኢትዮጵያና በትግራይ የሚገኙ ሻጮችና ገዢዎች በቀጥታና በዋስትና የሚገናኙበት ዘመናዊ ዲጂታል ገበያ።',
      wlcLogin: 'ግባ (Login)',
      wlcSignup: 'አዲስ አካውንት ፍጠር',
      wlcGuest: 'እንደ እንግዳ እይ',
      continueGoogle: 'በGoogle ቀጥል',
      continueFacebook: 'በFacebook ቀጥል',
      continueEmail: 'በኢሜይል ቀጥል',
      orContinueEmail: 'ወይም በኢሜይል ቀጥል',
      noAccountCreate: 'አካውንት የለዎትም? ይፍጠሩ',
      footerPrompt: 'አካውንት የለዎትም?',
      createBtn: 'ይፍጠሩ',
      hasAccountPrompt: 'አካውንት አለዎት?',
      loginBackBtn: 'ግባ',
      guestTitle: 'እንግዳ ተጠቃሚ (Guest)',
      loginTitle: 'ወደ መለያዎ ይግቡ',
      signupTitle: 'አዲስ መለያ ይፍጠሩ',
      loginTab: 'ግባ (Login)',
      signupTab: 'ተመዝገብ (Sign Up)',
      fullNamePh: 'ሙሉ ስም (Full Name)',
      phonePh: 'ስልክ ቁጥር (Phone)',
      selectCityPrompt: 'ከተማ ይምረጡ (Select City)',
      emailPh: 'ኢሜይል (Email)',
      passwordPh: 'የይለፍ ቃል (Password)',
      loginBtn: 'ግባ (Login)',
      signupBtn: 'ተመዝገብ (Sign Up)',
      authPromptMsg: 'ማስታወቂያ ለመለጠፍ እና ለማስተዳደር ወደ መለያዎ ይግቡ ወይም ይመዝገቡ።',
      loginRequiredToast: 'እቃ ከመለጠፍዎ በፊት እባክዎ ይግቡ!',
      confirmEmailMsg: 'የማረጋገጫ ሊንክ ወደ ኢሜይልዎ ተልኳል! ኢሜይልዎን አረጋግጠው ይግቡ።',
      loginSuccessToast: 'በተሳካ ሁኔታ ገብተዋል! ✓',
      emptyDbTitle: 'እስካሁን የተለጠፈ ማስታወቂያ የለም',
      emptyDbDesc: '«+ ሽጥ»ን በመጫን የመጀመሪያውን እቃ በምቾት ገበያ ይለጥፉ!',
      postFirstBtn: '+ የመጀመሪያ እቃ ለጥፍ',
      shareCopiedToast: 'የማስታወቂያው ሊንክ ተቀድቷል! 🔗',
      uploadingToast: 'በመጫን ላይ...'
    },
    mapSection: {
      heading: 'የእቃው መገኛ ካርታ እና አቅጣጫ',
      landmarkLabel: 'ቅርብ ምልክት ቦታ (Landmark)',
      landmarkPh: 'ለምሳሌ፦ ሮማናት አደባባይ አጠገብ...',
      useMyLoc: '📍 ቦታዬን ተጠቀም',
      locCaptured: '✓ ቦታ ተይዟል፦ {lat}, {lng}',
      distanceText: '{km} ኪ.ሜ ርቀት',
      directions: 'አቅጣጫ አሳይ',
      openGmaps: 'በGoogle Maps ክፈት',
      copyCoords: 'ኮርዲኔት ቅዳ',
      copiedToast: 'ተቀድቷል!',
      postSimilar: '+ ተመሳሳይ ማስታወቂያ ለጥፍ',
      similarHeading: 'ተመሳሳይ ማስታወቂያዎች',
      relatedHeading: 'ተዛማጅ ማስታወቂያዎች'
    },
    sellerProfile: {
      title: 'የሻጭ ፕሮፋይል',
      viewCue: 'ፕሮፋይል ይመልከቱ →',
      roleSeller: 'ሻጭ',
      sellingSince: 'ከ{year} ጀምሮ ይሸጣል',
      online: 'ኦንላይን 🟢',
      offline: 'ኦፍላይን ⚪',
      trusted: '🛡️ ታማኝ ተጠቃሚ',
      followers: 'ተከታታዮች',
      listings: 'ማስታወቂያዎች',
      completed: 'የተሸጡ',
      follow: '+ ተከተል',
      following: '✓ እየተከተሉ ነው',
      chatBtn: 'ቻት አድርግ',
      activeListings: 'ንቁ ማስታወቂያዎች',
      seeAll: 'ሁሉንም እይ',
      shareSeller: 'ሻጭን አጋራ',
      reportSeller: 'ሪፖርት አድርግ',
      sharedToast: 'የሻጭ ፕሮፋይል ሊንክ ተቀድቷል!',
      reportedToast: 'ሪፖርቱ ተልኳል። እናመሰግናለን!'
    },
    modal: {
      back: 'ተመለስ',
      descHeading: 'የእቃው ዝርዝር መግለጫ',
      sellerHeading: 'የሻጭ መረጃ',
      memberSince: 'ከ{year} ጀምሮ አባል',
      callBtn: 'ደውል (Call)',
      chatBtn: 'ቻት አድርግ (Chat)',
      offerBtn: 'ዋጋ ተደራደር (Make Offer)',
      offerPriceLabel: 'የሚያቀርቡት ዋጋ (በብር)',
      offerNotePlaceholder: 'አጭር መልእክት (አማራጭ)...',
      offerSubmit: 'ዋጋ ላክ',
      cancel: 'ሰርዝ',
      offerSentToast: 'ያቀረቡት ዋጋ ለሻጩ ተልኳል! በ«መልእክቶች» ውስጥ ማየት ይችላሉ።',
      callToast: 'የሻጭ ስልክ ቁጥር፦ {phone}',
      safetyTitle: 'የደህንነት ማስጠንቀቂያ (Safety Tips)',
      safetyTips: [
        'እቃውን በአካል ሳያዩ እና ሳያረጋግጡ ገንዘብ አይክፈሉ።',
        'ሁልጊዜ ሕዝብ ባለበት አስተማማኝ ቦታ ይገናኙ።',
        'ክፍያ ከመፈጸምዎ በፊት የእቃውን ትክክለኛነት ያረጋግጡ።'
      ],
      reportBtn: 'ማስታወቂያ ሪፖርት አድርግ (Report Ad)',
      reportPrompt: 'የሪፖርት ምክንያት ይምረጡ፦',
      reportReasons: [
        'የውሸት ወይም አሳሳች ማስታወቂያ',
        'እቃው ቀድሞ ተሽጧል',
        'የተሳሳተ ምድብ ወይም ዋጋ',
        'ስፓም / ተደጋጋሚ ማስታወቂያ'
      ],
      reportSubmit: 'ሪፖርት ላክ',
      reportSentToast: 'ሪፖርትዎን ተቀብለናል። እናመሰግናለን!'
    },
    chat: {
      inputPlaceholder: 'መልእክት ይጻፉ...',
      sendBtn: 'ላክ',
      emptyPrompt: 'ከሻጩ ጋር ውይይት ለመጀመር ከታች ፈጣን መልእክት ይምረጡ ወይም ይጻፉ።',
      offerPrefix: '🤝 የቀረበ ዋጋ፦',
      quickReplies: [
        'ይህ እቃ አለ?',
        'ዋጋ ይቀንሳል?',
        'የት መገናኘት እንችላለን?'
      ]
    },
    messagesView: {
      heading: 'የተጀመሩ ቻቶች እና መልእክቶች',
      emptyTitle: 'እስካሁን ምንም መልእክት የለም',
      emptyDesc: 'በማንኛውም እቃ ላይ «ቻት አድርግ» ወይም «ዋጋ ተደራደር»ን በመጫን ከሻጩ ጋር መነጋገር ይጀምሩ።',
      browseBtn: 'ማስታወቂያዎችን ይመልከቱ'
    },
    pay: {
      payMethodLabel: 'የመክፈያ ዘዴ ይምረጡ (Payment Method)',
      telebirrLabel: '📱 ቴሌብር — በዋስትና (Escrow)',
      cbeLabel: '🏦 ንግድ ባንክ (CBE) — በዋስትና (Escrow)',
      codLabel: '💵 ሲደርስ በእጅ (Cash on Delivery)',
      escrowTrustNote: '🛡️ ምቾት ገበያ ክፍያዎን በዋስትና (Escrow) ይዞ እቃው በሰላም እስኪደርስዎ ድረስ ይጠብቅልዎታል።',
      telebirrAccTitle: 'የቴሌብር ቁጥር (Telebirr Escrow)',
      cbeAccTitle: 'የንግድ ባንክ ሂሳብ ቁጥር (CBE Escrow)',
      copyBtn: '📋 ቅዳ',
      copiedToast: 'የሂሳብ ቁጥሩ ተቀድቷል! ✓',
      txRefPh: 'የግብይት መለያ ቁጥር (ፎቶ ካስገቡ ባዶ መተው ይችላሉ)',
      txRefRequiredToast: 'እባክዎ የደረሰኝ ፎቶ ወይም የግብይት መለያ ቁጥር (አንዱን ብቻ) ያስገቡ!',
      receiptLabel: 'የደረሰኝ ፎቶ ወይም የግብይት መለያ ቁጥር (አንዱን ብቻ ያስገቡ)',
      receiptBtn: '📸 የደረሰኝ ፎቶ አስገባ',
      receiptReady: 'የደረሰኝ ፎቶ ተዘጋጅቷል ✓',
      amountDueLabel: 'የሚከፈል ጠቅላላ ዋጋ (Amount to Pay)',
      adminAdsTab: '📦 ማስታወቂያዎች',
      protectedOrdersHeading: '🛡️ በዋስትና የታዘዙ (Protected Orders)',
      noProtectedOrders: 'እስካሁን በዋስትና የታዘዘ ትዕዛዝ የለም።',
      statusPending: 'በመጠባበቅ ላይ (Pending)',
      statusVerified: 'ተከፍሏል & ተረጋግጧል (Paid & Verified)',
      statusDelivered: 'ደርሷል (Delivered)',
      orderStatusUpdatedToast: 'የትዕዛዝ ሁኔታ ተዘምኗል! ✓'
    },
  },
  en: {
    appTitle: 'Mchot Market',
    appSubtitle: 'Mchot Digital Marketplace',
    searchPlaceholder: 'I am looking for...',
    categoriesHeading: 'Categories',
    showAllCategories: 'Show All',
    listingsHeading: 'Featured Listings',
    resultsSuffix: 'ads',
    currency: 'ETB',
    vip: 'VIP',
    verifiedBadge: 'Verified Shop ✓',
    verifiedShort: '✓ Verified',
    soldBadge: 'SOLD',
    condNew: 'New',
    condUsed: 'Used',
    sortOptions: {
      newest: 'Newest',
      price_asc: 'Price: Low to High',
      price_desc: 'Price: High to Low'
    },
    emptyTitle: 'No ads found',
    emptyDesc: 'Try changing the city, category, or search term.',
    emptyReset: 'Reset Filters',
    nav: {
      home: 'Home',
      saved: 'Saved',
      sell: 'Sell',
      messages: 'Messages',
      profile: 'Profile'
    },
    savedView: {
      heading: 'Saved Ads',
      emptyTitle: 'No saved ads yet',
      emptyDesc: 'Tap the ❤️ icon on any listing to save it here.',
      browseBtn: 'Browse Listings',
      savedToast: 'Saved to your favorites ❤️',
      removedToast: 'Removed from saved ads'
    },
    sellView: {
      heading: 'Post an Ad (+ Sell)',
      subheading: 'Photos are auto-compressed for fast upload',
      photoLabel: 'Item Photo',
      photoCta: 'Tap to choose photo (Max 800px)',
      compressionSummary: 'Photo size: {orig} → {comp} ({pct}% reduced)',
      titleLabel: 'Ad Title *',
      titlePlaceholder: 'e.g. Samsung A54 or Sofa Set...',
      categoryLabel: 'Category *',
      cityLabel: 'City *',
      priceLabel: 'Price (ETB) *',
      pricePlaceholder: 'e.g. 15000',
      conditionLabel: 'Condition *',
      phoneLabel: 'Phone Number *',
      phonePlaceholder: '0914...',
      sellerLabel: 'Your Name (Optional)',
      sellerPlaceholder: 'e.g. Abrha',
      descLabel: 'Description (Optional)',
      descPlaceholder: 'Details about your item...',
      submitBtn: 'Publish Ad',
      postedToast: 'Your ad has been published! 🎉',
      defaultSeller: 'Mchot Market Seller',
      justNow: 'Just now'
    },
    profileView: {
      statsTemplate: '{ads} posted • {saved} saved • {pts} pts',
      postNewBtn: '+ Post Ad',
      myAdsHeading: 'My Adverts',
      emptyTitle: 'You have not posted any ads yet',
      emptyDesc: 'Tap "+ Sell" to publish your first listing.',
      markSold: 'Mark Sold',
      markAvailable: 'Mark Available',
      deleteBtn: 'Delete',
      soldToast: 'Ad marked as Sold.',
      availableToast: 'Ad marked as Available again.',
      deletedToast: 'Ad deleted.',
      cards: {
        adverts: { icon: '📦', title: 'My Adverts', sub: '{n} ads' },
        earn: { icon: '💰', title: 'Earn Money', sub: 'Commission & Referral' },
        feedback: { icon: '⭐', title: 'Feedback', sub: '{n} reviews' },
        faq: { icon: '❓', title: 'FAQ', sub: '5 Q&As' },
        notifications: { icon: '🔔', title: 'Notifications', sub: 'Orders & Chats' },
        rewards: { icon: '🎮', title: 'Rewards & Mini-Game', sub: '{pts} pts' },
        followers: { icon: '👥', title: 'Followers', sub: '{n} followers' },
        orders: { icon: '🚚', title: 'My Orders', sub: '{n} orders' }
      }
    },
    v4: {
      protectionBtn: 'Buy with Protection + Delivery',
      orderFormTitle: 'Protected Order Form',
      buyerNamePh: 'Your Full Name *',
      buyerPhonePh: 'Phone Number *',
      deliveryAddrPh: 'Delivery Address (e.g. Hawelti / Romanat) *',
      orderTotalLabel: 'Total (incl. 250 ETB delivery):',
      submitOrderBtn: 'Confirm Protected Order',
      orderPlacedToast: 'Protected order placed! Track it in My Orders.',
      ordersHeading: 'My Orders (3-Step Tracking)',
      ordersEmpty: 'No protected orders placed yet.',
      steps: ['Received', 'On the Way', 'Delivered'],
      advanceStepBtn: 'Advance Step →',
      orderCompletedLabel: '✓ Delivered',
      reviewsHeading: 'Customer Reviews & Ratings',
      noReviews: 'No reviews yet — be the first to review!',
      rateLabel: 'Your rating:',
      reviewAuthorPh: 'Your Name *',
      reviewCommentPh: 'Write your review...',
      reviewSubmitBtn: 'Post',
      reviewAddedToast: 'Review added! Thank you.',
      adminTitle: 'Admin Mode',
      adminDesc: 'Toggle Verified Shop or VIP status on any ad',
      adminPanelHeading: 'All Ads — Verified & VIP Controls',
      adminVerifiedLabel: 'Verified ✓',
      adminVipLabel: 'VIP ★'
    },
    v5: {
      earnDesc: 'Invite friends or register local shops to Mchot Market and earn a 5% commission on every verified sale!',
      referralCodeLabel: 'Your Referral Code:',
      copyCodeBtn: 'Copy Code',
      copiedToast: 'Referral code copied!',
      invitedCount: 'Invited friends: {n} • Earned commission: {amt} ETB',
      simulateInviteBtn: '+ Test Invite (+50 ETB)',
      feedbackEmpty: 'No seller feedback received yet.',
      faqs: [
        { q: 'What is Mchot Market?', a: 'A hybrid digital marketplace connecting buyers and sellers across Tigray directly and safely.' },
        { q: 'What does "Verified Shop ✓" mean?', a: 'Trusted shops whose identity and physical location in Tigray have been verified.' },
        { q: 'How does "Buy with Protection" work?', a: 'Your payment is held safely until you receive and inspect the item, then released to the seller.' },
        { q: 'Why are uploaded photos compressed?', a: 'Compression keeps listings fast to load on mobile data while saving phone storage.' },
        { q: 'How do I post an item for sale?', a: 'Tap "+ Sell" in the bottom bar, add a photo and details, and publish for free.' }
      ],
      notifEmpty: 'All notifications are read.',
      markAllReadBtn: 'Mark all as read',
      rewardsTitle: 'Daily Rewards & Mini-Game',
      rewardsBalance: 'Your Total Points:',
      dailyCheckinBtn: '🎁 Claim Daily Check-In (+25)',
      dailyDoneLabel: '✓ Daily check-in claimed today',
      spinBtn: '🎰 Spin Lucky Wheel!',
      spinWonToast: 'Congrats! You won +{pts} points 🎉',
      checkinWonToast: 'Daily +25 points claimed! 🎁',
      followersDesc: 'Customers following your shop:',
      settingsTitle: 'Settings',
      secAccount: 'Account',
      secPrivacy: 'Privacy & Notifications',
      secApp: 'App & Appearance',
      secSecurity: 'Security',
      setPersonalInfo: 'Personal Info (Name, City, Bio)',
      setPhones: 'Phone Numbers',
      setEmail: 'Change Email',
      setLanguage: 'Change Language',
      saveBtn: 'Save',
      savedSettingsToast: 'Settings saved ✓',
      allowChats: 'Allow Chats',
      allowFeedback: 'Allow Feedback',
      inAppCalls: 'In-App Calls',
      manageNotifs: 'Manage Notifications',
      aboutTitle: 'About Mchot Market',
      aboutBody: 'Mchot Market (v5) is a modern hybrid classifieds & protected marketplace built for Tigray.',
      checkConn: 'Check Connection',
      connOnline: '🟢 Your connection is Online',
      connOffline: '🔴 You are currently Offline',
      rateUs: 'Rate Us',
      rateThanks: 'Thank you for rating us {n}★!',
      darkMode: 'Dark Mode',
      themeLight: 'Light',
      themeDark: 'Dark',
      themeSystem: 'System Default',
      changePass: 'Change Password',
      currPassPh: 'Current Password',
      newPassPh: 'New Password',
      passChangedToast: 'Password updated 🔒',
      deleteAccount: 'Delete Account Permanently',
      deleteConfirmTitle: 'Delete Account?',
      deleteConfirmDesc: 'All saved local data (ads, chats, orders) will be permanently cleared.',
      logoutBtn: 'Log Out',
      logoutConfirmTitle: 'Log Out?',
      logoutConfirmDesc: 'You can sign back in anytime.',
      loggedOutToast: 'You have been logged out.',
      deletedAccToast: 'Account and local data cleared.',
      cancelBtn: 'Cancel',
      confirmBtn: 'Yes, Confirm',
      changePhoto: 'Change Photo', removePhoto: 'Remove Photo', photoSavedToast: 'Profile photo saved 📷', photoRemovedToast: 'Profile photo removed', bioPh: 'Short bio...',
      emailPh: 'email@example.com'
    },
    auth: {
      welcomeDesc: 'A modern digital marketplace connecting buyers and sellers across Tigray directly and safely.',
      wlcLogin: 'Login',
      wlcSignup: 'Create Account',
      wlcGuest: 'Browse as Guest',
      continueGoogle: 'Continue with Google',
      continueFacebook: 'Continue with Facebook',
      continueEmail: 'Continue with Email',
      orContinueEmail: 'Or continue with email',
      noAccountCreate: "Don't have an account? Create one",
      footerPrompt: "Don't have an account?",
      createBtn: 'Sign Up',
      hasAccountPrompt: 'Already have an account?',
      loginBackBtn: 'Login',
      guestTitle: 'Guest User',
      loginTitle: 'Sign In to Your Account',
      signupTitle: 'Create New Account',
      loginTab: 'Login',
      signupTab: 'Sign Up',
      fullNamePh: 'Full Name',
      phonePh: 'Phone Number',
      selectCityPrompt: 'Select City',
      emailPh: 'Email',
      passwordPh: 'Password',
      loginBtn: 'Login',
      signupBtn: 'Sign Up',
      authPromptMsg: 'Sign in or create an account to post listings and manage orders.',
      loginRequiredToast: 'Please sign in before posting an ad!',
      confirmEmailMsg: 'Confirmation link sent to your email! Please verify your email and log in.',
      loginSuccessToast: 'Signed in successfully! ✓',
      emptyDbTitle: 'No listings posted yet',
      emptyDbDesc: 'Be the first to post an item on Mchot Market by tapping "+ Sell"!',
      postFirstBtn: '+ Post First Ad',
      shareCopiedToast: 'Listing link copied! 🔗',
      uploadingToast: 'Uploading...'
    },
    mapSection: {
      heading: 'Item Location & Map',
      landmarkLabel: 'Nearby Landmark (Optional)',
      landmarkPh: 'e.g. Near Romanat Square...',
      useMyLoc: '📍 Use My Location',
      locCaptured: '✓ Location captured: {lat}, {lng}',
      distanceText: '{km} km away',
      directions: 'Get Directions',
      openGmaps: 'Open in Google Maps',
      copyCoords: 'Copy Coordinates',
      copiedToast: 'Copied!',
      postSimilar: '+ Post Similar Listing',
      similarHeading: 'Similar Listings',
      relatedHeading: 'Related Listings'
    },
    sellerProfile: {
      title: 'Seller Profile',
      viewCue: 'View Profile →',
      roleSeller: 'Seller',
      sellingSince: 'Selling since {year}',
      online: 'Online 🟢',
      offline: 'Offline ⚪',
      trusted: '🛡️ Trusted User',
      followers: 'Followers',
      listings: 'Listings',
      completed: 'Completed',
      follow: '+ Follow',
      following: '✓ Following',
      chatBtn: 'Chat',
      activeListings: 'Active Listings',
      seeAll: 'See All',
      shareSeller: 'Share Seller',
      reportSeller: 'Report Seller',
      sharedToast: 'Seller profile link copied!',
      reportedToast: 'Seller report submitted. Thank you!'
    },
    modal: {
      back: 'Back',
      descHeading: 'Description',
      sellerHeading: 'Seller Information',
      memberSince: 'Member since {year}',
      callBtn: 'Call',
      chatBtn: 'Chat',
      offerBtn: 'Make Offer',
      offerPriceLabel: 'Your Offer Price (ETB)',
      offerNotePlaceholder: 'Short note (optional)...',
      offerSubmit: 'Send Offer',
      cancel: 'Cancel',
      offerSentToast: 'Your offer has been sent! View it in the Messages tab.',
      callToast: 'Seller phone: {phone}',
      safetyTitle: 'Safety Tips',
      safetyTips: [
        'Do not pay in advance before inspecting the item in person.',
        'Always meet the seller in a safe, public place.',
        'Verify the item works properly before completing payment.'
      ],
      reportBtn: 'Report Ad',
      reportPrompt: 'Select a reason to report:',
      reportReasons: [
        'Suspected fraud or misleading ad',
        'Item is already sold',
        'Wrong category or price',
        'Spam / duplicate listing'
      ],
      reportSubmit: 'Submit Report',
      reportSentToast: 'Thank you! Your report has been submitted.'
    },
    chat: {
      inputPlaceholder: 'Type a message...',
      sendBtn: 'Send',
      emptyPrompt: 'Tap a quick reply below or type a message to start chatting with the seller.',
      offerPrefix: '🤝 Offered price:',
      quickReplies: [
        'Is this still available?',
        'Is the price negotiable?',
        'Where can we meet?'
      ]
    },
    messagesView: {
      heading: 'Chats & Messages',
      emptyTitle: 'No messages yet',
      emptyDesc: 'Tap "Chat" or "Make Offer" on any listing to start talking with a seller.',
      browseBtn: 'Browse Listings'
    }
,
    pay: {
      payMethodLabel: 'Select Payment Method',
      telebirrLabel: '📱 Telebirr — Escrow Protected',
      cbeLabel: '🏦 CBE Bank / CBE Birr — Escrow',
      codLabel: '💵 Cash on Delivery',
      escrowTrustNote: '🛡️ Mchot Market holds your payment safely in Escrow until you receive your item.',
      telebirrAccTitle: 'Telebirr Escrow Number',
      cbeAccTitle: 'CBE Account Number (Escrow)',
      copyBtn: '📋 Copy',
      copiedToast: 'Account number copied! ✓',
      txRefPh: 'Transaction ID (optional if receipt photo uploaded)',
      txRefRequiredToast: 'Please upload a Receipt Photo OR enter a Transaction ID!',
      receiptLabel: 'Receipt Photo OR Transaction ID (either one is enough)',
      receiptBtn: '📸 Upload Receipt',
      receiptReady: 'Receipt image ready ✓',
      amountDueLabel: 'Total Amount to Pay',
      adminAdsTab: '📦 Listings',
      protectedOrdersHeading: '🛡️ Protected Orders (Escrow)',
      noProtectedOrders: 'No protected orders yet.',
      statusPending: 'Pending',
      statusVerified: 'Paid & Verified',
      statusDelivered: 'Delivered',
      orderStatusUpdatedToast: 'Order status updated! ✓'
    },
  }
};

// ==============================
// 2. TIGRAY CITIES (14)
// ==============================
const CITIES = [
  { id: 'all', ti: 'ኩሉ ትግራይ', am: 'ሁሉም ትግራይ', en: 'All Tigray', lat: 13.4967, lng: 39.4753, postal: '7000', lm: { ti: 'ማእከል ትግራይ', am: 'መሃል ትግራይ', en: 'Central Tigray' } },
  { id: 'mekelle', ti: 'መቐለ', am: 'መቐለ', en: 'Mekelle', lat: 13.4967, lng: 39.4753, postal: '7000', lm: { ti: 'ኣብ ጥቓ ሮማናት ኣደባባይ', am: 'ሮማናት አደባባይ አጠገብ', en: 'Near Romanat Square' } },
  { id: 'shire', ti: 'ሽረ', am: 'ሽረ', en: 'Shire', lat: 14.1031, lng: 38.2829, postal: '7080', lm: { ti: 'ኣብ ጥቓ ከተማ ሽረ ቤት ማዘጋጃ', am: 'የሽረ ከተማ ማዘጋጃ ቤት አጠገብ', en: 'Near Shire Municipality' } },
  { id: 'axum', ti: 'ኣክሱም', am: 'አክሱም', en: 'Axum', lat: 14.1211, lng: 38.7233, postal: '7060', lm: { ti: 'ኣብ ጥቓ ሓወልቲ ኣክሱም', am: 'የአክሱም ሐውልት አጠገብ', en: 'Near Axum Obelisk Park' } },
  { id: 'adigrat', ti: 'ዓዲግራት', am: 'አዲግራት', en: 'Adigrat', lat: 14.2667, lng: 39.4500, postal: '7040', lm: { ti: 'ኣብ ጥቓ ዩኒቨርሲቲ ዓዲግራት', am: 'አዲግራት ዩኒቨርሲቲ አጠገብ', en: 'Near Adigrat University' } },
  { id: 'adwa', ti: 'ዓድዋ', am: 'አድዋ', en: 'Adwa', lat: 14.1635, lng: 38.8992, postal: '7050', lm: { ti: 'ኣብ ጥቓ ፓን-ኣፍሪካ ኣደባባይ', am: 'ፓን-አፍሪካ አደባባይ አጠገብ', en: 'Near Pan-African Square' } },
  { id: 'wukro', ti: 'ውቕሮ', am: 'ውቅሮ', en: 'Wukro', lat: 13.7833, lng: 39.6000, postal: '7020', lm: { ti: 'ኣብ ጥቓ ማእከላይ መናሃርያ ውቕሮ', am: 'ውቅሮ መናኸሪያ አጠገብ', en: 'Near Wukro Bus Station' } },
  { id: 'maichew', ti: 'ማይጨው', am: 'ማይጨው', en: 'Maichew', lat: 12.7833, lng: 39.5333, postal: '7100', lm: { ti: 'ኣብ ጥቓ ኣደባባይ ማይጨው', am: 'ማይጨው አደባባይ አጠገብ', en: 'Near Maichew Central Square' } },
  { id: 'abi_adi', ti: 'ዓብዪ ዓዲ', am: 'አብዪ አዲ', en: 'Abi Adi', lat: 13.4400, lng: 39.0800, postal: '7030', lm: { ti: 'ኣብ ጥቓ ዕዳጋ ዓብዪ ዓዲ', am: 'አብዪ አዲ ገበያ አጠገብ', en: 'Near Abi Adi Market' } },
  { id: 'alamata', ti: 'ዓላማጣ', am: 'አላማጣ', en: 'Alamata', lat: 12.4170, lng: 39.5500, postal: '7110', lm: { ti: 'ኣብ ጥቓ ዋና ጽርግያ ዓላማጣ', am: 'አላማጣ ዋና መንገድ አጠገብ', en: 'Near Alamata Main Highway' } },
  { id: 'humera', ti: 'ሑመራ', am: 'ሁመራ', en: 'Humera', lat: 14.2950, lng: 36.6150, postal: '7090', lm: { ti: 'ኣብ ጥቓ ማእከል ሰሊጥ ሑመራ', am: 'ሁመራ ሰሊጥ ገበያ አጠገብ', en: 'Near Humera Sesame Market' } },
  { id: 'sheraro', ti: 'ሸራሮ', am: 'ሸራሮ', en: 'Sheraro', lat: 14.4006, lng: 37.9339, postal: '7085', lm: { ti: 'ኣብ ጥቓ ማእከል ከተማ ሸራሮ', am: 'ሸራሮ ከተማ መሃል', en: 'Near Sheraro Town Center' } },
  { id: 'hawzen', ti: 'ሓውዜን', am: 'ሀውዜን', en: 'Hawzen', lat: 13.9750, lng: 39.4250, postal: '7025', lm: { ti: 'ኣብ ጥቓ ገርኣልታ መንገዲ', am: 'ገርአልታ መንገድ አጠገብ', en: 'Near Gheralta Road' } },
  { id: 'enticho', ti: 'እንትጮ', am: 'እንትጮ', en: 'Enticho', lat: 14.2667, lng: 39.1400, postal: '7045', lm: { ti: 'ኣብ ጥቓ ማእከል እንትጮ', am: 'እንትጮ ከተማ መሃል', en: 'Near Enticho Center' } }
];

// ==============================
// 3. CATEGORIES (All 18 with Icons8 3D Fluency PNG + 3D Fallback)
// ==============================
const CATEGORIES = [
  { id: 'trending', icon: '🔥', img3d: '1796150653546.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Fire/3D/fire_3d.png', bg: '#FEE2E2', accent: '#DC2626', ti: 'ተደለይቲ', am: 'ተወዳጅ', en: 'Trending' },
  { id: 'vehicles', icon: '🚗', img3d: '1796149727413.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Automobile/3D/automobile_3d.png', bg: '#DBEAFE', accent: '#2563EB', ti: 'ተሽከርከርቲ', am: 'ተሽከርካሪዎች', en: 'Vehicles' },
  { id: 'property', icon: '🏠', img3d: '1796150550475.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/House/3D/house_3d.png', bg: '#D1FAE5', accent: '#059669', ti: 'ገዛውቲን ንብረትን', am: 'ቤትና ንብረት', en: 'Property' },
  { id: 'phones', icon: '📱', img3d: '1796150531666.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Mobile%20phone/3D/mobile_phone_3d.png', bg: '#FEF3C7', accent: '#D97706', ti: 'ስልክታትን ታብሌትን', am: 'ስልኮችና ታብሌቶች', en: 'Phones & Tablets' },
  { id: 'electronics', icon: '💻', img3d: '1796150517473.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Laptop/3D/laptop_3d.png', bg: '#E0E7FF', accent: '#4F46E5', ti: 'ኤሌክትሮኒክስ', am: 'ኤሌክትሮኒክስ', en: 'Electronics' },
  { id: 'home', icon: '🛋️', img3d: '1796150494180.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Couch%20and%20lamp/3D/couch_and_lamp_3d.png', bg: '#FCE7F3', accent: '#DB2777', ti: 'ናይ ገዛ ኣቑሑት', am: 'የቤት እቃዎች', en: 'Home & Furniture' },
  { id: 'fashion', icon: '👗', img3d: '1796150475315.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Dress/3D/dress_3d.png', bg: '#FEF9C3', accent: '#CA8A04', ti: 'ፋሽንን ክዳውንትን', am: 'ፋሽንና አልባሳት', en: 'Fashion' },
  { id: 'beauty', icon: '✨', img3d: '1796150451645.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Lipstick/3D/lipstick_3d.png', bg: '#FAE8FF', accent: '#C026D3', ti: 'ጽባቐን ጽሬትን', am: 'ውበትና ጽዳት', en: 'Beauty & Care' },
  { id: 'services', icon: '🛠️', img3d: '1796150247717.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Hammer%20and%20wrench/3D/hammer_and_wrench_3d.png', bg: '#E0F2FE', accent: '#0284C7', ti: 'ኣገልግሎታት', am: 'አገልግሎቶች', en: 'Services' },
  { id: 'construction', icon: '🏗️', img3d: '1796150419263.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Building%20construction/3D/building_construction_3d.png', bg: '#F3F4F6', accent: '#4B5563', ti: 'ጽገናን ህንጻን', am: 'ጥገናና ግንባታ', en: 'Repair & Build' },
  { id: 'commercial', icon: '⚙️', img3d: '1796150394137.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Briefcase/3D/briefcase_3d.png', bg: '#F3E8FF', accent: '#7C3AED', ti: 'ናይ ንግዲ መሳርሒታት', am: 'የንግድ መሳሪያዎች', en: 'Commercial Tools' },
  { id: 'leisure', icon: '⚽', img3d: '1796151394401.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Soccer%20ball/3D/soccer_ball_3d.png', bg: '#ECFDF5', accent: '#10B981', ti: 'መዘናግዕን ስፖርትን', am: 'መዝናኛና ስፖርት', en: 'Leisure & Sports' },
  { id: 'babies', icon: '👶', img3d: '1796150355789.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Teddy%20bear/3D/teddy_bear_3d.png', bg: '#FFF1F2', accent: '#E11D48', ti: 'ናይ ህጻናት ኣቑሑት', am: 'የህጻናት እቃዎች', en: 'Babies & Kids' },
  { id: 'agriculture', icon: '🌾', img3d: '1796149901908.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Tractor/3D/tractor_3d.png', bg: '#DCFCE7', accent: '#16A34A', ti: 'ምግብን ሕርሻን', am: 'ምግብና ግብርና', en: 'Food & Farming' },
  { id: 'animals', icon: '🐄', img3d: '1796150125387.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Cow/3D/cow_3d.png', bg: '#FFEDD5', accent: '#EA580C', ti: 'እንስሳታት', am: 'እንስሳት', en: 'Animals & Pets' },
  { id: 'jobs', icon: '💼', img3d: '1796151346860.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Office%20building/3D/office_building_3d.png', bg: '#E0E7FF', accent: '#4338CA', ti: 'ስራሕ', am: 'ስራዎች', en: 'Jobs' },
  { id: 'cvs', icon: '📄', img3d: '1796149939811.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Page%20facing%20up/3D/page_facing_up_3d.png', bg: '#F0FDFA', accent: '#0D9488', ti: 'ደለይቲ ስራሕ - CV', am: 'ስራ ፈላጊዎች - CV', en: 'Seeking Work - CVs' },
  { id: 'business', icon: '🏭', img3d: '1796150300923.jpg', fallback3d: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Gear/3D/gear_3d.png', bg: '#FEF3C7', accent: '#B45309', ti: 'ንግድን ኢንዱስትርን', am: 'ንግድና ኢንዱስትሪ', en: 'Business & Industry' }
];

const SUBCATEGORIES = {
  vehicles: [
    { id: 'sub_car_parts', img: '1796185355173.jpg', icon: '🔧', ti: 'ክፍልታትን መለዋወጥን ተሽከርከርቲ', am: 'የተሽከርካሪ ክፍሎችና መለዋወጫዎች', en: 'Vehicle Parts & Accessories' },
    { id: 'sub_cars', img: '1796185372246.jpg', icon: '🚗', ti: 'መካይን', am: 'መኪናዎች', en: 'Cars' },
    { id: 'sub_motorcycles', img: '1796193429476.jpg', icon: '🏍️', ti: 'ሞተር ሳይክላትን ስኩተራትን', am: 'ሞተር ሳይክሎችና ስኩተሮች', en: 'Motorcycles & Scooters' },
    { id: 'sub_buses', img: '1796185389771.jpg', icon: '🚌', ti: 'ኣውቶቡሳትን ሚኒባሳትን', am: 'አውቶቡሶችና ሚኒባሶች', en: 'Buses & Minibuses' },
    { id: 'sub_trucks', img: '1796185407095.jpg', icon: '🚚', ti: 'ናይ ጽዕነት መካይንን ተሳቢታትን', am: 'የጭነት መኪናዎችና ተሳቢዎች', en: 'Trucks & Trailers' },
    { id: 'sub_heavy_machinery', img: '1796185422856.jpg', icon: '🚜', ti: 'ናይ ህንጻን ከቢድ ማሽነሪታትን', am: 'የግንባታና ከባድ ማሽነሪዎች', en: 'Construction & Heavy Machinery' },
    { id: 'sub_boats', img: '1796185439488.jpg', icon: '🚤', ti: 'ናይ ማይ ተሽከርከርቲን ጃልባታትን', am: 'የውሃ ተሽከርካሪዎችና ጀልባዎች', en: 'Watercraft & Boats' },
    { id: 'sub_personal_mobility', img: '1796185458029.jpg', icon: '🛴', ti: 'ውልቃዊ መጓዓዝያ', am: 'የግል ተንቀሳቃሽነት', en: 'Personal Mobility' },
    { id: 'sub_car_services', img: '1796185473938.jpg', icon: '🛠️', ti: 'ኣገልግሎታት መኪና', am: 'የመኪና አገልግሎቶች', en: 'Automotive Services' }
  ],
  property: [
    { id: 'sub_new_builds', img: '1796185641666.jpg', icon: '🏗️', ti: 'ሓደሽቲ ህንጻታት', am: 'አዳዲስ ግንባታዎች', en: 'New Builds' },
    { id: 'sub_houses_rent', img: '1796185673581.jpg', icon: '🏠', ti: 'ገዛውትን ኣፓርታማታትን ንክራይ', am: 'ቤቶችና አፓርታማዎች ለኪራይ', en: 'Houses & Apartments for Rent' },
    { id: 'sub_houses_sale', img: '1796185690374.jpg', icon: '🏡', ti: 'ገዛውትን ኣፓርታማታትን ንመሸጣ', am: 'ቤቶችና አፓርታማዎች ለሽያጭ', en: 'Houses & Apartments for Sale' },
    { id: 'sub_short_let', img: '1796185706538.jpg', icon: '🛏️', ti: 'ናይ ሓጺር ግዜ ክራይ', am: 'የአጭር ጊዜ ኪራይ', en: 'Short Let' },
    { id: 'sub_land_rent', img: '1796185722153.jpg', icon: '🌾', ti: 'መሬትን ቦታታትን ንክራይ', am: 'መሬትና ይዞታዎች ለኪራይ', en: 'Land & Plots for Rent' },
    { id: 'sub_land_sale', img: '1796185737581.jpg', icon: '📐', ti: 'መሬትን ቦታታትን ንመሸጣ', am: 'መሬትና ይዞታዎች ለሽያጭ', en: 'Land & Plots for Sale' },
    { id: 'sub_event_venues', img: '1796185757574.jpg', icon: '🏛️', ti: 'ማእከላት መደባት፣ ቦታታትን ናይ ስራሕ ጣብያታትን', am: 'የዝግጅት ማዕከሎች፡ ቦታዎችና የስራ ጣቢያዎች', en: 'Event Centers, Venues & Workstations' },
    { id: 'sub_comm_rent', img: '1796185776097.jpg', icon: '🏢', ti: 'ናይ ንግዲ ንብረት ንክራይ', am: 'የንግድ ንብረት ለኪራይ', en: 'Commercial Property for Rent' },
    { id: 'sub_comm_sale', img: '1796185791156.jpg', icon: '🏬', ti: 'ናይ ንግዲ ንብረት ንመሸጣ', am: 'የንግድ ንብረት ለሽያጭ', en: 'Commercial Property for Sale' }
  ],
  phones: [
    { id: 'sub_mobile_phones', img: '1796185867426.jpg', icon: '📱', ti: 'ሞባይል ስልክታት', am: 'ሞባይል ስልኮች', en: 'Mobile Phones' },
    { id: 'sub_phone_acc', img: '1796185881405.jpg', icon: '🔌', ti: 'መለዋወጥን ኣክሰሰሪታትን ስልክን ታብሌትን', am: 'የስልክ እና ታብሌት መለዋወጫዎች', en: 'Accessories for Phones & Tablets' },
    { id: 'sub_smart_watches', img: '1796185897211.jpg', icon: '⌚', ti: 'ስማርት ሰዓታት', am: 'ስማርት ሰዓቶች', en: 'Smart Watches' },
    { id: 'sub_tablets', img: '1796185914204.jpg', icon: '📲', ti: 'ታብሌታት', am: 'ታብሌቶች', en: 'Tablets' },
    { id: 'sub_headphones', img: '1796185929577.jpg', icon: '🎧', ti: 'ናይ እዝኒ መስምዒታት (Headphones)', am: 'የጆሮ ማዳመጫዎች', en: 'Headphones' }
  ],
  electronics: [
    { id: 'sub_laptops', img: '1796185954018.jpg', icon: '💻', ti: 'ላፕቶፓትን ኮምፒውተራትን', am: 'ላፕቶፖችና ኮምፒውተሮች', en: 'Laptops & Computers' },
    { id: 'sub_tv_video', img: '1796185969002.jpg', icon: '📺', ti: 'ቲቪን ቪድዮ መሳርሒታትን', am: 'ቲቪና ቪዲዮ መሳሪያዎች', en: 'TV & DVD Equipment' },
    { id: 'sub_cameras', img: '1796185987583.jpg', icon: '📷', ti: 'ካሜራታት', am: 'ካሜራዎች', en: 'Photo & Video Cameras' },
    { id: 'sub_audio_music', img: '1796186003930.jpg', icon: '🔊', ti: 'ኦድዮን ናይ ሙዚቃ መሳርሒታትን', am: 'ኦዲዮና የሙዚቃ መሳሪያዎች', en: 'Audio & Music Equipment' },
    { id: 'sub_comp_acc', img: '1796186019067.jpg', icon: '🖱️', ti: 'መለዋወጥን ኣክሰሰሪታትን ኮምፒውተር', am: 'የኮምፒውተር መለዋወጫዎች', en: 'Computer Accessories' },
    { id: 'sub_video_games', img: '1796186214142.jpg', icon: '🎮', ti: 'ቪድዮ ጌማትን ኮንሶላትን', am: 'የቪዲዮ ጌሞች', en: 'Video Games & Consoles' }
  ],
  home: [
    { id: 'sub_furniture', img: '1796186229305.jpg', icon: '🛋️', ti: 'ናይ ገዛ ኣቑሑት (Furniture)', am: 'የቤት እቃዎች', en: 'Furniture' },
    { id: 'sub_lighting', img: '1796186246285.jpg', icon: '💡', ti: 'መብራህቲ', am: 'መብራት', en: 'Lighting' },
    { id: 'sub_storage', img: '1796186261186.jpg', icon: '🗄️', ti: 'መኽዘንን መወዳደብን', am: 'ማከማቻ እና አደራጃጆች', en: 'Storage & Organization' },
    { id: 'sub_home_acc', img: '1796186274357.jpg', icon: '🖼️', ti: 'ናይ ገዛ መጸባበቕን ኣክሰሰሪታትን', am: 'የቤት መለዋወጫዎች', en: 'Home Accessories' },
    { id: 'sub_home_appliances', img: '1796186288939.jpg', icon: '🧺', ti: 'ናይ ገዛ ኤሌክትሪክ ኣቑሑት', am: 'የቤት ውስጥ የኤሌክትሪክ እቃዎች', en: 'Home Appliances' },
    { id: 'sub_kitchen_appliances', img: '1796186302109.jpg', icon: '☕', ti: 'ናይ ክሽነ ኤሌክትሪክ ኣቑሑት', am: 'የወጥ ቤት የኤሌክትሪክ እቃዎች', en: 'Kitchen Appliances' },
    { id: 'sub_kitchenware', img: '1796186321052.jpg', icon: '🍳', ti: 'ናይ ክሽነን መብሰሊ ምግብን ኣቑሑት', am: 'የወጥ ቤትና የምግብ ማብሰያ እቃዎች', en: 'Kitchenware & Cookware' },
    { id: 'sub_household_chem', img: '1796186335162.jpg', icon: '🧴', ti: 'ናይ ገዛ ጽሬት ኬሚካላት', am: 'የቤት ውስጥ ኬሚካሎች', en: 'Household Chemicals' },
    { id: 'sub_garden', img: '1796186352112.jpg', icon: '🪴', ti: 'ናይ ኣታኽልቲ ኣቑሑት', am: 'የአትክልት እቃዎች', en: 'Garden Supplies' }
  ],
  fashion: [
    { id: 'sub_womens_fashion', img: '1796193117847.jpg', icon: '👗', ti: 'ናይ ደቂ ኣንስትዮ ፋሽን', am: 'የሴቶች ፋሽን', en: "Women's Fashion" },
    { id: 'sub_mens_fashion', img: '1796193131939.jpg', icon: '👔', ti: 'ናይ ደቂ ተባዕትዮ ፋሽን', am: 'የወንዶች ፋሽን', en: "Men's Fashion" },
    { id: 'sub_kids_fashion', img: '1796193146551.jpg', icon: '🧒', ti: 'ናይ ዕሸላትን ህጻናትን ፋሽን', am: 'የጨቅላና ሕፃናት ፋሽን', en: "Kids & Baby Fashion" },
    { id: 'sub_bags', img: '1796150475315.jpg', icon: '👜', ti: 'ቦርሳታት', am: 'ቦርሳዎች', en: 'Bags' },
    { id: 'sub_shoes', img: '1796193974942.jpg', icon: '👟', ti: 'ሳእንታት', am: 'ጫማዎች', en: 'Shoes' },
    { id: 'sub_watches_jewelry', img: '1796185897211.jpg', icon: '💍', ti: 'ሰዓታትን ስልማትን', am: 'ሰዓቶችና ጌጣጌጦች', en: 'Watches & Jewelry' }
  ],
  beauty: [
    { id: 'sub_hair_beauty', img: '1796193161267.jpg', icon: '💇', ti: 'ጽባቐ ጸጉሪ', am: 'የፀጉር ውበት', en: 'Hair Beauty' },
    { id: 'sub_face_care', img: '1796193176100.jpg', icon: '🧴', ti: 'ክንክን ገጽ', am: 'የፊት እንክብካቤ', en: 'Face Care' },
    { id: 'sub_oral_care', img: '1796193193729.jpg', icon: '🪥', ti: 'ጽሬት ኣፍ', am: 'የአፍ እንክብካቤ', en: 'Oral Care' },
    { id: 'sub_body_care', img: '1796193206733.jpg', icon: '🧼', ti: 'ክንክን ሰውነት', am: 'የሰውነት እንክብካቤ', en: 'Body Care' },
    { id: 'sub_fragrances', img: '1796193219791.jpg', icon: '🌸', ti: 'ጨና (Perfume)', am: 'ሽቶ', en: 'Fragrances' },
    { id: 'sub_makeup', img: '1796193233061.jpg', icon: '💄', ti: 'ሜካፕ', am: 'ሜካፕ', en: 'Makeup' },
    { id: 'sub_beauty_tools', img: '1796193246054.jpg', icon: '🪞', ti: 'መሳርሒታትን ኣክሰሰሪታትን ጽባቐ', am: 'መሳሪያዎች እና አክሰሰሪዎች', en: 'Tools & Accessories' },
    { id: 'sub_vitamins', img: '1796193274468.jpg', icon: '🥗', ti: 'ቫይታሚናትን ተወሳኺ ምግብታትን', am: 'ቫይታሚኖች እና ተጨማሪ ምግቦች', en: 'Vitamins & Supplements' },
    { id: 'sub_massage_tools', img: '1796193288004.jpg', icon: '💆', ti: 'መሳርሒታት ማሳጅ', am: 'የማሳጅ መሣሪያዎች', en: 'Massagers' },
    { id: 'sub_health_beauty_srv', img: '1796193304815.jpg', icon: '✨', ti: 'ኣገልግሎታት ጥዕናን ጽባቐን', am: 'የጤና እና ውበት አገልግሎቶች', en: 'Health & Beauty Services' }
  ],
  services: [
    { id: 'sub_srv_building', img: '1796193321970.jpg', icon: '🏗️', ti: 'ኣገልግሎታት ህንጻን ሞያን', am: 'ግንባታ እና የሙያ አገልግሎቶች', en: 'Building & Trade Services' },
    { id: 'sub_srv_auto', img: '1796193335831.jpg', icon: '🚗', ti: 'ኣገልግሎታት መኪና', am: 'የመኪና አገልግሎቶች', en: 'Automotive Services' },
    { id: 'sub_srv_it', img: '1796193349133.jpg', icon: '💻', ti: 'ኣገልግሎታት ኮምፒውተርን ኣይቲን', am: 'የኮምፒውተር እና የአይቲ አገልግሎቶች', en: 'Computer & IT Services' },
    { id: 'sub_srv_repair', img: '1796193363429.jpg', icon: '🔧', ti: 'ኣገልግሎታት ጽገና', am: 'የጥገና አገልግሎቶች', en: 'Repair Services' },
    { id: 'sub_srv_cleaning', img: '1796193379828.jpg', icon: '🧹', ti: 'ኣገልግሎታት ጽሬት', am: 'የጽዳት አገልግሎቶች', en: 'Cleaning Services' },
    { id: 'sub_srv_printing', img: '1796193398421.jpg', icon: '🖨️', ti: 'ኣገልግሎታት ሕትመት', am: 'የህትመት አገልግሎቶች', en: 'Printing Services' },
    { id: 'sub_srv_manufacturing', img: '1796193415357.jpg', icon: '🏭', ti: 'ኣገልግሎታት ምፍራይ', am: 'የማኑፋክቸሪንግ አገልግሎቶች', en: 'Manufacturing Services' },
    { id: 'sub_srv_logistics', img: '1796193429476.jpg', icon: '🚚', ti: 'ኣገልግሎታት ሎጂስቲክስን መጓዓዝያን', am: 'የሎጅስቲክስ አገልግሎቶች', en: 'Logistics Services' },
    { id: 'sub_srv_legal', img: '1796193444342.jpg', icon: '⚖️', ti: 'ሕጋዊ ኣገልግሎታት', am: 'ህጋዊ አገልግሎቶች', en: 'Legal Services' },
    { id: 'sub_srv_tax_fin', img: '1796193457973.jpg', icon: '📊', ti: 'ኣገልግሎታት ታክስን ፋይናንስን', am: 'ታክስ እና የፋይናንስ አገልግሎቶች', en: 'Tax & Financial Services' }
  ],
  construction: [
    { id: 'sub_const_elec', img: '1796193475755.jpg', icon: '⚡', ti: 'መሳርሒታት ኤሌክትሪክ', am: 'የኤሌክትሪክ መሳሪያዎች', en: 'Electrical Equipment' },
    { id: 'sub_const_mat', img: '1796193498441.jpg', icon: '🧱', ti: 'ናይ ህንጻ ኣቑሑትን ቀረባትን', am: 'የግንባታ እቃዎች እና አቅርቦቶች', en: 'Building Materials & Supplies' },
    { id: 'sub_const_plumbing', img: '1796193516627.jpg', icon: '🚰', ti: 'ቧምቧን ስርዓት ማይን', am: 'የቧንቧ እና የውሃ ስርዓቶች', en: 'Plumbing & Water Supply' },
    { id: 'sub_const_power_tools', img: '1796193532105.jpg', icon: '🪚', ti: 'ብኤሌክትሪክ ዝሰርሑ መሳርሒታት ኢድ', am: 'የኤሌክትሪክ የእጅ መሳሪያዎች', en: 'Power Tools' },
    { id: 'sub_const_hand_tools', img: '1796193546732.jpg', icon: '🔨', ti: 'መሳርሒታት ኢድ', am: 'የእጅ መሳሪያዎች', en: 'Hand Tools' },
    { id: 'sub_const_measuring', img: '1796193560260.jpg', icon: '📏', ti: 'መለክዕን መፈተንን መሳርሒታት', am: 'መለኪያ እና መሞከሪያ መሳሪያዎች', en: 'Measuring & Testing Tools' },
    { id: 'sub_const_hardware', img: '1796193577195.jpg', icon: '🔩', ti: 'ሃርድዌርን መተሓሓዝትን', am: 'ሃርድዌርና ማያያዣዎች', en: 'Hardware & Fasteners' },
    { id: 'sub_const_doors', img: '1796193592284.jpg', icon: '🚪', ti: 'ማዕጾታትን ድሕንነትን', am: 'በሮች እና ደህንነት', en: 'Doors & Security' },
    { id: 'sub_const_windows', img: '1796193612473.jpg', icon: '🪟', ti: 'መስኮታትን መስታወትን', am: 'መስኮቶች እና መስታወት', en: 'Windows & Glass' },
    { id: 'sub_const_other', img: '1796193626483.jpg', icon: '🧰', ti: 'ካልኦት ናይ ጽገናን ህንጻን ኣቑሑት', am: 'ሌሎች ጥገና እና የግንባታ እቃዎች', en: 'Other Repair & Construction' }
  ],
  commercial: [
    { id: 'sub_biz_medical', img: '1796193639686.jpg', icon: '🩺', ti: 'ናይ ሕክምና መሳርሒታትን ኣቑሑትን', am: 'የህክምና መሳሪያዎችና እቃዎች', en: 'Medical Equipment & Supplies' },
    { id: 'sub_biz_safety', img: '1796193660513.jpg', icon: '🦺', ti: 'ናይ ድሕንነትን መከላኸልን መሳርሒታት', am: 'የደህንነት መሳሪያዎችና መከላከያ እቃዎች', en: 'Safety Equipment & Protective Gear' },
    { id: 'sub_biz_mfg_eq', img: '1796193679733.jpg', icon: '⚙️', ti: 'ናይ ምፍራይ መሳርሒታት', am: 'የማምረቻ መሳሪያዎች', en: 'Manufacturing Equipment' },
    { id: 'sub_biz_mfg_mat', img: '1796193694802.jpg', icon: '📦', ti: 'ናይ ምፍራይ ጥረ ኣቑሑትን ቀረባትን', am: 'የማምረቻ ቁሳቁሶች እና አቅርቦቶች', en: 'Manufacturing Materials & Supplies' },
    { id: 'sub_biz_retail', img: '1796193708619.jpg', icon: '🏪', ti: 'ናይ ችርቻሮን ድኳንን ኣቑሑት', am: 'የችርቻሮና መደብር እቃዎች', en: 'Retail & Store Equipment' },
    { id: 'sub_biz_restaurant', img: '1796193722277.jpg', icon: '🍽️', ti: 'ናይ ቤት ምግብን ቀረብ ምግብን መሳርሒታት', am: 'የምግብ ቤትና የምግብ አቅርቦት መሳሪያዎች', en: 'Restaurant & Catering Equipment' },
    { id: 'sub_biz_stationery', img: '1796193736213.jpg', icon: '📎', ti: 'ናይ ጽሕፈትን ቤት ጽሕፈትን ኣቑሑት', am: 'የጽህፈት መሳሪያዎችና የቢሮ እቃዎች', en: 'Stationery & Office Equipment' },
    { id: 'sub_biz_salon', img: '1796193750396.jpg', icon: '💈', ti: 'ናይ ሳሎንን ጽባቐን መሳርሒታት', am: 'ሳሎን እና የውበት መሳሪያዎች', en: 'Salon Equipment' },
    { id: 'sub_biz_printing', img: '1796193763913.jpg', icon: '🖨️', ti: 'ናይ ሕትመትን ግራፊክስን መሳርሒታት', am: 'ማተሚያና ግራፊክስ መሳሪያዎች', en: 'Printing & Graphics Equipment' },
    { id: 'sub_biz_stage', img: '1796193777702.jpg', icon: '🎤', ti: 'ናይ መድረኽን ዝግጅትን መሳርሒታት', am: 'መድረክ እና ዝግጅት መሳሪያዎች', en: 'Stage & Event Equipment' }
  ],
  leisure: [
    { id: 'sub_sp_mobility', img: '1796193795851.jpg', icon: '🛴', ti: 'ውልቃዊ መጓዓዝያ', am: 'የግል ተንቀሳቃሽነት', en: 'Personal Mobility' },
    { id: 'sub_sp_equipment', img: '1796193809783.jpg', icon: '⚽', ti: 'ናይ ስፖርት ኣቑሑት', am: 'የስፖርት እቃዎች', en: 'Sports Equipment' },
    { id: 'sub_sp_massage', img: '1796193288004.jpg', icon: '💆', ti: 'መሳርሒታት ማሳጅ', am: 'የማሳጅ መሣሪያዎች', en: 'Massagers' },
    { id: 'sub_sp_music_inst', img: '1796193823545.jpg', icon: '🎸', ti: 'ናይ ሙዚቃ መሳርሒታትን ኣቑሑትን', am: 'የሙዚቃ መሳሪያዎችና እቃዎች', en: 'Musical Instruments & Gear' },
    { id: 'sub_sp_books', img: '1796193842368.jpg', icon: '📚', ti: 'መጻሕፍትን ጸወታታት ሰሌዳን', am: 'መጽሃፍትና የጠረጴዛ ጨዋታዎች', en: 'Books & Board Games' },
    { id: 'sub_sp_art', img: '1796193880809.jpg', icon: '🎨', ti: 'ስነ-ጥበብ፣ ኢደ-ጥበብን ሽልማታትን', am: 'ስነ ጥበብ፣ እደ ጥበብና ሽልማቶች', en: 'Arts, Crafts & Awards' },
    { id: 'sub_sp_outdoor', img: '1796193895475.jpg', icon: '⛺', ti: 'ናይ ደገ መዘናግዒ ኣቑሑት', am: 'የውጭ እቃዎች', en: 'Outdoor Gear' },
    { id: 'sub_sp_music_vid', img: '1796193910643.jpg', icon: '🎵', ti: 'ሙዚቃን ቪድዮን', am: 'ሙዚቃና ቪዲዮ', en: 'Music & Video' },
    { id: 'sub_sp_fitness_srv', img: '1796193924471.jpg', icon: '🏋️', ti: 'ኣገልግሎታት ስፖርትን ውልቃዊ ስልጠናን', am: 'የአካል ብቃት እና የግል ስልጠና አገልግሎቶች', en: 'Fitness & Personal Training' }
  ],
  babies: [
    { id: 'sub_kids_toys', img: '1796193938990.jpg', icon: '🧸', ti: 'መጻወትታትን ጸወታታትን', am: 'መጫወቻዎች እና ጨዋታዎች', en: 'Toys & Games' },
    { id: 'sub_kids_furniture', img: '1796193961123.jpg', icon: '🛏️', ti: 'ናይ ህጻናት ገዛ ኣቑሑት', am: 'የልጆች የቤት እቃዎች', en: 'Children Furniture' },
    { id: 'sub_kids_clothes', img: '1796193146551.jpg', icon: '👕', ti: 'ክዳውንቲ ህጻናት', am: 'የህፃናት ልብሶች', en: 'Children Clothing' },
    { id: 'sub_kids_shoes', img: '1796193974942.jpg', icon: '👟', ti: 'ሳእንታት ህጻናት', am: 'የልጆች ጫማዎች', en: 'Children Shoes' },
    { id: 'sub_kids_acc', img: '1796193999458.jpg', icon: '🎀', ti: 'ኣክሰሰሪታት ህጻናት', am: 'የህፃናት መለዋወጫዎች', en: 'Kids Accessories' },
    { id: 'sub_kids_gear', img: '1796194021171.jpg', icon: '🚼', ti: 'ናይ ህጻናት ኣቑሑትን መሳርሒታትን', am: 'የህፃናት እቃዎች እና መሳሪያዎች', en: 'Baby & Child Care Gear' },
    { id: 'sub_kids_feeding', img: '1796194036274.jpg', icon: '🍼', ti: 'ክንክንን ምግባን ህጻናት', am: 'እንክብካቤ እና መመገብ', en: 'Care & Feeding' },
    { id: 'sub_kids_maternity', img: '1796194051361.jpg', icon: '🤰', ti: 'ናይ ኣደነትን ጥንስን ኣቑሑት', am: 'የእናትነት እና እርግዝና', en: 'Maternity & Pregnancy' },
    { id: 'sub_kids_safety', img: '1796194068350.jpg', icon: '🚗', ti: 'መጓዓዝያን ድሕንነትን ህጻናት', am: 'ትራንስፖርት እና ደህንነት', en: 'Transport & Safety' },
    { id: 'sub_kids_playground', img: '1796194083377.jpg', icon: '🛝', ti: 'ኣቑሑት ሜዳ መጻወቲ', am: 'የመጫወቻ ሜዳ ቁሳቁሶች', en: 'Playground Equipment' },
    { id: 'sub_kids_edu_srv', img: '1796193736213.jpg', icon: '📚', ti: 'ኣገልግሎታት ክንክንን ትምህርትን ህጻናት', am: 'የህፃናት እንክብካቤ እና ትምህርት አገልግሎቶች', en: 'Childcare & Education Services' }
  ],
  agriculture: [
    { id: 'sub_ag_food', img: '1796149901908.jpg', icon: '🍯', ti: 'ምግብን መስተን', am: 'ምግብና መጠጦች', en: 'Food & Beverages' },
    { id: 'sub_ag_livestock', img: '1796150125387.jpg', icon: '🐄', ti: 'ናይ ሕርሻ እንስሳታት', am: 'የእርሻ እንስሳት', en: 'Farm Animals' },
    { id: 'sub_ag_seeds', img: '1796186352112.jpg', icon: '🌱', ti: 'ዘርእን ድኹዕን', am: 'ዘር እና ማዳበሪያ', en: 'Seeds & Fertilizer' },
    { id: 'sub_ag_machinery', img: '1796185422856.jpg', icon: '🚜', ti: 'ናይ ሕርሻ ማሽነሪታትን ኣቑሑትን', am: 'የእርሻ ማሽነሪዎችና እቃዎች', en: 'Farm Machinery & Equipment' },
    { id: 'sub_ag_feed', img: '1796149901908.jpg', icon: '🌾', ti: 'ቀለብ እንስሳታትን ተወሳኺ ምግብታትን', am: 'የእርሻ እንስሳት መኖ እና ተጨማሪ ምግቦች', en: 'Livestock Feed & Supplements' }
  ],
  animals: [
    { id: 'sub_an_cattle', img: '1796150125387.jpg', icon: '🐄', ti: 'ከብትን ኣጣልን', am: 'ከብቶችና ፍየሎች', en: 'Cattle & Goats' },
    { id: 'sub_an_sheep', img: '1796150125387.jpg', icon: '🐑', ti: 'ኣባጊዕ', am: 'በጎች', en: 'Sheep' },
    { id: 'sub_an_pets', img: '1796150125387.jpg', icon: '🐕', ti: 'እንስሳታት ገዛ (ኣኽላባትን ድሙታትን)', am: 'የቤት እንስሳት (ውሾችና ድመቶች)', en: 'Pets (Dogs & Cats)' },
    { id: 'sub_an_poultry', img: '1796150125387.jpg', icon: '🐓', ti: 'ኣዕዋፍን ደርሁን', am: 'ወፎችና ዶሮዎች', en: 'Birds & Poultry' },
    { id: 'sub_an_acc_srv', img: '1796150125387.jpg', icon: '🐾', ti: 'ኣክሰሰሪታትን ኣገልግሎታትን እንስሳታት', am: 'የእንስሳት መለዋወጫዎችና አገልግሎቶች', en: 'Animal Accessories & Services' }
  ],
  jobs: [
    { id: 'sub_job_office', img: '1796151346860.jpg', icon: '💼', ti: 'ስራሕ ቤት ጽሕፈትን ምምሕዳርን', am: 'የቢሮና አስተዳደር ስራዎች', en: 'Office & Admin Jobs' },
    { id: 'sub_job_sales', img: '1796150300923.jpg', icon: '📈', ti: 'ስራሕ መሸጣን ዕዳጋን', am: 'የሽያጭና ግብይት ስራዎች', en: 'Sales & Marketing Jobs' },
    { id: 'sub_job_eng', img: '1796193321970.jpg', icon: '👷', ti: 'ስራሕ ምህንድስናን ህንጻን', am: 'የምህንድስናና ግንባታ ስራዎች', en: 'Engineering & Construction Jobs' },
    { id: 'sub_job_driver', img: '1796193429476.jpg', icon: '🚚', ti: 'ስራሕ መራሕ መኪናን ሎጂስቲክስን', am: 'የሹፌርና ሎጅስቲክስ ስራዎች', en: 'Driver & Logistics Jobs' },
    { id: 'sub_job_health_edu', img: '1796193639686.jpg', icon: '🩺', ti: 'ስራሕ ጥዕናን ትምህርትን', am: 'የጤናና ትምህርት ስራዎች', en: 'Health & Education Jobs' },
    { id: 'sub_job_hotel', img: '1796193722277.jpg', icon: '🍽️', ti: 'ስራሕ ሆቴልን ሬስቶራንትን', am: 'የሆቴልና ሬስቶራንት ስራዎች', en: 'Hotel & Restaurant Jobs' }
  ],
  cvs: [
    { id: 'sub_cv_accounting', img: '1796149939811.jpg', icon: '📊', ti: 'ኣካውንቲንግን ፋይናንስን', am: 'አካውንቲንግና ፋይናንስ', en: 'Accounting & Finance' },
    { id: 'sub_cv_eng_it', img: '1796193349133.jpg', icon: '💻', ti: 'ኢንጂነሪንግን ኣይቲን', am: 'ኢንጂነሪንግና አይቲ', en: 'Engineering & IT' },
    { id: 'sub_cv_driver_tech', img: '1796193363429.jpg', icon: '🔧', ti: 'መራሕ መኪናን ቴክኒሻንን', am: 'ሹፌርና ቴክኒሻን', en: 'Driver & Technician' },
    { id: 'sub_cv_sales_admin', img: '1796151346860.jpg', icon: '📋', ti: 'መሸጣን ምምሕዳርን', am: 'ሽያጭና አስተዳደር', en: 'Sales & Administration' },
    { id: 'sub_cv_other', img: '1796149939811.jpg', icon: '📄', ti: 'ካልኦት ሞያታት', am: 'ሌሎች ሙያዎች', en: 'Other Professions' }
  ],
  business: [
    { id: 'sub_ind_sale', img: '1796150300923.jpg', icon: '🏢', ti: 'ንመሸጣ ዝቐረበ ንግድን ኢንቨስትመንትን', am: 'ለሽያጭ የቀረበ ንግድ እና ኢንቨስትመንት', en: 'Business for Sale & Investment' },
    { id: 'sub_ind_import_export', img: '1796185407095.jpg', icon: '🚢', ti: 'ኣታዊ/ሰዳዲ ንግድን ሎጂስቲክስን', am: 'ገቢ/ወጪ ንግድ እና ሎጅስቲክስ', en: 'Import/Export & Logistics' },
    { id: 'sub_ind_wholesale', img: '1796193694802.jpg', icon: '📦', ti: 'ጅምላን ብብዝሒን', am: 'ጅምላ እና በብዛት', en: 'Wholesale & Bulk' },
    { id: 'sub_ind_services', img: '1796193444342.jpg', icon: '🤝', ti: 'ኣገልግሎታት ንግዲ', am: 'የንግድ አገልግሎቶች', en: 'Business Services' },
    { id: 'sub_ind_comm_rent', img: '1796185776097.jpg', icon: '🏬', ti: 'ናይ ንግዲ ንብረት ንክራይ', am: 'የንግድ ንብረት ለኪራይ', en: 'Commercial Property for Rent' },
    { id: 'sub_ind_equip', img: '1796193475755.jpg', icon: '⚙️', ti: 'ናይ ንግዲ መሳርሒታትን ኣቑሑትን', am: 'የንግድ መሳሪያዎች እና እቃዎች', en: 'Commercial Equipment & Supplies' }
  ]
};

function parseCategoryValue(rawCat) {
  const str = String(rawCat || 'electronics');
  const idx = str.indexOf('::');
  if (idx === -1) return { main: str, sub: '' };
  return { main: str.slice(0, idx) || 'electronics', sub: str.slice(idx + 2) || '' };
}

function getSubcategoryObj(mainId, subId) {
  if (!subId) return null;
  const list = SUBCATEGORIES[mainId] || [];
  return list.find(s => s.id === subId) || null;
}

function getSubcategoryCount(mainId, subId) {
  const ads = getAllAds();
  if (!subId || subId === 'all') {
    return ads.filter(a => a.category === mainId).length;
  }
  return ads.filter(a => a.category === mainId && a.subcategory === subId).length;
}

// ==============================
// 4. LIVE SUPABASE LISTINGS (No Dummy Ads)
let SAMPLE_ADS = [];

const DEFAULT_REVIEWS = {
  '1': [
    { author: 'ሄለን', rating: 5, comment: 'ኦሪጅናል ስልኪ እዩ፣ ብጣዕሚ ጽቡቕ ኣገልግሎት!', date: '2026-11-20' }
  ],
  '4': [
    { author: 'ናሆም', rating: 4, comment: 'ባትሪኡ ጽቡቕ ይጸንሕ፣ ጽሩይ ላፕቶፕ።', date: '2026-11-24' }
  ]
};

const DEFAULT_PROFILE = {
  name: '',
  city: 'mekelle',
  bio: '',
  phone: '',
  email: '',
  avatarDataUrl: null
};

const DEFAULT_SETTINGS = {
  lang: 'ti',
  theme: 'dark',
  allowChats: true,
  allowFeedback: true,
  inAppCalls: true,
  manageNotifs: true,
  appRating: 0
};

const DEFAULT_NOTIFICATIONS = [
  { id: 'n1', icon: '🛡️', ti: 'ናብ Mchot Market v5 እንኳዕ ብደሓን መጻእኩም!', am: 'ወደ Mchot Market v5 እንኳን በደህና መጡ!', en: 'Welcome to Mchot Market v5!', unread: true, time: '10:00' },
  { id: 'n2', icon: '💬', ti: 'ዝተረጋገጹ ድኳናት ብውሕስና ክትእዝዙ ትኽእሉ ኢኹም።', am: 'ከተረጋገጡ ሱቆች በዋስትና ማዘዝ ይችላሉ።', en: 'You can now order with Protection from Verified Shops.', unread: false, time: '09:30' }
];

const FOLLOWERS_LIST = [
  { name: 'ሳራ ገብረ', city: 'mekelle' },
  { name: 'ሚካኤል ኣብርሃ', city: 'shire' },
  { name: 'ራሄል ካሕሳይ', city: 'adigrat' },
  { name: 'ዮናስ ወልዱ', city: 'axum' }
];

// ==============================
// 5. LOCALSTORAGE HELPERS & STATE
// ==============================
const STORAGE_KEYS = {
  CHATS: 'tigray_edaga_chats_v5',
  USER_ADS: 'tigray_edaga_user_ads_v5',
  SAVED_IDS: 'tigray_edaga_saved_v5',
  AD_OVERRIDES: 'tigray_edaga_overrides_v5',
  ORDERS: 'tigray_edaga_orders_v5',
  REVIEWS: 'tigray_edaga_reviews_v5',
  PROFILE: 'tigray_edaga_profile_v5',
  SETTINGS: 'tigray_edaga_settings_v5',
  REWARDS: 'tigray_edaga_rewards_v5',
  NOTIFS: 'tigray_edaga_notifs_v5',
  REFERRALS: 'tigray_edaga_referrals_v5',
  FOLLOWED_SELLERS: 'tigray_edaga_followed_v5'
};

function safeLoadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function safeSaveJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    // Ignore storage quota or sandbox errors
  }
}

const savedSettings = safeLoadJson(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);

const state = {
  lang: savedSettings.lang || 'ti',
  user: null,
  authOpen: false,
  authMode: 'login',
  authStep: 'options',
  guestMode: (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('edaga_guest') === '1'),
  listingsLoaded: false,
  selectedCity: 'all',
  selectedCategory: null,
  selectedSubcategory: null,
  searchQuery: '',
  sortBy: 'newest',
  activeTab: 'home',
  selectedAdId: null,
  activeChatAdId: null,
  activeChatPartnerId: null,
  activeChatPartnerName: '',
  dbMessages: [],
  dbOrders: [],
  dbReviews: [],
  followersList: [],
  followingIds: [],
  referralCount: 0,
  editingAdId: null,
  readActivityIds: [],
  activeSubview: null,
  selectedSellerKey: null,
  sellerSeeAll: false,
  settingsOpen: false,
  adminMode: false,
  reviewRating: 5,
  chats: safeLoadJson(STORAGE_KEYS.CHATS, {}),
  userAds: safeLoadJson(STORAGE_KEYS.USER_ADS, []),
  savedIds: safeLoadJson(STORAGE_KEYS.SAVED_IDS, []),
  adOverrides: safeLoadJson(STORAGE_KEYS.AD_OVERRIDES, {}),
  orders: safeLoadJson(STORAGE_KEYS.ORDERS, []),
  reviews: safeLoadJson(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS),
  profile: safeLoadJson(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE),
  settings: savedSettings,
  rewards: safeLoadJson(STORAGE_KEYS.REWARDS, { points: 50, lastCheckin: '' }),
  notifications: safeLoadJson(STORAGE_KEYS.NOTIFS, DEFAULT_NOTIFICATIONS),
  referrals: safeLoadJson(STORAGE_KEYS.REFERRALS, { code: 'TIGRAY-50', invited: 2, earned: 100 }),
  followedSellers: safeLoadJson(STORAGE_KEYS.FOLLOWED_SELLERS, []),
  pendingImageDataUrl: null,
  pendingImages: [],
  modalGalleryIndex: 0,
  selectedPaymentMethod: 'telebirr',
  pendingReceiptDataUrl: null,
  adminOrders: [],
  adminTab: 'dashboard',
  adminOrderFilter: 'all',
  adminAdsSearch: '',
  adminUsersSearch: '',
  adminUsers: [],
  adminReports: [],
  dbNotifications: [],
  activeAnnouncement: null,
  isBanned: false,
  pendingSellCoords: null,
  userCoords: { lat: 13.4967, lng: 39.4753 },
  pendingConfirmAction: null
};

let toastTimer = null;

// ==============================
// 6. THEME (DARK / LIGHT / SYSTEM)
// ==============================
function applyTheme() {
  const mode = state.settings.theme || 'dark';
  let isDark = mode === 'dark';
  if (mode === 'system' && window.matchMedia) {
    isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  document.documentElement.classList.toggle('dark', isDark);

  if (document.body) {
    document.body.classList.toggle('bg-[#0F1115]', isDark);
    document.body.classList.toggle('text-white', isDark);
    document.body.classList.toggle('bg-gray-100', !isDark);
    document.body.classList.toggle('text-gray-900', !isDark);
  }
  const shell = document.getElementById('app-shell');
  if (shell) {
    shell.classList.toggle('bg-[#0F1115]', isDark);
    shell.classList.toggle('text-white', isDark);
    shell.classList.toggle('bg-white', !isDark);
    shell.classList.toggle('text-gray-900', !isDark);
  }
  const catHeading = document.getElementById('categories-heading');
  if (catHeading) {
    catHeading.className = isDark
      ? 'text-sm font-extrabold text-white'
      : 'text-sm font-extrabold text-gray-900';
  }
  const listHeading = document.getElementById('listings-heading');
  if (listHeading) {
    listHeading.className = isDark
      ? 'text-sm font-extrabold text-white truncate'
      : 'text-sm font-extrabold text-gray-900 truncate';
  }
  if (document.getElementById('categories-grid')) {
    renderCategories();
  }
}

// ==============================
// 7. 3D FALLBACK & HELPERS
// ==============================
function create3dFallbackDataUri(emoji, bg, accent) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <radialGradient id="rg" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="55%" stop-color="${bg || '#FEF3C7'}"/>
        <stop offset="100%" stop-color="${accent || '#D4AF37'}" stop-opacity="0.35"/>
      </radialGradient>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000000" flood-opacity="0.22"/>
      </filter>
    </defs>
    <rect x="8" y="8" width="104" height="104" rx="28" fill="url(#rg)" filter="url(#sh)"/>
    <text x="60" y="68" font-size="56" text-anchor="middle" dominant-baseline="middle">${emoji || '📦'}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function getCachedThumb(src) {
  if (!src) return null;
  try {
    return localStorage.getItem('edaga_thumb_' + src) || null;
  } catch (e) {
    return null;
  }
}

window.cacheImageThumb = function (imgEl, origSrc) {
  if (!imgEl || !origSrc || !imgEl.src || imgEl.src.startsWith('data:')) return;
  try {
    const key = 'edaga_thumb_' + origSrc;
    if (localStorage.getItem(key)) return;
    const w = imgEl.naturalWidth || 0;
    const h = imgEl.naturalHeight || 0;
    if (!w || !h) return;
    const size = 160;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F7F8FA';
    ctx.fillRect(0, 0, size, size);
    const scale = Math.min(size / w, size / h);
    const dw = w * scale;
    const dh = h * scale;
    ctx.drawImage(imgEl, (size - dw) / 2, (size - dh) / 2, dw, dh);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    if (dataUrl && dataUrl.startsWith('data:image/jpeg')) {
      localStorage.setItem(key, dataUrl);
    }
  } catch (e) {
    // Ignore storage quota or CORS errors
  }
};

window.handle3dImgError = function (imgEl) {
  if (!imgEl.dataset.fallback3dTried && imgEl.dataset.fallback3d) {
    imgEl.dataset.fallback3dTried = '1';
    imgEl.src = imgEl.dataset.fallback3d;
    return;
  }
  if (imgEl.dataset.fallbackApplied) return;
  imgEl.dataset.fallbackApplied = '1';
  if (imgEl.dataset.catFallback === '1' && imgEl.parentNode) {
    const span = document.createElement('span');
    span.className = 'text-4xl leading-none select-none';
    span.textContent = imgEl.dataset.emoji || '📦';
    imgEl.replaceWith(span);
    return;
  }
  imgEl.src = create3dFallbackDataUri(
    imgEl.dataset.emoji || '📦',
    imgEl.dataset.bg || '#FEF3C7',
    imgEl.dataset.accent || '#D4AF37'
  );
};

function cleanPhone(phone) {
  return String(phone || '').replace(/[^+\d]/g, '');
}

function renderAvatarContent(name, avatarDataUrl) {
  if (avatarDataUrl) {
    return `<img src="${avatarDataUrl}" alt="${escapeHtml(name || 'User')}" class="w-full h-full object-cover rounded-full" />`;
  }
  return escapeHtml((name || 'ዕ').charAt(0));
}

async function compressAvatarSquare300(file) {
  let workingBlob = file;
  const fname = (file.name || '').toLowerCase();
  const ftype = (file.type || '').toLowerCase();
  const isHeic = ftype.includes('heic') || ftype.includes('heif') || fname.endsWith('.heic') || fname.endsWith('.heif');
  if (isHeic && typeof window.heic2any === 'function') {
    const converted = await window.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.85 });
    workingBlob = Array.isArray(converted) ? converted[0] : converted;
  }

  let source = null;
  let usedBitmap = false;
  try {
    if (typeof createImageBitmap === 'function') {
      try {
        source = await createImageBitmap(workingBlob, { imageOrientation: 'from-image' });
        usedBitmap = true;
      } catch (e) {
        source = await loadImageFromBlobFallback(workingBlob);
      }
    } else {
      source = await loadImageFromBlobFallback(workingBlob);
    }

    const SIZE = 320;
    const w = source.width || source.naturalWidth;
    const h = source.height || source.naturalHeight;
    const minSide = Math.min(w, h);
    const sx = Math.floor((w - minSide) / 2);
    const sy = Math.floor((h - minSide) / 2);
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source, sx, sy, minSide, minSide, 0, 0, SIZE, SIZE);
    return canvas.toDataURL('image/jpeg', 0.8);
  } finally {
    if (usedBitmap && source && typeof source.close === 'function') {
      try { source.close(); } catch (e) {}
    }
  }
}

let _receiptZoomed = false;
function openReceiptLightbox(url) {
  if (!url) return;
  const modal = document.getElementById('receipt-lightbox-modal');
  const img = document.getElementById('receipt-lightbox-img');
  if (!modal || !img) return;
  _receiptZoomed = false;
  img.style.transform = 'scale(1)';
  img.src = url;
  modal.classList.remove('hidden');
  pushAppNavState('receipt-lightbox');
}

function closeReceiptLightbox() {
  const modal = document.getElementById('receipt-lightbox-modal');
  const img = document.getElementById('receipt-lightbox-img');
  if (modal) modal.classList.add('hidden');
  if (img) {
    img.src = '';
    img.style.transform = 'scale(1)';
  }
  _receiptZoomed = false;
}

function closeDigitalReceiptModal() {
  const modal = document.getElementById('digital-receipt-modal');
  if (modal) modal.classList.add('hidden');
}

function openDigitalReceiptModal(order) {
  if (!order) return;
  const modal = document.getElementById('digital-receipt-modal');
  const body = document.getElementById('digital-receipt-body');
  if (!modal || !body) return;

  const t = I18N[state.lang] || I18N.en;
  const isTi = state.lang === 'ti';
  const isAm = state.lang === 'am';

  document.getElementById('dr-brand-title').textContent = t.appTitle || 'Mchot Market';
  document.getElementById('dr-doc-subtitle').textContent = isTi
    ? 'ዲጂታል ደረሰኝ ምቾት ዕዳጋ'
    : isAm
      ? 'የምቾት ገበያ ዲጂታል ደረሰኝ'
      : 'Mchot Market Digital Receipt';
  document.getElementById('btn-print-digital-receipt').textContent = isTi
    ? '🖨️ ደረሰኝ ኣሕትም / ዓቅብ'
    : isAm
      ? '🖨️ ደረሰኝ አትም / አስቀምጥ'
      : '🖨️ Print / Save Receipt';
  document.getElementById('btn-done-digital-receipt').textContent = isTi
    ? 'ዕጾ'
    : isAm
      ? 'ዝጋ'
      : 'Close';

  const st = String(order.status || 'pending').toLowerCase();
  const method = String(order.payment_method || order.paymentMethod || 'cod').toLowerCase();
  const isVerified = st === 'verified' || st === 'paid' || st === 'delivered';
  const isCancelled = st === 'cancelled';

  let badgeHtml = '';
  if (isVerified) {
    const txt = isTi
      ? '✓ ክፍሊት ተረጋጊጹ (Paid & Verified)'
      : isAm
        ? '✓ ክፍያ ተረጋግጧል (Paid & Verified)'
        : '✓ Paid & Verified';
    badgeHtml = `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold">${txt}</span>`;
  } else if (isCancelled) {
    const txt = isTi ? '✕ ተሰሪዙ (Cancelled)' : isAm ? '✕ ተሰርዟል (Cancelled)' : '✕ Cancelled';
    badgeHtml = `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold">${txt}</span>`;
  } else if (method === 'cod') {
    const txt = isTi
      ? '✓ ትእዛዝ ተቐቢሉ (Order Confirmed)'
      : isAm
        ? '✓ ትዕዛዝ ተቀብሏል (Order Confirmed)'
        : '✓ Order Confirmed (COD)';
    badgeHtml = `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold">${txt}</span>`;
  } else {
    const txt = isTi
      ? '⏳ ኣብ ምርግጋጽ ኣሎ (Pending Verification)'
      : isAm
        ? '⏳ በማረጋገጥ ላይ (Pending Verification)'
        : '⏳ Pending Verification';
    badgeHtml = `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500 text-gray-950 text-[11px] font-extrabold">${txt}</span>`;
  }

  const orderIdShort = String(order.id || ('ORD-' + Date.now())).slice(0, 14).toUpperCase();
  const dateStr = order.created_at
    ? new Date(order.created_at).toLocaleString()
    : new Date().toLocaleString();
  const itemTitle = order.item_title || (order.listing && order.listing.title) || order.adTitle || 'Protected Order';
  const sellerName = order.seller_name || (order.listing && order.listing.seller && order.listing.seller.full_name) || 'Mchot Seller';
  const buyerName = order.buyer_name || order.buyerName || 'Buyer';
  const totalBirr = Number(order.total_amount || order.total || (Number(order.amount || 0) + Number(order.delivery_fee || 0)));
  const txRef = order.transaction_ref || order.txRef || '';
  const receiptImgUrl = order.receipt_url || order.receiptUrl || '';

  const row = (lbl, val, strong = false) => `
    <div class="flex items-start justify-between gap-3 py-1.5 border-b border-[#263042]/70">
      <span class="text-gray-400 shrink-0">${escapeHtml(lbl)}</span>
      <span class="text-right ${strong ? 'font-extrabold text-[#10b981] text-sm' : 'font-bold text-white'} break-words">${escapeHtml(val)}</span>
    </div>
  `;

  body.innerHTML = `
    <div class="text-center pb-2">${badgeHtml}</div>
    <div class="bg-[#0e131b] border border-[#263042] rounded-xl px-3 py-1.5">
      ${row(isTi ? 'ቁጽሪ ትእዛዝ' : isAm ? 'የትዕዛዝ ቁጥር' : 'Order ID', orderIdShort)}
      ${row(isTi ? 'ዕለትን ሰዓትን' : isAm ? 'ቀን እና ሰዓት' : 'Date & Time', dateStr)}
      ${row(isTi ? 'ኣቕሓ' : isAm ? 'እቃ' : 'Item', itemTitle)}
      ${row(isTi ? 'ሸያጣይ' : isAm ? 'ሻጭ' : 'Seller', sellerName)}
      ${row(isTi ? 'ዓዳጋይ' : isAm ? 'ገዢ' : 'Buyer', buyerName)}
      ${row(isTi ? 'መገዲ ክፍሊት' : isAm ? 'የመክፈያ ዘዴ' : 'Payment Method', method.toUpperCase())}
      ${txRef ? row('Tx ID', txRef) : ''}
      ${row(isTi ? 'ጠቕላላ ክፍሊት' : isAm ? 'ጠቅላላ ክፍያ' : 'Total Amount', `${formatPrice(totalBirr)} ${t.currency}`, true)}
    </div>
    ${receiptImgUrl ? `
      <div class="flex items-center justify-between gap-2 bg-[#0e131b] border border-[#263042] rounded-xl p-2.5">
        <span class="text-[11px] font-bold text-gray-300">🧾 ${isTi ? 'ዝተላእከ ደረሰኝ' : isAm ? 'የተላከ ደረሰኝ' : 'Attached Receipt'}</span>
        <button type="button" data-view-receipt="${escapeHtml(receiptImgUrl)}" class="btn-view-receipt px-2.5 py-1 rounded-lg bg-[#1c2331] border border-[#D4AF37]/60 text-[#D4AF37] text-[10px] font-extrabold">${isTi ? 'ስእሊ ርአ' : isAm ? 'ፎቶ እይ' : 'View Photo'}</button>
      </div>
    ` : ''}
  `;

  modal.classList.remove('hidden');
  pushAppNavState('digital-receipt');
}



function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mime = parts[0].match(/:(.*?);/)[1];
  const bin = atob(parts[1]);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

function mapDbListingToAd(row) {
  const sellerProfile = row.seller || {};
  const parsedCat = parseCategoryValue(row.category);
  const catObj = CATEGORIES.find(c => c.id === parsedCat.main);
  const cityObj = CITIES.find(c => c.id === row.city) || CITIES[1];
  let imgs = [];
  if (Array.isArray(row.images) && row.images.length > 0) {
    imgs = row.images.filter(Boolean);
  } else if (Array.isArray(row.image_urls) && row.image_urls.length > 0) {
    imgs = row.image_urls.filter(Boolean);
  } else if (row.image_url) {
    imgs = [row.image_url];
  }
  const firstImg = imgs[0] || null;
  const createdTs = row.created_at ? Math.floor(new Date(row.created_at).getTime() / 1000) : Math.floor(Date.now() / 1000);
  const sinceYear = sellerProfile.created_at ? String(new Date(sellerProfile.created_at).getFullYear()) : '2026';

  return {
    id: row.id,
    createdAt: createdTs,
    createdAtIso: row.created_at || new Date().toISOString(),
    sellerId: row.seller_id || null,
    isUserAd: !!(state.user && row.seller_id === state.user.id),
    sold: row.status === 'sold',
    status: row.status || 'active',
    category: parsedCat.main || 'electronics',
    subcategory: parsedCat.sub || '',
    city: row.city || 'mekelle',
    price: Number(row.price || 0),
    condition: row.condition || 'used',
    vip: !!row.is_vip,
    verified: !!sellerProfile.is_verified,
    trending: !!row.is_vip,
    lat: row.lat ? Number(row.lat) : cityObj.lat,
    lng: row.lng ? Number(row.lng) : cityObj.lng,
    landmark: row.landmark || cityObj.lm,
    imageDataUrl: firstImg,
    images: imgs,
    img3d: catObj ? catObj.img3d : 'images/cat-1.png',
    emoji: catObj ? catObj.icon : '📦',
    bg: catObj ? catObj.bg : '#FEF3C7',
    accent: catObj ? catObj.accent : '#B45309',
    title: row.title || '',
    ti: row.title || '',
    am: row.title || '',
    en: row.title || '',
    desc: row.description || row.title || '',
    posted: row.created_at ? new Date(row.created_at).toLocaleDateString() : '',
    seller: {
      id: sellerProfile.id || row.seller_id,
      name: sellerProfile.full_name || 'Tigray Seller',
      username: sellerProfile.username || '',
      phone: sellerProfile.phone || '',
      city: sellerProfile.city || row.city || 'mekelle',
      bio: sellerProfile.bio || '',
      avatarDataUrl: sellerProfile.avatar_url || null,
      since: sinceYear,
      online: true
    }
  };
}

async function fetchListings() {
  if (!supabaseClient) { state.listingsLoaded = true; renderAds(); return; }
  try {
    const { data, error } = await supabaseClient
      .from('listings')
      .select('*, seller:profiles(*)')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      SAMPLE_ADS = data.map(mapDbListingToAd);
    }

    if (state.user) {
      const { data: myRows } = await supabaseClient
        .from('listings')
        .select('*, seller:profiles(*)')
        .eq('seller_id', state.user.id)
        .order('created_at', { ascending: false });
      state.userAds = Array.isArray(myRows) ? myRows.map(mapDbListingToAd) : [];
    } else {
      state.userAds = [];
    }
  } catch (e) {}
  state.listingsLoaded = true;
  renderAds();
  if (state.activeTab === 'profile') renderProfileView();
  if (state.activeSubview === 'adverts') renderSubviewModal();
}

async function ensureUserProfile(user, extra = {}) {
  if (!user || !supabaseClient) return;
  const meta = user.user_metadata || {};
  const fallbackName = user.email ? user.email.split('@')[0] : 'User';
  const resolvedName = extra.full_name || meta.full_name || meta.name || fallbackName;
  const resolvedAvatar = extra.avatar_url || meta.avatar_url || meta.picture || null;
  const payload = {
    id: user.id,
    full_name: resolvedName,
    phone: extra.phone || meta.phone || '',
    city: extra.city || meta.city || 'mekelle'
  };
  if (resolvedAvatar) payload.avatar_url = resolvedAvatar;

  try {
    const { data: existing } = await supabaseClient
      .from('profiles')
      .select('id, referred_by, points')
      .eq('id', user.id)
      .maybeSingle();

    let pendingRef = null;
    try { pendingRef = localStorage.getItem('mchot_pending_ref'); } catch (e) {}
    if (!existing && pendingRef && pendingRef !== user.id) {
      payload.referred_by = pendingRef;
      await supabaseClient.from('profiles').upsert(payload, { onConflict: 'id' });
      try {
        const { data: refProf } = await supabaseClient
          .from('profiles')
          .select('points')
          .eq('id', pendingRef)
          .maybeSingle();
        if (refProf) {
          await supabaseClient
            .from('profiles')
            .update({ points: Number(refProf.points || 0) + 25 })
            .eq('id', pendingRef);
        }
        localStorage.removeItem('mchot_pending_ref');
      } catch (e) {}
      return;
    }
  } catch (e) {}

  await supabaseClient.from('profiles').upsert(payload, { onConflict: 'id' });
}

async function loadUserProfile(user) {
  if (!user || !supabaseClient) {
    state.profile = { ...DEFAULT_PROFILE };
    return;
  }
  const meta = user.user_metadata || {};
  const fallbackName = user.email ? user.email.split('@')[0] : 'User';
  const metaName = meta.full_name || meta.name || fallbackName;
  const metaAvatar = meta.avatar_url || meta.picture || null;

  const { data } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (data) {
    const mergedName = data.full_name || metaName;
    const mergedAvatar = data.avatar_url || metaAvatar;
    if ((!data.full_name && metaName) || (!data.avatar_url && metaAvatar)) {
      await ensureUserProfile(user, {
        full_name: mergedName,
        phone: data.phone || '',
        city: data.city || 'mekelle',
        avatar_url: mergedAvatar
      });
    }
    state.profile = {
      name: mergedName,
      city: data.city || 'mekelle',
      bio: data.bio || '',
      phone: data.phone || '',
      email: user.email || '',
      avatarDataUrl: mergedAvatar
    };
    state.rewards = {
      points: Number(data.points || 0),
      lastCheckin: data.last_checkin_at || ''
    };
    state.isBanned = !!data.is_banned;
  } else {
    await ensureUserProfile(user);
    state.profile = {
      name: metaName,
      city: meta.city || 'mekelle',
      bio: '',
      phone: meta.phone || '',
      email: user.email || '',
      avatarDataUrl: metaAvatar
    };
  }
}

function applyOverrides(ad) {
  const ov = state.adOverrides[String(ad.id)];
  if (!ov) return ad;
  return { ...ad, ...ov };
}

function getAllAds() {
  return SAMPLE_ADS.map(applyOverrides);
}

function findAdById(adId) {
  return getAllAds().find(a => String(a.id) === String(adId));
}

function formatPrice(num) {
  return Number(num).toLocaleString('en-US');
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getAdLocation(ad) {
  const cityObj = CITIES.find(c => c.id === ad.city) || CITIES[1];
  const lat = ad.lat || cityObj.lat;
  const lng = ad.lng || cityObj.lng;
  let landmark = '';
  if (ad.landmark && typeof ad.landmark === 'object') {
    landmark = ad.landmark[state.lang] || ad.landmark.ti || '';
  } else if (typeof ad.landmark === 'string' && ad.landmark.trim()) {
    landmark = ad.landmark;
  } else {
    landmark = cityObj.lm[state.lang];
  }
  return { lat, lng, landmark, postal: cityObj.postal || '7000' };
}

function getCityName(cityId) {
  if (cityId === 'other') return state.lang === 'ti' ? 'ካልእ' : state.lang === 'am' ? 'ሌላ' : 'Other';
  const city = CITIES.find(c => c.id === cityId);
  return city ? (city[state.lang] || city.ti) : (cityId || '');
}

function getCategoryName(catId, subId) {
  const cat = CATEGORIES.find(c => c.id === catId);
  const mainName = cat ? cat[state.lang] : catId;
  if (subId) {
    const sub = getSubcategoryObj(catId, subId);
    if (sub) return `${mainName} • ${sub[state.lang] || sub.ti}`;
  }
  return mainName;
}

function getAdTitle(ad) {
  return ad[state.lang] || ad.title || ad.ti || ad.en || '';
}

function getAdDesc(ad) {
  if (ad.desc && typeof ad.desc === 'object') {
    return ad.desc[state.lang] || ad.desc.ti || ad.desc.en || '';
  }
  return ad.desc || '';
}

function formatTimeAgo(createdAt, lang = state.lang) {
  let tsMs = Date.now();
  if (typeof createdAt === 'number') {
    tsMs = createdAt < 1e12 ? createdAt * 1000 : createdAt;
  } else if (createdAt) {
    const parsed = Date.parse(createdAt);
    if (!Number.isNaN(parsed)) tsMs = parsed;
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  const diffMo = Math.floor(diffDay / 30);

  if (lang === 'ti') {
    if (diffSec < 60) return 'ሕጂ';
    if (diffMin < 60) return `ቅድሚ ${diffMin} ደቒቕ`;
    if (diffHr < 24) return `ቅድሚ ${diffHr} ሰዓት`;
    if (diffDay < 30) return `ቅድሚ ${diffDay} መዓልቲ`;
    return `ቅድሚ ${diffMo} ወርሒ`;
  }
  if (lang === 'am') {
    if (diffSec < 60) return 'አሁን';
    if (diffMin < 60) return `ከ${diffMin} ደቂቃ በፊት`;
    if (diffHr < 24) return `ከ${diffHr} ሰዓት በፊት`;
    if (diffDay < 30) return `ከ${diffDay} ቀን በፊት`;
    return `ከ${diffMo} ወር በፊት`;
  }
  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 30) return `${diffDay}d ago`;
  return `${diffMo}mo ago`;
}

function getAdPosted(ad) {
  return formatTimeAgo(ad.createdAtIso || ad.createdAt, state.lang);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 3000);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderAdVisual(ad, sizeClass = 'w-20 h-20') {
  if (ad.imageDataUrl) {
    return `<div class="w-full h-full flex items-center justify-center bg-[#0e131b] overflow-hidden"><img src="${ad.imageDataUrl}" alt="${escapeHtml(getAdTitle(ad))}" class="w-full h-full object-contain" /></div>`;
  }
  const cat = CATEGORIES.find(c => c.id === ad.category);
  const src3d = ad.img3d || (cat && cat.img3d) || 'images/cat-1.png';
  const bg = ad.bg || (cat && cat.bg) || '#FEF3C7';
  const accent = ad.accent || (cat && cat.accent) || '#D4AF37';
  const emoji = ad.emoji || (cat && cat.icon) || '📦';

  return `
    <div class="w-full h-full relative overflow-hidden bg-gray-100">
      <img
        src="${src3d}"
        alt="${escapeHtml(getAdTitle(ad))}"
        data-emoji="${emoji}"
        data-bg="${bg}"
        data-accent="${accent}"
        onerror="handle3dImgError(this)"
        class="w-full h-full object-cover transition-transform duration-200"
      />
    </div>
  `;
}

function getSellerKey(ad) {
  return (ad.seller && ad.seller.id) || (ad.seller && ad.seller.phone) || ad.seller.name;
}

function isFollowingSeller(sellerKey) {
  return state.followingIds.includes(String(sellerKey)) || state.followedSellers.includes(String(sellerKey));
}

async function toggleFollowSeller(sellerKey) {
  if (!requireAuthForChatOrOffer()) return;
  const k = String(sellerKey);
  const uid = currentUser.id;
  const already = isFollowingSeller(k);
  if (already) {
    state.followingIds = state.followingIds.filter(x => x !== k);
    state.followedSellers = state.followedSellers.filter(x => x !== k);
    try {
      await supabaseClient.from('follows').delete().eq('follower_id', uid).eq('following_id', k);
    } catch (e) {}
  } else {
    if (!state.followingIds.includes(k)) state.followingIds.push(k);
    if (!state.followedSellers.includes(k)) state.followedSellers.push(k);
    try {
      await supabaseClient.from('follows').insert({ follower_id: uid, following_id: k });
    } catch (e) {}
  }
  safeSaveJson(STORAGE_KEYS.FOLLOWED_SELLERS, state.followedSellers);
  renderSellerModal();
}

function isAdSaved(adId) {
  return state.savedIds.some(id => String(id) === String(adId));
}

function toggleSaveAd(adId) {
  const strId = String(adId);
  const exists = isAdSaved(strId);
  if (exists) {
    state.savedIds = state.savedIds.filter(id => String(id) !== strId);
    showToast(I18N[state.lang].savedView.removedToast);
  } else {
    state.savedIds.unshift(adId);
    showToast(I18N[state.lang].savedView.savedToast);
  }
  safeSaveJson(STORAGE_KEYS.SAVED_IDS, state.savedIds);
  renderAds();
  renderBottomNav();
  if (state.activeTab === 'saved') renderSavedView();
  if (state.activeTab === 'profile') renderProfileView();
  if (state.selectedAdId && String(state.selectedAdId) === strId) renderProductModal();
}

function requireAuthForChatOrOffer() {
  if (currentUser) return checkNotBanned();
  const msg = state.lang === 'ti'
    ? 'መልእኽቲ ወይ ዋጋ ንምልኣኽ ቅድሚኡ ናብ ሕሳብኩም እተዉ!'
    : state.lang === 'am'
      ? 'መልእክት ወይም ዋጋ ለመላክ እባክዎ መጀመሪያ ይግቡ!'
      : 'Please sign in first to send a message or offer!';
  showToast(msg);
  state.authMode = 'login';
  state.authStep = 'options';
  state.authOpen = true;
  renderAuthModal();
  return false;
}

let _messagesChannel = null;
let _messagesPollTimer = null;



function checkNotBanned() {
  if (!state.isBanned) return true;
  const msg = state.lang === 'ti'
    ? '🚫 ኣካውንትኹም ብኣስተዳዳሪ ተኣጊዱ ኣሎ። ንሓገዝ «ኣስተዳዳሪ ርኸብ» ተጠቐሙ።'
    : state.lang === 'am'
      ? '🚫 አካውንትዎ በአስተዳዳሪ ታግዷል። ለእርዳታ «አስተዳዳሪን አግኝ»ን ይጠቀሙ።'
      : '🚫 Your account has been suspended by Admin. Please use Contact Admin for help.';
  showToast(msg);
  return false;
}

async function sendUserNotification(userId, title, body, type = 'info') {
  if (!supabaseClient || !userId) return;
  try {
    await supabaseClient.from('notifications').insert({
      user_id: userId,
      title: title || 'Mchot Market',
      body: body || '',
      type,
      is_read: false
    });
  } catch (e) {}
}

async function fetchActiveAnnouncement() {
  if (!supabaseClient) return;
  try {
    const { data } = await supabaseClient
      .from('app_announcements')
      .select('*')
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    state.activeAnnouncement = data && data.message ? data : null;
    renderGlobalAnnouncement();
  } catch (e) {}
}

function renderGlobalAnnouncement() {
  const banner = document.getElementById('global-announcement-banner');
  const txtEl = document.getElementById('global-announcement-text');
  if (!banner || !txtEl) return;
  if (state.activeAnnouncement && state.activeAnnouncement.message) {
    txtEl.textContent = state.activeAnnouncement.message;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function getAdminAlertCount() {
  if (!currentUser || currentUser.email !== ADMIN_EMAIL) return 0;
  const pendOrders = (state.adminOrders || []).filter(o => (o.status || 'pending') === 'pending').length;
  const openReps = (state.adminReports || []).filter(r => (r.status || 'open') === 'open').length;
  return pendOrders + openReps;
}

async function fetchAllAdminData() {
  if (!supabaseClient || !currentUser || currentUser.email !== ADMIN_EMAIL) return;
  try {
    const [ordRes, usrRes, repRes] = await Promise.all([
      supabaseClient.from('orders').select('*, listing:listings(title, seller_id, seller:profiles(full_name, phone))').order('created_at', { ascending: false }),
      supabaseClient.from('profiles').select('*').order('created_at', { ascending: false }),
      supabaseClient.from('admin_reports').select('*').order('created_at', { ascending: false })
    ]);
    if (!ordRes.error && Array.isArray(ordRes.data)) state.adminOrders = ordRes.data;
    if (!usrRes.error && Array.isArray(usrRes.data)) state.adminUsers = usrRes.data;
    if (!repRes.error && Array.isArray(repRes.data)) state.adminReports = repRes.data;
  } catch (e) {}
  renderBottomNav();
  if (state.activeTab === 'profile') renderProfileView();
}

async function loadUserDashboardData() {
  if (!supabaseClient) return;
  try {
    const { data: revData } = await supabaseClient
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (Array.isArray(revData)) state.dbReviews = revData;
  } catch (e) {}

  if (!currentUser) {
    state.userAds = [];
    state.dbOrders = [];
    state.followersList = [];
    state.followingIds = [];
    state.referralCount = 0;
    return;
  }

  const uid = currentUser.id;
  // User's real listings from loaded SAMPLE_ADS
  state.userAds = SAMPLE_ADS.filter(a => a.sellerId === uid || a.isUserAd);

  // Real Orders (buyer OR seller)
  try {
    const { data: ordData } = await supabaseClient
      .from('orders')
      .select('*, listing:listings(title)')
      .or(`buyer_id.eq.${uid},seller_id.eq.${uid}`)
      .order('created_at', { ascending: false });
    if (Array.isArray(ordData)) state.dbOrders = ordData;
  } catch (e) {}

  // Real Followers & Following
  try {
    const { data: folData } = await supabaseClient
      .from('follows')
      .select('*, follower:profiles!follows_follower_id_fkey(id, full_name, city, avatar_url)')
      .eq('following_id', uid);
    if (Array.isArray(folData)) state.followersList = folData;
  } catch (e) {}

  try {
    const { data: fingData } = await supabaseClient
      .from('follows')
      .select('following_id')
      .eq('follower_id', uid);
    if (Array.isArray(fingData)) state.followingIds = fingData.map(x => String(x.following_id));
  } catch (e) {}

  // Real Referral Count
  try {
    const { count } = await supabaseClient
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('referred_by', uid);
    if (typeof count === 'number') state.referralCount = count;
  } catch (e) {}

  // Real Supabase Notifications
  try {
    const { data: nData } = await supabaseClient
      .from('notifications')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(30);
    if (Array.isArray(nData)) state.dbNotifications = nData;
  } catch (e) {}

  if (currentUser.email === ADMIN_EMAIL) {
    await fetchAllAdminData();
  }
}

function getRealActivityFeed() {
  const items = [];
  if (!currentUser) return items;
  const uid = currentUser.id;

  // 0. Real Supabase notifications (order updates, admin replies, moderation)
  (state.dbNotifications || []).forEach(n => {
    const actId = `dbn_${n.id}`;
    const isRead = n.is_read || state.readActivityIds.includes(actId);
    items.push({
      id: actId,
      dbNotifId: n.id,
      icon: n.type === 'order' ? '🛡️' : n.type === 'admin' ? '📩' : '🔔',
      text: n.title ? `${n.title}: ${n.body || ''}` : (n.body || ''),
      time: formatTimeAgo(n.created_at, state.lang),
      unread: !isRead
    });
  });

  // 1. Incoming unread/recent messages & offers
  state.dbMessages
    .filter(m => m.receiver_id === uid)
    .slice(-15)
    .reverse()
    .forEach(m => {
      const actId = `msg_${m.id}`;
      const isRead = m.is_read || state.readActivityIds.includes(actId);
      items.push({
        id: actId,
        icon: Number(m.offer_price) > 0 ? '🤝' : '💬',
        text: Number(m.offer_price) > 0
          ? `${m.sender_name || 'Buyer'}: ${formatPrice(m.offer_price)} ${I18N[state.lang].currency} — ${m.content || ''}`
          : `${m.sender_name || 'User'}: ${m.content || ''}`,
        time: formatTimeAgo(m.created_at, state.lang),
        unread: !isRead,
        adId: m.listing_id,
        partnerId: m.sender_id,
        partnerName: m.sender_name || ''
      });
    });

  // 2. Real Orders status updates
  state.dbOrders.slice(0, 10).forEach(o => {
    const actId = `ord_${o.id}_${o.status}`;
    const isRead = state.readActivityIds.includes(actId);
    const title = (o.listing && o.listing.title) || 'Order';
    items.push({
      id: actId,
      icon: '🛡️',
      text: `${title} — ${(o.status || 'pending').toUpperCase()} (${formatPrice(o.total_amount || o.amount || 0)} ${I18N[state.lang].currency})`,
      time: formatTimeAgo(o.created_at, state.lang),
      unread: !isRead
    });
  });

  // 3. New Followers
  state.followersList.slice(0, 10).forEach(f => {
    const actId = `fol_${f.id || f.follower_id}`;
    const isRead = state.readActivityIds.includes(actId);
    const fname = (f.follower && f.follower.full_name) || 'User';
    items.push({
      id: actId,
      icon: '👥',
      text: state.lang === 'ti'
        ? `${fname} ክስዕበኩም ጀሚሩ`
        : state.lang === 'am'
          ? `${fname} እርስዎን መከተል ጀምሯል`
          : `${fname} started following you`,
      time: formatTimeAgo(f.created_at, state.lang),
      unread: !isRead
    });
  });

  return items;
}

async function fetchUserMessages() {
  if (!supabaseClient || !currentUser) {
    state.dbMessages = [];
    return;
  }
  try {
    const uid = currentUser.id;
    const { data, error } = await supabaseClient
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
      .order('created_at', { ascending: true });
    if (!error && Array.isArray(data)) {
      state.dbMessages = data;
      renderBottomNav();
      if (state.activeTab === 'messages') renderMessagesView();
      if (state.activeChatAdId) renderChatModal();
    }
  } catch (e) {}
}

function startMessagesSync() {
  if (!supabaseClient || !currentUser) return;
  if (_messagesPollTimer) clearInterval(_messagesPollTimer);
  _messagesPollTimer = setInterval(fetchUserMessages, 10000);

  if (_messagesChannel) {
    try { supabaseClient.removeChannel(_messagesChannel); } catch (e) {}
    _messagesChannel = null;
  }
  try {
    _messagesChannel = supabaseClient
      .channel('mchot-messages-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        fetchUserMessages();
      })
      .subscribe();
  } catch (e) {}
}

async function markThreadAsRead(listingId, partnerId) {
  if (!supabaseClient || !currentUser) return;
  const uid = currentUser.id;
  let changed = false;
  state.dbMessages.forEach(m => {
    if (
      String(m.listing_id) === String(listingId) &&
      m.receiver_id === uid &&
      (!partnerId || m.sender_id === partnerId) &&
      !m.is_read
    ) {
      m.is_read = true;
      changed = true;
    }
  });
  if (changed) renderBottomNav();

  try {
    let q = supabaseClient
      .from('messages')
      .update({ is_read: true })
      .eq('listing_id', listingId)
      .eq('receiver_id', uid)
      .eq('is_read', false);
    if (partnerId) q = q.eq('sender_id', partnerId);
    await q;
  } catch (e) {}
}

async function addChatMessage(adId, text, extra = {}) {
  if (!requireAuthForChatOrOffer()) return false;
  const ad = findAdById(adId);
  if (!ad || !supabaseClient) return false;

  const uid = currentUser.id;
  const sellerUid = ad.sellerId || (ad.seller && ad.seller.id) || null;
  const receiverId = state.activeChatPartnerId && state.activeChatPartnerId !== uid
    ? state.activeChatPartnerId
    : sellerUid;

  if (!receiverId) {
    showToast(state.lang === 'ti' ? 'ሸያጣይ ኣይተረኽበን' : state.lang === 'am' ? 'ሻጩ አልተገኘም' : 'Seller account not found');
    return false;
  }

  const senderName = state.profile?.name || currentUser.email?.split('@')[0] || 'User';
  const receiverName = state.activeChatPartnerName || (ad.seller && ad.seller.name) || 'Seller';

  const rowPayload = {
    listing_id: ad.id,
    sender_id: uid,
    receiver_id: receiverId,
    sender_name: senderName,
    receiver_name: receiverName,
    content: text,
    offer_price: extra.isOffer ? Number(extra.offerPrice) : null,
    offer_status: extra.isOffer ? 'pending' : null,
    is_read: false
  };

  try {
    const { data, error } = await supabaseClient
      .from('messages')
      .insert(rowPayload)
      .select()
      .single();
    if (error) {
      showToast(error.message);
      return false;
    }
    if (data) {
      state.dbMessages.push(data);
    }
    return true;
  } catch (err) {
    return false;
  }
}

function getChatThreadList() {
  if (!currentUser) return [];
  const uid = currentUser.id;
  const map = {};

  state.dbMessages.forEach(m => {
    const partnerId = m.sender_id === uid ? m.receiver_id : m.sender_id;
    const partnerName = m.sender_id === uid ? (m.receiver_name || 'Seller') : (m.sender_name || 'Buyer');
    const key = `${m.listing_id}::${partnerId}`;
    if (!map[key]) {
      map[key] = {
        key,
        adId: m.listing_id,
        partnerId,
        partnerName,
        updatedAt: Date.parse(m.created_at) || Date.now(),
        unreadCount: 0,
        messages: []
      };
    }
    if (m.receiver_id === uid && !m.is_read) {
      map[key].unreadCount += 1;
    }
    const ts = Date.parse(m.created_at) || Date.now();
    if (ts > map[key].updatedAt) map[key].updatedAt = ts;
    map[key].messages.push(m);
  });

  return Object.values(map)
    .filter(th => th.messages.length > 0 && findAdById(th.adId))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

function getAllFeedbackList() {
  const list = [];
  Object.entries(state.reviews).forEach(([adId, arr]) => {
    const ad = findAdById(adId);
    if (!ad || !Array.isArray(arr)) return;
    arr.forEach(r => list.push({ ...r, adTitle: getAdTitle(ad), adId }));
  });
  return list;
}

// ==============================
// 8. CANVAS IMAGE COMPRESSION
// ==============================
function loadImageFromBlobFallback(blob) {
  return new Promise((resolve, reject) => {
    const objUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error('Image decode error'));
    };
    img.src = objUrl;
  });
}

async function compressImageFile(file) {
  const origBytes = file.size || 0;
  let workingBlob = file;
  const fname = (file.name || '').toLowerCase();
  const ftype = (file.type || '').toLowerCase();
  const isHeic = ftype.includes('heic') || ftype.includes('heif') || fname.endsWith('.heic') || fname.endsWith('.heif');

  if (isHeic) {
    const convMsg = state.lang === 'ti'
      ? 'ፎቶ ይዳሎ ኣሎ... / Converting photo...'
      : state.lang === 'am'
        ? 'ፎቶ በማስተካከል ላይ... / Converting photo...'
        : 'Converting photo...';
    showToast(convMsg);
    if (typeof window.heic2any === 'function') {
      const converted = await window.heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.85
      });
      workingBlob = Array.isArray(converted) ? converted[0] : converted;
    }
  }

  let source = null;
  let usedBitmap = false;
  try {
    if (typeof createImageBitmap === 'function') {
      try {
        source = await createImageBitmap(workingBlob, { imageOrientation: 'from-image' });
        usedBitmap = true;
      } catch (bmErr) {
        source = await loadImageFromBlobFallback(workingBlob);
      }
    } else {
      source = await loadImageFromBlobFallback(workingBlob);
    }

    const MAX_DIM = 1080;
    let width = source.width || source.naturalWidth;
    let height = source.height || source.naturalHeight;
    if (width > MAX_DIM || height > MAX_DIM) {
      if (width >= height) {
        height = Math.round((height * MAX_DIM) / width);
        width = MAX_DIM;
      } else {
        width = Math.round((width * MAX_DIM) / height);
        height = MAX_DIM;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    const compressedBytes = Math.round((dataUrl.length - 'data:image/jpeg;base64,'.length) * 0.75);
    return { dataUrl, originalBytes: origBytes || workingBlob.size || compressedBytes, compressedBytes };
  } finally {
    if (usedBitmap && source && typeof source.close === 'function') {
      try { source.close(); } catch (e) {}
    }
  }
}

async function compressImageToDataUrl(file) {
  const res = await compressImageFile(file);
  return res.dataUrl;
}

function renderSellPhotosUI() {
  const photos = state.pendingImages || [];
  state.pendingImageDataUrl = photos[0]?.dataUrl || null;

  const countEl = document.getElementById('sell-photo-count');
  if (countEl) countEl.textContent = `${photos.length} / 4`;

  const dropzone = document.getElementById('sell-photo-dropzone');
  const grid = document.getElementById('sell-photos-grid');
  const addBtn = document.getElementById('btn-sell-add-photo');
  const infoEl = document.getElementById('compression-info');

  if (dropzone) dropzone.classList.toggle('hidden', photos.length > 0);
  if (grid) {
    grid.classList.toggle('hidden', photos.length === 0);
    const mainBadge = state.lang === 'ti' ? 'ዋና' : state.lang === 'am' ? 'ዋና' : 'Main';
    grid.innerHTML = photos.map((p, idx) => `
      <div class="relative aspect-square rounded-xl bg-[#0e131b] border ${idx === 0 ? 'border-[#D4AF37]' : 'border-[#263042]'} overflow-hidden flex items-center justify-center">
        <img src="${p.dataUrl}" alt="Photo ${idx + 1}" class="w-full h-full object-contain" />
        ${idx === 0 ? `<span class="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#D4AF37] text-gray-950 text-[9px] font-extrabold">${mainBadge}</span>` : ''}
        <button type="button" data-remove-photo="${idx}" class="btn-remove-sell-photo absolute top-1 right-1 w-5 h-5 rounded-full bg-black/80 text-white text-xs font-extrabold flex items-center justify-center hover:bg-red-600">×</button>
      </div>
    `).join('');
  }
  if (addBtn) {
    addBtn.classList.toggle('hidden', photos.length === 0 || photos.length >= 4);
    const addTxt = state.lang === 'ti'
      ? `+ ካልእ ስእሊ ወስኽ (${photos.length}/4)`
      : state.lang === 'am'
        ? `+ ተጨማሪ ፎቶ ጨምር (${photos.length}/4)`
        : `+ Add Photo (${photos.length}/4)`;
    addBtn.textContent = addTxt;
  }
  if (infoEl) {
    if (photos.length === 0) {
      infoEl.classList.add('hidden');
    } else {
      const totalOrig = photos.reduce((acc, p) => acc + (p.originalBytes || 0), 0);
      const totalComp = photos.reduce((acc, p) => acc + (p.compressedBytes || 0), 0);
      const savedPct = totalOrig > 0 ? Math.max(0, Math.round(((totalOrig - totalComp) / totalOrig) * 100)) : 0;
      infoEl.textContent = I18N[state.lang].sellView.compressionSummary
        .replace('{orig}', formatBytes(totalOrig))
        .replace('{comp}', formatBytes(totalComp))
        .replace('{pct}', savedPct);
      infoEl.classList.remove('hidden');
    }
  }
}

// ==============================
// 9. RENDER FUNCTIONS
// ==============================

function setLanguage(lang) {
  if (!I18N[lang]) return;
  state.lang = lang;
  state.settings.lang = lang;
  safeSaveJson(STORAGE_KEYS.SETTINGS, state.settings);
  renderAll();
}


function renderWelcomeScreen() {
  const screen = document.getElementById('welcome-screen');
  if (!screen) return;
  const hasDeepLink = !!new URLSearchParams(window.location.search).get('item');
  const shouldShow = !currentUser && !state.guestMode && !hasDeepLink && !state.authOpen;
  screen.classList.toggle('hidden', !shouldShow);
  if (!shouldShow) return;

  const t = I18N[state.lang] || I18N.ti;
  const a = t.auth || I18N.ti.auth;

  document.getElementById('wlc-title').textContent = t.appTitle;
  document.getElementById('wlc-subtitle').textContent = t.appSubtitle;
  document.getElementById('wlc-desc').textContent = a.welcomeDesc;
  document.getElementById('btn-wlc-login').textContent = a.wlcLogin;
  document.getElementById('btn-wlc-signup').textContent = a.wlcSignup;
  document.getElementById('btn-wlc-guest').textContent = a.wlcGuest;

  document.querySelectorAll('.wlc-lang-btn').forEach(btn => {
    const active = btn.dataset.lang === state.lang;
    btn.className = active
      ? 'wlc-lang-btn rounded-full px-4 py-2 text-sm font-semibold flex items-center gap-1.5 transition-all border-2 border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]'
      : 'wlc-lang-btn rounded-full px-4 py-2 text-sm font-semibold flex items-center gap-1.5 transition-all border border-gray-700 text-gray-200 hover:border-[#D4AF37]/60';
  });
}

function renderLanguageButtons() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const isActive = btn.dataset.lang === state.lang;
    if (isActive) {
      btn.className = 'lang-btn px-2 py-1 text-[11px] font-extrabold rounded-md bg-gray-900 text-gold-300 shadow-sm transition-all';
    } else {
      btn.className = 'lang-btn px-2 py-1 text-[11px] font-bold rounded-md text-gray-900 hover:bg-white/40 transition-all';
    }
  });
}

function renderHeaderTexts() {
  const t = I18N[state.lang];
  document.documentElement.lang = state.lang;
  document.getElementById('app-title').textContent = t.appTitle;
  document.getElementById('app-subtitle').textContent = t.appSubtitle;
  document.getElementById('search-input').placeholder = t.searchPlaceholder;
  document.getElementById('categories-heading').textContent = t.categoriesHeading;
  let headingText = t.listingsHeading;
  if (state.selectedCategory && state.selectedCategory !== 'trending') {
    headingText = getCategoryName(state.selectedCategory, state.selectedSubcategory);
  }
  document.getElementById('listings-heading').textContent = headingText;
  document.getElementById('empty-title').textContent = t.emptyTitle;
  document.getElementById('empty-desc').textContent = t.emptyDesc;
  document.getElementById('empty-reset-btn').textContent = t.emptyReset;

  const sortSelect = document.getElementById('sort-select');
  sortSelect.innerHTML = Object.entries(t.sortOptions)
    .map(([val, label]) => `<option value="${val}" ${state.sortBy === val ? 'selected' : ''}>${label}</option>`)
    .join('');

  const resetCatBtn = document.getElementById('reset-category-btn');
  resetCatBtn.textContent = t.showAllCategories;
  resetCatBtn.classList.toggle('hidden', !state.selectedCategory);
}

function renderCities() {
  const select = document.getElementById('city-select');
  const currentVal = state.selectedCity;
  select.innerHTML = CITIES.map(city => {
    const selected = city.id === currentVal ? 'selected' : '';
    return `<option value="${city.id}" ${selected}>📍 ${city[state.lang]}</option>`;
  }).join('');
}

function renderCategories() {
  const grid = document.getElementById('categories-grid');
  if (!grid) return;
  const isDark = document.documentElement.classList.contains('dark');
  grid.innerHTML = CATEGORIES.map((cat, idx) => {
    const isSelected = state.selectedCategory === cat.id;
    const boxRing = isSelected
      ? 'ring-2 ring-[#D4AF37] border-2 border-[#D4AF37]'
      : 'border border-gray-200 hover:border-[#D4AF37]/60';
    const labelColor = isSelected ? 'text-[#D4AF37]' : (isDark ? 'text-white' : 'text-gray-900');
    const cachedSrc = getCachedThumb(cat.img3d);
    const imgSrc = cachedSrc || cat.img3d;
    const priorityAttrs = idx < 9 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" fetchpriority="low"';

    return `
      <button
        type="button"
        data-category="${cat.id}"
        class="cat-card flex flex-col items-center text-center group focus:outline-none"
      >
        <div class="cat-white-box bg-[#F7F8FA] rounded-2xl shadow-sm overflow-hidden p-1.5 flex items-center justify-center aspect-square w-full transition-transform group-active:scale-95 ${boxRing}">
          <img
            src="${imgSrc}"
            alt="${escapeHtml(cat[state.lang])}"
            ${priorityAttrs}
            decoding="async"
            data-fallback3d="${cat.fallback3d}"
            data-emoji="${cat.icon}"
            data-cat-fallback="1"
            onload="cacheImageThumb(this, '${cat.img3d}')"
            onerror="handle3dImgError(this)"
            class="w-full h-full object-contain rounded-xl"
          />
        </div>
        <span class="text-sm font-bold ${labelColor} text-center leading-snug mt-2 min-h-[2.5rem]">
          ${escapeHtml(cat[state.lang])}
        </span>
      </button>
    `;
  }).join('');
}

function getFilteredAndSortedAds() {
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = getAllAds().filter(ad => {
    const cityMatch = state.selectedCity === 'all' || ad.city === state.selectedCity;
    const catMatch =
      !state.selectedCategory ||
      (state.selectedCategory === 'trending'
        ? ad.trending
        : (ad.category === state.selectedCategory && (!state.selectedSubcategory || ad.subcategory === state.selectedSubcategory)));
    const titleStr = `${ad.ti || ''} ${ad.am || ''} ${ad.en || ''} ${ad.title || ''}`.toLowerCase();
    const searchMatch =
      !q ||
      titleStr.includes(q) ||
      getCityName(ad.city).toLowerCase().includes(q);
    return cityMatch && catMatch && searchMatch;
  });

  return filtered.sort((a, b) => {
    if (state.sortBy === 'price_asc') return Number(a.price) - Number(b.price);
    if (state.sortBy === 'price_desc') return Number(b.price) - Number(a.price);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

function buildAdCardHtml(ad) {
  const t = I18N[state.lang];
  const condLabel = ad.condition === 'new' ? t.condNew : t.condUsed;
  const condClass =
    ad.condition === 'new'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-gray-100 text-gray-700 border-gray-200';
  const vipBadge = ad.vip
    ? `<span class="px-1.5 py-0.5 rounded-md bg-gold-600 text-white text-[9.5px] font-extrabold tracking-wide shadow-sm">★ ${t.vip}</span>`
    : '';
  const verifiedBadge = ad.verified
    ? `<span class="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9.5px] font-extrabold tracking-wide shadow-sm">${t.verifiedShort}</span>`
    : '';
  const soldOverlay = ad.sold
    ? `<div class="absolute inset-0 z-20 bg-gray-900/55 flex items-center justify-center"><span class="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-extrabold tracking-wide shadow">${t.soldBadge}</span></div>`
    : '';
  const savedIcon = isAdSaved(ad.id) ? '❤️' : '🤍';

  return `
    <article
      data-ad-id="${ad.id}"
      tabindex="0"
      role="button"
      class="ad-card bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md hover:border-gold-400 transition-all cursor-pointer flex flex-col ${ad.sold ? 'opacity-80' : ''}"
    >
      <div class="relative h-36 w-full overflow-hidden border-b border-gray-100 bg-gray-100">
        ${renderAdVisual(ad, 'w-24 h-24')}
        <div class="absolute top-2 left-2 z-10 flex flex-col items-start gap-1">
          ${vipBadge}
          ${verifiedBadge}
        </div>
        ${soldOverlay}
        <button
          type="button"
          data-save-id="${ad.id}"
          aria-label="Toggle save"
          class="save-card-btn absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center text-sm transition-transform active:scale-90"
        >${savedIcon}</button>
      </div>
      <div class="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
        <div>
          <p class="text-base font-bold text-gold-700 leading-tight mb-1">
            ${formatPrice(ad.price)} <span class="text-[11px] font-bold">${t.currency}</span>
          </p>
          <h3 class="text-base font-semibold text-gray-800 leading-snug line-clamp-2">
            ${escapeHtml(getAdTitle(ad))}
          </h3>
        </div>
        <div class="flex items-center justify-between gap-1 pt-1 border-t border-gray-100">
          <span class="text-[10.5px] font-medium text-gray-500 truncate">📍 ${getCityName(ad.city)} • 🕒 ${escapeHtml(getAdPosted(ad))}</span>
          <span class="shrink-0 px-1.5 py-0.5 text-[10px] font-bold rounded border ${condClass}">${condLabel}</span>
        </div>
      </div>
    </article>
  `;
}

function renderAds() {
  const t = I18N[state.lang];
  const filtered = getFilteredAndSortedAds();
  const grid = document.getElementById('ads-grid');
  const empty = document.getElementById('empty-state');
  const countEl = document.getElementById('results-count');

  countEl.textContent = `${filtered.length} ${t.resultsSuffix}`;

  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (SAMPLE_ADS.length === 0 && state.listingsLoaded) {
      document.getElementById('empty-title').textContent = t.auth.emptyDbTitle;
      document.getElementById('empty-desc').textContent = t.auth.emptyDbDesc;
      document.getElementById('empty-reset-btn').textContent = t.auth.postFirstBtn;
      document.getElementById('empty-reset-btn').dataset.emptyAction = 'sell';
    } else {
      document.getElementById('empty-title').textContent = t.emptyTitle;
      document.getElementById('empty-desc').textContent = t.emptyDesc;
      document.getElementById('empty-reset-btn').textContent = t.emptyReset;
      document.getElementById('empty-reset-btn').dataset.emptyAction = 'reset';
    }
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = filtered.map(buildAdCardHtml).join('');
}

function renderSavedView() {
  const t = I18N[state.lang];
  const sv = t.savedView;
  const savedAds = state.savedIds.map(findAdById).filter(Boolean);

  document.getElementById('saved-heading').textContent = sv.heading;
  document.getElementById('saved-count-pill').textContent = `${savedAds.length} ${t.resultsSuffix}`;
  document.getElementById('saved-empty-title').textContent = sv.emptyTitle;
  document.getElementById('saved-empty-desc').textContent = sv.emptyDesc;
  document.getElementById('saved-browse-btn').textContent = sv.browseBtn;

  const grid = document.getElementById('saved-grid');
  const empty = document.getElementById('saved-empty');

  if (savedAds.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    grid.innerHTML = savedAds.map(buildAdCardHtml).join('');
  }
}

function renderSellSubcategoryOptions(mainCatId, selectedSubId) {
  const catSelect = document.getElementById('sell-category-select');
  if (!catSelect || !catSelect.parentNode) return;
  let wrapper = document.getElementById('sell-subcategory-wrapper');
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = 'sell-subcategory-wrapper';
    wrapper.className = 'mt-2.5';
    wrapper.innerHTML = `
      <label id="sell-subcategory-label" class="block text-xs font-semibold text-gray-500 mb-1"></label>
      <select id="sell-subcategory-select" class="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:border-gold-500"></select>
    `;
    catSelect.parentNode.insertBefore(wrapper, catSelect.nextSibling);
  }
  const labelEl = document.getElementById('sell-subcategory-label');
  const subSelect = document.getElementById('sell-subcategory-select');
  const subs = SUBCATEGORIES[mainCatId] || [];
  wrapper.classList.toggle('hidden', subs.length === 0);
  if (labelEl) {
    labelEl.textContent = state.lang === 'ti' ? 'ንዑስ ምድብ (Subcategory)' : state.lang === 'am' ? 'ንዑስ ምድብ (Subcategory)' : 'Subcategory';
  }
  if (subSelect) {
    const prevVal = selectedSubId !== undefined ? selectedSubId : subSelect.value;
    const optPrompt = state.lang === 'ti' ? '— ንዑስ ምድብ ምረጽ —' : state.lang === 'am' ? '— ንዑስ ምድብ ይምረጡ —' : '— Select Subcategory —';
    subSelect.innerHTML = `<option value="">${optPrompt}</option>` + subs.map(s =>
      `<option value="${s.id}" ${prevVal === s.id ? 'selected' : ''}>${s.icon} ${s[state.lang] || s.ti}</option>`
    ).join('');
  }
}

function openSubcategoryListModal(catId) {
  pushAppNavState('subcat');
  const cat = CATEGORIES.find(c => c.id === catId);
  if (!cat) return;
  const subs = SUBCATEGORIES[catId] || [];
  if (subs.length === 0) {
    state.selectedCategory = catId;
    state.selectedSubcategory = null;
    renderHeaderTexts();
    renderCategories();
    renderAds();
    return;
  }

  const isDark = document.documentElement.classList.contains('dark');
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500';
  const rowBg = isDark ? 'bg-gray-800/80 border-gray-700 hover:border-[#D4AF37]' : 'bg-white border-gray-200 hover:border-[#D4AF37]';
  const inputCls = isDark
    ? 'w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:border-[#D4AF37]'
    : 'w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#D4AF37]';

  const modal = document.getElementById('subview-modal');
  const titleEl = document.getElementById('subview-title');
  const contentEl = document.getElementById('subview-content');
  if (!modal || !titleEl || !contentEl) return;

  titleEl.textContent = cat[state.lang] || cat.ti;
  titleEl.className = `text-base font-extrabold ${textPrimary} truncate`;

  const allLabel = state.lang === 'ti' ? 'ኩሎም ኣብዚ ምድብ' : state.lang === 'am' ? 'ሁሉም በዚህ ምድብ' : 'All in Category';
  const searchPh = state.lang === 'ti' ? 'ንዑስ ምድብ ድለ...' : state.lang === 'am' ? 'ንዑስ ምድብ ፈልግ...' : 'Search subcategory...';
  const adsWord = state.lang === 'ti' ? 'ማስታወቂያታት' : state.lang === 'am' ? 'ማስታወቂያዎች' : 'ads';

  const buildRowsHtml = (filterText = '') => {
    const q = filterText.trim().toLowerCase();
    const totalCount = getSubcategoryCount(catId, 'all');
    const allRow = `
      <button type="button" data-subcat="all" class="subcat-row w-full flex items-center gap-3 p-3 rounded-2xl border ${rowBg} transition-colors text-left">
        <img src="${getCachedThumb(cat.img3d) || cat.img3d}" alt="${escapeHtml(cat[state.lang])}" loading="eager" decoding="async" onload="cacheImageThumb(this, '${cat.img3d}')" onerror="handle3dImgError(this)" data-fallback3d="${cat.fallback3d || ''}" data-emoji="${cat.icon}" data-cat-fallback="1" class="w-12 h-12 rounded-xl bg-[#F7F8FA] p-1 object-contain flex-shrink-0 border border-gray-200" />
        <div class="flex-1 min-w-0">
          <p class="text-sm font-extrabold ${textPrimary} truncate">${allLabel}</p>
          <p class="text-xs font-semibold ${textSecondary}">${totalCount} ${adsWord}</p>
        </div>
        <span class="text-lg font-bold text-[#D4AF37] shrink-0">›</span>
      </button>
    `;

    const filteredSubs = subs.filter(s =>
      !q || `${s.ti} ${s.am} ${s.en}`.toLowerCase().includes(q)
    );

    const subRows = filteredSubs.map(s => {
      const count = getSubcategoryCount(catId, s.id);
      return `
        <button type="button" data-subcat="${s.id}" class="subcat-row w-full flex items-center gap-3 p-3 rounded-2xl border ${rowBg} transition-colors text-left">
          <img src="${getCachedThumb(s.img) || s.img}" alt="${escapeHtml(s[state.lang] || s.ti)}" loading="eager" decoding="async" onload="cacheImageThumb(this, '${s.img}');this.classList.remove('animate-pulse','bg-gray-200','dark:bg-slate-700');this.classList.add('bg-[#F7F8FA]');" onerror="this.onerror=null;this.src='${getCachedThumb(cat.img3d) || cat.img3d}';this.classList.remove('animate-pulse','bg-gray-200','dark:bg-slate-700');this.classList.add('bg-[#F7F8FA]');" class="w-12 h-12 rounded-xl ${getCachedThumb(s.img) ? 'bg-[#F7F8FA]' : 'animate-pulse bg-gray-200 dark:bg-slate-700'} p-1 object-contain flex-shrink-0 border border-gray-200 transition-opacity" />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold ${textPrimary} leading-snug">${escapeHtml(s[state.lang] || s.ti)}</p>
            <p class="text-xs font-semibold ${textSecondary}">${count} ${adsWord}</p>
          </div>
          <span class="text-lg font-bold ${textSecondary} shrink-0">›</span>
        </button>
      `;
    }).join('');

    return allRow + subRows;
  };

  contentEl.innerHTML = `
    <div class="space-y-3">
      <input id="subcat-search-input" type="search" placeholder="${searchPh}" class="${inputCls}" />
      <div id="subcat-list-rows" class="space-y-2">
        ${buildRowsHtml('')}
      </div>
    </div>
  `;

  modal.classList.remove('hidden');

  const searchBox = document.getElementById('subcat-search-input');
  const rowsContainer = document.getElementById('subcat-list-rows');
  if (searchBox && rowsContainer) {
    searchBox.addEventListener('input', () => {
      rowsContainer.innerHTML = buildRowsHtml(searchBox.value);
    });
  }
  if (rowsContainer) {
    rowsContainer.addEventListener('click', e => {
      const btn = e.target.closest('.subcat-row');
      if (!btn) return;
      const subId = btn.dataset.subcat;
      state.selectedCategory = catId;
      state.selectedSubcategory = subId === 'all' ? null : subId;
      modal.classList.add('hidden');
      renderHeaderTexts();
      renderCategories();
      renderAds();
      const lh = document.getElementById('listings-heading');
      if (lh) lh.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

function renderSellView() {
  const t = I18N[state.lang];
  const sv = t.sellView;

  document.getElementById('sell-heading').textContent = sv.heading;
  document.getElementById('sell-subheading').textContent = sv.subheading;
  document.getElementById('sell-photo-label').textContent = sv.photoLabel;
  document.getElementById('sell-photo-cta').textContent = sv.photoCta;
  document.getElementById('sell-title-label').textContent = sv.titleLabel;
  document.getElementById('sell-title-input').placeholder = sv.titlePlaceholder;
  document.getElementById('sell-category-label').textContent = sv.categoryLabel;
  document.getElementById('sell-city-label').textContent = sv.cityLabel;
  document.getElementById('sell-price-label').textContent = sv.priceLabel;
  document.getElementById('sell-price-input').placeholder = sv.pricePlaceholder;
  document.getElementById('sell-condition-label').textContent = sv.conditionLabel;
  document.getElementById('sell-phone-label').textContent = sv.phoneLabel;
  document.getElementById('sell-phone-input').placeholder = sv.phonePlaceholder;
  document.getElementById('sell-seller-label').textContent = sv.sellerLabel;
  document.getElementById('sell-seller-input').placeholder = sv.sellerPlaceholder;
  document.getElementById('sell-desc-label').textContent = sv.descLabel;
  document.getElementById('sell-desc-input').placeholder = sv.descPlaceholder;
  document.getElementById('sell-landmark-label').textContent = t.mapSection.landmarkLabel;
  document.getElementById('sell-landmark-input').placeholder = t.mapSection.landmarkPh;
  document.getElementById('btn-sell-use-location').textContent = t.mapSection.useMyLoc;
  document.getElementById('sell-submit-btn').textContent = sv.submitBtn;

  const catSelect = document.getElementById('sell-category-select');
  const prevCat = catSelect.value;
  catSelect.innerHTML = CATEGORIES.filter(c => c.id !== 'trending')
    .map(c => `<option value="${c.id}" ${prevCat === c.id ? 'selected' : ''}>${c.icon} ${c[state.lang]}</option>`)
    .join('');

  renderSellSubcategoryOptions(catSelect.value);
  if (!catSelect.dataset.subWired) {
    catSelect.dataset.subWired = '1';
    catSelect.addEventListener('change', () => renderSellSubcategoryOptions(catSelect.value));
  }

  const citySelect = document.getElementById('sell-city-select');
  const prevCity = citySelect.value;
  citySelect.innerHTML = CITIES.filter(c => c.id !== 'all')
    .map(c => `<option value="${c.id}" ${prevCity === c.id ? 'selected' : ''}>${c[state.lang]}</option>`)
    .join('');

  const condSelect = document.getElementById('sell-condition-select');
  const prevCond = condSelect.value;
  condSelect.innerHTML = `
    <option value="new" ${prevCond === 'new' ? 'selected' : ''}>${t.condNew}</option>
    <option value="used" ${prevCond === 'used' ? 'selected' : ''}>${t.condUsed}</option>
  `;
}

function renderOrderPaymentUI() {
  const p = I18N[state.lang]?.pay || I18N.en.pay;
  const method = state.selectedPaymentMethod || 'telebirr';
  const isEscrow = method === 'telebirr' || method === 'cbe';

  const lbl = document.getElementById('order-pay-method-label');
  if (lbl) lbl.textContent = p.payMethodLabel;
  const tLbl = document.getElementById('pay-label-telebirr');
  if (tLbl) tLbl.textContent = p.telebirrLabel;
  const cLbl = document.getElementById('pay-label-cbe');
  if (cLbl) cLbl.textContent = p.cbeLabel;
  const codLbl = document.getElementById('pay-label-cod');
  if (codLbl) codLbl.textContent = p.codLabel;

  document.querySelectorAll('.pay-method-card').forEach(card => {
    const active = card.dataset.payMethod === method;
    card.classList.toggle('pay-card-selected', active);
    if (active) {
      card.className = 'pay-method-card pay-card-selected w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-extrabold text-white transition-all';
      card.style.setProperty('background', 'rgba(16, 185, 129, 0.16)', 'important');
      card.style.setProperty('border', '1.5px solid #10b981', 'important');
      card.style.setProperty('color', '#ffffff', 'important');
    } else {
      card.className = 'pay-method-card w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-bold text-gray-300 transition-all';
      card.style.setProperty('background', '#0e131b', 'important');
      card.style.setProperty('border', '1px solid #263042', 'important');
      card.style.setProperty('color', '#d1d5db', 'important');
    }
  });

  const escrowBox = document.getElementById('order-escrow-box');
  if (escrowBox) escrowBox.classList.toggle('hidden', !isEscrow);

  const amountDueEl = document.getElementById('escrow-amount-due');
  const currentAd = findAdById(state.selectedAdId);
  if (amountDueEl && currentAd) {
    const t = I18N[state.lang] || I18N.en;
    const totalDue = Number(currentAd.price || 0) + 250;
    amountDueEl.innerHTML = `<span class="text-gray-200">${escapeHtml(p.amountDueLabel)}</span><span class="text-[#10b981]">${formatPrice(totalDue)} ${t.currency}</span>`;
  }

  const teleBox = document.getElementById('escrow-telebirr-details');
  if (teleBox) teleBox.classList.toggle('hidden', method !== 'telebirr');
  const cbeBox = document.getElementById('escrow-cbe-details');
  if (cbeBox) cbeBox.classList.toggle('hidden', method !== 'cbe');

  const trustEl = document.getElementById('escrow-trust-note');
  if (trustEl) trustEl.textContent = p.escrowTrustNote;
  const tTitle = document.getElementById('escrow-telebirr-title');
  if (tTitle) tTitle.textContent = p.telebirrAccTitle;
  const cTitle = document.getElementById('escrow-cbe-title');
  if (cTitle) cTitle.textContent = p.cbeAccTitle;
  const btnCopyT = document.getElementById('btn-copy-telebirr');
  if (btnCopyT) btnCopyT.textContent = p.copyBtn;
  const btnCopyC = document.getElementById('btn-copy-cbe');
  if (btnCopyC) btnCopyC.textContent = p.copyBtn;

  const txInput = document.getElementById('order-tx-ref');
  if (txInput) {
    txInput.placeholder = p.txRefPh;
    txInput.required = false;
  }
  const rLabel = document.getElementById('order-receipt-label');
  if (rLabel) rLabel.textContent = p.receiptLabel;
  const rBtn = document.getElementById('btn-order-receipt-upload');
  if (rBtn) rBtn.textContent = p.receiptBtn;
}

async function fetchAdminOrders() {
  await fetchAllAdminData();
}

function getAdminLabels() {
  if (state.lang === 'ti') {
    return {
      tabDash: '📊 ዳሽቦርድ',
      tabOrders: '🛡️ ትእዛዛት',
      tabAds: '📦 ማስታወቂያታት',
      tabUsers: '👥 ተጠቀምቲ',
      tabReports: '📩 መልእኽትን ሪፖርትን',
      statUsers: 'ጠቕላላ ተጠቀምቲ',
      statAds: 'ንጡፋት ማስታወቂያታት',
      statPendingOrd: 'ተጸበይቲ ትእዛዛት',
      statVolume: 'ጠቕላላ ውሕስና (ብር)',
      statReports: 'ክፉታት ሪፖርታት',
      usersHeading: '👥 ምምሕዳር ተጠቀምቲ (Users)',
      reportsHeading: '📩 ሪፖርታትን ሓገዝን (Reports & Support)',
      broadcastHeading: '📢 ሓፈሻዊ መግለጺ (Broadcast)',
      contactAdmin: 'ኣስተዳዳሪ ርኸብ (Contact Admin)',
      supportTitle: '📩 ኣስተዳዳሪ ርኸብ',
      supportDesc: 'ሕቶ፣ ቅሬታ ወይ ሓገዝ እንተሃልዩኩም ብቐጥታ ናብ ኣስተዳዳሪ ምቾት ዕዳጋ ስደዱ።',
      supportPhonePh: 'ቁጽሪ ስልክኹም (ኣማራጺ)',
      supportMsgPh: 'መልእኽትኹም ኣብዚ ጽሓፉ...',
      supportSend: 'መልእኽቲ ስደድ',
      sellerPaid: 'ለሻጭ ተኸፊሉ (Seller Paid)',
      markSellerPaid: 'ንሸያጣይ ክፈል',
      statusCancelled: 'ተሰሪዙ (Cancelled)'
    };
  }
  if (state.lang === 'am') {
    return {
      tabDash: '📊 ዳሽቦርድ',
      tabOrders: '🛡️ ትዕዛዞች',
      tabAds: '📦 ማስታወቂያዎች',
      tabUsers: '👥 ተጠቃሚዎች',
      tabReports: '📩 መልዕክቶችና ሪፖርቶች',
      statUsers: 'ጠቅላላ ተጠቃሚዎች',
      statAds: 'ንቁ ማስታወቂያዎች',
      statPendingOrd: 'በመጠባበቅ ላይ ያሉ ትዕዛዞች',
      statVolume: 'ጠቅላላ የዋስትና መጠን (ብር)',
      statReports: 'ክፍት ሪፖርቶች',
      usersHeading: '👥 የተጠቃሚዎች አስተዳደር (Users)',
      reportsHeading: '📩 ሪፖርቶችና የእርዳታ መልዕክቶች',
      broadcastHeading: '📢 አጠቃላይ ማስታወቂያ (Broadcast)',
      contactAdmin: 'አስተዳዳሪን አግኝ (Contact Admin)',
      supportTitle: '📩 አስተዳዳሪን አግኝ',
      supportDesc: 'ጥያቄ፣ ቅሬታ ወይም የዋስትና እርዳታ ካለዎት በቀጥታ ለምቾት ገበያ አስተዳዳሪ ይላኩ።',
      supportPhonePh: 'ስልክ ቁጥርዎ (አማራጭ)',
      supportMsgPh: 'መልዕክትዎን እዚህ ይጻፉ...',
      supportSend: 'መልዕክት ላክ',
      sellerPaid: 'ለሻጭ ተከፍሏል ✓',
      markSellerPaid: 'ለሻጭ ተከፍሏል በል',
      statusCancelled: 'ተሰርዟል (Cancelled)'
    };
  }
  return {
    tabDash: '📊 Dashboard',
    tabOrders: '🛡️ Orders',
    tabAds: '📦 Listings',
    tabUsers: '👥 Users',
    tabReports: '📩 Reports & Inbox',
    statUsers: 'Total Users',
    statAds: 'Active Listings',
    statPendingOrd: 'Pending Escrow',
    statVolume: 'Escrow Volume (ETB)',
    statReports: 'Open Reports',
    usersHeading: '👥 Users Management',
    reportsHeading: '📩 Reports & Support Inbox',
    broadcastHeading: '📢 Global Announcement Banner',
    contactAdmin: 'Contact Admin',
    supportTitle: '📩 Contact Admin',
    supportDesc: 'Have a question, dispute, or support request? Send a direct message to Mchot Market Admin.',
    supportPhonePh: 'Your phone number (optional)',
    supportMsgPh: 'Write your message here...',
    supportSend: 'Send Message',
    sellerPaid: 'Seller Paid ✓',
    markSellerPaid: 'Mark Seller Paid',
    statusCancelled: 'Cancelled'
  };
}

function renderAdminDashboard() {
  const grid = document.getElementById('admin-stats-grid');
  if (!grid) return;
  const al = getAdminLabels();
  const totalUsers = state.adminUsers.length;
  const activeAds = SAMPLE_ADS.filter(a => !a.sold).length;
  const pendingOrders = state.adminOrders.filter(o => (o.status || 'pending') === 'pending').length;
  const totalVolume = state.adminOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount || o.amount || 0), 0);
  const openReports = state.adminReports.filter(r => (r.status || 'open') === 'open').length;

  const cards = [
    { icon: '👥', label: al.statUsers, val: totalUsers, cls: 'text-sky-400' },
    { icon: '📦', label: al.statAds, val: activeAds, cls: 'text-[#D4AF37]' },
    { icon: '⏳', label: al.statPendingOrd, val: pendingOrders, cls: pendingOrders > 0 ? 'text-amber-400' : 'text-emerald-400' },
    { icon: '💰', label: al.statVolume, val: formatPrice(totalVolume), cls: 'text-emerald-400' },
    { icon: '📩', label: al.statReports, val: openReports, cls: openReports > 0 ? 'text-red-400' : 'text-gray-300' }
  ];

  grid.innerHTML = cards.map(c => `
    <div class="p-2.5 rounded-xl bg-[#151a24] border border-[#263042] space-y-1">
      <div class="flex items-center justify-between">
        <span class="text-base">${c.icon}</span>
        <span class="text-base font-extrabold ${c.cls}">${c.val}</span>
      </div>
      <p class="text-[10px] font-bold text-gray-300 truncate">${escapeHtml(c.label)}</p>
    </div>
  `).join('');
}

function renderAdminOrdersList() {
  const container = document.getElementById('admin-orders-list');
  const heading = document.getElementById('admin-orders-heading');
  const filtersEl = document.getElementById('admin-order-filters');
  if (!container) return;
  const p = I18N[state.lang]?.pay || I18N.en.pay;
  const t = I18N[state.lang] || I18N.en;
  const al = getAdminLabels();
  if (heading) heading.textContent = p.protectedOrdersHeading;

  if (filtersEl) {
    const filterItems = [
      { key: 'all', label: 'All' },
      { key: 'pending', label: 'Pending' },
      { key: 'verified', label: 'Verified' },
      { key: 'delivered', label: 'Delivered' },
      { key: 'cancelled', label: 'Cancelled' }
    ];
    filtersEl.innerHTML = filterItems.map(f => {
      const active = state.adminOrderFilter === f.key;
      return `<button type="button" data-ord-filter="${f.key}" class="btn-admin-ord-filter shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-colors ${active ? 'bg-[#10b981] text-white border-[#10b981]' : 'bg-[#151a24] text-gray-300 border-[#263042]'}">${f.label}</button>`;
    }).join('');
  }

  const list = (state.adminOrders || []).filter(o =>
    state.adminOrderFilter === 'all' || (o.status || 'pending') === state.adminOrderFilter
  );

  if (list.length === 0) {
    container.innerHTML = `<p class="text-[11px] text-gray-400 py-2">${escapeHtml(p.noProtectedOrders)}</p>`;
    return;
  }

  container.innerHTML = list.map(ord => {
    const status = ord.status || 'pending';
    const itemTitle = (ord.listing && ord.listing.title) || ord.ad_title || 'Protected Order';
    const sellerName = (ord.listing && ord.listing.seller && ord.listing.seller.full_name) || 'Seller';
    const sellerPhone = (ord.listing && ord.listing.seller && ord.listing.seller.phone) || '';
    const totalBirr = ord.total_amount || (Number(ord.amount || 0) + Number(ord.delivery_fee || 0));
    const methodBadge = (ord.payment_method || 'cod').toUpperCase();
    const viewReceiptLabel = state.lang === 'ti' ? 'ደረሰኝ ርአ (View Receipt)' : state.lang === 'am' ? 'ደረሰኝ እይ (View Receipt)' : 'View Receipt';
    const receiptHtml = ord.receipt_url
      ? `<div class="flex items-center gap-2 pt-1">
           <img src="${escapeHtml(ord.receipt_url)}" alt="Receipt" data-view-receipt="${escapeHtml(ord.receipt_url)}" class="btn-view-receipt w-11 h-11 rounded-lg object-cover border border-[#263042] cursor-pointer shrink-0 bg-[#0e131b]" />
           <button type="button" data-view-receipt="${escapeHtml(ord.receipt_url)}" class="btn-view-receipt px-2.5 py-1.5 rounded-lg bg-[#1e293b] border border-[#D4AF37]/60 text-[#D4AF37] text-[10px] font-extrabold hover:bg-[#263042]">🧾 ${escapeHtml(viewReceiptLabel)}</button>
         </div>`
      : '';
    const mkStatusBtn = (key, label, activeCls) => {
      const isAct = status === key;
      const cls = isAct ? activeCls : 'bg-[#0e131b] text-gray-300 border-[#263042]';
      return `<button type="button" data-order-id="${escapeHtml(ord.id)}" data-order-status="${key}" class="btn-admin-order-status px-2 py-1 rounded-lg border text-[10px] font-bold transition-colors ${cls}">${escapeHtml(label)}</button>`;
    };
    const spPaid = !!ord.seller_paid;
    return `
      <div class="p-3 rounded-xl bg-[#151a24] border border-[#263042] space-y-2 text-white">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="text-xs font-extrabold text-white truncate">${escapeHtml(itemTitle)}</p>
            <p class="text-[10px] text-gray-300">👤 Buyer: ${escapeHtml(ord.buyer_name || 'Buyer')} (${escapeHtml(ord.buyer_phone || '-')})</p>
            <p class="text-[10px] text-gray-400">🏪 Seller: ${escapeHtml(sellerName)} ${sellerPhone ? `(${escapeHtml(sellerPhone)})` : ''}</p>
            <p class="text-[10px] text-gray-400">📍 ${escapeHtml(ord.delivery_city || '')} ${escapeHtml(ord.delivery_address || '')}</p>
          </div>
          <div class="text-right shrink-0 space-y-1">
            <p class="text-xs font-extrabold text-[#10b981]">${formatPrice(totalBirr)} ${t.currency}</p>
            <span class="inline-block px-2 py-0.5 rounded bg-[#1e293b] text-[#38bdf8] border border-[#38bdf8]/40 text-[9px] font-extrabold tracking-wide">${escapeHtml(methodBadge)}</span>
          </div>
        </div>
        ${ord.transaction_ref ? `<p class="text-[10px] font-bold text-[#D4AF37]">🧾 Tx ID: ${escapeHtml(ord.transaction_ref)}</p>` : ''}
        ${receiptHtml}
        <div class="flex flex-wrap gap-1.5 pt-1 border-t border-[#263042]">
          ${ord.buyer_phone ? `<a href="tel:${escapeHtml(cleanPhone(ord.buyer_phone))}" class="px-2 py-1 rounded-lg bg-[#1c2331] border border-[#2d3748] text-white text-[10px] font-bold">📞 Call Buyer</a>` : ''}
          ${sellerPhone ? `<a href="tel:${escapeHtml(cleanPhone(sellerPhone))}" class="px-2 py-1 rounded-lg bg-[#1c2331] border border-[#2d3748] text-white text-[10px] font-bold">📞 Call Seller</a>` : ''}
          ${ord.listing_id && ord.buyer_id ? `<button type="button" data-chat-ad="${escapeHtml(ord.listing_id)}" data-partner-id="${escapeHtml(ord.buyer_id)}" data-partner-name="${escapeHtml(ord.buyer_name || 'Buyer')}" class="btn-admin-chat-buyer px-2 py-1 rounded-lg bg-[#1c2331] border border-[#D4AF37]/50 text-[#D4AF37] text-[10px] font-bold">💬 Chat Buyer</button>` : ''}
        </div>
        <div class="flex flex-wrap gap-1 pt-1">
          ${mkStatusBtn('pending', p.statusPending, 'bg-amber-500 text-gray-950 border-amber-500')}
          ${mkStatusBtn('verified', p.statusVerified, 'bg-emerald-600 text-white border-emerald-600')}
          ${mkStatusBtn('delivered', p.statusDelivered, 'bg-blue-600 text-white border-blue-600')}
          ${mkStatusBtn('cancelled', al.statusCancelled, 'bg-red-600 text-white border-red-600')}
        </div>
        <button type="button" data-order-id="${escapeHtml(ord.id)}" data-seller-paid="${spPaid ? '1' : '0'}" class="btn-admin-seller-paid w-full py-1.5 rounded-lg border text-[10px] font-extrabold transition-colors ${spPaid ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300' : 'bg-[#0e131b] border-[#263042] text-gray-300 hover:border-[#D4AF37]'}">
          💵 ${escapeHtml(spPaid ? al.sellerPaid : al.markSellerPaid)}
        </button>
      </div>
    `;
  }).join('');
}

function renderAdminAdsModeration() {
  const listEl = document.getElementById('admin-ads-list');
  if (!listEl) return;
  const t = I18N[state.lang];
  const v4 = t.v4;
  const q = (state.adminAdsSearch || '').trim().toLowerCase();
  const ads = getAllAds().filter(ad => {
    if (!q) return true;
    const hay = `${getAdTitle(ad)} ${ad.seller?.name || ''} ${getCityName(ad.city)}`.toLowerCase();
    return hay.includes(q);
  });

  listEl.innerHTML = ads.map(ad => {
    const verBtnCls = ad.verified ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-[#0e131b] text-gray-300 border-[#263042]';
    const vipBtnCls = ad.vip ? 'bg-[#D4AF37] text-gray-950 border-[#D4AF37]' : 'bg-[#0e131b] text-gray-300 border-[#263042]';
    const soldBtnCls = ad.sold ? 'bg-amber-600 text-white border-amber-600' : 'bg-[#0e131b] text-gray-300 border-[#263042]';
    return `
      <div class="p-2.5 rounded-xl bg-[#151a24] border border-[#263042] space-y-2 text-white">
        <div class="min-w-0">
          <p class="text-xs font-extrabold text-white truncate">${escapeHtml(getAdTitle(ad))}</p>
          <p class="text-[10px] text-gray-400 truncate">👤 ${escapeHtml(ad.seller?.name || 'Seller')} • 📍 ${getCityName(ad.city)} • ${formatPrice(ad.price)} ${t.currency}</p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" data-admin-verified="${ad.id}" class="btn-admin-verified px-2 py-1 rounded-lg border text-[10px] font-extrabold ${verBtnCls}">✓ ${v4.adminVerifiedLabel}</button>
          <button type="button" data-admin-vip="${ad.id}" class="btn-admin-vip px-2 py-1 rounded-lg border text-[10px] font-extrabold ${vipBtnCls}">★ ${v4.adminVipLabel}</button>
          <button type="button" data-admin-sold="${ad.id}" class="btn-admin-sold px-2 py-1 rounded-lg border text-[10px] font-extrabold ${soldBtnCls}">${ad.sold ? '✓ Sold' : 'Mark Sold'}</button>
          <button type="button" data-admin-delete-ad="${ad.id}" class="btn-admin-delete-ad px-2 py-1 rounded-lg border border-red-500/60 bg-red-600/20 text-red-300 text-[10px] font-extrabold">🗑️ Delete</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderAdminUsersList() {
  const listEl = document.getElementById('admin-users-list');
  const headEl = document.getElementById('admin-users-heading');
  if (!listEl) return;
  const al = getAdminLabels();
  if (headEl) headEl.textContent = `${al.usersHeading} (${state.adminUsers.length})`;
  const q = (state.adminUsersSearch || '').trim().toLowerCase();
  const users = (state.adminUsers || []).filter(u => {
    if (!q) return true;
    return `${u.full_name || ''} ${u.phone || ''} ${u.city || ''}`.toLowerCase().includes(q);
  });

  if (users.length === 0) {
    listEl.innerHTML = '<p class="text-[11px] text-gray-400 py-2">No users found.</p>';
    return;
  }

  listEl.innerHTML = users.map(u => {
    const isVer = !!(u.is_verified_seller || u.is_verified);
    const isBan = !!u.is_banned;
    return `
      <div class="p-2.5 rounded-xl bg-[#151a24] border ${isBan ? 'border-red-500/70' : 'border-[#263042]'} space-y-2 text-white">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-full bg-[#D4AF37] text-gray-950 font-extrabold text-xs flex items-center justify-center overflow-hidden shrink-0">${renderAvatarContent(u.full_name || 'U', u.avatar_url)}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5">
              <p class="text-xs font-extrabold text-white truncate">${escapeHtml(u.full_name || 'User')}</p>
              ${isVer ? '<span class="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-extrabold">✓</span>' : ''}
              ${isBan ? '<span class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-extrabold">BANNED</span>' : ''}
            </div>
            <p class="text-[10px] text-gray-400 truncate">📞 ${escapeHtml(u.phone || '-')} • 📍 ${getCityName(u.city || 'mekelle')} • 🏆 ${Number(u.points || 0)} pts</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-user-id="${escapeHtml(u.id)}" data-cur-ver="${isVer ? '1' : '0'}" class="btn-admin-user-verify px-2 py-1 rounded-lg border text-[10px] font-extrabold ${isVer ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-[#0e131b] text-gray-300 border-[#263042]'}">✓ Verified Seller</button>
          <button type="button" data-user-id="${escapeHtml(u.id)}" data-cur-pts="${Number(u.points || 0)}" class="btn-admin-user-points px-2 py-1 rounded-lg border border-[#D4AF37]/60 bg-[#0e131b] text-[#D4AF37] text-[10px] font-extrabold">🏆 Adjust Pts</button>
          <button type="button" data-user-id="${escapeHtml(u.id)}" data-cur-ban="${isBan ? '1' : '0'}" class="btn-admin-user-ban px-2 py-1 rounded-lg border text-[10px] font-extrabold ${isBan ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-red-600/20 border-red-500/60 text-red-300'}">${isBan ? 'Unban' : '🚫 Ban'}</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderAdminReportsList() {
  const listEl = document.getElementById('admin-reports-list');
  const headEl = document.getElementById('admin-reports-heading');
  const bcHead = document.getElementById('admin-broadcast-heading');
  const bcInput = document.getElementById('admin-broadcast-input');
  if (!listEl) return;
  const al = getAdminLabels();
  if (headEl) headEl.textContent = `${al.reportsHeading} (${state.adminReports.length})`;
  if (bcHead) bcHead.textContent = al.broadcastHeading;
  if (bcInput && !bcInput.value && state.activeAnnouncement?.message) {
    bcInput.value = state.activeAnnouncement.message;
  }

  if (!state.adminReports || state.adminReports.length === 0) {
    listEl.innerHTML = '<p class="text-[11px] text-gray-400 py-2">No reports or support messages.</p>';
    return;
  }

  listEl.innerHTML = state.adminReports.map(r => {
    const isResolved = r.status === 'resolved';
    const typeBadge = r.type === 'support'
      ? '<span class="px-1.5 py-0.5 rounded bg-sky-600 text-white text-[9px] font-extrabold">SUPPORT</span>'
      : '<span class="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-extrabold">REPORT</span>';
    return `
      <div class="p-3 rounded-xl bg-[#151a24] border ${isResolved ? 'border-[#263042] opacity-75' : 'border-red-500/50'} space-y-2 text-white">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              ${typeBadge}
              <span class="text-[11px] font-extrabold text-white truncate">${escapeHtml(r.reporter_name || 'User')}</span>
            </div>
            <p class="text-[10px] text-gray-400">📞 ${escapeHtml(r.reporter_phone || '-')} • ${escapeHtml(formatTimeAgo(r.created_at, state.lang))}</p>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold ${isResolved ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-gray-950'}">${isResolved ? 'RESOLVED' : 'OPEN'}</span>
        </div>
        ${r.reason ? `<p class="text-[11px] font-bold text-[#D4AF37]">⚠️ ${escapeHtml(r.reason)}</p>` : ''}
        <p class="text-xs text-gray-200 leading-relaxed">${escapeHtml(r.message || '')}</p>
        ${r.admin_reply ? `<p class="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-2">↪ Admin Reply: ${escapeHtml(r.admin_reply)}</p>` : ''}
        <div class="flex flex-wrap gap-1.5 pt-1">
          <button type="button" data-report-id="${escapeHtml(r.id)}" data-reporter-id="${escapeHtml(r.reporter_id || '')}" class="btn-admin-reply-report px-2.5 py-1 rounded-lg bg-[#D4AF37] text-gray-950 text-[10px] font-extrabold">↩️ Reply</button>
          ${!isResolved ? `<button type="button" data-report-id="${escapeHtml(r.id)}" class="btn-admin-resolve-report px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-extrabold">✓ Mark Resolved</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function renderProfileView() {
  const t = I18N[state.lang];
  const pv = t.profileView;
  const v4 = t.v4;
  const cards = pv.cards;

  const viewProfile = document.getElementById('view-profile');
  const authBanner = document.getElementById('profile-auth-banner');
  const adminCard = document.getElementById('admin-mode-card');
  const dashGrid = document.getElementById('profile-dashboard-grid');
  const headerCard = document.getElementById('btn-profile-avatar-upload').closest('.bg-white');

  if (!currentUser) {
    authBanner.classList.remove('hidden');
    const guestTitle = t.auth?.guestTitle || 'ጋሻ ተጠቃሚ (Guest)';
    const guestMsg = t.auth?.authPromptMsg || 'Sign in or create an account.';
    document.getElementById('profile-auth-msg').innerHTML = `<span class="block text-sm font-extrabold text-gray-900 mb-1">👤 ${escapeHtml(guestTitle)}</span><span class="block text-xs font-medium text-gray-600">${escapeHtml(guestMsg)}</span>`;
    document.getElementById('btn-open-login').textContent = t.auth?.loginBtn || 'እቶ (Login)';
    document.getElementById('btn-open-signup').textContent = t.auth?.signupBtn || 'ተመዝገብ (Sign Up)';
    if (headerCard) headerCard.classList.add('hidden');
    dashGrid.classList.add('hidden');
    adminCard.classList.add('hidden');
    return;
  }

  authBanner.classList.add('hidden');
  if (headerCard) headerCard.classList.remove('hidden');
  dashGrid.classList.remove('hidden');

  const isAdmin = currentUser?.email === ADMIN_EMAIL;
  adminCard.classList.toggle('hidden', !isAdmin);
  if (isAdmin && viewProfile && dashGrid) {
    viewProfile.insertBefore(adminCard, dashGrid);
  }

  const displayName = state.profile?.name || currentUser?.email?.split('@')[0] || 'ዕ';
  document.getElementById('profile-avatar-inner').innerHTML = renderAvatarContent(displayName, state.profile.avatarDataUrl);
  document.getElementById('profile-user-name').textContent = displayName;
  document.getElementById('profile-user-meta').textContent = `📍 ${getCityName(state.profile?.city || 'mekelle')}${state.profile?.phone ? ' • ' + state.profile.phone : ''}`;
  document.getElementById('profile-user-stats').textContent = pv.statsTemplate
    .replace('{ads}', state.userAds.length)
    .replace('{saved}', state.savedIds.length)
    .replace('{pts}', state.rewards.points);

  state.userAds = currentUser ? SAMPLE_ADS.filter(a => a.sellerId === currentUser.id || a.isUserAd) : [];
  const activityFeed = getRealActivityFeed();
  const unreadNotifs = activityFeed.filter(n => n.unread).length;
  const myReceivedReviews = currentUser
    ? state.dbReviews.filter(r => r.seller_id === currentUser.id)
    : [];
  const realOrdersCount = state.dbOrders.length;
  const realFollowersCount = state.followersList.length;

  const dashboardItems = [
    { key: 'adverts', icon: cards.adverts.icon, title: cards.adverts.title, sub: cards.adverts.sub.replace('{n}', state.userAds.length) },
    { key: 'earn', icon: cards.earn.icon, title: cards.earn.title, sub: cards.earn.sub },
    { key: 'feedback', icon: cards.feedback.icon, title: cards.feedback.title, sub: cards.feedback.sub.replace('{n}', myReceivedReviews.length) },
    { key: 'faq', icon: cards.faq.icon, title: cards.faq.title, sub: cards.faq.sub },
    { key: 'notifications', icon: cards.notifications.icon, title: cards.notifications.title, sub: cards.notifications.sub, badge: unreadNotifs > 0 ? `${unreadNotifs}` : '' },
    { key: 'rewards', icon: cards.rewards.icon, title: cards.rewards.title, sub: cards.rewards.sub.replace('{pts}', state.rewards.points) },
    { key: 'followers', icon: cards.followers.icon, title: cards.followers.title, sub: cards.followers.sub.replace('{n}', realFollowersCount) },
    { key: 'orders', icon: cards.orders.icon, title: cards.orders.title, sub: cards.orders.sub.replace('{n}', realOrdersCount) }
  ];

  document.getElementById('profile-dashboard-grid').innerHTML = dashboardItems.map(item => `
    <button
      type="button"
      data-subview="${item.key}"
      class="profile-dash-card relative bg-white rounded-2xl border border-gray-200 hover:border-gold-400 p-3.5 shadow-sm text-left flex items-center gap-2.5 transition-all"
    >
      ${item.badge ? `<span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold shadow-sm">${item.badge}</span>` : ''}
      <span class="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-xl shrink-0">${item.icon}</span>
      <div class="min-w-0 flex-1">
        <p class="text-xs font-extrabold text-gray-900 leading-tight line-clamp-2">${escapeHtml(item.title)}</p>
        <p class="text-[10.5px] font-semibold text-gray-500 truncate mt-0.5">${escapeHtml(item.sub)}</p>
      </div>
    </button>
  `).join('');



  document.getElementById('admin-toggle-title').textContent = v4.adminTitle;
  document.getElementById('admin-toggle-desc').textContent = v4.adminDesc;
  const toggleBtn = document.getElementById('btn-toggle-admin');
  const toggleKnob = document.getElementById('admin-toggle-knob');
  const adminPanel = document.getElementById('admin-panel');

  toggleBtn.setAttribute('aria-checked', state.adminMode ? 'true' : 'false');
  const al = getAdminLabels();
  const contactBtnLbl = document.getElementById('label-contact-admin-btn');
  if (contactBtnLbl) contactBtnLbl.textContent = al.contactAdmin;

  const alertBadge = document.getElementById('admin-alert-badge');
  const alertCount = getAdminAlertCount();
  if (alertBadge) {
    alertBadge.textContent = alertCount;
    alertBadge.classList.toggle('hidden', alertCount === 0);
  }

  if (state.adminMode) {
    toggleBtn.classList.remove('bg-gray-300');
    toggleBtn.classList.add('bg-gold-600');
    toggleKnob.classList.remove('translate-x-0');
    toggleKnob.classList.add('translate-x-5');
    adminPanel.classList.remove('hidden');

    const tabMap = {
      dashboard: al.tabDash,
      orders: al.tabOrders,
      ads: al.tabAds,
      users: al.tabUsers,
      reports: al.tabReports
    };
    document.querySelectorAll('.admin-pill-tab').forEach(btn => {
      const key = btn.dataset.adminTab;
      const active = state.adminTab === key;
      btn.textContent = tabMap[key] || key;
      btn.className = active
        ? 'admin-pill-tab shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[#D4AF37] text-gray-950 shadow-sm transition-colors'
        : 'admin-pill-tab shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#151a24] text-gray-300 border border-[#263042] transition-colors';
    });

    ['dashboard', 'orders', 'ads', 'users', 'reports'].forEach(k => {
      const sec = document.getElementById(`admin-${k}-section`);
      if (sec) sec.classList.toggle('hidden', state.adminTab !== k);
    });

    document.getElementById('admin-panel-heading').textContent = v4.adminPanelHeading;
    renderAdminDashboard();
    renderAdminOrdersList();
    renderAdminAdsModeration();
    renderAdminUsersList();
    renderAdminReportsList();
  } else {
    toggleBtn.classList.remove('bg-gold-600');
    toggleBtn.classList.add('bg-gray-300');
    toggleKnob.classList.remove('translate-x-5');
    toggleKnob.classList.add('translate-x-0');
    adminPanel.classList.add('hidden');
  }
}

function renderSubviewModal() {
  const modal = document.getElementById('subview-modal');
  if (!state.activeSubview) {
    modal.classList.add('hidden');
    return;
  }
  modal.classList.remove('hidden');

  const t = I18N[state.lang];
  const pv = t.profileView;
  const v4 = t.v4;
  const v5 = t.v5;
  const pPay = t.pay || I18N.en.pay;
  const titleEl = document.getElementById('subview-title');
  const contentEl = document.getElementById('subview-content');

  if (state.activeSubview === 'adverts') {
    titleEl.textContent = pv.cards.adverts.title;
    state.userAds = currentUser ? SAMPLE_ADS.filter(a => a.sellerId === currentUser.id || a.isUserAd) : [];
    const editLabel = state.lang === 'ti' ? '✏️ ኣስተኻኽል' : state.lang === 'am' ? '✏️ አርትዕ' : '✏️ Edit';
    if (state.userAds.length === 0) {
      contentEl.innerHTML = `
        <div class="text-center py-10 px-4 bg-white rounded-2xl border border-gray-200">
          <div class="text-3xl mb-2">📦</div>
          <p class="text-sm font-bold text-gray-800 mb-1">${escapeHtml(pv.emptyTitle)}</p>
          <p class="text-xs text-gray-500 mb-3">${escapeHtml(pv.emptyDesc)}</p>
          <button type="button" id="sub-post-btn" class="px-4 py-2 rounded-xl gold-header-gradient text-gray-900 text-xs font-extrabold shadow-sm">${escapeHtml(pv.postNewBtn)}</button>
        </div>
      `;
    } else {
      contentEl.innerHTML = state.userAds.map(ad => {
        const condLabel = ad.condition === 'new' ? t.condNew : t.condUsed;
        const soldTag = ad.sold ? `<span class="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-extrabold">${t.soldBadge}</span>` : '';
        const vipTag = ad.vip ? `<span class="px-1.5 py-0.5 rounded bg-[#D4AF37] text-gray-950 text-[10px] font-extrabold">★ VIP</span>` : '';
        const toggleSoldLabel = ad.sold ? pv.markAvailable : pv.markSold;
        return `
          <div class="bg-white rounded-xl border border-gray-200 p-3 shadow-sm space-y-2.5">
            <div class="flex items-center gap-3">
              <div data-open-ad="${ad.id}" class="my-ad-open w-16 h-16 rounded-xl overflow-hidden border border-gray-200 shrink-0 cursor-pointer bg-[#0e131b]">${renderAdVisual(ad, 'w-12 h-12')}</div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 mb-0.5 flex-wrap">
                  <p class="text-sm font-extrabold text-gold-700">${formatPrice(ad.price)} ${t.currency}</p>
                  ${vipTag}
                  ${soldTag}
                </div>
                <p data-open-ad="${ad.id}" class="my-ad-open text-xs font-bold text-gray-900 truncate cursor-pointer">${escapeHtml(getAdTitle(ad))}</p>
                <p class="text-[11px] text-gray-500 truncate">📍 ${getCityName(ad.city)} • ${condLabel}</p>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-1.5 pt-2 border-t border-gray-100">
              <button type="button" data-edit-ad="${ad.id}" class="btn-edit-ad py-1.5 px-2 rounded-lg border border-gray-300 bg-gray-50 text-gray-900 text-[11px] font-bold">${editLabel}</button>
              <button type="button" data-toggle-sold="${ad.id}" class="btn-toggle-sold py-1.5 px-2 rounded-lg border border-gold-300 bg-gold-50 text-gray-900 text-[11px] font-bold">${toggleSoldLabel}</button>
              <button type="button" data-delete-ad="${ad.id}" class="btn-delete-ad py-1.5 px-2 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-bold">🗑️ ${pv.deleteBtn}</button>
            </div>
          </div>
        `;
      }).join('');
    }
  } else if (state.activeSubview === 'earn') {
    titleEl.textContent = pv.cards.earn.title;
    const uid = currentUser ? currentUser.id : '';
    const refLink = uid ? `${window.location.origin}${window.location.pathname}?ref=${uid}` : window.location.href;
    const earnedPts = state.referralCount * 25;
    const shareBtnLabel = state.lang === 'ti' ? '🔗 ሊንክ ኣካፍል (Share)' : state.lang === 'am' ? '🔗 ሊንክ አጋራ (Share)' : '🔗 Share Link';
    contentEl.innerHTML = `
      <div class="bg-white rounded-2xl border border-gold-200 p-4 shadow-sm space-y-3 text-center">
        <div class="text-4xl">💰</div>
        <p class="text-xs text-gray-700 leading-relaxed font-medium">${escapeHtml(v5.earnDesc)}</p>
        <div class="bg-gold-50 border border-gold-300 rounded-xl p-3 space-y-2">
          <p class="text-[11px] font-bold text-gray-600">${escapeHtml(v5.referralCodeLabel)}</p>
          <p class="text-[11px] font-bold text-gold-700 break-all select-all">${escapeHtml(refLink)}</p>
          <div class="flex items-center justify-center gap-2">
            <button type="button" id="btn-copy-referral" data-ref-link="${escapeHtml(refLink)}" class="px-3.5 py-2 rounded-lg gold-header-gradient text-gray-900 text-xs font-extrabold shadow-sm">${escapeHtml(v5.copyCodeBtn)}</button>
            <button type="button" id="btn-share-referral" data-ref-link="${escapeHtml(refLink)}" class="px-3.5 py-2 rounded-lg bg-gray-900 text-white text-xs font-extrabold shadow-sm">${shareBtnLabel}</button>
          </div>
        </div>
        <p class="text-xs font-bold text-emerald-700">${escapeHtml(v5.invitedCount.replace('{n}', state.referralCount).replace('{amt}', earnedPts))}</p>
      </div>
    `;
  } else if (state.activeSubview === 'feedback') {
    titleEl.textContent = pv.cards.feedback.title;
    const list = currentUser ? state.dbReviews.filter(r => r.seller_id === currentUser.id) : [];
    if (list.length === 0) {
      contentEl.innerHTML = `<div class="bg-white rounded-2xl border border-gray-200 p-6 text-center text-xs text-gray-500">${escapeHtml(v5.feedbackEmpty)}</div>`;
    } else {
      contentEl.innerHTML = list.map(r => `
        <div class="bg-white rounded-xl border border-gray-200 p-3 shadow-sm space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-extrabold text-gray-900">${escapeHtml(r.reviewer_name || 'Buyer')}</span>
            <span class="text-xs font-bold text-gold-500">${'★'.repeat(Number(r.rating || 5))}${'☆'.repeat(5 - Number(r.rating || 5))}</span>
          </div>
          <p class="text-xs text-gray-700">${escapeHtml(r.comment || '')}</p>
          <p class="text-[10px] text-gray-400">${escapeHtml(formatTimeAgo(r.created_at, state.lang))}</p>
        </div>
      `).join('');
    }
  } else if (state.activeSubview === 'faq') {
    titleEl.textContent = pv.cards.faq.title;
    contentEl.innerHTML = v5.faqs.map((item, i) => `
      <details class="group bg-white rounded-xl border border-gray-200 p-3.5 shadow-sm" ${i === 0 ? 'open' : ''}>
        <summary class="list-none flex items-center justify-between gap-2 cursor-pointer text-xs font-extrabold text-gold-700">
          <span>${i + 1}. ${escapeHtml(item.q)}</span>
          <span class="text-sm font-bold text-gray-400 group-open:rotate-180 transition-transform">▾</span>
        </summary>
        <p class="text-xs text-gray-700 leading-relaxed mt-2 pt-2 border-t border-gray-100">${escapeHtml(item.a)}</p>
      </details>
    `).join('');
  } else if (state.activeSubview === 'notifications') {
    titleEl.textContent = pv.cards.notifications.title;
    const feed = getRealActivityFeed();
    const hasUnread = feed.some(n => n.unread);
    const topBtn = hasUnread
      ? `<button type="button" id="btn-mark-notifs-read" class="w-full py-2 rounded-xl bg-gold-50 border border-gold-300 text-xs font-extrabold text-gold-800">${escapeHtml(v5.markAllReadBtn)}</button>`
      : '';
    if (feed.length === 0) {
      contentEl.innerHTML = `<div class="bg-white rounded-2xl border border-gray-200 p-6 text-center text-xs text-gray-500">${state.lang === 'ti' ? 'ክሳብ ሕጂ ሓዲሽ ምልክታ የለን' : state.lang === 'am' ? 'እስካሁን አዲስ ማሳወቂያ የለም' : 'No notifications yet'}</div>`;
    } else {
      contentEl.innerHTML = topBtn + feed.map(n => `
        <div ${n.adId ? `data-notif-ad="${escapeHtml(n.adId)}" data-notif-partner="${escapeHtml(n.partnerId || '')}" data-notif-name="${escapeHtml(n.partnerName || '')}"` : ''} class="${n.adId ? 'notif-open-chat cursor-pointer' : ''} bg-white rounded-xl border ${n.unread ? 'border-gold-400 bg-gold-50/40' : 'border-gray-200'} p-3 shadow-sm flex items-start gap-2.5">
          <span class="text-xl shrink-0">${n.icon}</span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold text-gray-900 leading-snug">${escapeHtml(n.text)}</p>
            <p class="text-[10px] text-gray-500 mt-1">${escapeHtml(n.time)}</p>
          </div>
          ${n.unread ? '<span class="w-2 h-2 rounded-full bg-red-600 mt-1 shrink-0"></span>' : ''}
        </div>
      `).join('');
    }
  } else if (state.activeSubview === 'rewards') {
    titleEl.textContent = pv.cards.rewards.title;
    const lastMs = state.rewards.lastCheckin ? Date.parse(state.rewards.lastCheckin) : 0;
    const checkedToday = !Number.isNaN(lastMs) && lastMs > 0 && (Date.now() - lastMs < 86400000);
    const checkinBtnLabel = state.lang === 'ti'
      ? (checkedToday ? '✓ ናይ ሎሚ ተወሲዱ (24 ሰዓት)' : '🎁 ናይ ዕለት +10 ነጥቢ ውሰድ')
      : state.lang === 'am'
        ? (checkedToday ? '✓ የዛሬው ተወስዷል (24 ሰዓት)' : '🎁 ዕለታዊ +10 ነጥብ ይውሰዱ')
        : (checkedToday ? '✓ Claimed Today (24h)' : '🎁 Claim Daily +10 Points');
    const boostTitle = state.lang === 'ti' ? '⭐ 100 ነጥቢ ብምጥቃም ማስታወቂያኻ VIP ግበር' : state.lang === 'am' ? '⭐ በ100 ነጥብ ማስታወቂያዎን VIP ያድርጉ' : '⭐ Spend 100 pts to Boost Listing to VIP';
    const eligibleAds = state.userAds.filter(a => !a.vip);
    const boostHtml = eligibleAds.length > 0 && state.rewards.points >= 100
      ? `<div class="pt-3 border-t border-gray-200 space-y-2 text-left">
           <p class="text-xs font-extrabold text-gray-900">${boostTitle}</p>
           ${eligibleAds.slice(0, 5).map(a => `
             <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-gray-50 border border-gray-200">
               <span class="text-xs font-bold text-gray-800 truncate">${escapeHtml(getAdTitle(a))}</span>
               <button type="button" data-vip-boost-ad="${a.id}" class="btn-vip-boost shrink-0 px-2.5 py-1 rounded-lg bg-[#D4AF37] text-gray-950 text-[10px] font-extrabold">★ VIP (-100 pts)</button>
             </div>
           `).join('')}
         </div>`
      : `<p class="text-[11px] text-gray-500 pt-2 border-t border-gray-100">${boostTitle}</p>`;

    contentEl.innerHTML = `
      <div class="bg-white rounded-2xl border border-gold-200 p-4 shadow-sm text-center space-y-3.5">
        <div class="text-4xl">🏆</div>
        <p class="text-xs font-bold text-gray-600">${escapeHtml(v5.rewardsBalance)}</p>
        <p class="text-3xl font-extrabold text-gold-700">${state.rewards.points}</p>
        <button type="button" id="btn-daily-checkin" ${checkedToday ? 'disabled' : ''} class="w-full py-2.5 rounded-xl ${checkedToday ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'gold-header-gradient text-gray-900 shadow-sm'} text-xs font-extrabold">
          ${escapeHtml(checkinBtnLabel)}
        </button>
        ${boostHtml}
      </div>
    `;
  } else if (state.activeSubview === 'followers') {
    titleEl.textContent = pv.cards.followers.title;
    if (state.followersList.length === 0) {
      contentEl.innerHTML = `<div class="bg-white rounded-2xl border border-gray-200 p-6 text-center text-xs text-gray-500">${state.lang === 'ti' ? 'ክሳብ ሕጂ ተኸታሊ የለን' : state.lang === 'am' ? 'እስካሁን ተከታይ የለም' : 'No followers yet'}</div>`;
    } else {
      contentEl.innerHTML = `<p class="text-xs font-bold text-gray-600 mb-1">${escapeHtml(v5.followersDesc)}</p>` + state.followersList.map(f => {
        const fp = f.follower || {};
        const fname = fp.full_name || 'User';
        const fcity = fp.city || 'mekelle';
        return `
          <div class="bg-white rounded-xl border border-gray-200 p-3 shadow-sm flex items-center gap-3">
            <div class="w-10 h-10 rounded-full gold-header-gradient flex items-center justify-center text-gray-900 font-extrabold text-sm shrink-0 overflow-hidden">${renderAvatarContent(fname, fp.avatar_url)}</div>
            <div class="min-w-0 flex-1">
              <p class="text-xs font-extrabold text-gray-900 truncate">${escapeHtml(fname)}</p>
              <p class="text-[11px] text-gray-500">📍 ${getCityName(fcity)}</p>
            </div>
          </div>
        `;
      }).join('');
    }
  } else if (state.activeSubview === 'orders') {
    titleEl.textContent = v4.ordersHeading;
    if (state.dbOrders.length === 0) {
      contentEl.innerHTML = `<div class="bg-white rounded-2xl border border-gray-200 p-6 text-center text-xs text-gray-500">${escapeHtml(v4.ordersEmpty)}</div>`;
    } else {
      contentEl.innerHTML = state.dbOrders.map(ord => {
        const adTitle = (ord.listing && ord.listing.title) || 'Protected Order';
        const totalBirr = ord.total_amount || (Number(ord.amount || 0) + Number(ord.delivery_fee || 0));
        const st = ord.status || 'pending';
        const stepIdx = st === 'delivered' ? 2 : st === 'verified' ? 1 : 0;
        const stLabel = st === 'delivered' ? pPay.statusDelivered : st === 'verified' ? pPay.statusVerified : pPay.statusPending;
        const stBadgeCls = st === 'delivered'
          ? 'bg-blue-600 text-white'
          : st === 'verified'
            ? 'bg-emerald-600 text-white'
            : 'bg-amber-500 text-gray-950';
        const stepsHtml = v4.steps.map((label, idx) => {
          const done = idx <= stepIdx;
          const dotCls = done ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-400 border-gray-300';
          const txtCls = done ? 'text-emerald-800 font-extrabold' : 'text-gray-400 font-medium';
          return `
            <div class="flex-1 flex flex-col items-center text-center">
              <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-extrabold mb-1 ${dotCls}">${done ? '✓' : idx + 1}</div>
              <span class="text-[10px] leading-tight ${txtCls}">${label}</span>
            </div>
          `;
        }).join('');
        return `
          <div class="bg-white rounded-xl border border-emerald-200 p-3 shadow-sm space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-xs font-extrabold text-gray-900 truncate">🛡️ ${escapeHtml(adTitle)}</p>
                <p class="text-[11px] text-gray-500 truncate">📍 ${getCityName(ord.delivery_city || 'mekelle')} — ${escapeHtml(ord.delivery_address || '')}</p>
              </div>
              <div class="text-right shrink-0 space-y-1">
                <span class="block text-xs font-extrabold text-gold-700">${formatPrice(totalBirr)} ${t.currency}</span>
                <span class="inline-block px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${stBadgeCls}">${escapeHtml(stLabel)}</span>
              </div>
            </div>
            <div class="flex items-start gap-1 pt-1">${stepsHtml}</div>
            <div class="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 flex-wrap">
              <button type="button" data-open-digital-receipt="${escapeHtml(ord.id)}" class="btn-open-digital-receipt px-3 py-1.5 rounded-lg bg-[#151a24] border border-[#D4AF37]/70 text-[#D4AF37] text-[10.5px] font-extrabold">🧾 ${state.lang === 'ti' ? 'ደረሰኝ ክፈት (View Receipt)' : state.lang === 'am' ? 'ደረሰኝ ክፈት (View Receipt)' : 'View Receipt'}</button>
              ${ord.receipt_url ? `<img src="${escapeHtml(ord.receipt_url)}" alt="Receipt" data-view-receipt="${escapeHtml(ord.receipt_url)}" class="btn-view-receipt w-10 h-10 rounded-lg object-cover border border-gray-200 cursor-pointer shrink-0 bg-[#0e131b]" />` : ''}
            </div>
          </div>
        `;
      }).join('');
    }
  }
}

let _authEnhanced = false;
function ensureAuthEnhancements() {
  if (_authEnhanced) return;
  _authEnhanced = true;

  const oauthBtnCls = 'w-full py-3.5 px-4 rounded-xl border border-[#D4AF37]/70 bg-transparent hover:bg-[#D4AF37]/10 flex items-center justify-center gap-3 text-base font-bold text-white transition-colors';
  const googleBtn = document.getElementById('btn-google-signin');
  const optionsEl = document.getElementById('auth-login-options');
  const authForm = document.getElementById('auth-form');

  if (googleBtn) {
    googleBtn.className = oauthBtnCls;
  }

  if (optionsEl && !document.getElementById('btn-facebook-signin')) {
    const fbBtn = document.createElement('button');
    fbBtn.id = 'btn-facebook-signin';
    fbBtn.type = 'button';
    fbBtn.className = oauthBtnCls;
    fbBtn.innerHTML = `
      <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
      <span id="label-facebook-signin"></span>
    `;
    fbBtn.addEventListener('click', loginWithFacebook);
    if (googleBtn && googleBtn.nextSibling) {
      optionsEl.insertBefore(fbBtn, googleBtn.nextSibling);
    } else {
      optionsEl.appendChild(fbBtn);
    }
  }

  if (authForm && authForm.parentNode && !document.getElementById('auth-email-divider')) {
    const divider = document.createElement('div');
    divider.id = 'auth-email-divider';
    divider.className = 'hidden flex items-center gap-3 py-1';
    divider.innerHTML = `
      <div class="h-px flex-1 bg-gray-800"></div>
      <span id="auth-divider-text" class="text-xs font-semibold text-gray-400"></span>
      <div class="h-px flex-1 bg-gray-800"></div>
    `;
    authForm.parentNode.insertBefore(divider, authForm);
  }

  const pwInput = document.getElementById('auth-password-input');
  if (pwInput && pwInput.parentNode && !document.getElementById('btn-toggle-auth-password')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'relative';
    pwInput.parentNode.insertBefore(wrapper, pwInput);
    wrapper.appendChild(pwInput);
    pwInput.classList.add('pr-12');

    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'btn-toggle-auth-password';
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('aria-label', 'Toggle password visibility');
    toggleBtn.className = 'absolute inset-y-0 right-0 px-3.5 flex items-center text-gray-400 hover:text-[#D4AF37] transition-colors';
    const eyeOpenSvg = `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>`;
    const eyeClosedSvg = `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>`;
    toggleBtn.innerHTML = eyeOpenSvg;
    toggleBtn.addEventListener('click', () => {
      const isHidden = pwInput.type === 'password';
      pwInput.type = isHidden ? 'text' : 'password';
      toggleBtn.innerHTML = isHidden ? eyeClosedSvg : eyeOpenSvg;
    });
    wrapper.appendChild(toggleBtn);
  }
}

function renderAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!state.authOpen) {
    modal.classList.add('hidden');
    return;
  }
  modal.classList.remove('hidden');
  ensureAuthEnhancements();
  const a = I18N[state.lang]?.auth || I18N.ti.auth;
  const isSignup = state.authMode === 'signup';
  const showOptions = !isSignup && state.authStep === 'options';

  const t = I18N[state.lang] || I18N.ti;
  document.getElementById('auth-modal-title').textContent = (isSignup ? a?.signupTab : a?.loginTab) || (isSignup ? 'Sign Up' : 'Login');
  document.getElementById('btn-auth-back').classList.toggle('hidden', isSignup || showOptions);
  const langCodeEl = document.getElementById('auth-lang-code');
  if (langCodeEl) langCodeEl.textContent = state.lang.toUpperCase();
  const brandSubEl = document.getElementById('auth-brand-sub');
  if (brandSubEl) brandSubEl.textContent = t.appSubtitle || 'ናይ ትግራይ ዲጂታል ዕዳጋ';

  const loginTab = document.getElementById('tab-auth-login');
  const signupTab = document.getElementById('tab-auth-signup');
  loginTab.textContent = a?.loginTab || 'እቶ (Login)';
  signupTab.textContent = a?.signupTab || 'ተመዝገብ (Sign Up)';

  loginTab.className = !isSignup
    ? 'py-2 rounded-lg text-sm font-semibold bg-white text-gray-900 shadow-sm transition-all'
    : 'py-2 rounded-lg text-sm font-semibold text-gray-500 transition-all';
  signupTab.className = isSignup
    ? 'py-2 rounded-lg text-sm font-semibold bg-white text-gray-900 shadow-sm transition-all'
    : 'py-2 rounded-lg text-sm font-semibold text-gray-500 transition-all';

  const showOauthOptions = isSignup || showOptions;
  document.getElementById('auth-login-options').classList.toggle('hidden', !showOauthOptions);
  const emailOptBtn = document.getElementById('btn-email-option');
  if (emailOptBtn) emailOptBtn.classList.toggle('hidden', isSignup);
  const dividerEl = document.getElementById('auth-email-divider');
  if (dividerEl) dividerEl.classList.toggle('hidden', !isSignup);
  const dividerTextEl = document.getElementById('auth-divider-text');
  if (dividerTextEl) dividerTextEl.textContent = a?.orContinueEmail || 'Or continue with email';
  document.getElementById('auth-form').classList.toggle('hidden', !isSignup && showOptions);

  document.getElementById('label-google-signin').textContent = a?.continueGoogle || 'Continue with Google';
  const fbLabelEl = document.getElementById('label-facebook-signin');
  if (fbLabelEl) fbLabelEl.textContent = a?.continueFacebook || 'Continue with Facebook';
  document.getElementById('label-email-option').textContent = a?.continueEmail || 'Continue with Email';
  const footerPromptEl = document.getElementById('auth-footer-prompt');
  if (footerPromptEl) {
    footerPromptEl.textContent = isSignup
      ? (a?.hasAccountPrompt || 'Already have an account?')
      : (a?.footerPrompt || "Don't have an account?");
  }
  document.getElementById('btn-switch-to-signup').textContent = isSignup
    ? (a?.loginBackBtn || 'Login')
    : (a?.createBtn || 'Sign Up');

  document.getElementById('auth-signup-fields').classList.toggle('hidden', !isSignup);
  document.getElementById('auth-fullname-input').required = isSignup;
  document.getElementById('auth-phone-input').required = isSignup;
  document.getElementById('auth-fullname-input').placeholder = a?.fullNamePh || 'Full Name';
  document.getElementById('auth-phone-input').placeholder = a?.phonePh || 'Phone';
  document.getElementById('auth-email-input').placeholder = a?.emailPh || 'Email';
  document.getElementById('auth-password-input').placeholder = a?.passwordPh || 'Password';
  document.getElementById('btn-auth-submit').textContent = (isSignup ? a?.signupBtn : a?.loginBtn) || (isSignup ? 'Sign Up' : 'Login');

  const citySel = document.getElementById('auth-city-select');
  const prevC = citySel.value || '';
  const promptText = a?.selectCityPrompt || 'Select City';
  const otherLabel = state.lang === 'ti' ? 'ካልእ' : state.lang === 'am' ? 'ሌላ' : 'Other';
  const cityOptions = CITIES.filter(c => c.id !== 'all')
    .map(c => `<option value="${c.id}" ${prevC === c.id ? 'selected' : ''}>📍 ${c[state.lang] || c.ti}</option>`)
    .join('');
  citySel.innerHTML = `<option value="" ${!prevC ? 'selected' : ''}>${promptText}</option>` + cityOptions + `<option value="other" ${prevC === 'other' ? 'selected' : ''}>📍 ${otherLabel}</option>`;
}

function renderSettingsModal() {
  const modal = document.getElementById('settings-modal');
  if (!state.settingsOpen) {
    modal.classList.add('hidden');
    return;
  }
  modal.classList.remove('hidden');

  const v5 = I18N[state.lang].v5;
  document.getElementById('settings-title').textContent = v5.settingsTitle;

  const cityOpts = CITIES.filter(c => c.id !== 'all')
    .map(c => `<option value="${c.id}" ${state.profile.city === c.id ? 'selected' : ''}>${c[state.lang]}</option>`)
    .join('');

  const makeToggle = (id, icon, label, val) => `
    <div class="flex items-center justify-between gap-3 py-2 border-b border-gray-100 last:border-b-0">
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="text-base shrink-0">${icon}</span>
        <span class="text-base font-semibold text-gray-800 truncate">${escapeHtml(label)}</span>
      </div>
      <button type="button" data-setting-toggle="${id}" class="setting-toggle-btn relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent ${val ? 'bg-gold-600' : 'bg-gray-300'} transition-colors">
        <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${val ? 'translate-x-5' : 'translate-x-0'}"></span>
      </button>
    </div>
  `;

  document.getElementById('settings-content').innerHTML = `
    <section class="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm space-y-3">
      <h3 class="text-xs font-extrabold text-gold-700 uppercase tracking-wider">${escapeHtml(v5.secAccount)}</h3>

      <form id="form-personal-info" class="space-y-2.5 pb-3 border-b border-gray-100">
        <p class="text-xs font-bold text-gray-800">👤 ${escapeHtml(v5.setPersonalInfo)}</p>
        <div class="flex items-center gap-3 py-1">
          <button type="button" id="btn-settings-avatar-upload" class="relative w-14 h-14 rounded-full gold-header-gradient flex items-center justify-center text-gray-900 font-extrabold text-xl border-2 border-gold-300 shrink-0">
            <span class="w-full h-full rounded-full overflow-hidden flex items-center justify-center">${renderAvatarContent(state.profile.name, state.profile.avatarDataUrl)}</span>
            <span class="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-gray-900 text-white text-[10px] flex items-center justify-center border border-white shadow">📷</span>
          </button>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="btn-settings-change-photo" class="px-2.5 py-1.5 rounded-lg bg-gold-50 hover:bg-gold-100 border border-gold-300 text-gold-800 text-[11px] font-bold">📷 ${escapeHtml(v5.changePhoto)}</button>
            ${state.profile.avatarDataUrl ? `<button type="button" id="btn-settings-remove-photo" class="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-bold">🗑️ ${escapeHtml(v5.removePhoto)}</button>` : ''}
          </div>
        </div>
        <input id="set-name-input" type="text" value="${escapeHtml(state.profile?.name || '')}" required class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-gray-50" />
        <select id="set-city-select" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-gray-50">${cityOpts}</select>
        <input id="set-bio-input" type="text" value="${escapeHtml(state.profile?.bio || '')}" placeholder="${escapeHtml(v5.bioPh)}" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-gray-50" />
        <button type="submit" class="px-3 py-1.5 rounded-lg gold-header-gradient text-gray-900 text-xs font-extrabold">${escapeHtml(v5.saveBtn)}</button>
      </form>

      <form id="form-phone-info" class="space-y-2 pb-3 border-b border-gray-100">
        <p class="text-xs font-bold text-gray-800">📱 ${escapeHtml(v5.setPhones)}</p>
        <div class="flex gap-2">
          <input id="set-phone-input" type="tel" value="${escapeHtml(state.profile?.phone || '')}" required class="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-gray-50" />
          <button type="submit" class="px-3 py-1.5 rounded-lg gold-header-gradient text-gray-900 text-xs font-extrabold">${escapeHtml(v5.saveBtn)}</button>
        </div>
      </form>

      <form id="form-email-info" class="space-y-2 pb-3 border-b border-gray-100">
        <p class="text-xs font-bold text-gray-800">✉️ ${escapeHtml(v5.setEmail)}</p>
        <div class="flex gap-2">
          <input id="set-email-input" type="email" value="${escapeHtml(state.profile?.email || '')}" placeholder="${escapeHtml(v5.emailPh)}" required class="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-gray-50" />
          <button type="submit" class="px-3 py-1.5 rounded-lg gold-header-gradient text-gray-900 text-xs font-extrabold">${escapeHtml(v5.saveBtn)}</button>
        </div>
      </form>

      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-bold text-gray-800">🌐 ${escapeHtml(v5.setLanguage)}</span>
        <select id="set-lang-select" class="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50">
          <option value="ti" ${state.lang === 'ti' ? 'selected' : ''}>ትግርኛ</option>
          <option value="am" ${state.lang === 'am' ? 'selected' : ''}>አማርኛ</option>
          <option value="en" ${state.lang === 'en' ? 'selected' : ''}>English</option>
        </select>
      </div>
    </section>

    <section class="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm">
      <h3 class="text-xs font-extrabold text-gold-700 uppercase tracking-wider mb-1.5">${escapeHtml(v5.secPrivacy)}</h3>
      ${makeToggle('allowChats', '💬', v5.allowChats, state.settings.allowChats)}
      ${makeToggle('allowFeedback', '⭐', v5.allowFeedback, state.settings.allowFeedback)}
      ${makeToggle('inAppCalls', '📞', v5.inAppCalls, state.settings.inAppCalls)}
      ${makeToggle('manageNotifs', '🔔', v5.manageNotifs, state.settings.manageNotifs)}
    </section>

    <section class="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm space-y-3">
      <h3 class="text-xs font-extrabold text-gold-700 uppercase tracking-wider">${escapeHtml(v5.secApp)}</h3>

      <div class="space-y-1.5 pb-2.5 border-b border-gray-100">
        <p class="text-xs font-bold text-gray-800">🌙 ${escapeHtml(v5.darkMode)}</p>
        <div class="grid grid-cols-3 gap-1.5">
          ${['light', 'dark', 'system'].map(m => {
            const label = m === 'light' ? v5.themeLight : m === 'dark' ? v5.themeDark : v5.themeSystem;
            const active = state.settings.theme === m;
            return `<button type="button" data-theme-mode="${m}" class="theme-mode-btn py-1.5 px-2 rounded-lg border text-[11px] font-bold ${active ? 'bg-gold-600 text-white border-gold-600' : 'bg-gray-50 text-gray-700 border-gray-300'}">${escapeHtml(label)}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
        <span class="text-xs font-bold text-gray-800">📶 ${escapeHtml(v5.checkConn)}</span>
        <button type="button" id="btn-check-conn" class="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gold-50 border border-gray-300 text-[11px] font-bold text-gray-800">Check</button>
      </div>

      <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
        <span class="text-xs font-bold text-gray-800">⭐ ${escapeHtml(v5.rateUs)}</span>
        <div class="flex items-center gap-1">
          ${[1, 2, 3, 4, 5].map(s => `<button type="button" data-app-star="${s}" class="app-rate-btn text-lg leading-none ${s <= state.settings.appRating ? 'text-gold-500' : 'text-gray-300'}">★</button>`).join('')}
        </div>
      </div>

      <div class="space-y-1">
        <p class="text-xs font-bold text-gray-800">ℹ️ ${escapeHtml(v5.aboutTitle)}</p>
        <p class="text-[11px] text-gray-600 leading-relaxed">${escapeHtml(v5.aboutBody)}</p>
      </div>
    </section>

    <section class="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm space-y-3 mb-6">
      <h3 class="text-xs font-extrabold text-gold-700 uppercase tracking-wider">${escapeHtml(v5.secSecurity)}</h3>

      <form id="form-change-pass" class="space-y-2 pb-3 border-b border-gray-100">
        <p class="text-xs font-bold text-gray-800">🔑 ${escapeHtml(v5.changePass)}</p>
        <input id="set-curr-pass" type="password" placeholder="${escapeHtml(v5.currPassPh)}" required class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-gray-50" />
        <input id="set-new-pass" type="password" placeholder="${escapeHtml(v5.newPassPh)}" required class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-gray-50" />
        <button type="submit" class="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-bold">${escapeHtml(v5.saveBtn)}</button>
      </form>

      <button type="button" id="btn-logout-acc" class="w-full py-2.5 rounded-xl border border-gray-300 bg-gray-50 hover:bg-gray-100 text-xs font-extrabold text-gray-800">🚪 ${escapeHtml(v5.logoutBtn)}</button>
      <button type="button" id="btn-delete-acc" class="w-full py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-extrabold text-red-700">🗑️ ${escapeHtml(v5.deleteAccount)}</button>
      <div class="flex items-center justify-center gap-4 pt-2 border-t border-gray-100 text-[11px] font-semibold text-gray-500">
        <a href="privacy.html" class="hover:text-[#D4AF37] underline">Privacy Policy</a>
        <span>•</span>
        <a href="delete-account.html" class="hover:text-[#D4AF37] underline">Account Deletion Guide</a>
      </div>
    </section>
  `;
  const langSelEl = document.getElementById('set-lang-select');
  if (langSelEl) langSelEl.value = state.lang;
}

function renderBottomNav() {
  const t = I18N[state.lang];
  const unreadMsgs = currentUser
    ? state.dbMessages.filter(m => m.receiver_id === currentUser.id && !m.is_read).length
    : 0;
  const msgBadge = document.getElementById('msg-badge');
  if (unreadMsgs > 0) {
    msgBadge.textContent = unreadMsgs;
    msgBadge.classList.remove('hidden');
  } else {
    msgBadge.classList.add('hidden');
  }

  const savedBadge = document.getElementById('saved-badge');
  const validSavedCount = state.savedIds.filter(id => findAdById(id)).length;
  if (validSavedCount > 0) {
    savedBadge.textContent = validSavedCount;
    savedBadge.classList.remove('hidden');
  } else {
    savedBadge.classList.add('hidden');
  }

  const ordersBadge = document.getElementById('orders-badge');
  const unreadCount = currentUser ? (getRealActivityFeed().filter(n => n.unread).length + getAdminAlertCount()) : 0;
  if (unreadCount > 0) {
    ordersBadge.textContent = unreadCount;
    ordersBadge.classList.remove('hidden');
  } else {
    ordersBadge.classList.add('hidden');
  }

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const tab = btn.dataset.tab;
    const labelEl = btn.querySelector('.nav-label');
    labelEl.textContent = t.nav[tab];

    if (tab !== 'sell') {
      if (tab === state.activeTab) {
        btn.classList.remove('text-gray-500');
        btn.classList.add('text-gold-700', 'font-bold');
      } else {
        btn.classList.remove('text-gold-700', 'font-bold');
        btn.classList.add('text-gray-500');
      }
    }
  });
}

function renderMessagesView() {
  const t = I18N[state.lang];
  const mv = t.messagesView;
  document.getElementById('messages-heading').textContent = mv.heading;
  document.getElementById('messages-empty-title').textContent = mv.emptyTitle;
  document.getElementById('messages-empty-desc').textContent = mv.emptyDesc;
  document.getElementById('messages-browse-btn').textContent = mv.browseBtn;

  const listEl = document.getElementById('messages-list');
  const emptyEl = document.getElementById('messages-empty');
  const threads = getChatThreadList();

  if (threads.length === 0) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  listEl.innerHTML = threads.map(thread => {
    const ad = findAdById(thread.adId);
    if (!ad) return '';
    const lastMsg = thread.messages[thread.messages.length - 1];
    const previewText = lastMsg.offer_price
      ? `${t.chat.offerPrefix} ${formatPrice(lastMsg.offer_price)} ${t.currency} — ${lastMsg.content || ''}`
      : (lastMsg.content || '');
    const timeAgo = formatTimeAgo(lastMsg.created_at, state.lang);
    const badgeHtml = thread.unreadCount > 0
      ? `<span class="shrink-0 text-[10px] font-extrabold text-white bg-red-600 px-2 py-0.5 rounded-full">${thread.unreadCount}</span>`
      : `<span class="shrink-0 text-[10px] font-bold text-gold-700 bg-gold-50 px-2 py-0.5 rounded-full border border-gold-200">${thread.messages.length}</span>`;

    return `
      <div data-chat-ad="${ad.id}" data-partner-id="${escapeHtml(thread.partnerId)}" data-partner-name="${escapeHtml(thread.partnerName)}" class="msg-thread-card bg-white rounded-xl border ${thread.unreadCount > 0 ? 'border-red-400' : 'border-gray-200'} p-3 shadow-sm hover:border-gold-400 cursor-pointer transition-all">
        <div class="flex items-start justify-between gap-2 mb-1.5">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-10 h-10 rounded-lg overflow-hidden border border-gold-200 shrink-0">${renderAdVisual(ad, 'w-8 h-8')}</div>
            <div class="min-w-0">
              <p class="text-xs font-extrabold text-gray-900 truncate">${escapeHtml(thread.partnerName)}</p>
              <p class="text-[11px] font-semibold text-gold-700 truncate">${escapeHtml(getAdTitle(ad))} • ${formatPrice(ad.price)} ${t.currency}</p>
            </div>
          </div>
          <span class="text-[10px] font-semibold text-gray-400 shrink-0">${escapeHtml(timeAgo)}</span>
        </div>
        <div class="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 flex items-center justify-between gap-2">
          <p class="text-xs text-gray-700 truncate">${escapeHtml(previewText)}</p>
          ${badgeHtml}
        </div>
      </div>
    `;
  }).join('');
}

function renderActiveView() {
  const views = ['view-home', 'view-saved', 'view-sell', 'view-messages', 'view-profile'];
  views.forEach(id => document.getElementById(id).classList.add('hidden'));

  if (state.activeTab === 'home') {
    document.getElementById('view-home').classList.remove('hidden');
  } else if (state.activeTab === 'saved') {
    document.getElementById('view-saved').classList.remove('hidden');
    renderSavedView();
  } else if (state.activeTab === 'sell') {
    document.getElementById('view-sell').classList.remove('hidden');
    renderSellView();
  } else if (state.activeTab === 'messages') {
    document.getElementById('view-messages').classList.remove('hidden');
    renderMessagesView();
  } else if (state.activeTab === 'profile') {
    document.getElementById('view-profile').classList.remove('hidden');
    renderProfileView();
  }
}

function renderStarPicker() {
  document.querySelectorAll('.star-pick').forEach(btn => {
    const star = Number(btn.dataset.star);
    btn.className = star <= state.reviewRating
      ? 'star-pick text-lg leading-none text-gold-500'
      : 'star-pick text-lg leading-none text-gray-300';
  });
}

function renderProductModal() {
  const modal = document.getElementById('product-modal');
  if (!state.selectedAdId) {
    modal.classList.add('hidden');
    return;
  }

  const ad = findAdById(state.selectedAdId);
  if (!ad) {
    modal.classList.add('hidden');
    return;
  }

  const t = I18N[state.lang];
  const m = t.modal;
  const v4 = t.v4;
  modal.classList.remove('hidden');

  document.getElementById('modal-back-label').textContent = m.back;
  document.getElementById('modal-category-pill').textContent = getCategoryName(ad.category, ad.subcategory);
  document.getElementById('modal-save-btn').textContent = isAdSaved(ad.id) ? '❤️' : '🤍';

  const vipBadge = ad.vip
    ? `<span class="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-md bg-gold-600 text-white text-xs font-extrabold shadow-sm">★ ${t.vip}</span>`
    : '';
  const soldOverlay = ad.sold
    ? `<div class="absolute inset-0 z-20 bg-gray-900/50 flex items-center justify-center"><span class="px-4 py-1.5 rounded-xl bg-red-600 text-white text-sm font-extrabold shadow">${t.soldBadge}</span></div>`
    : '';
  state.modalGalleryIndex = 0;
  renderModalGallery(ad, vipBadge, soldOverlay);

  document.getElementById('modal-ad-price').textContent = `${formatPrice(ad.price)} ${t.currency}`;
  const condEl = document.getElementById('modal-ad-condition');
  condEl.textContent = ad.condition === 'new' ? t.condNew : t.condUsed;
  condEl.className = ad.condition === 'new'
    ? 'px-2.5 py-0.5 text-xs font-bold rounded-md border bg-emerald-50 text-emerald-800 border-emerald-200'
    : 'px-2.5 py-0.5 text-xs font-bold rounded-md border bg-gray-100 text-gray-700 border-gray-200';

  document.getElementById('modal-ad-title').textContent = getAdTitle(ad);
  document.getElementById('modal-ad-city').textContent = `📍 ${getCityName(ad.city)}`;
  document.getElementById('modal-ad-posted').textContent = `🕒 ${getAdPosted(ad)}`;

  const verifiedPill = document.getElementById('modal-verified-pill');
  if (ad.verified) {
    verifiedPill.textContent = t.verifiedBadge;
    verifiedPill.classList.remove('hidden');
  } else {
    verifiedPill.classList.add('hidden');
  }

  document.getElementById('modal-desc-heading').textContent = m.descHeading;
  document.getElementById('modal-ad-desc').textContent = getAdDesc(ad) || getAdTitle(ad);

  document.getElementById('modal-seller-heading').textContent = m.sellerHeading;
  document.getElementById('modal-view-profile-cue').textContent = t.sellerProfile.viewCue;
  document.getElementById('modal-seller-avatar').innerHTML = renderAvatarContent(ad.seller.name, ad.seller.avatarDataUrl);
  document.getElementById('modal-seller-name').textContent = ad.seller.name;
  document.getElementById('modal-seller-verified-tick').classList.toggle('hidden', !ad.verified);
  const sinceText = m.memberSince.replace('{year}', ad.seller.since || '2026');
  document.getElementById('modal-seller-meta').textContent = `📍 ${getCityName(ad.city)} • ${sinceText}`;

  const protSec = document.getElementById('protection-section');
  if (ad.verified && !ad.sold) {
    protSec.classList.remove('hidden');
    document.getElementById('label-protection-btn').textContent = v4.protectionBtn;
    document.getElementById('order-form-title').textContent = v4.orderFormTitle;
    renderOrderPaymentUI();
    document.getElementById('order-buyer-name').placeholder = v4.buyerNamePh;
    document.getElementById('order-buyer-phone').placeholder = v4.buyerPhonePh;
    document.getElementById('order-delivery-address').placeholder = v4.deliveryAddrPh;

    const delCitySel = document.getElementById('order-delivery-city');
    const prevDelCity = delCitySel.value || ad.city;
    delCitySel.innerHTML = CITIES.filter(c => c.id !== 'all')
      .map(c => `<option value="${c.id}" ${prevDelCity === c.id ? 'selected' : ''}>📍 ${c[state.lang]}</option>`)
      .join('');

    const totalWithDelivery = Number(ad.price) + 250;
    document.getElementById('order-total-box').innerHTML = `
      <span>${escapeHtml(v4.orderTotalLabel)}</span>
      <span class="text-emerald-700 font-extrabold">${formatPrice(totalWithDelivery)} ${t.currency}</span>
    `;
    document.getElementById('btn-submit-order').textContent = v4.submitOrderBtn;
    document.getElementById('btn-cancel-order').textContent = m.cancel;
  } else {
    protSec.classList.add('hidden');
  }

  const callBtn = document.getElementById('btn-call-seller');
  callBtn.href = `tel:${cleanPhone(ad.seller.phone)}`;
  document.getElementById('label-call-btn').textContent = m.callBtn;
  document.getElementById('label-chat-btn').textContent = m.chatBtn;

  document.getElementById('label-offer-btn').textContent = m.offerBtn;
  document.getElementById('label-offer-price').textContent = m.offerPriceLabel;
  document.getElementById('offer-price-input').placeholder = formatPrice(Math.round(ad.price * 0.9));
  document.getElementById('offer-note-input').placeholder = m.offerNotePlaceholder;
  document.getElementById('btn-submit-offer').textContent = m.offerSubmit;
  document.getElementById('btn-cancel-offer').textContent = m.cancel;

  const dbRevsForAd = state.dbReviews
    .filter(r => String(r.listing_id) === String(ad.id) || (ad.sellerId && r.seller_id === ad.sellerId))
    .map(r => ({
      author: r.reviewer_name || 'Buyer',
      rating: Number(r.rating || 5),
      comment: r.comment || '',
      date: formatTimeAgo(r.created_at, state.lang)
    }));
  const adReviews = dbRevsForAd.length > 0 ? dbRevsForAd : (state.reviews[String(ad.id)] || []);
  document.getElementById('reviews-heading').textContent = v4.reviewsHeading;
  const avgPill = document.getElementById('reviews-avg-pill');
  if (adReviews.length > 0) {
    const avg = (adReviews.reduce((sum, r) => sum + Number(r.rating), 0) / adReviews.length).toFixed(1);
    avgPill.textContent = `★ ${avg} (${adReviews.length})`;
  } else {
    avgPill.textContent = '★ 0.0 (0)';
  }

  const revList = document.getElementById('reviews-list');
  if (adReviews.length === 0) {
    revList.innerHTML = `<p class="text-xs text-gray-500">${escapeHtml(v4.noReviews)}</p>`;
  } else {
    revList.innerHTML = adReviews.map(r => `
      <div class="bg-gray-50 border border-gray-200 rounded-lg p-2.5">
        <div class="flex items-center justify-between gap-2 mb-0.5">
          <span class="text-xs font-extrabold text-gray-800">${escapeHtml(r.author)}</span>
          <span class="text-xs text-gold-500 font-bold">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
        </div>
        <p class="text-[11px] text-gray-700 leading-snug">${escapeHtml(r.comment)}</p>
      </div>
    `).join('');
  }

  document.getElementById('review-rate-label').textContent = v4.rateLabel;
  document.getElementById('review-author-input').placeholder = v4.reviewAuthorPh;
  document.getElementById('review-comment-input').placeholder = v4.reviewCommentPh;
  document.getElementById('btn-submit-review').textContent = v4.reviewSubmitBtn;
  renderStarPicker();

  document.getElementById('safety-title').textContent = m.safetyTitle;
  document.getElementById('safety-list').innerHTML = m.safetyTips.map(tip => `<li>${tip}</li>`).join('');

  document.getElementById('label-report-btn').textContent = m.reportBtn;
  document.getElementById('report-prompt').textContent = m.reportPrompt;
  document.getElementById('report-reason-select').innerHTML = m.reportReasons
    .map((r, idx) => `<option value="${idx}">${r}</option>`)
    .join('');
  document.getElementById('btn-submit-report').textContent = m.reportSubmit;
  document.getElementById('btn-cancel-report').textContent = m.cancel;

  // Map & Location Card (v5.3)
  const ms = t.mapSection;
  const loc = getAdLocation(ad);
  const distKm = haversineKm(state.userCoords.lat, state.userCoords.lng, loc.lat, loc.lng).toFixed(1);
  const regionName = state.lang === 'en' ? 'Tigray' : 'ትግራይ';
  document.getElementById('map-section-heading').textContent = ms.heading;
  const mapUrl = `https://maps.google.com/maps?q=${loc.lat},${loc.lng}&z=15&output=embed`;
  const iframe = document.getElementById('modal-map-iframe');
  if (iframe.dataset.coords !== `${loc.lat},${loc.lng}`) {
    iframe.src = mapUrl;
    iframe.dataset.coords = `${loc.lat},${loc.lng}`;
  }
  document.getElementById('map-full-address').innerHTML = `<span>📍</span><span>${escapeHtml(getCityName(ad.city))}, ${regionName} (${loc.postal})</span>`;
  document.getElementById('map-landmark').innerHTML = `<span>🚩</span><span>${escapeHtml(loc.landmark)}</span>`;
  document.getElementById('map-distance').innerHTML = `<span>↔️</span><span>${escapeHtml(ms.distanceText.replace('{km}', distKm))}</span>`;
  document.getElementById('btn-open-gmaps').href = `https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lng}`;
  document.getElementById('label-open-gmaps').textContent = ms.openGmaps;
  document.getElementById('btn-map-directions').href = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`;
  document.getElementById('label-map-directions').textContent = ms.directions;
  document.getElementById('label-map-copy').textContent = ms.copyCoords;

  // Post Similar Ad Button
  document.getElementById('btn-post-similar').textContent = ms.postSimilar;

  // Similar & Related Listings
  const allOtherAds = getAllAds().filter(a => String(a.id) !== String(ad.id));
  const similarAds = allOtherAds.filter(a => a.category === ad.category).slice(0, 4);
  const similarIds = new Set(similarAds.map(a => String(a.id)));
  let relatedAds = allOtherAds.filter(a => a.city === ad.city && !similarIds.has(String(a.id)));
  if (relatedAds.length < 2) {
    const extra = allOtherAds.filter(a => !similarIds.has(String(a.id)) && !relatedAds.some(r => String(r.id) === String(a.id)));
    relatedAds = [...relatedAds, ...extra];
  }
  relatedAds = relatedAds.slice(0, 4);

  document.getElementById('similar-heading').textContent = ms.similarHeading;
  document.getElementById('similar-section').classList.toggle('hidden', similarAds.length === 0);
  document.getElementById('modal-similar-grid').innerHTML = similarAds.map(buildAdCardHtml).join('');

  document.getElementById('related-heading').textContent = ms.relatedHeading;
  document.getElementById('related-section').classList.toggle('hidden', relatedAds.length === 0);
  document.getElementById('modal-related-grid').innerHTML = relatedAds.map(buildAdCardHtml).join('');
}

function renderSellerModal() {
  const modal = document.getElementById('seller-modal');
  if (!state.selectedSellerKey) {
    modal.classList.add('hidden');
    return;
  }

  const sellerAds = getAllAds().filter(a => getSellerKey(a) === state.selectedSellerKey);
  if (sellerAds.length === 0) {
    modal.classList.add('hidden');
    return;
  }

  const primaryAd = sellerAds[0];
  const seller = primaryAd.seller;
  const t = I18N[state.lang];
  const sp = t.sellerProfile;
  modal.classList.remove('hidden');

  document.getElementById('seller-page-title').textContent = sp.title;
  document.getElementById('label-share-seller').textContent = sp.shareSeller;
  document.getElementById('label-report-seller').textContent = sp.reportSeller;

  document.getElementById('sp-avatar').innerHTML = renderAvatarContent(seller.name, seller.avatarDataUrl);
  document.getElementById('sp-name').textContent = seller.name;
  const handle = seller.username || seller.name.toLowerCase().replace(/\s+/g, '_').slice(0, 14);
  document.getElementById('sp-role-handle').textContent = `${sp.roleSeller} • @${handle}`;

  const bioText = seller.bio && typeof seller.bio === 'object' ? (seller.bio[state.lang] || seller.bio.ti || '') : (seller.bio || '');
  document.getElementById('sp-bio').textContent = bioText;
  document.getElementById('sp-since').textContent = sp.sellingSince.replace('{year}', seller.since || '2026');
  document.getElementById('sp-online').textContent = seller.online !== false ? sp.online : sp.offline;

  // Aggregate ratings across all ads of this seller
  let totalRating = 0;
  let reviewCount = 0;
  sellerAds.forEach(a => {
    const revs = state.reviews[String(a.id)] || [];
    revs.forEach(r => {
      totalRating += Number(r.rating);
      reviewCount += 1;
    });
  });
  const avgRating = reviewCount > 0 ? (totalRating / reviewCount).toFixed(1) : '4.8';
  const displayCount = reviewCount > 0 ? reviewCount : 12;
  document.getElementById('sp-stars').textContent = '★★★★★';
  document.getElementById('sp-rating-text').textContent = `${avgRating} (${displayCount})`;

  const isTrusted = sellerAds.some(a => a.verified);
  document.getElementById('sp-trusted-wrap').classList.toggle('hidden', !isTrusted);
  document.getElementById('sp-trusted-badge').textContent = sp.trusted;

  const followed = isFollowingSeller(state.selectedSellerKey);
  const followerCount = (seller.baseFollowers || 24) + (followed ? 1 : 0);
  const activeSellerAds = sellerAds.filter(a => !a.sold);
  const completedCount = (seller.completedCount || 8) + sellerAds.filter(a => a.sold).length;

  document.getElementById('sp-stat-followers').textContent = followerCount;
  document.getElementById('sp-label-followers').textContent = sp.followers;
  document.getElementById('sp-stat-listings').textContent = activeSellerAds.length;
  document.getElementById('sp-label-listings').textContent = sp.listings;
  document.getElementById('sp-stat-completed').textContent = completedCount;
  document.getElementById('sp-label-completed').textContent = sp.completed;

  const followBtn = document.getElementById('btn-sp-follow');
  if (followed) {
    followBtn.textContent = sp.following;
    followBtn.className = 'py-2.5 px-3 rounded-xl font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 bg-emerald-50 border border-emerald-300 text-emerald-800';
  } else {
    followBtn.textContent = sp.follow;
    followBtn.className = 'py-2.5 px-3 rounded-xl font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 gold-header-gradient text-gray-900';
  }
  document.getElementById('btn-sp-call').href = `tel:${cleanPhone(seller.phone)}`;
  document.getElementById('label-sp-call').textContent = t.modal.callBtn;
  document.getElementById('label-sp-chat').textContent = sp.chatBtn;

  document.getElementById('sp-listings-heading').textContent = sp.activeListings;
  const seeAllBtn = document.getElementById('btn-sp-see-all');
  seeAllBtn.textContent = sp.seeAll;
  seeAllBtn.classList.toggle('hidden', activeSellerAds.length <= 2 || state.sellerSeeAll);

  const visibleAds = state.sellerSeeAll ? activeSellerAds : activeSellerAds.slice(0, 4);
  document.getElementById('sp-ads-grid').innerHTML = visibleAds.map(buildAdCardHtml).join('');
}

function renderChatModal() {
  const chatModal = document.getElementById('chat-modal');
  if (!state.activeChatAdId) {
    chatModal.classList.add('hidden');
    return;
  }

  const ad = findAdById(state.activeChatAdId);
  if (!ad) {
    chatModal.classList.add('hidden');
    return;
  }

  const t = I18N[state.lang];
  const c = t.chat;
  chatModal.classList.remove('hidden');

  document.getElementById('chat-seller-avatar').textContent = ad.seller.name.charAt(0);
  document.getElementById('chat-seller-name').textContent = ad.seller.name;
  document.getElementById('chat-seller-city').textContent = `📍 ${getCityName(ad.city)}`;
  document.getElementById('chat-item-thumb').innerHTML = renderAdVisual(ad, 'w-8 h-8');
  document.getElementById('chat-item-title').textContent = getAdTitle(ad);
  document.getElementById('chat-item-price').textContent = `${formatPrice(ad.price)} ${t.currency}`;

  document.getElementById('chat-text-input').placeholder = c.inputPlaceholder;
  document.getElementById('btn-chat-send').textContent = c.sendBtn;

  const qrBar = document.getElementById('quick-replies-bar');
  qrBar.innerHTML = c.quickReplies.map(qr => `
    <button type="button" class="quick-reply-btn shrink-0 px-2.5 py-1.5 rounded-full bg-gold-50 hover:bg-gold-100 border border-gold-300 text-[11px] font-bold text-gray-800 transition-colors">
      ${escapeHtml(qr)}
    </button>
  `).join('');

  const headerName = state.activeChatPartnerName || ad.seller.name;
  document.getElementById('chat-seller-avatar').innerHTML = renderAvatarContent(headerName, ad.seller && ad.seller.avatarDataUrl);
  document.getElementById('chat-seller-name').textContent = headerName;

  const box = document.getElementById('chat-messages-box');
  const uid = currentUser ? currentUser.id : null;
  const partnerId = state.activeChatPartnerId || ad.sellerId || (ad.seller && ad.seller.id);
  const msgs = uid
    ? state.dbMessages.filter(m =>
        String(m.listing_id) === String(ad.id) &&
        ((m.sender_id === uid && (!partnerId || m.receiver_id === partnerId)) ||
         (m.receiver_id === uid && (!partnerId || m.sender_id === partnerId)))
      )
    : [];

  if (msgs.length === 0) {
    box.innerHTML = `
      <div class="text-center py-10 px-4">
        <div class="w-12 h-12 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-2xl mx-auto mb-2.5">💬</div>
        <p class="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">${escapeHtml(c.emptyPrompt)}</p>
      </div>
    `;
  } else {
    const acceptTxt = state.lang === 'ti' ? 'ተቐበል (Accept)' : state.lang === 'am' ? 'ተቀበል (Accept)' : 'Accept';
    const declineTxt = state.lang === 'ti' ? 'ንጸግ (Decline)' : state.lang === 'am' ? 'አትቀበል (Decline)' : 'Decline';
    const accBadge = state.lang === 'ti' ? '✓ ተቐቢሉ (Accepted)' : state.lang === 'am' ? '✓ ተቀባይነት አግኝቷል' : '✓ Accepted';
    const decBadge = state.lang === 'ti' ? '✕ ተነጺጉ (Declined)' : state.lang === 'am' ? '✕ ውድቅ ተደርጓል' : '✕ Declined';
    const pendBadge = state.lang === 'ti' ? '⏳ ተጸባዪ (Pending)' : state.lang === 'am' ? '⏳ በመጠባበቅ ላይ' : '⏳ Pending';

    box.innerHTML = msgs.map(msg => {
      const isMine = uid && msg.sender_id === uid;
      const isOffer = Number(msg.offer_price) > 0;
      const timeStr = msg.created_at
        ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '';

      let offerHtml = '';
      if (isOffer) {
        const st = msg.offer_status || 'pending';
        const stBadge = st === 'accepted'
          ? `<span class="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-extrabold">${accBadge}</span>`
          : st === 'declined'
            ? `<span class="inline-block mt-1 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-extrabold">${decBadge}</span>`
            : `<span class="inline-block mt-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px] font-bold">${pendBadge}</span>`;

        const actionBtns = (!isMine && uid && msg.receiver_id === uid && st === 'pending')
          ? `<div class="flex gap-1.5 mt-2">
               <button type="button" data-offer-msg-id="${escapeHtml(msg.id)}" data-offer-action="accepted" class="btn-offer-action px-2.5 py-1 rounded-lg bg-[#10b981] hover:bg-[#059669] text-white text-[10px] font-extrabold">${acceptTxt}</button>
               <button type="button" data-offer-msg-id="${escapeHtml(msg.id)}" data-offer-action="declined" class="btn-offer-action px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[10px] font-extrabold">${declineTxt}</button>
             </div>`
          : '';

        offerHtml = `
          <div class="rounded-xl p-2 bg-[#0e131b] border border-[#D4AF37]/50 mb-1">
            <div class="text-[11px] font-extrabold text-[#D4AF37]">🤝 ${escapeHtml(c.offerPrefix)} ${formatPrice(msg.offer_price)} ${t.currency}</div>
            ${msg.content ? `<div class="text-xs text-gray-200 mt-1">${escapeHtml(msg.content)}</div>` : ''}
            ${stBadge}
            ${actionBtns}
          </div>
        `;
      }

      const bodyHtml = isOffer ? offerHtml : `<div>${escapeHtml(msg.content)}</div>`;
      const bubbleCls = isMine
        ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-white rounded-2xl rounded-br-sm'
        : 'bg-[#1c2331] border border-[#263042] text-white rounded-2xl rounded-bl-sm';

      return `
        <div class="flex ${isMine ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[82%] ${bubbleCls} px-3.5 py-2 shadow-sm text-xs leading-relaxed">
            ${bodyHtml}
            <div class="text-[9.5px] text-gray-400 text-right mt-1 font-semibold">${escapeHtml(timeStr)} ${isMine ? (msg.is_read ? '✓✓' : '✓') : ''}</div>
          </div>
        </div>
      `;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }
}

function renderAll() {
  applyTheme();
  renderWelcomeScreen();
  renderLanguageButtons();
  renderHeaderTexts();
  renderCities();
  renderCategories();
  renderAds();
  renderBottomNav();
  renderActiveView();
  renderProductModal();
  renderSellerModal();
  renderChatModal();
  renderSubviewModal();
  renderSettingsModal();
  renderAuthModal();
}

function renderModalGallery(ad, vipBadge = '', soldOverlay = '') {
  const box = document.getElementById('modal-image-box');
  if (!box) return;
  const imgs = Array.isArray(ad.images) && ad.images.length > 0
    ? ad.images
    : (ad.imageDataUrl ? [ad.imageDataUrl] : []);

  if (imgs.length === 0) {
    box.innerHTML = `<div class="h-64 w-full flex items-center justify-center bg-[#0e131b]">${renderAdVisual(ad, 'w-32 h-32')}</div>${vipBadge}${soldOverlay}`;
    return;
  }

  const idx = Math.max(0, Math.min(state.modalGalleryIndex || 0, imgs.length - 1));
  state.modalGalleryIndex = idx;

  const navArrows = imgs.length > 1 ? `
    <button type="button" id="gallery-prev-btn" aria-label="Previous photo" class="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white text-base font-extrabold flex items-center justify-center">‹</button>
    <button type="button" id="gallery-next-btn" aria-label="Next photo" class="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white text-base font-extrabold flex items-center justify-center">›</button>
    <div class="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55">
      ${imgs.map((_, i) => `<button type="button" data-gallery-idx="${i}" class="gallery-dot-btn w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-[#D4AF37] w-4' : 'bg-white/50'}"></button>`).join('')}
    </div>
  ` : '';

  const thumbsStrip = imgs.length > 1 ? `
    <div class="flex items-center gap-2 px-3 py-2 bg-[#151a24] border-t border-[#263042] overflow-x-auto hide-scrollbar">
      ${imgs.map((url, i) => `
        <button type="button" data-gallery-idx="${i}" class="gallery-thumb-btn shrink-0 w-14 h-14 rounded-lg bg-[#0e131b] overflow-hidden border-2 ${i === idx ? 'border-[#D4AF37]' : 'border-[#263042] opacity-70 hover:opacity-100'} transition-all">
          <img src="${url}" alt="Thumb ${i + 1}" class="w-full h-full object-contain" />
        </button>
      `).join('')}
    </div>
  ` : '';

  box.innerHTML = `
    <div id="gallery-swipe-stage" class="relative h-72 w-full bg-[#0e131b] flex items-center justify-center overflow-hidden">
      <img src="${imgs[idx]}" alt="${escapeHtml(getAdTitle(ad))}" class="w-full h-full object-contain" />
      ${vipBadge}
      ${soldOverlay}
      ${navArrows}
    </div>
    ${thumbsStrip}
  `;

  if (imgs.length > 1) {
    const prevBtn = document.getElementById('gallery-prev-btn');
    const nextBtn = document.getElementById('gallery-next-btn');
    if (prevBtn) prevBtn.addEventListener('click', () => {
      state.modalGalleryIndex = (idx - 1 + imgs.length) % imgs.length;
      renderModalGallery(ad, vipBadge, soldOverlay);
    });
    if (nextBtn) nextBtn.addEventListener('click', () => {
      state.modalGalleryIndex = (idx + 1) % imgs.length;
      renderModalGallery(ad, vipBadge, soldOverlay);
    });
    box.querySelectorAll('[data-gallery-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.modalGalleryIndex = Number(btn.dataset.galleryIdx);
        renderModalGallery(ad, vipBadge, soldOverlay);
      });
    });
    const stage = document.getElementById('gallery-swipe-stage');
    if (stage) {
      let startX = 0;
      stage.addEventListener('touchstart', ev => {
        startX = ev.changedTouches[0]?.clientX || 0;
      }, { passive: true });
      stage.addEventListener('touchend', ev => {
        const endX = ev.changedTouches[0]?.clientX || 0;
        const diff = startX - endX;
        if (Math.abs(diff) > 35) {
          state.modalGalleryIndex = diff > 0
            ? (idx + 1) % imgs.length
            : (idx - 1 + imgs.length) % imgs.length;
          renderModalGallery(ad, vipBadge, soldOverlay);
        }
      }, { passive: true });
    }
  }
}

function openAdModal(adId) {
  state.selectedAdId = adId;
  pushAppNavState('product');
  document.getElementById('offer-form').classList.add('hidden');
  document.getElementById('report-panel').classList.add('hidden');
  document.getElementById('protection-order-form').classList.add('hidden');
  document.getElementById('offer-price-input').value = '';
  document.getElementById('offer-note-input').value = '';
  renderProductModal();
}

function closeAdModal() {
  state.selectedAdId = null;
  renderProductModal();
}

function openChatModal(adId, partnerId = null, partnerName = '') {
  if (!requireAuthForChatOrOffer()) return;
  pushAppNavState('chat');
  const ad = findAdById(adId);
  state.activeChatAdId = adId;
  state.activeChatPartnerId = partnerId || (ad && (ad.sellerId || (ad.seller && ad.seller.id))) || null;
  state.activeChatPartnerName = partnerName || (ad && ad.seller && ad.seller.name) || '';
  renderChatModal();
  markThreadAsRead(adId, state.activeChatPartnerId);
  setTimeout(() => {
    document.getElementById('chat-text-input').focus();
  }, 50);
}

function closeChatModal() {
  state.activeChatAdId = null;
  renderChatModal();
}

function openConfirmModal(title, desc, onConfirm) {
  const v5 = I18N[state.lang].v5;
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-desc').textContent = desc;
  document.getElementById('confirm-cancel-btn').textContent = v5.cancelBtn;
  document.getElementById('confirm-ok-btn').textContent = v5.confirmBtn;
  state.pendingConfirmAction = onConfirm;
  document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() {
  state.pendingConfirmAction = null;
  document.getElementById('confirm-modal').classList.add('hidden');
}

// ==============================
// 10. EVENT LISTENERS
// ==============================
document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});

document.getElementById('city-select').addEventListener('change', e => {
  state.selectedCity = e.target.value;
  state.activeTab = 'home';
  renderAll();
});

document.getElementById('sort-select').addEventListener('change', e => {
  state.sortBy = e.target.value;
  renderAds();
});

const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search-btn');

searchInput.addEventListener('input', e => {
  state.searchQuery = e.target.value;
  clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
  if (state.activeTab !== 'home') {
    state.activeTab = 'home';
    renderActiveView();
    renderBottomNav();
  }
  renderAds();
});

clearSearchBtn.addEventListener('click', () => {
  state.searchQuery = '';
  searchInput.value = '';
  clearSearchBtn.classList.add('hidden');
  renderAds();
});

document.getElementById('categories-grid').addEventListener('click', e => {
  const card = e.target.closest('.cat-card');
  if (!card) return;
  const catId = card.dataset.category;
  if (catId === 'trending') {
    state.selectedCategory = state.selectedCategory === 'trending' ? null : 'trending';
    state.selectedSubcategory = null;
    renderHeaderTexts();
    renderCategories();
    renderAds();
    return;
  }
  openSubcategoryListModal(catId);
});

function resetFilters() {
  state.selectedCity = 'all';
  state.selectedCategory = null;
  state.selectedSubcategory = null;
  state.searchQuery = '';
  searchInput.value = '';
  clearSearchBtn.classList.add('hidden');
  renderAll();
}

document.getElementById('reset-category-btn').addEventListener('click', () => {
  state.selectedCategory = null;
  state.selectedSubcategory = null;
  renderHeaderTexts();
  renderCategories();
  renderAds();
});

document.getElementById('empty-reset-btn').addEventListener('click', e => {
  if (e.currentTarget.dataset.emptyAction === 'sell') {
    state.activeTab = 'sell';
    renderBottomNav();
    renderActiveView();
  } else {
    resetFilters();
  }
});

['ads-grid', 'saved-grid'].forEach(gridId => {
  document.getElementById(gridId).addEventListener('click', e => {
    const saveBtn = e.target.closest('.save-card-btn');
    if (saveBtn) {
      e.stopPropagation();
      toggleSaveAd(saveBtn.dataset.saveId);
      return;
    }
    const card = e.target.closest('.ad-card');
    if (!card) return;
    openAdModal(card.dataset.adId);
  });
});

document.getElementById('modal-save-btn').addEventListener('click', () => {
  if (!state.selectedAdId) return;
  toggleSaveAd(state.selectedAdId);
});

document.getElementById('btn-sell-add-photo').addEventListener('click', () => {
  document.getElementById('sell-photo-input').click();
});

document.getElementById('sell-photos-grid').addEventListener('click', e => {
  const rmBtn = e.target.closest('.btn-remove-sell-photo');
  if (!rmBtn) return;
  const idx = Number(rmBtn.dataset.removePhoto);
  state.pendingImages.splice(idx, 1);
  renderSellPhotosUI();
});

document.getElementById('sell-photo-input').addEventListener('change', async e => {
  const files = Array.from(e.target.files || []);
  e.target.value = '';
  if (!files.length) return;
  const remaining = 4 - (state.pendingImages || []).length;
  if (remaining <= 0) {
    showToast(state.lang === 'ti' ? 'ክሳብ 4 ስእሊ ጥራይ እዩ ዝፍቀድ' : state.lang === 'am' ? 'እስከ 4 ፎቶ ብቻ ነው የሚፈቀደው' : 'Maximum 4 photos allowed');
    return;
  }
  const toProcess = files.slice(0, remaining);
  for (const file of toProcess) {
    try {
      const res = await compressImageFile(file);
      state.pendingImages.push(res);
      renderSellPhotosUI();
    } catch (err) {
      showToast(state.lang === 'ti' ? 'ስእሊ ምጽዓን ኣይተኻእለን' : state.lang === 'am' ? 'ፎቶውን ማንበብ አልተቻለም' : 'Could not process photo');
    }
  }
});

document.getElementById('sell-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!checkNotBanned()) return;
  if (!state.user) {
    showToast(I18N[state.lang].auth.loginRequiredToast);
    state.authMode = 'login';
    state.authOpen = true;
    renderAuthModal();
    return;
  }

  const title = document.getElementById('sell-title-input').value.trim();
  const mainCategoryId = document.getElementById('sell-category-select').value;
  const subCategoryId = document.getElementById('sell-subcategory-select')?.value || '';
  const categoryId = subCategoryId ? `${mainCategoryId}::${subCategoryId}` : mainCategoryId;
  const cityId = document.getElementById('sell-city-select').value;
  const price = Number(document.getElementById('sell-price-input').value);
  const condition = document.getElementById('sell-condition-select').value;
  const phone = document.getElementById('sell-phone-input').value.trim();
  const sellerName = document.getElementById('sell-seller-input').value.trim() || state.profile.name;
  const desc = document.getElementById('sell-desc-input').value.trim();
  const landmarkVal = document.getElementById('sell-landmark-input').value.trim();
  const cityMeta = CITIES.find(c => c.id === cityId) || CITIES[1];

  if (!title || !price || price <= 0 || !phone) return;

  const submitBtn = document.getElementById('sell-submit-btn');
  submitBtn.disabled = true;
  showToast(I18N[state.lang].auth.uploadingToast);

  try {
    await ensureUserProfile(state.user, { full_name: sellerName, phone, city: cityId });
    const imageUrls = [];

    const photosToUpload = (state.pendingImages && state.pendingImages.length > 0)
      ? state.pendingImages
      : (state.pendingImageDataUrl ? [{ dataUrl: state.pendingImageDataUrl }] : []);

    for (let i = 0; i < Math.min(4, photosToUpload.length); i++) {
      const blob = dataUrlToBlob(photosToUpload[i].dataUrl);
      const filePath = `items/${state.user.id}_${Date.now()}_${i}.jpg`;
      const { error: upErr } = await supabaseClient.storage
        .from('edaga-images')
        .upload(filePath, blob, { contentType: 'image/jpeg', upsert: true });
      if (!upErr) {
        const { data: pub } = supabaseClient.storage.from('edaga-images').getPublicUrl(filePath);
        if (pub && pub.publicUrl) imageUrls.push(pub.publicUrl);
      }
    }

    let insErr = null;
    if (state.editingAdId) {
      const updatePayload = {
        title,
        description: desc || title,
        price,
        category: categoryId,
        condition,
        city: cityId,
        landmark: landmarkVal || cityMeta.lm[state.lang]
      };
      if (imageUrls.length > 0) {
        updatePayload.image_url = imageUrls[0];
        updatePayload.images = imageUrls;
        updatePayload.image_urls = imageUrls;
      }
      const res = await supabaseClient.from('listings').update(updatePayload).eq('id', state.editingAdId);
      insErr = res.error;
      state.editingAdId = null;
    } else {
      const res = await supabaseClient.from('listings').insert({
        seller_id: state.user.id,
        title,
        description: desc || title,
        price,
        category: categoryId,
        condition,
        city: cityId,
        landmark: landmarkVal || cityMeta.lm[state.lang],
        lat: state.pendingSellCoords ? state.pendingSellCoords.lat : cityMeta.lat,
        lng: state.pendingSellCoords ? state.pendingSellCoords.lng : cityMeta.lng,
        image_url: imageUrls[0] || null,
        images: imageUrls,
        image_urls: imageUrls,
        status: 'active'
      });
      insErr = res.error;
    }

    if (insErr) {
      showToast(insErr.message);
      submitBtn.disabled = false;
      return;
    }

    e.target.reset();
    state.pendingImages = [];
    state.pendingImageDataUrl = null;
    state.pendingSellCoords = null;
    document.getElementById('sell-gps-status').classList.add('hidden');
    renderSellPhotosUI();

    await fetchListings();
    state.activeTab = 'home';
    state.selectedCity = 'all';
    state.selectedCategory = null;
    renderAll();
    showToast(I18N[state.lang].sellView.postedToast);
  } finally {
    submitBtn.disabled = false;
  }
});

document.getElementById('profile-dashboard-grid').addEventListener('click', e => {
  const card = e.target.closest('.profile-dash-card');
  if (!card) return;
  state.activeSubview = card.dataset.subview;
  pushAppNavState('subview-' + state.activeSubview);
  renderSubviewModal();
});

document.getElementById('close-subview-btn').addEventListener('click', () => {
  state.activeSubview = null;
  renderSubviewModal();
});

document.getElementById('subview-content').addEventListener('click', async e => {
  if (e.target.closest('#sub-post-btn')) {
    state.activeSubview = null;
    state.activeTab = 'sell';
    pushAppNavState('sell');
    renderAll();
    return;
  }

  const openEl = e.target.closest('.my-ad-open');
  if (openEl) {
    openAdModal(openEl.dataset.openAd);
    return;
  }

  const editBtn = e.target.closest('.btn-edit-ad');
  if (editBtn) {
    const id = editBtn.dataset.editAd;
    const ad = findAdById(id);
    if (ad) {
      state.editingAdId = ad.id;
      state.activeSubview = null;
      state.activeTab = 'sell';
      pushAppNavState('sell-edit');
      renderAll();
      document.getElementById('sell-title-input').value = getAdTitle(ad);
      document.getElementById('sell-price-input').value = ad.price || '';
      document.getElementById('sell-phone-input').value = ad.seller?.phone || '';
      document.getElementById('sell-seller-input').value = ad.seller?.name || '';
      document.getElementById('sell-desc-input').value = getAdDesc(ad);
      if (ad.category && ad.category !== 'trending') {
        document.getElementById('sell-category-select').value = ad.category;
        renderSellSubcategoryOptions(ad.category, ad.subcategory || '');
      }
      document.getElementById('sell-city-select').value = ad.city || 'mekelle';
      document.getElementById('sell-condition-select').value = ad.condition || 'used';
    }
    return;
  }

  const soldBtn = e.target.closest('.btn-toggle-sold');
  if (soldBtn) {
    const id = soldBtn.dataset.toggleSold;
    const ad = findAdById(id);
    if (ad) {
      const nextSold = !ad.sold;
      ad.sold = nextSold;
      ad.status = nextSold ? 'sold' : 'active';
      if (supabaseClient) {
        try {
          await supabaseClient.from('listings').update({ status: ad.status }).eq('id', id);
        } catch (err) {}
      }
      renderSubviewModal();
      renderProfileView();
      renderAds();
      showToast(nextSold ? I18N[state.lang].profileView.soldToast : I18N[state.lang].profileView.availableToast);
    }
    return;
  }

  const delBtn = e.target.closest('.btn-delete-ad');
  if (delBtn) {
    const id = delBtn.dataset.deleteAd;
    if (supabaseClient) {
      try {
        await supabaseClient.from('listings').delete().eq('id', id);
      } catch (err) {}
    }
    SAMPLE_ADS = SAMPLE_ADS.filter(a => String(a.id) !== String(id));
    state.userAds = state.userAds.filter(a => String(a.id) !== String(id));
    state.savedIds = state.savedIds.filter(x => String(x) !== String(id));
    safeSaveJson(STORAGE_KEYS.SAVED_IDS, state.savedIds);
    renderSubviewModal();
    renderProfileView();
    renderAds();
    renderBottomNav();
    showToast(I18N[state.lang].profileView.deletedToast);
    return;
  }

  const copyRefBtn = e.target.closest('#btn-copy-referral');
  if (copyRefBtn) {
    copyTextFallback(copyRefBtn.dataset.refLink || window.location.href);
    showToast(I18N[state.lang].v5.copiedToast);
    return;
  }

  const shareRefBtn = e.target.closest('#btn-share-referral');
  if (shareRefBtn) {
    const link = shareRefBtn.dataset.refLink || window.location.href;
    if (navigator.share) {
      navigator.share({ title: 'Mchot Market', url: link }).catch(() => {});
    } else {
      copyTextFallback(link);
      showToast(I18N[state.lang].v5.copiedToast);
    }
    return;
  }

  const notifChatEl = e.target.closest('.notif-open-chat');
  if (notifChatEl) {
    state.activeSubview = null;
    openChatModal(notifChatEl.dataset.notifAd, notifChatEl.dataset.notifPartner || null, notifChatEl.dataset.notifName || '');
    return;
  }

  if (e.target.closest('#btn-mark-notifs-read')) {
    const feed = getRealActivityFeed();
    feed.forEach(item => {
      if (!state.readActivityIds.includes(item.id)) state.readActivityIds.push(item.id);
    });
    if (supabaseClient && currentUser) {
      try {
        await supabaseClient.from('messages').update({ is_read: true }).eq('receiver_id', currentUser.id).eq('is_read', false);
        await supabaseClient.from('notifications').update({ is_read: true }).eq('user_id', currentUser.id).eq('is_read', false);
        state.dbNotifications.forEach(n => { n.is_read = true; });
        state.dbMessages.forEach(m => { if (m.receiver_id === currentUser.id) m.is_read = true; });
      } catch (err) {}
    }
    renderSubviewModal();
    renderProfileView();
    renderBottomNav();
    return;
  }

  if (e.target.closest('#btn-daily-checkin')) {
    if (!currentUser || !supabaseClient) return;
    const lastMs = state.rewards.lastCheckin ? Date.parse(state.rewards.lastCheckin) : 0;
    if (Number.isNaN(lastMs) || !lastMs || (Date.now() - lastMs >= 86400000)) {
      const nextPts = Number(state.rewards.points || 0) + 10;
      const nowIso = new Date().toISOString();
      state.rewards.points = nextPts;
      state.rewards.lastCheckin = nowIso;
      try {
        await supabaseClient.from('profiles').update({ points: nextPts, last_checkin_at: nowIso }).eq('id', currentUser.id);
      } catch (err) {}
      renderSubviewModal();
      renderProfileView();
      showToast('+10 pts! ✓');
    }
    return;
  }

  const vipBoostBtn = e.target.closest('.btn-vip-boost');
  if (vipBoostBtn) {
    if (!currentUser || !supabaseClient || state.rewards.points < 100) return;
    const adId = vipBoostBtn.dataset.vipBoostAd;
    const nextPts = state.rewards.points - 100;
    try {
      await supabaseClient.from('listings').update({ is_vip: true }).eq('id', adId);
      await supabaseClient.from('profiles').update({ points: nextPts }).eq('id', currentUser.id);
      state.rewards.points = nextPts;
      const targetAd = findAdById(adId);
      if (targetAd) targetAd.vip = true;
      renderSubviewModal();
      renderProfileView();
      renderAds();
      showToast('★ VIP Boost Activated! (-100 pts)');
    } catch (err) {}
    return;
  }

  const advBtn = e.target.closest('.btn-advance-order');
  if (advBtn) {
    const orderId = advBtn.dataset.advanceOrder;
    const order = state.orders.find(o => String(o.id) === String(orderId));
    if (order && order.step < 2) {
      order.step += 1;
      safeSaveJson(STORAGE_KEYS.ORDERS, state.orders);
      renderSubviewModal();
    }
  }
});

document.getElementById('btn-open-settings').addEventListener('click', () => {
  state.settingsOpen = true;
  renderSettingsModal();
  renderAuthModal();
});

document.getElementById('close-settings-btn').addEventListener('click', () => {
  state.settingsOpen = false;
  renderSettingsModal();
  renderAuthModal();
});

document.getElementById('settings-content').addEventListener('submit', e => {
  e.preventDefault();
  const v5 = I18N[state.lang].v5;
  if (e.target.id === 'form-personal-info') {
    state.profile.name = document.getElementById('set-name-input').value.trim() || state.profile.name;
    state.profile.city = document.getElementById('set-city-select').value;
    state.profile.bio = document.getElementById('set-bio-input').value.trim();
    safeSaveJson(STORAGE_KEYS.PROFILE, state.profile);
    if (currentUser?.id) {
      supabaseClient.from('profiles').update({ full_name: state.profile.name, city: state.profile.city, bio: state.profile.bio }).eq('id', currentUser.id).then(() => fetchListings());
    }
    renderProfileView();
    showToast(v5.savedSettingsToast);
  } else if (e.target.id === 'form-phone-info') {
    state.profile.phone = document.getElementById('set-phone-input').value.trim() || state.profile.phone;
    safeSaveJson(STORAGE_KEYS.PROFILE, state.profile);
    if (currentUser?.id) {
      supabaseClient.from('profiles').update({ phone: state.profile.phone }).eq('id', currentUser.id).then(() => fetchListings());
    }
    renderProfileView();
    showToast(v5.savedSettingsToast);
  } else if (e.target.id === 'form-email-info') {
    state.profile.email = document.getElementById('set-email-input').value.trim() || state.profile.email;
    safeSaveJson(STORAGE_KEYS.PROFILE, state.profile);
    showToast(v5.savedSettingsToast);
  } else if (e.target.id === 'form-change-pass') {
    e.target.reset();
    showToast(v5.passChangedToast);
  }
});

document.getElementById('settings-content').addEventListener('change', e => {
  if (e.target.id === 'set-lang-select') {
    setLanguage(e.target.value);
  }
});

document.getElementById('settings-content').addEventListener('click', e => {
  const v5 = I18N[state.lang].v5;

  const toggleBtn = e.target.closest('.setting-toggle-btn');
  if (toggleBtn) {
    const key = toggleBtn.dataset.settingToggle;
    state.settings[key] = !state.settings[key];
    safeSaveJson(STORAGE_KEYS.SETTINGS, state.settings);
    renderSettingsModal();
  renderAuthModal();
    return;
  }

  const themeBtn = e.target.closest('.theme-mode-btn');
  if (themeBtn) {
    state.settings.theme = themeBtn.dataset.themeMode;
    safeSaveJson(STORAGE_KEYS.SETTINGS, state.settings);
    applyTheme();
  renderWelcomeScreen();
    renderSettingsModal();
  renderAuthModal();
    return;
  }

  if (e.target.closest('#btn-check-conn')) {
    showToast(navigator.onLine ? v5.connOnline : v5.connOffline);
    return;
  }

  const rateBtn = e.target.closest('.app-rate-btn');
  if (rateBtn) {
    const star = Number(rateBtn.dataset.appStar);
    state.settings.appRating = star;
    safeSaveJson(STORAGE_KEYS.SETTINGS, state.settings);
    renderSettingsModal();
  renderAuthModal();
    showToast(v5.rateThanks.replace('{n}', star));
    return;
  }

  if (e.target.closest('#btn-logout-acc')) {
    openConfirmModal(v5.logoutConfirmTitle, v5.logoutConfirmDesc, async () => {
      try {
        await supabaseClient.auth.signOut();
      } catch (err) {}
      try {
        [STORAGE_KEYS.PROFILE, STORAGE_KEYS.USER_ADS, STORAGE_KEYS.CHATS, STORAGE_KEYS.ORDERS, STORAGE_KEYS.SAVED_IDS].forEach(k => localStorage.removeItem(k));
      } catch (err) {}
      currentUser = null;
      state.user = null;
      state.adminMode = false;
      state.profile = { ...DEFAULT_PROFILE };
      state.userAds = [];
      state.chats = {};
      state.orders = [];
      state.savedIds = [];
      state.settingsOpen = false;
      state.activeTab = 'home';
      state.authOpen = false;
      renderAll();
      showToast(v5.loggedOutToast);
    });
    return;
  }

  if (e.target.closest('#btn-delete-acc')) {
    openConfirmModal(v5.deleteConfirmTitle, v5.deleteConfirmDesc, async () => {
      if (state.user && supabaseClient) {
        try {
          await supabaseClient.from('listings').delete().eq('seller_id', state.user.id);
        } catch (err) {}
        try {
          await supabaseClient.from('profiles').delete().eq('id', state.user.id);
        } catch (err) {}
        try {
          await supabaseClient.auth.signOut();
        } catch (err) {}
      }
      try {
        Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
      } catch (err) {}
      currentUser = null;
      state.user = null;
      state.adminMode = false;
      state.chats = {};
      state.userAds = [];
      state.savedIds = [];
      state.adOverrides = {};
      state.orders = [];
      state.reviews = { ...DEFAULT_REVIEWS };
      state.profile = { ...DEFAULT_PROFILE };
      state.settings = { ...DEFAULT_SETTINGS, lang: state.lang };
      state.rewards = { points: 50, lastCheckin: '' };
      state.notifications = [...DEFAULT_NOTIFICATIONS];
      state.settingsOpen = false;
      state.activeSubview = null;
      state.authOpen = false;
      state.activeTab = 'home';
      await fetchListings();
      renderAll();
      showToast(v5.deletedAccToast);
    });
  }
});

document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirmModal);
document.getElementById('confirm-ok-btn').addEventListener('click', () => {
  const fn = state.pendingConfirmAction;
  closeConfirmModal();
  if (typeof fn === 'function') fn();
});

document.getElementById('btn-toggle-admin').addEventListener('click', () => {
  state.adminMode = !state.adminMode;
  renderProfileView();
});

document.getElementById('admin-ads-list').addEventListener('click', async e => {
  if (!state.user || state.user.email !== ADMIN_EMAIL) return;

  const verBtn = e.target.closest('.btn-admin-verified');
  if (verBtn) {
    const id = verBtn.dataset.adminVerified;
    const ad = findAdById(id);
    if (!ad || !ad.seller || !ad.seller.id) return;
    await supabaseClient.from('profiles').update({ is_verified: !ad.verified }).eq('id', ad.seller.id);
    await fetchListings();
    renderProfileView();
    return;
  }

  const vipBtn = e.target.closest('.btn-admin-vip');
  if (vipBtn) {
    const id = vipBtn.dataset.adminVip;
    const ad = findAdById(id);
    if (!ad) return;
    await supabaseClient.from('listings').update({ is_vip: !ad.vip }).eq('id', ad.id);
    await fetchListings();
    renderProfileView();
    return;
  }

  const soldBtn = e.target.closest('.btn-admin-sold');
  if (soldBtn) {
    const id = soldBtn.dataset.adminSold;
    const ad = findAdById(id);
    if (!ad) return;
    const nextStatus = ad.sold ? 'active' : 'sold';
    await supabaseClient.from('listings').update({ status: nextStatus }).eq('id', ad.id);
    await fetchListings();
    renderProfileView();
    return;
  }

  const delBtn = e.target.closest('.btn-admin-delete-ad');
  if (delBtn) {
    const id = delBtn.dataset.adminDeleteAd;
    const ad = findAdById(id);
    if (!ad) return;
    const reason = window.prompt('Optional removal reason to notify the seller:', '') || '';
    await supabaseClient.from('listings').delete().eq('id', ad.id);
    if (ad.sellerId) {
      await sendUserNotification(
        ad.sellerId,
        'Listing Removed by Admin',
        `${getAdTitle(ad)}${reason ? ' — Reason: ' + reason : ''}`,
        'admin'
      );
    }
    await fetchListings();
    renderProfileView();
    showToast('Listing deleted ✓');
  }
});

document.getElementById('btn-toggle-order').addEventListener('click', () => {
  const orderForm = document.getElementById('protection-order-form');
  orderForm.classList.toggle('hidden');
  if (!orderForm.classList.contains('hidden')) {
    document.getElementById('offer-form').classList.add('hidden');
  }
});

document.getElementById('btn-cancel-order').addEventListener('click', () => {
  document.getElementById('protection-order-form').classList.add('hidden');
});

document.getElementById('order-payment-methods').addEventListener('click', e => {
  const card = e.target.closest('.pay-method-card');
  if (!card) return;
  state.selectedPaymentMethod = card.dataset.payMethod || 'telebirr';
  renderOrderPaymentUI();
});

function copyEscrowNumber(numStr) {
  const p = I18N[state.lang]?.pay || I18N.en.pay;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(numStr).then(() => showToast(p.copiedToast)).catch(() => showToast(numStr));
  } else {
    showToast(numStr);
  }
}

document.getElementById('btn-copy-telebirr').addEventListener('click', () => copyEscrowNumber('0915522876'));
document.getElementById('btn-copy-cbe').addEventListener('click', () => copyEscrowNumber('1000197141507'));

document.getElementById('btn-order-receipt-upload').addEventListener('click', () => {
  const inp = document.getElementById('receiptFileInput');
  if (inp) inp.click();
});

document.getElementById('receiptFileInput').addEventListener('change', async e => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const st = document.getElementById('order-receipt-status');
  const wrap = document.getElementById('order-receipt-preview-wrap');
  const prev = document.getElementById('order-receipt-preview');
  const procMsg = state.lang === 'ti' ? 'ደረሰኝ ይዳሎ ኣሎ...' : state.lang === 'am' ? 'ደረሰኝ በማስተካከል ላይ...' : 'Processing receipt...';
  if (st) {
    st.textContent = procMsg;
    st.classList.remove('hidden');
  }
  showToast(procMsg);
  try {
    const dataUrl = await compressImageToDataUrl(file);
    state.pendingReceiptDataUrl = dataUrl;
    if (prev) prev.src = dataUrl;
    if (wrap) wrap.classList.remove('hidden');
    if (st) {
      st.textContent = state.lang === 'ti'
        ? 'ደረሰኝ ኣትዩ ኣሎ ✓'
        : state.lang === 'am'
          ? 'ደረሰኝ ገብቷል ✓'
          : 'Uploaded ✓';
      st.classList.remove('hidden');
    }
  } catch (err) {
    state.pendingReceiptDataUrl = null;
    if (wrap) wrap.classList.add('hidden');
    if (st) st.classList.add('hidden');
    showToast(state.lang === 'ti' ? 'ስእሊ ደረሰኝ ኣይተነበበን' : state.lang === 'am' ? 'የደረሰኝ ፎቶ ማንበብ አልተቻለም' : 'Could not process receipt photo');
  }
});

document.getElementById('btn-remove-receipt').addEventListener('click', () => {
  state.pendingReceiptDataUrl = null;
  const wrap = document.getElementById('order-receipt-preview-wrap');
  const prev = document.getElementById('order-receipt-preview');
  const st = document.getElementById('order-receipt-status');
  if (prev) prev.src = '';
  if (wrap) wrap.classList.add('hidden');
  if (st) { st.textContent = ''; st.classList.add('hidden'); }
});

document.getElementById('order-receipt-preview').addEventListener('click', () => {
  if (state.pendingReceiptDataUrl) openReceiptLightbox(state.pendingReceiptDataUrl);
});

document.getElementById('btn-close-receipt-lightbox').addEventListener('click', closeReceiptLightbox);

document.getElementById('btn-close-digital-receipt').addEventListener('click', closeDigitalReceiptModal);
document.getElementById('btn-done-digital-receipt').addEventListener('click', closeDigitalReceiptModal);
document.getElementById('btn-print-digital-receipt').addEventListener('click', () => {
  window.print();
});

document.addEventListener('click', e => {
  const drBtn = e.target.closest('.btn-open-digital-receipt');
  if (!drBtn) return;
  const oid = drBtn.dataset.openDigitalReceipt;
  const found = (state.dbOrders || []).find(o => String(o.id) === String(oid))
    || (state.orders || []).find(o => String(o.id) === String(oid));
  if (found) openDigitalReceiptModal(found);
});

document.getElementById('btn-receipt-zoom').addEventListener('click', () => {
  const img = document.getElementById('receipt-lightbox-img');
  if (!img) return;
  _receiptZoomed = !_receiptZoomed;
  img.style.transform = _receiptZoomed ? 'scale(2)' : 'scale(1)';
});

document.addEventListener('click', e => {
  const viewBtn = e.target.closest('.btn-view-receipt');
  if (viewBtn && viewBtn.dataset.viewReceipt) {
    openReceiptLightbox(viewBtn.dataset.viewReceipt);
  }
});

document.getElementById('admin-tabs-bar').addEventListener('click', e => {
  const btn = e.target.closest('.admin-pill-tab');
  if (!btn) return;
  state.adminTab = btn.dataset.adminTab || 'dashboard';
  renderProfileView();
});

document.getElementById('btn-admin-refresh-all').addEventListener('click', async () => {
  await fetchListings();
  await fetchAllAdminData();
  showToast('Admin data refreshed ✓');
});

document.getElementById('admin-order-filters').addEventListener('click', e => {
  const btn = e.target.closest('.btn-admin-ord-filter');
  if (!btn) return;
  state.adminOrderFilter = btn.dataset.ordFilter || 'all';
  renderAdminOrdersList();
});

document.getElementById('admin-ads-search').addEventListener('input', e => {
  state.adminAdsSearch = e.target.value;
  renderAdminAdsModeration();
});

document.getElementById('admin-users-search').addEventListener('input', e => {
  state.adminUsersSearch = e.target.value;
  renderAdminUsersList();
});

document.getElementById('admin-orders-list').addEventListener('click', async e => {
  if (!supabaseClient || !currentUser || currentUser.email !== ADMIN_EMAIL) return;

  const chatBuyerBtn = e.target.closest('.btn-admin-chat-buyer');
  if (chatBuyerBtn) {
    openChatModal(chatBuyerBtn.dataset.chatAd, chatBuyerBtn.dataset.partnerId, chatBuyerBtn.dataset.partnerName);
    return;
  }

  const spBtn = e.target.closest('.btn-admin-seller-paid');
  if (spBtn) {
    const orderId = spBtn.dataset.orderId;
    const nextPaid = spBtn.dataset.sellerPaid !== '1';
    try {
      const { error } = await supabaseClient.from('orders').update({ seller_paid: nextPaid }).eq('id', orderId);
      if (!error) {
        const target = state.adminOrders.find(o => String(o.id) === String(orderId));
        if (target) {
          target.seller_paid = nextPaid;
          if (nextPaid && target.seller_id) {
            await sendUserNotification(target.seller_id, 'Escrow Payout Released', `Payment released for order ${(target.listing && target.listing.title) || ''}`, 'order');
          }
        }
        renderAdminOrdersList();
        showToast(nextPaid ? 'Seller marked paid ✓' : 'Seller payout unmarked');
      }
    } catch (err) {}
    return;
  }

  const btn = e.target.closest('.btn-admin-order-status');
  if (!btn) return;
  const orderId = btn.dataset.orderId;
  const nextStatus = btn.dataset.orderStatus;
  try {
    const { error } = await supabaseClient
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', orderId);
    if (!error) {
      const target = state.adminOrders.find(o => String(o.id) === String(orderId));
      if (target) {
        target.status = nextStatus;
        const itemTitle = (target.listing && target.listing.title) || 'Protected Order';
        if (target.buyer_id) {
          await sendUserNotification(target.buyer_id, 'Order Status Updated', `${itemTitle} → ${nextStatus.toUpperCase()}`, 'order');
        }
        if (target.seller_id) {
          await sendUserNotification(target.seller_id, 'Order Status Updated', `${itemTitle} → ${nextStatus.toUpperCase()}`, 'order');
        }
      }
      renderAdminOrdersList();
      renderAdminDashboard();
      renderBottomNav();
      await loadUserDashboardData();
      if (state.activeTab === 'profile') renderProfileView();
      if (state.activeSubview === 'orders') renderSubviewModal();
      showToast((I18N[state.lang]?.pay || I18N.en.pay).orderStatusUpdatedToast);
    }
  } catch (err) {}
});

document.getElementById('admin-users-list').addEventListener('click', async e => {
  if (!supabaseClient || !currentUser || currentUser.email !== ADMIN_EMAIL) return;

  const verBtn = e.target.closest('.btn-admin-user-verify');
  if (verBtn) {
    const uid = verBtn.dataset.userId;
    const nextVer = verBtn.dataset.curVer !== '1';
    await supabaseClient.from('profiles').update({ is_verified: nextVer, is_verified_seller: nextVer }).eq('id', uid);
    await fetchAllAdminData();
    await fetchListings();
    showToast(nextVer ? 'Verified Seller enabled ✓' : 'Verified Seller removed');
    return;
  }

  const ptsBtn = e.target.closest('.btn-admin-user-points');
  if (ptsBtn) {
    const uid = ptsBtn.dataset.userId;
    const curPts = Number(ptsBtn.dataset.curPts || 0);
    const input = window.prompt('Enter new points balance:', String(curPts + 50));
    if (input === null) return;
    const nextPts = Math.max(0, Number(input));
    if (Number.isNaN(nextPts)) return;
    await supabaseClient.from('profiles').update({ points: nextPts }).eq('id', uid);
    await fetchAllAdminData();
    showToast(`Points updated to ${nextPts} ✓`);
    return;
  }

  const banBtn = e.target.closest('.btn-admin-user-ban');
  if (banBtn) {
    const uid = banBtn.dataset.userId;
    const nextBan = banBtn.dataset.curBan !== '1';
    await supabaseClient.from('profiles').update({ is_banned: nextBan }).eq('id', uid);
    await fetchAllAdminData();
    showToast(nextBan ? 'User banned 🚫' : 'User unbanned ✓');
  }
});

document.getElementById('admin-reports-list').addEventListener('click', async e => {
  if (!supabaseClient || !currentUser || currentUser.email !== ADMIN_EMAIL) return;

  const replyBtn = e.target.closest('.btn-admin-reply-report');
  if (replyBtn) {
    const repId = replyBtn.dataset.reportId;
    const reporterId = replyBtn.dataset.reporterId;
    const replyText = window.prompt('Write your reply to the user:');
    if (!replyText || !replyText.trim()) return;
    await supabaseClient.from('admin_reports').update({ admin_reply: replyText.trim() }).eq('id', repId);
    if (reporterId) {
      await sendUserNotification(reporterId, 'Admin Reply', replyText.trim(), 'admin');
    }
    await fetchAllAdminData();
    showToast('Reply sent ✓');
    return;
  }

  const resBtn = e.target.closest('.btn-admin-resolve-report');
  if (resBtn) {
    const repId = resBtn.dataset.reportId;
    await supabaseClient.from('admin_reports').update({ status: 'resolved' }).eq('id', repId);
    await fetchAllAdminData();
    showToast('Marked as resolved ✓');
  }
});

document.getElementById('btn-publish-broadcast').addEventListener('click', async () => {
  if (!supabaseClient || !currentUser || currentUser.email !== ADMIN_EMAIL) return;
  const msg = (document.getElementById('admin-broadcast-input')?.value || '').trim();
  if (!msg) return;
  await supabaseClient.from('app_announcements').update({ is_active: false }).eq('is_active', true);
  await supabaseClient.from('app_announcements').insert({ message: msg, is_active: true });
  await fetchActiveAnnouncement();
  showToast('Announcement published 📢');
});

document.getElementById('btn-clear-broadcast').addEventListener('click', async () => {
  if (!supabaseClient || !currentUser || currentUser.email !== ADMIN_EMAIL) return;
  await supabaseClient.from('app_announcements').update({ is_active: false }).eq('is_active', true);
  const inp = document.getElementById('admin-broadcast-input');
  if (inp) inp.value = '';
  state.activeAnnouncement = null;
  renderGlobalAnnouncement();
  showToast('Announcement cleared');
});

document.getElementById('btn-dismiss-announcement').addEventListener('click', () => {
  document.getElementById('global-announcement-banner').classList.add('hidden');
});

// Support / Contact Admin Modal listeners
document.getElementById('btn-open-support-modal').addEventListener('click', () => {
  const al = getAdminLabels();
  document.getElementById('support-modal-title').textContent = al.supportTitle;
  document.getElementById('support-modal-desc').textContent = al.supportDesc;
  document.getElementById('support-phone-input').placeholder = al.supportPhonePh;
  document.getElementById('support-phone-input').value = state.profile?.phone || '';
  document.getElementById('support-message-input').placeholder = al.supportMsgPh;
  document.getElementById('btn-submit-support').textContent = al.supportSend;
  document.getElementById('btn-cancel-support').textContent = I18N[state.lang].modal.cancel;
  document.getElementById('support-modal').classList.remove('hidden');
  pushAppNavState('support-modal');
});

['btn-close-support-modal', 'btn-cancel-support'].forEach(id => {
  document.getElementById(id).addEventListener('click', () => {
    document.getElementById('support-modal').classList.add('hidden');
  });
});

document.getElementById('support-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = document.getElementById('support-message-input').value.trim();
  const phone = document.getElementById('support-phone-input').value.trim();
  if (!msg) return;
  if (supabaseClient) {
    try {
      await supabaseClient.from('admin_reports').insert({
        type: 'support',
        reporter_id: currentUser ? currentUser.id : null,
        reporter_name: state.profile?.name || currentUser?.email?.split('@')[0] || 'Guest',
        reporter_phone: phone || state.profile?.phone || '',
        reason: 'Support / Dispute',
        message: msg,
        status: 'open'
      });
    } catch (err) {}
  }
  e.target.reset();
  document.getElementById('support-modal').classList.add('hidden');
  showToast(I18N[state.lang].modal.reportSentToast);
});

document.getElementById('protection-order-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!checkNotBanned()) return;
  const ad = findAdById(state.selectedAdId);
  if (!ad) return;

  const buyerName = document.getElementById('order-buyer-name').value.trim();
  const buyerPhone = document.getElementById('order-buyer-phone').value.trim();
  const city = document.getElementById('order-delivery-city').value;
  const address = document.getElementById('order-delivery-address').value.trim();
  const payMethod = state.selectedPaymentMethod || 'telebirr';
  const isEscrow = payMethod === 'telebirr' || payMethod === 'cbe';
  const txRef = (document.getElementById('order-tx-ref')?.value || '').trim();
  if (!buyerName || !buyerPhone || !address) return;
  if (isEscrow && !txRef && !state.pendingReceiptDataUrl) {
    showToast((I18N[state.lang]?.pay || I18N.en.pay).txRefRequiredToast);
    return;
  }

  const submitBtn = document.getElementById('btn-submit-order');
  if (submitBtn) submitBtn.disabled = true;

  let receiptUrl = null;
  if (state.pendingReceiptDataUrl && supabaseClient) {
    const upMsg = state.lang === 'ti' ? 'ደረሰኝ ናብ ሰርቨር ይጽዓን ኣሎ...' : state.lang === 'am' ? 'ደረሰኝ በመጫን ላይ...' : 'Uploading receipt photo...';
    showToast(upMsg);
    try {
      const blob = dataUrlToBlob(state.pendingReceiptDataUrl);
      const randStr = Math.random().toString(36).slice(2, 8);
      const filePath = `order_${Date.now()}_${randStr}.jpg`;
      const { error: upErr } = await supabaseClient.storage
        .from('receipts')
        .upload(filePath, blob, { contentType: 'image/jpeg', upsert: true });
      if (!upErr) {
        const { data: pub } = supabaseClient.storage.from('receipts').getPublicUrl(filePath);
        if (pub && pub.publicUrl) receiptUrl = pub.publicUrl;
      }
    } catch (err) {}
    if (!receiptUrl) receiptUrl = state.pendingReceiptDataUrl;
  }

  const itemTitle = getAdTitle(ad);
  const itemPrice = Number(ad.price || 0);
  const deliveryFee = 250;
  const totalBirr = itemPrice + deliveryFee;
  const sellerId = ad.sellerId || (ad.seller && ad.seller.id) || null;
  const sellerName = (ad.seller && ad.seller.name) || 'Mchot Seller';
  const sellerPhone = (ad.seller && ad.seller.phone) || '';

  const orderInsertPayload = {
    listing_id: ad.id,
    item_title: itemTitle,
    seller_id: sellerId,
    seller_name: sellerName,
    seller_phone: sellerPhone,
    buyer_id: state.user ? state.user.id : null,
    buyer_name: buyerName,
    buyer_phone: buyerPhone,
    delivery_city: city,
    delivery_address: address,
    amount: itemPrice,
    delivery_fee: deliveryFee,
    total_amount: totalBirr,
    payment_method: payMethod,
    transaction_ref: txRef || null,
    receipt_url: receiptUrl,
    status: 'pending'
  };

  let savedDbOrder = null;
  if (supabaseClient) {
    try {
      const { data: insertedRow, error: insErr } = await supabaseClient
        .from('orders')
        .insert(orderInsertPayload)
        .select()
        .single();
      if (!insErr && insertedRow) {
        savedDbOrder = insertedRow;
        state.dbOrders.unshift(insertedRow);
      }
    } catch (err) {}
  }

  if (submitBtn) submitBtn.disabled = false;
  state.pendingReceiptDataUrl = null;
  const prevWrap = document.getElementById('order-receipt-preview-wrap');
  const prevImg = document.getElementById('order-receipt-preview');
  if (prevImg) prevImg.src = '';
  if (prevWrap) prevWrap.classList.add('hidden');
  const stEl = document.getElementById('order-receipt-status');
  if (stEl) { stEl.textContent = ''; stEl.classList.add('hidden'); }

  const newOrder = savedDbOrder || {
    ...orderInsertPayload,
    id: 'ORD-' + Date.now(),
    adId: ad.id,
    adTitle: itemTitle,
    total: totalBirr,
    paymentMethod: payMethod,
    txRef,
    receiptUrl,
    buyerName,
    buyerPhone,
    city,
    address,
    step: 0,
    created_at: new Date().toISOString()
  };

  state.orders.unshift(newOrder);
  safeSaveJson(STORAGE_KEYS.ORDERS, state.orders);

  state.notifications.unshift({
    id: 'n_' + Date.now(),
    icon: '🚚',
    ti: `ሓዲሽ ውሕስናዊ ትእዛዝ፦ ${getAdTitle(ad)}`,
    am: `አዲስ የዋስትና ትዕዛዝ፦ ${getAdTitle(ad)}`,
    en: `New protected order: ${getAdTitle(ad)}`,
    unread: true,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  safeSaveJson(STORAGE_KEYS.NOTIFS, state.notifications);

  e.target.reset();
  document.getElementById('protection-order-form').classList.add('hidden');
  renderBottomNav();
  if (state.activeTab === 'profile') renderProfileView();
  showToast(I18N[state.lang].v4.orderPlacedToast);
  openDigitalReceiptModal(newOrder);
});

document.getElementById('star-rating-picker').addEventListener('click', e => {
  const btn = e.target.closest('.star-pick');
  if (!btn) return;
  state.reviewRating = Number(btn.dataset.star);
  renderStarPicker();
});

document.getElementById('review-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!state.selectedAdId) return;
  const ad = findAdById(state.selectedAdId);
  if (!ad) return;
  const author = document.getElementById('review-author-input').value.trim();
  const comment = document.getElementById('review-comment-input').value.trim();
  if (!author || !comment) return;

  if (supabaseClient && currentUser) {
    try {
      const { data, error } = await supabaseClient
        .from('reviews')
        .insert({
          seller_id: ad.sellerId || (ad.seller && ad.seller.id) || currentUser.id,
          reviewer_id: currentUser.id,
          reviewer_name: author,
          listing_id: ad.id,
          rating: state.reviewRating,
          comment
        })
        .select()
        .single();
      if (!error && data) {
        state.dbReviews.unshift(data);
      }
    } catch (err) {}
  }

  const key = String(state.selectedAdId);
  if (!state.reviews[key]) state.reviews[key] = [];
  state.reviews[key].unshift({
    author,
    rating: state.reviewRating,
    comment,
    date: new Date().toISOString().slice(0, 10)
  });
  safeSaveJson(STORAGE_KEYS.REVIEWS, state.reviews);

  e.target.reset();
  state.reviewRating = 5;
  renderProductModal();
  showToast(I18N[state.lang].v4.reviewAddedToast);
});

document.getElementById('messages-list').addEventListener('click', e => {
  const card = e.target.closest('.msg-thread-card');
  if (!card) return;
  openChatModal(card.dataset.chatAd, card.dataset.partnerId || null, card.dataset.partnerName || '');
});

document.getElementById('chat-messages-box').addEventListener('click', async e => {
  const btn = e.target.closest('.btn-offer-action');
  if (!btn || !supabaseClient || !currentUser) return;
  const msgId = btn.dataset.offerMsgId;
  const nextStatus = btn.dataset.offerAction;
  try {
    const { error } = await supabaseClient
      .from('messages')
      .update({ offer_status: nextStatus })
      .eq('id', msgId);
    if (!error) {
      const target = state.dbMessages.find(m => String(m.id) === String(msgId));
      if (target) target.offer_status = nextStatus;
      renderChatModal();
      if (state.activeTab === 'messages') renderMessagesView();
      showToast(nextStatus === 'accepted' ? 'Offer Accepted ✓' : 'Offer Declined');
    }
  } catch (err) {}
});

document.getElementById('close-modal-btn').addEventListener('click', closeAdModal);

// Direct tel: link handles phone dialer natively without blocking toast

document.getElementById('btn-open-chat').addEventListener('click', () => {
  if (!state.selectedAdId) return;
  openChatModal(state.selectedAdId);
});

document.getElementById('close-chat-btn').addEventListener('click', closeChatModal);

document.getElementById('quick-replies-bar').addEventListener('click', async e => {
  const btn = e.target.closest('.quick-reply-btn');
  if (!btn || !state.activeChatAdId) return;
  const text = btn.textContent.trim();
  if (!text) return;
  const ok = await addChatMessage(state.activeChatAdId, text);
  if (ok) {
    renderChatModal();
    renderBottomNav();
    if (state.activeTab === 'messages') renderMessagesView();
  }
});

document.getElementById('chat-send-form').addEventListener('submit', async e => {
  e.preventDefault();
  const input = document.getElementById('chat-text-input');
  const text = input.value.trim();
  if (!text || !state.activeChatAdId) return;
  const ok = await addChatMessage(state.activeChatAdId, text);
  if (ok) {
    input.value = '';
    renderChatModal();
    renderBottomNav();
    if (state.activeTab === 'messages') renderMessagesView();
  }
});

document.getElementById('btn-toggle-offer').addEventListener('click', () => {
  if (!requireAuthForChatOrOffer()) return;
  const form = document.getElementById('offer-form');
  form.classList.toggle('hidden');
  if (!form.classList.contains('hidden')) {
    document.getElementById('protection-order-form').classList.add('hidden');
    document.getElementById('offer-price-input').focus();
  }
});

document.getElementById('btn-cancel-offer').addEventListener('click', () => {
  document.getElementById('offer-form').classList.add('hidden');
});

document.getElementById('offer-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!requireAuthForChatOrOffer()) return;
  const priceVal = Number(document.getElementById('offer-price-input').value);
  const noteVal = document.getElementById('offer-note-input').value.trim();
  if (!priceVal || priceVal <= 0 || !state.selectedAdId) return;

  const t = I18N[state.lang];
  const ok = await addChatMessage(state.selectedAdId, noteVal || '', {
    isOffer: true,
    offerPrice: priceVal,
    note: noteVal
  });
  if (!ok) return;

  document.getElementById('offer-form').classList.add('hidden');
  document.getElementById('offer-price-input').value = '';
  document.getElementById('offer-note-input').value = '';
  renderBottomNav();
  if (state.activeTab === 'messages') renderMessagesView();
  showToast(t.modal.offerSentToast);
});

document.getElementById('btn-toggle-report').addEventListener('click', () => {
  document.getElementById('report-panel').classList.toggle('hidden');
});

document.getElementById('btn-cancel-report').addEventListener('click', () => {
  document.getElementById('report-panel').classList.add('hidden');
});

document.getElementById('btn-submit-report').addEventListener('click', async () => {
  const sel = document.getElementById('report-reason-select');
  const noteEl = document.getElementById('report-note-input');
  const reasonText = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : 'Report';
  const noteText = (noteEl && noteEl.value.trim()) || '';
  if (supabaseClient && state.selectedAdId) {
    try {
      await supabaseClient.from('admin_reports').insert({
        type: 'report',
        reporter_id: currentUser ? currentUser.id : null,
        reporter_name: state.profile?.name || currentUser?.email?.split('@')[0] || 'Guest',
        reporter_phone: state.profile?.phone || '',
        listing_id: state.selectedAdId,
        reason: reasonText,
        message: noteText || reasonText,
        status: 'open'
      });
    } catch (err) {}
  }
  if (noteEl) noteEl.value = '';
  document.getElementById('report-panel').classList.add('hidden');
  showToast(I18N[state.lang].modal.reportSentToast);
});

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.dataset.tab;
    if ((targetTab === 'sell' || targetTab === 'profile') && !currentUser) {
      state.activeTab = targetTab;
      state.authMode = 'login';
      state.authOpen = true;
      renderBottomNav();
      renderActiveView();
      renderAuthModal();
      return;
    }
    state.activeTab = targetTab;
    renderBottomNav();
    renderActiveView();
  });
});

['messages-browse-btn', 'saved-browse-btn'].forEach(btnId => {
  document.getElementById(btnId).addEventListener('click', () => {
    state.activeTab = 'home';
    renderBottomNav();
    renderActiveView();
  });
});

// Seller Profile Modal Events (v5.2)
document.getElementById('btn-open-seller-profile').addEventListener('click', () => {
  const ad = findAdById(state.selectedAdId);
  if (!ad) return;
  state.selectedSellerKey = getSellerKey(ad);
  state.sellerSeeAll = false;
  pushAppNavState('seller');
  document.getElementById('seller-menu-dropdown').classList.add('hidden');
  renderSellerModal();
});

document.getElementById('close-seller-btn').addEventListener('click', () => {
  state.selectedSellerKey = null;
  document.getElementById('seller-menu-dropdown').classList.add('hidden');
  renderSellerModal();
});

document.getElementById('btn-seller-menu').addEventListener('click', e => {
  e.stopPropagation();
  document.getElementById('seller-menu-dropdown').classList.toggle('hidden');
});

document.getElementById('btn-share-seller').addEventListener('click', () => {
  document.getElementById('seller-menu-dropdown').classList.add('hidden');
  copyTextFallback('https://tigrayedaga.et/seller/' + (state.selectedSellerKey || 'shop'));
  showToast(I18N[state.lang].sellerProfile.sharedToast);
});

document.getElementById('btn-report-seller').addEventListener('click', () => {
  document.getElementById('seller-menu-dropdown').classList.add('hidden');
  showToast(I18N[state.lang].sellerProfile.reportedToast);
});

document.getElementById('btn-sp-follow').addEventListener('click', () => {
  if (!state.selectedSellerKey) return;
  toggleFollowSeller(state.selectedSellerKey);
});

document.getElementById('btn-sp-chat').addEventListener('click', () => {
  if (!state.selectedSellerKey) return;
  const sellerAds = getAllAds().filter(a => getSellerKey(a) === state.selectedSellerKey);
  if (sellerAds.length > 0) {
    openChatModal(sellerAds[0].id);
  }
});

document.getElementById('btn-sp-see-all').addEventListener('click', () => {
  state.sellerSeeAll = true;
  renderSellerModal();
});

document.getElementById('sp-ads-grid').addEventListener('click', e => {
  const saveBtn = e.target.closest('.save-card-btn');
  if (saveBtn) {
    e.stopPropagation();
    toggleSaveAd(saveBtn.dataset.saveId);
    renderSellerModal();
    return;
  }
  const card = e.target.closest('.ad-card');
  if (!card) return;
  state.selectedSellerKey = null;
  renderSellerModal();
  openAdModal(card.dataset.adId);
});

// v5.3 Geolocation on load (non-blocking)
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    pos => {
      state.userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (state.selectedAdId) renderProductModal();
    },
    () => {}
  );
}

// Sell Form: Use My Location button
document.getElementById('btn-sell-use-location').addEventListener('click', () => {
  const cityId = document.getElementById('sell-city-select').value;
  const cityMeta = CITIES.find(c => c.id === cityId) || CITIES[1];
  const statusEl = document.getElementById('sell-gps-status');
  const setCaptured = (lat, lng) => {
    state.pendingSellCoords = { lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) };
    statusEl.textContent = I18N[state.lang].mapSection.locCaptured
      .replace('{lat}', state.pendingSellCoords.lat)
      .replace('{lng}', state.pendingSellCoords.lng);
    statusEl.classList.remove('hidden');
  };
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => setCaptured(pos.coords.latitude, pos.coords.longitude),
      () => setCaptured(cityMeta.lat, cityMeta.lng)
    );
  } else {
    setCaptured(cityMeta.lat, cityMeta.lng);
  }
});

// Map: Copy Coordinates
document.getElementById('btn-map-copy').addEventListener('click', () => {
  const ad = findAdById(state.selectedAdId);
  if (!ad) return;
  const loc = getAdLocation(ad);
  copyTextFallback(`${loc.lat}, ${loc.lng}`);
  showToast(I18N[state.lang].mapSection.copiedToast);
});

// Post Similar Ad Button (pre-fills Category & City in Sell Form)
document.getElementById('btn-post-similar').addEventListener('click', () => {
  const ad = findAdById(state.selectedAdId);
  if (!ad) return;
  closeAdModal();
  state.activeTab = 'sell';
  renderBottomNav();
  renderActiveView();
  if (ad.category && ad.category !== 'trending') {
    document.getElementById('sell-category-select').value = ad.category;
    renderSellSubcategoryOptions(ad.category, ad.subcategory || '');
  }
  if (ad.city && ad.city !== 'all') {
    document.getElementById('sell-city-select').value = ad.city;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Similar & Related Listings Clicks (scroll modal to top & open clicked ad)
['modal-similar-grid', 'modal-related-grid'].forEach(gridId => {
  document.getElementById(gridId).addEventListener('click', e => {
    const saveBtn = e.target.closest('.save-card-btn');
    if (saveBtn) {
      e.stopPropagation();
      toggleSaveAd(saveBtn.dataset.saveId);
      return;
    }
    const card = e.target.closest('.ad-card');
    if (!card) return;
    openAdModal(card.dataset.adId);
    document.getElementById('product-modal-body').scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// v5.4 Profile Photo Upload (300x300px Canvas JPEG 0.7 -> localStorage)
document.getElementById('btn-profile-avatar-upload').addEventListener('click', () => {
  document.getElementById('profile-photo-input').click();
});

document.getElementById('profile-photo-input').addEventListener('change', async e => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (!currentUser || !supabaseClient) {
    showToast(I18N[state.lang].auth.loginRequiredToast);
    state.authMode = 'login';
    state.authOpen = true;
    renderAuthModal();
    return;
  }
  const savingMsg = state.lang === 'ti' ? 'ፎቶ ፕሮፋይል ይዕቀብ ኣሎ...' : state.lang === 'am' ? 'የፕሮፋይል ፎቶ በመጫን ላይ...' : 'Saving profile photo...';
  showToast(savingMsg);
  try {
    const dataUrl = await compressAvatarSquare300(file);
    let finalAvatarUrl = dataUrl;
    try {
      const blob = dataUrlToBlob(dataUrl);
      const filePath = `avatars/${currentUser.id}_${Date.now()}.jpg`;
      const { error: upErr } = await supabaseClient.storage
        .from('edaga-images')
        .upload(filePath, blob, { contentType: 'image/jpeg', upsert: true });
      if (!upErr) {
        const { data: pub } = supabaseClient.storage.from('edaga-images').getPublicUrl(filePath);
        if (pub && pub.publicUrl) finalAvatarUrl = pub.publicUrl;
      }
    } catch (storageErr) {
      finalAvatarUrl = dataUrl;
    }

    const { error: dbErr } = await supabaseClient
      .from('profiles')
      .upsert({
        id: currentUser.id,
        full_name: state.profile?.name || currentUser.email?.split('@')[0] || 'User',
        avatar_url: finalAvatarUrl
      }, { onConflict: 'id' });

    if (dbErr) {
      showToast(dbErr.message || 'Could not save profile photo');
      return;
    }

    state.profile.avatarDataUrl = finalAvatarUrl;
    safeSaveJson(STORAGE_KEYS.PROFILE, state.profile);
    await fetchListings();
    await loadUserDashboardData();
    renderProfileView();
    renderSettingsModal();
    if (state.selectedSellerKey) renderSellerModal();
    if (state.selectedAdId) renderProductModal();
    showToast(I18N[state.lang].v5.photoSavedToast);
  } catch (err) {
    const errMsg = state.lang === 'ti' ? 'ፎቶ ፕሮፋይል ምዕቃብ ኣይተኻእለን' : state.lang === 'am' ? 'የፕሮፋይል ፎቶ ማስቀመጥ አልተቻለም' : 'Failed to save profile photo';
    showToast(errMsg);
  }
});

document.getElementById('settings-content').addEventListener('click', e => {
  if (e.target.closest('#btn-settings-avatar-upload') || e.target.closest('#btn-settings-change-photo')) {
    document.getElementById('profile-photo-input').click();
    return;
  }
  if (e.target.closest('#btn-settings-remove-photo')) {
    state.profile.avatarDataUrl = null;
    state.userAds = state.userAds.map(a => ({
      ...a,
      seller: { ...(a.seller || {}), avatarDataUrl: null }
    }));
    safeSaveJson(STORAGE_KEYS.PROFILE, state.profile);
    safeSaveJson(STORAGE_KEYS.USER_ADS, state.userAds);
    renderProfileView();
    renderSettingsModal();
  renderAuthModal();
    showToast(I18N[state.lang].v5.photoRemovedToast);
  }
});


// Shareable Deep Link (?item=listing.id)
document.getElementById('modal-share-btn').addEventListener('click', async () => {
  const ad = findAdById(state.selectedAdId);
  if (!ad) return;
  const shareUrl = `${SHARE_BASE_URL}?item=${encodeURIComponent(ad.id)}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: getAdTitle(ad), url: shareUrl });
      return;
    } catch (err) {}
  }
  copyTextFallback(shareUrl);
  showToast(I18N[state.lang].auth.shareCopiedToast);
});


// Welcome Screen & Login Options Listeners
document.querySelectorAll('.wlc-lang-btn').forEach(btn => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});

document.getElementById('btn-wlc-login').addEventListener('click', () => {
  state.authMode = 'login';
  state.authStep = 'options';
  state.authOpen = true;
  renderAll();
});

document.getElementById('btn-wlc-signup').addEventListener('click', () => {
  state.authMode = 'signup';
  state.authStep = 'email';
  state.authOpen = true;
  renderAll();
});

document.getElementById('btn-wlc-guest').addEventListener('click', () => {
  state.guestMode = true;
  try { sessionStorage.setItem('edaga_guest', '1'); } catch (e) {}
  state.activeTab = 'home';
  renderAll();
});

document.getElementById('btn-email-option').addEventListener('click', () => {
  state.authStep = 'email';
  renderAuthModal();
});

document.getElementById('btn-auth-back').addEventListener('click', () => {
  state.authStep = 'options';
  renderAuthModal();
});

document.getElementById('btn-switch-to-signup').addEventListener('click', () => {
  document.getElementById('auth-feedback-msg').classList.add('hidden');
  if (state.authMode === 'signup') {
    state.authMode = 'login';
    state.authStep = 'options';
  } else {
    state.authMode = 'signup';
    state.authStep = 'email';
  }
  renderAuthModal();
});

const authLangCycleBtn = document.getElementById('btn-auth-lang-cycle');
if (authLangCycleBtn) {
  authLangCycleBtn.addEventListener('click', () => {
    const order = ['ti', 'am', 'en'];
    const next = order[(order.indexOf(state.lang) + 1) % order.length];
    setLanguage(next);
  });
}

document.getElementById('btn-google-signin').addEventListener('click', loginWithGoogle);

// Auth Modal Listeners
document.getElementById('btn-open-login').addEventListener('click', () => {
  state.authMode = 'login';
  state.authStep = 'options';
  state.authOpen = true;
  document.getElementById('auth-feedback-msg').classList.add('hidden');
  renderAuthModal();
});

document.getElementById('btn-open-signup').addEventListener('click', () => {
  state.authMode = 'signup';
  state.authOpen = true;
  document.getElementById('auth-feedback-msg').classList.add('hidden');
  renderAuthModal();
});

document.getElementById('close-auth-btn').addEventListener('click', () => {
  if (state.authMode === 'login' && state.authStep === 'email') {
    state.authStep = 'options';
    document.getElementById('auth-feedback-msg').classList.add('hidden');
    renderAuthModal();
    return;
  }
  state.authOpen = false;
  renderAll();
});

document.getElementById('tab-auth-login').addEventListener('click', () => {
  state.authMode = 'login';
  state.authStep = 'options';
  document.getElementById('auth-feedback-msg').classList.add('hidden');
  renderAuthModal();
});

document.getElementById('tab-auth-signup').addEventListener('click', () => {
  state.authMode = 'signup';
  document.getElementById('auth-feedback-msg').classList.add('hidden');
  renderAuthModal();
});

document.getElementById('auth-form').addEventListener('submit', async e => {
  e.preventDefault();
  const a = I18N[state.lang].auth;
  const email = document.getElementById('auth-email-input').value.trim();
  const password = document.getElementById('auth-password-input').value;
  const fbEl = document.getElementById('auth-feedback-msg');
  fbEl.classList.add('hidden');

  if (state.authMode === 'signup') {
    const fullName = document.getElementById('auth-fullname-input').value.trim();
    const phone = document.getElementById('auth-phone-input').value.trim();
    const city = document.getElementById('auth-city-select').value || 'mekelle';

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone, city } }
    });

    if (error) {
      fbEl.textContent = error.message;
      fbEl.className = 'text-[11px] font-bold px-2.5 py-2 rounded-lg bg-red-50 text-red-700 border border-red-200';
      fbEl.classList.remove('hidden');
      return;
    }

    if (data.user && data.session) {
      await ensureUserProfile(data.user, { full_name: fullName, phone, city });
      currentUser = data.user;
    state.user = currentUser;
      await loadUserProfile(data.user);
      state.authOpen = false;
      renderAll();
      showToast(a.loginSuccessToast);
    } else {
      fbEl.textContent = a.confirmEmailMsg;
      fbEl.className = 'text-[11px] font-bold px-2.5 py-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200';
      fbEl.classList.remove('hidden');
    }
  } else {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      fbEl.textContent = error.message;
      fbEl.className = 'text-[11px] font-bold px-2.5 py-2 rounded-lg bg-red-50 text-red-700 border border-red-200';
      fbEl.classList.remove('hidden');
      return;
    }
    currentUser = data.user;
    state.user = currentUser;
    await loadUserProfile(data.user);
    await fetchListings();
    state.authOpen = false;
    renderAll();
    showToast(a.loginSuccessToast);
  }
});

// Startup: Check Auth Session, Load Live Listings, and Handle ?item= Deep Link
async function bootApp() {
  renderAll();
  try {
    if (supabaseClient && supabaseClient.auth) {
      const { data: { session } } = await supabaseClient.auth.getSession();
      currentUser = session ? session.user : null;
      state.user = currentUser;
      state.adminMode = !!(currentUser && currentUser.email === ADMIN_EMAIL);
      if (state.user) {
        state.authOpen = false;
        await loadUserProfile(state.user);
        await fetchUserMessages();
        startMessagesSync();
      }
    }
  } catch (e) {}

  await fetchActiveAnnouncement();
  await fetchListings();
  await loadUserDashboardData();
  renderAll();

  const itemParam = new URLSearchParams(window.location.search).get('item');
  if (itemParam) {
    let targetAd = findAdById(itemParam);
    if (!targetAd) {
      try {
        const { data } = await supabaseClient
          .from('listings')
          .select('*, seller:profiles(*)')
          .eq('id', itemParam)
          .maybeSingle();
        if (data) {
          const mapped = mapDbListingToAd(data);
          SAMPLE_ADS.unshift(mapped);
          targetAd = mapped;
        }
      } catch (e) {}
    }
    if (targetAd) openAdModal(targetAd.id);
  }

  if (supabaseClient && supabaseClient.auth) supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session ? session.user : null;
    state.user = currentUser;
    state.adminMode = !!(currentUser && currentUser.email === ADMIN_EMAIL);
    if (state.user) {
      state.authOpen = false;
      await loadUserProfile(state.user);
      await fetchUserMessages();
      startMessagesSync();
    } else {
      state.profile = { ...DEFAULT_PROFILE };
    }
    await fetchListings();
    await loadUserDashboardData();
    renderAll();
  });
}

bootApp();

setInterval(() => {
  renderAds();
  if (state.selectedAdId) {
    const ad = findAdById(state.selectedAdId);
    const postedEl = document.getElementById('modal-ad-posted');
    if (ad && postedEl) postedEl.textContent = `🕒 ${getAdPosted(ad)}`;
  }
}, 60000);

// END OF FILE
