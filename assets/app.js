(()=>{
'use strict';
const D = window.EXTAY_DONGDAEMUN_DATA;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const devicePages = ['climate', 'tv', 'lounge'];
for (const id of devicePages) {
  const page = document.createElement('section');
  page.className = 'screen guide-detail-screen device-detail';
  page.dataset.screen = id;
  $('main').append(page);
}
const tours = window.extayTours;
const screens = new Map($$('.screen[data-screen]').map(screen => [screen.dataset.screen, screen]));
const langCode = { ko:'KR', en:'EN', ja:'JP', zh:'CN', 'zh-TW':'TW' };
const languageKey = 'extay-dongdaemun-lang';
const knownLanguage = value => Object.hasOwn(langCode, value) ? value : null;

function browserLanguage(locale) {
  const tag = (locale || '').toLowerCase().replaceAll('_', '-');
  const base = tag.split('-')[0];
  if (base === 'zh') {
    if (tag.includes('-hans')) return 'zh';
    return /-(hant|tw|hk|mo)(-|$)/.test(tag) ? 'zh-TW' : 'zh';
  }
  return knownLanguage(base) || 'en';
}

function savedLanguage() {
  try {
    const saved = knownLanguage(localStorage.getItem(languageKey));
    if (saved) return saved;
  } catch {
    // Private browsing may block storage.
  }
  return browserLanguage(navigator.languages?.[0] || navigator.language);
}

function screenFromLocation() {
  const name = new URL(location.href).searchParams.get('guide');
  return screens.has(name) ? name : 'home';
}

function languageFromLocation(state) {
  const value = new URL(location.href).searchParams.get('lang');
  return knownLanguage(value) || knownLanguage(state?.language) || savedLanguage();
}

let lang = languageFromLocation();
let restaurantCategory = 'all', restaurantQuery = '', galleryCategory = 'all';
let lightboxItems = [], lightboxIndex = 0, lightboxSwipeStartX = null, lightboxScale = 1;
let lightboxOffsetX = 0, lightboxOffsetY = 0, lightboxBaseWidth = 0, lightboxBaseHeight = 0;
let lightboxGesture = null, lightboxGestureMoved = false;
const lightboxPointers = new Map();
const t = value => value && typeof value === 'object' && !Array.isArray(value) && 'ko' in value ? (value[lang] || value.ko) : value;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
function retireLegacySiteCache(){if('serviceWorker'in navigator)navigator.serviceWorker.getRegistrations().then(registrations=>Promise.all(registrations.map(registration=>registration.unregister()))).catch(()=>{});if('caches'in window)caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('extay-dongdaemun-')).map(key=>caches.delete(key)))).catch(()=>{});}
retireLegacySiteCache();
let revealObserver=null,motionMutationObserver=null,pageTransitionTimer=0,parallaxTick=false,heroAutoTimer=0,heroSlideIndex=0,heroAutoComplete=false,heroSwipeStartX=null;
const heroAutoDelay=2400;
const heroSlideCount = $$('.hero-slide-bar').length;
const motionSelector='.hotel-section,.stay-story,.previous-gallery-preview,.concierge-hub,.quick-tile,.essential-item,.getting-card,.airport-access-card,.nearby-card,.stay-info-link,.checkin-hero,.checkin-text-section,.checkin-accordion,.checkin-guide-card,.rules-screen,.transport-hero,.transport-card,.station-walk-step,.wifi-hero,.wifi-card,.guidebook-hero,.gallery-head,.gallery-magazine-card,.restaurants-hero,.tours-hero,.restaurants-controls,.restaurant-host-pick,.restaurant-summary,.restaurant-card,.tour-card,.guide-detail-hero,.device,.contact-card';
const mediaSelector='.previous-gallery-mosaic button,.station-walk-step .image-zoom,.figure .image-zoom,.device-guide-visual,.gallery-magazine-card';
const carouselSelector='.device-guide-carousel';
const staggerGroups=['.quick-access-grid','.essentials-grid','.previous-gallery-mosaic','.nearby-list','.stay-info-links','.checkin-stack','.transport-stack','.wifi-stack','.restaurants-list','.device-card-stack','.guidebook-index','.station-walk-guide','.menu-panel'];
const copy={
ko:{ask:'무엇을 도와드릴까요?',greeting:'필요한 정보를 바로 찾아드릴게요.',placeholder:'체크인, 교통, Wi-Fi를 물어보세요.',quickTitle:'자주 찾는 안내',quick:['찾아오는 길', '체크인', '짐 보관', 'Wi-Fi', '체크아웃', '공항 교통편'],naverMap:'네이버 지도',googleMap:'Google Maps',essTitle:'숙소 정보 한눈에 보기',essSub:'도착 전 꼭 필요한 정보만 모았습니다.',links:['사진으로 길 찾기','숙소 주소 지도 바로 보기'],gallery:'객실 둘러보기',all:'전체보기 →',location:'위치와 교통',airport:'공항에서 익스테이 동대문까지',nearby:'주변 맛집',nearbyAll:'주변 맛집 전체 보기',often:'투숙 중 자주 찾는 정보',use:'객실 · 시설 이용 안내',laundry:'세탁 안내',trash:'쓰레기 분리배출 안내',tabs:['홈','와이파이','사용법','세탁','쓰레기'],hello:'안녕하세요. 체크인, 교통, Wi-Fi, 기기 사용법을 물어보세요.',note:'비밀번호와 출입 코드는 예약 플랫폼 메시지에서 확인해 주세요.',question:'질문을 입력하세요'},
en:{ask:'How can we help?',greeting:'Find the information you need right away.',placeholder:'Ask about check-in, transport or Wi-Fi.',quickTitle:'Quick guides',quick:['Directions', 'Check-in', 'Luggage', 'Wi-Fi', 'Check-out', 'Airport'],naverMap:'Naver Maps',googleMap:'Google Maps',essTitle:'Stay information at a glance',essSub:'Everything you need before arrival.',links:['See the entrance photos','Open the address on a map'],gallery:'Room Gallery',all:'View all →',location:'Location & Transport',airport:'From the airport to Extay Dongdaemun',nearby:'Nearby Restaurants',nearbyAll:'View nearby restaurants',often:'Frequently needed during your stay',use:'Rooms & facilities',laundry:'Laundry guide',trash:'Waste & recycling guide',tabs:['Home','Wi-Fi','Guide','Laundry','Waste'],hello:'Hello. Ask about check-in, transport, Wi-Fi, or appliances.',note:'Check passwords and access codes in your booking-platform message.',question:'Type a question'},
ja:{ask:'何をお手伝いしましょうか？',greeting:'必要な情報をすぐに見つけます。',placeholder:'チェックイン・交通・Wi-Fiについて聞く',quickTitle:'よく使うガイド',quick:['アクセス', 'チェックイン', '荷物預かり', 'Wi-Fi', 'チェックアウト', '空港交通'],naverMap:'Naver Maps',googleMap:'Google Maps',essTitle:'宿泊情報をひと目で',essSub:'到着前に必要な情報をまとめました。',links:['写真で道順を見る','住所を地図で見る'],gallery:'客室を見る',all:'すべて見る →',location:'場所と交通',airport:'空港からExtay Dongdaemunまで',nearby:'周辺グルメ',nearbyAll:'周辺グルメを見る',often:'滞在中によく使う情報',use:'客室・設備案内',laundry:'洗濯案内',trash:'ごみ分別案内',tabs:['ホーム','Wi-Fi','設備','洗濯','ごみ'],hello:'チェックイン、交通、Wi-Fi、設備についてお尋ねください。',note:'パスワードと入館コードは予約メッセージでご確認ください。',question:'質問を入力'},
zh:{ask:'需要什么帮助？',greeting:'立即为您找到所需信息。',placeholder:'询问入住、交通或 Wi-Fi。',quickTitle:'常用指南',quick:['交通路线', '入住', '行李寄存', 'Wi-Fi', '退房', '机场交通'],naverMap:'Naver Maps',googleMap:'Google Maps',essTitle:'住宿信息一览',essSub:'汇总抵达前必需的信息。',links:['查看入口照片','在地图中查看地址'],gallery:'客房浏览',all:'查看全部 →',location:'位置与交通',airport:'从机场前往Extay Dongdaemun',nearby:'周边美食',nearbyAll:'查看周边美食',often:'住宿期间常用信息',use:'客房与设施指南',laundry:'洗衣指南',trash:'垃圾分类指南',tabs:['首页','Wi-Fi','设备','洗衣','垃圾'],hello:'可询问入住、交通、Wi-Fi或设备使用。',note:'密码和门禁码请查看预订平台消息。',question:'输入问题'}, "zh-TW":{ask:"需要什麼幫助？",greeting:"立即為您找到所需資訊。",placeholder:"詢問入住、交通或 Wi-Fi。",quickTitle:'常用指南',quick:['交通路線', '入住', '行李寄放', 'Wi-Fi', '退房', '機場交通'],naverMap:"Naver Maps",googleMap:"Google Maps",essTitle:"住宿資訊一覽",essSub:"彙總抵達前必需的資訊。",links:["查看入口照片","在地圖中檢視地址"],gallery:"客房瀏覽",all:"檢視全部 →",location:"位置與交通",airport:"從機場前往Extay Dongdaemun",nearby:"周邊美食",nearbyAll:"查看周邊美食",often:"住宿期間常用資訊",use:"客房與設施指南",laundry:"洗衣指南",trash:"垃圾分類指南",tabs:["首頁","Wi-Fi","裝置","洗衣","垃圾"],hello:"可詢問入住、交通、Wi-Fi或裝置使用。",note:"密碼和門禁碼請檢視預訂平台訊息。",question:"輸入問題"}
};
// Keep the same destinations in the drawer, stay index and home guide.
const menuEntries = [
  ['home', 'home'], ['gallery', 'gallery'], ['airport-transfers', 'transport'],
  ['transport', 'transport'], ['checkin', 'checkin'], ['wifi', 'wifi'],
  ['appliances', 'appliances'], ['laundry', 'laundry'], ['rules', 'rules'],
  ['restaurants', 'nearby'], ['tours', 'tours']
];
const navPaths={home:'<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',gallery:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="m3 16 6-6 5 5 3-3 4 4"/><circle cx="16" cy="8" r="1"/>',guide:'<path d="M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3Z"/><path d="M12 6v16M6 8h3M15 8h3M6 12h3M15 12h3"/>',nearby:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',book:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 2v6M16 2v6M8 14h3M13 17h3"/>',checkin:'<path d="M13 3h8v18h-8M3 12h13m-4-4 4 4-4 4"/>',wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1"/>',transport:'<rect x="5" y="2" width="14" height="17" rx="4"/><path d="M5 10h14M9 19l-3 3M15 19l3 3"/><path d="M8 15h1M15 15h1"/>',appliances:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',rules:'<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6Z"/><path d="m8 12 3 3 5-6"/>',laundry:'<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="14" r="5"/><path d="M4 7h16M7 4h2"/>',tours:'<path d="m3 4 6-2 6 3 6-2v17l-6 2-6-3-6 2Z"/><path d="M9 2v17M15 5v17"/>'};
const navIcon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navPaths[key]}</svg>`;
const menuCopy = {
  ko: {
    menu: ['전체 메뉴', '메뉴 닫기'], booking: '예약하기',
    entries: [
      ['홈', '익스테이 동대문 한눈에 보기'],
      ['공간 둘러보기', '객실·공용 라운지·욕실 사진'],
      ['공항 교통편', '인천·김포공항 왕복 · 교통편 비교'],
      ['숙소 찾아오기', '주소·대중교통·입구 사진'],
      ['체크인·체크아웃·짐보관', '입실·퇴실 방법과 짐 보관'],
      ['와이파이', '네트워크 연결과 비밀번호 안내'],
      ['가전 · 시설', '냉난방·TV·객실과 라운지 이용법'],
      ['세탁 · 분리배출', '세탁기 사용법·쓰레기 분리배출'],
      ['숙소 이용 안내', '편안한 투숙을 위한 이용 규칙'],
      ['맛집 · 카페', '동대문·광장시장·경동시장'],
      ['관광지 · 추천 코스', '서울 명소 21곳과 추천 코스']
    ],
    travel: ['이동 방향을 선택해 주세요.', '숙소로 오기', '인천·김포공항 → 익스테이 동대문', '공항으로 가기', '익스테이 동대문 → 인천·김포공항', '공항에서 숙소로', '공항 교통편으로 돌아가기'],
    facilities: ['공용 시설 상세 안내','객실·라운지', '쓰레기 배출', '세탁', '객실 이용', '객실마다 전용 욕실이 있습니다. 사용한 수건은 객실의 타월 수거함에 넣어 주세요.']
  },
  en: {
    menu: ['All pages', 'Close menu'], booking: 'Book your stay',
    entries: [
      ['Home', 'EXTAY Dongdaemun at a glance'],
      ['The space', 'Rooms, shared lounge and bathrooms'],
      ['Airport transfer', 'Compare trips to and from Incheon and Gimpo'],
      ['Getting to the stay', 'Address, public transport and entrance'],
      ['Check-in, checkout & luggage', 'Arrival, departure and luggage storage'],
      ['Wi-Fi', 'Network connection and password help'],
      ['Appliances', 'Climate, TV, rooms and shared lounge'],
      ['Laundry & waste', 'Washing machine and waste sorting'],
      ['House rules', 'House rules for a comfortable stay'],
      ['Food & cafés', 'Dongdaemun, Gwangjang and Gyeongdong markets'],
      ['Sights & itineraries', '21 Seoul sights and suggested routes']
    ],
    travel: ['Choose your direction.', 'To the property', 'Incheon or Gimpo Airport → EXTAY Dongdaemun', 'To the airport', 'EXTAY Dongdaemun → Incheon or Gimpo Airport', 'From the airport', 'Back to airport transfers'],
    facilities: ['Shared facility guides','Room & lounge', 'Waste & recycling', 'Laundry', 'Your room', 'Each room has a private bathroom. Please put used towels in the room’s towel hamper.']
  },
  ja: {
    menu: ['全メニュー', 'メニューを閉じる'], booking: '予約する',
    entries: [
      ['ホーム', 'EXTAY 東大門をひと目で'],
      ['空間を見る', '客室・ラウンジ・浴室の写真'],
      ['空港アクセス', '仁川・金浦空港への往復を比較'],
      ['宿へのアクセス', '住所・公共交通・入口の写真'],
      ['チェックイン・チェックアウト・荷物預かり', '入退室方法と荷物のお預かり'],
      ['Wi-Fi', '接続方法とパスワードのご案内'],
      ['家電・設備', '空調・テレビ・客室とラウンジの使い方'],
      ['洗濯・ゴミ', '洗濯機の使い方とごみの分別'],
      ['ハウスルール', '快適な滞在のためのルール'],
      ['グルメ・カフェ', '東大門・広蔵市場・京東市場'],
      ['観光・モデルコース', 'ソウルの名所21選とおすすめコース']
    ],
    travel: ['移動する方向をお選びください。', '宿へ行く', '仁川・金浦空港 → EXTAY 東大門', '空港へ行く', 'EXTAY 東大門 → 仁川・金浦空港', '空港から宿へ', '空港アクセスに戻る'],
    facilities: ['共用設備の詳細','客室・ラウンジ', 'ごみの分別', '洗濯', '客室のご利用', '各客室に専用バスルームがあります。使用済みタオルは客室の回収かごへ入れてください。']
  },
  zh: {
    menu: ['全部菜单', '关闭菜单'], booking: '预订住宿',
    entries: [
      ['首页', '一览EXTAY 东大门'],
      ['空间一览', '客房、公共休息区与浴室照片'],
      ['机场交通', '比较仁川、金浦机场往返交通'],
      ['前往住宿', '地址、公共交通与入口照片'],
      ['入住、退房与行李寄存', '入住、退房与行李寄存'],
      ['无线网络', '网络连接与密码说明'],
      ['家电与设施', '空调、电视、客房与休息区使用说明'],
      ['洗衣与垃圾分类', '洗衣机使用与垃圾分类'],
      ['住宿须知', '舒适住宿的使用规则'],
      ['美食·咖啡馆', '东大门、广藏市场与京东市场'],
      ['景点·推荐路线', '首尔21处景点与推荐路线']
    ],
    travel: ['请选择出行方向。', '前往住宿', '仁川或金浦机场 → EXTAY 东大门', '前往机场', 'EXTAY 东大门 → 仁川或金浦机场', '从机场前往住宿', '返回机场交通'],
    facilities: ['公共设施详情','客房与休息区', '垃圾分类', '洗衣', '客房使用', '每间客房均有独立浴室。请将用过的毛巾放入客房内的毛巾回收篮。']
  },
  'zh-TW': {
    menu: ['全部選單', '關閉選單'], booking: '預訂住宿',
    entries: [
      ['首頁', '一覽EXTAY 東大門'],
      ['空間一覽', '客房、公共休息區與浴室照片'],
      ['機場交通', '比較仁川、金浦機場往返交通'],
      ['前往住宿', '地址、公共交通與入口照片'],
      ['入住、退房與行李寄存', '入住、退房與行李寄存'],
      ['無線網路', '網路連線與密碼說明'],
      ['家電與設施', '冷暖氣、電視、客房與休息區使用說明'],
      ['洗衣與垃圾分類', '洗衣機使用與垃圾分類'],
      ['住宿須知', '舒適住宿的使用規則'],
      ['美食・咖啡館', '東大門、廣藏市場與京東市場'],
      ['景點・推薦路線', '首爾21處景點與推薦路線']
    ],
    travel: ['請選擇移動方向。', '前往住宿', '仁川或金浦機場 → EXTAY 東大門', '前往機場', 'EXTAY 東大門 → 仁川或金浦機場', '從機場前往住宿', '返回機場交通'],
    facilities: ['共用設施詳情','客房與休息區', '垃圾分類', '洗衣', '客房使用', '每間客房均有獨立浴室。請將用過的毛巾放入客房內的毛巾回收籃。']
  }
};
const menuText = () => menuCopy[lang];
const menuPanel = $('#menuPanel');
const homeTitle = document.title;
const airportPages = ['airport-transfers', 'airport', 'airport-departure'];
const servicePages = ['laundry', 'trash'];
const phrase = (ko, en, ja, zh, tw) => t({ko, en, ja, zh, 'zh-TW': tw});
const pageLabel = name => menuText().entries[menuEntries.findIndex(([id]) => id === name)]?.[0];

const rulesIconMarkup='<span class="rules-check-icon" aria-hidden="true"><i></i><i></i><i></i></span>';

function rulesEditorialMarkup(r) {
  const rules = r.sections.flatMap(section => t(section.steps));
  return '<div class="rules-editorial"><ul class="rules-unordered">' +
    rules.map(rule => '<li>' + esc(rule) + '</li>').join('') + '</ul></div>';
}
function screenLink(name, content, className = '', attributes = '') {
  return '<a class="' + className + '" href="' + esc(guideUrl(name).href) + '" data-go="' + name + '"' + attributes + '>' + content + '</a>';
}

function menuIcon(name, className) {
  return '<span class="' + className + ' mi" aria-hidden="true">' + name + '</span>';
}

const quickTabs = [
  ['home', 'home'], ['gallery', 'gallery'], ['guidebook', 'guide'],
  ['restaurants', 'nearby'], ['booking', 'book']
];

function renderQuickLinks() {
  const nav = $('.bottom');
  const labels = t(D.navigation.tabs);
  nav.setAttribute('aria-label', t(D.navigation.label));
  nav.innerHTML = quickTabs.map(([name, icon], i) =>
    screenLink(name, navIcon(icon) + '<span>' + esc(labels[i]) + '</span>', 'tab')
  ).join('');
  $$('.local-tabs').forEach(tabs => {
    tabs.setAttribute('aria-label', labels[3]);
    const active = tabs.closest('[data-screen]').dataset.screen;
    tabs.innerHTML = ['restaurants', 'tours'].map((name, i) =>
      screenLink(name, esc(menuText().entries[9 + i][0]), '', name === active ? ' aria-current="page"' : '')
    ).join('');
  });
}

function renderMenu() {
  renderQuickLinks();
  const labels = menuText();
  $('#menuTitle').textContent = labels.menu[0];
  $('#menuTop').setAttribute('aria-label', labels.menu[0]);
  $('#closeMenu').setAttribute('aria-label', labels.menu[1]);
  $('.menu-nav', menuPanel).innerHTML = menuEntries.map(([name, icon], index) => {
    const [title, subtitle] = labels.entries[index];
    return screenLink(name, navIcon(icon) +
      '<span class="menu-copy"><strong>' + esc(title) + '</strong><small>' + esc(subtitle) + '</small></span>' +
      '<i aria-hidden="true"></i>', 'menu-link');
  }).join('');
  $('#journalLine').textContent = t(D.editorial.title);
  $$('.home-language-option').forEach(option => {
    option.setAttribute('aria-checked', String(option.dataset.language === lang));
  });
  renderActiveNavigation($('.screen.active').dataset.screen);
}

function renderActiveNavigation(name) {
  const labels = menuText();
  const index = menuEntries.findIndex(([destination]) => destination === name);
  const title = index >= 0 ? labels.entries[index][0] : {
    airport: tripTitle(false),
    'airport-departure': tripTitle(true),
    facilities: labels.facilities[1],
    trash: labels.facilities[2],
    booking: labels.booking,
    guidebook: t(D.navigation.tabs)[2],
    climate: t(D.pages.appliances.devices[0].name),
    tv: t(D.pages.appliances.tv.name),
    lounge: t(D.pages.appliances.devices[1].name)
  }[name];
  document.title = name !== 'home' && title
    ? title + ' | ' + (lang === 'ko' ? '익스테이 동대문' : 'EXTAY Dongdaemun')
    : homeTitle;
  const menuDestination = airportPages.includes(name) ? airportPages[0] :
    servicePages.includes(name) ? 'laundry' :
    name === 'facilities' || devicePages.includes(name) ? 'appliances' : name;
  const tab = name === 'tours' ? 'restaurants' :
    quickTabs.some(([id]) => id === name) ? name : 'guidebook';
  $$('.bottom .tab').forEach(link => {
    if (link.dataset.go === tab) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  $$('.menu-link', menuPanel).forEach(link => {
    if (link.dataset.go === menuDestination) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

const tripTitle = departing => departing
  ? phrase('숙소에서 공항','EXTAY to airport','宿から空港へ','从住宿前往机场','從住宿前往機場')
  : phrase('공항에서 숙소','Airport to EXTAY','空港から宿へ','从机场前往住宿','從機場前往住宿');

function renderAirportChoice() {
  const u = airportLabels();
  const [, , arrival, , departure] = menuText().travel;
  $('#airportChoiceTitle').textContent = pageLabel('airport-transfers');
  $('#airportChoiceSummary').textContent = u.choose;
  $('#arrivalTitle').textContent = tripTitle(false);
  $('#departureTitle').textContent = tripTitle(true);
  $('#arrivalSummary').textContent = arrival;
  $('#departureSummary').textContent = departure;
  const choices = [false,true].map(departing => {
    const home = menuIcon('home','');
    const start = departing ? home : airportIllustration('arrival');
    const end = departing ? airportIllustration('departure') : home;
    return screenLink(departing ? 'airport-departure' : 'airport',
      `<span class="trip-direction" aria-hidden="true">${start}${menuIcon('arrow_forward','')}${end}</span>
        <strong>${esc(tripTitle(departing))}</strong><small>${esc(departing ? u.departure : u.arrival)} ›</small>`, 'trip-choice');
  }).join('');
  for (const nav of $$('.trip-choices')) {
    nav.setAttribute('aria-label', pageLabel('airport-transfers'));
    nav.innerHTML = choices;
  }
  $('.airport-access-copy strong').textContent = pageLabel('airport-transfers');
  $('.getting-section .airport-access-card').href = guideUrl('airport-transfers');
}

function renderFacilities() {
  const [, room, waste, laundry, title, details] = menuText().facilities;
  $$('.facility-tabs').forEach(nav => {
    const current = nav.closest('[data-screen]').dataset.screen;
    nav.setAttribute('aria-label', pageLabel('laundry'));
    nav.innerHTML = servicePages.map((name, i) =>
      screenLink(name, esc([laundry, waste][i]), '', current === name ? ' aria-current="page"' : '')
    ).join('');
  });
  $('#facilitiesTitle').textContent = room;
  const lounge = D.pages.appliances.devices[1];
  $('#facilitiesContent').innerHTML = '<article class="device"><div class="device-header"><span class="circle">' +
    menuIcon('hotel_class', '') + '</span><h3>' + esc(title) + '</h3></div><div class="device-body"><p>' + esc(details) +
    '</p></div></article>' + deviceCard(lounge, 'guestbox') +
    screenLink('appliances', esc(pageLabel('appliances')) + menuIcon('chevron_right', ''), 'travel-back');
}

const c=()=>copy[lang]||copy.ko;
function steps(items){return '<ol class="steps">'+t(items).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'}
function imageFigure(src,alt){return src?'<figure class="figure"><button class="image-zoom" type="button" data-fullscreen-image="'+src+'" data-fullscreen-title="'+esc(alt)+'"><img src="'+src+'" alt="'+esc(alt)+'" loading="lazy"></button></figure>':''}
function placeMedia(place, loading = 'lazy') {
  return `<img src="${esc(place.image)}" alt="${esc(t(place.name))}" loading="${loading}" decoding="async">`;
}

function renderPhotoSources() {
  const [title, heading] = {
    ko: ['사이트 정보', '사진 출처'],
    en: ['Site information', 'Photo credits'],
    ja: ['サイト情報', '写真の出典'],
    zh: ['网站信息', '图片来源'],
    'zh-TW': ['網站資訊', '圖片來源'],
  }[lang];
  const group = (label, places) => {
    const links = places.filter(place => place.creditUrl).map(place =>
      `<li><a href="${esc(place.creditUrl)}" rel="noopener noreferrer" target="_blank">${esc(t(place.name))} · ${esc(place.credit)}</a></li>`
    );
    return `<h4>${esc(label)}</h4><ul>${links.join('')}</ul>`;
  };
  $('#siteInfoTitle').textContent = title;
  $('#photoSources').innerHTML = `<h3>${esc(heading)}</h3>` +
    group(pageLabel('restaurants'), D.pages.nearby.places) +
    group(pageLabel('tours'), window.EXTAY_DONGDAEMUN_TOURS.places);
}

function renderEditorial() {
  const editorial = D.editorial;
  $('#homeEditorialTitle').textContent = t(editorial.title);
  $('#homeEditorialIntro').textContent = t(editorial.intro);
  $('#homeEditorialRoomTitle').textContent = t(editorial.roomTitle);
  $('#homeEditorialRoom').textContent = t(editorial.room);
  $('#homeEditorialFacts').innerHTML = editorial.facts.map(([figure, label]) =>
    '<div class="home-editorial-fact"><strong>' + esc(figure) + '</strong><span>' + esc(t(label)) + '</span></div>'
  ).join('');
}

function renderHome(){renderEditorial();const x=c();$('#essentialsMap').href=lang==='ko'?D.maps.naver:D.maps.google;const heroEyebrow=$('.landing-hero .eyebrow');if(heroEyebrow)heroEyebrow.textContent=t(D.heroSubtitle);const gallerySub=$('.previous-gallery-subtitle');if(gallerySub)gallerySub.textContent=pageLabel('gallery');const galleryHeadline=$('.gallery-head h2');if(galleryHeadline)galleryHeadline.textContent=pageLabel('gallery');$('#aiTitle').textContent=x.ask;$('#conciergeAskInput').placeholder=x.placeholder;
  $('#quickAccessTitle').textContent = x.quickTitle;
  $$('.quick-tile b').forEach((label, index) => label.textContent = index === 3 ? pageLabel('wifi') : x.quick[index]);
  $('.essentials-title').textContent=x.essTitle;$('.essentials-sub').textContent=x.essSub;$$('.essentials-link span:first-child').forEach((e,i)=>e.textContent=x.links[i]);const gh=$('.home-gallery-head h2');if(gh)gh.textContent=pageLabel('gallery');const ga=$('.home-gallery-all');if(ga)ga.textContent=x.all;const homeGallery=D.homeGallery||D.gallery;$$('.previous-gallery-mosaic img').forEach((e,i)=>{if(homeGallery[i]){e.src=homeGallery[i][0];e.alt=t(homeGallery[i][1])}});$('.getting-title').textContent=x.location;$$('.getting-actions a span:last-child').forEach((e,i)=>e.textContent=[x.naverMap,x.googleMap][i]);$('.nearby-title').textContent=pageLabel('restaurants');$('.nearby-all span:first-child').textContent=phrase('맛집 · 카페 전체 보기','All food & cafés','グルメ・カフェをすべて見る','查看所有美食与咖啡馆','查看所有美食與咖啡館');$('.stay-guide-title').textContent=x.often;$('#homeAddress').textContent=t(D.address);$('#homeStation').textContent=t(D.station);
  $('#stationNote').textContent = t(D.station);
  $('#essentialsGrid').innerHTML = D.essentials.map(item =>
    `<button class="essential-item" type="button" data-go="checkin" data-section="${item.section}">
      <span class="essential-icon">${menuIcon(item.icon, '')}</span>
      <span class="essential-copy"><small>${esc(t(item.label))}</small><strong>${esc(t(item.display))}</strong></span>
    </button>`
  ).join('');
  const picks = D.pages.nearby.homePicks.map(id => D.pages.nearby.places.find(place => place.id === id));
$('#homeNearby').innerHTML = picks.map(place =>
  '<button class="nearby-card" type="button" data-go="restaurants" data-place="' + esc(place.id) + '"><span class="nearby-card-media">' +
  placeMedia(place, 'eager') + '</span><span class="nearby-card-copy"><span class="nearby-card-label">' +
  esc(t(place.walk)) + '</span><strong>' + esc(t(place.name)) + '</strong><p>' +
  esc(t(place.text)) + '</p><span class="mi">arrow_forward</span></span></button>'
).join('');
renderFaq();
renderPhotoSources();
}

function renderFaq() {
  $('#faqHeading').textContent = t(D.faqTitle);
  $('#faqList').innerHTML = D.faqs.map(([question, answer, name, section]) => {
    const target = section ? ` data-section="${section}"` : '';
    const label = section === 'stay-help' ? t(D.assistance.contactTitle) :
      section === 'stay-bags' ? t(D.luggage.label) :
      section === 'arrivalParking' ? t(D.parking.title) : pageLabel(name) || t(D.pages[name].title);
    return `<details class="faq-item">
      <summary>${esc(t(question))}${menuIcon('expand_more', '')}</summary>
      <p>${esc(t(answer))}</p>
      ${screenLink(name, esc(label) + menuIcon('chevron_right', ''), '', target)}
    </details>`;
  }).join('');
}

const bookingCopy = {
  ko: { title:'예약하기', summary:'예약 플랫폼을 선택하세요.', open:'예약 페이지 열기' },
  en: { title:'Book now', summary:'Choose a booking platform.', open:'Open booking page' },
  ja: { title:'予約する', summary:'予約サイトを選択してください。', open:'予約ページを開く' },
  zh: { title:'立即预订', summary:'请选择预订平台。', open:'打开预订页面' },
  'zh-TW': { title:'立即訂房', summary:'請選擇訂房平台。', open:'開啟訂房頁面' },
};

function otaLinksMarkup() {
  return D.ota.links.map(({ id, label, url, logo }) =>
    '<a class="ota-link" data-ota="' + esc(id) + '" href="' + esc(url) +
    '" target="_blank" rel="noopener noreferrer" aria-label="' +
    esc(label + ' · ' + bookingCopy[lang].open) + '"><img src="' +
    esc(logo) + '" alt="' + esc(label) + '"></a>'
  ).join('');
}

function guideUrl(name) {
  const url = new URL(location.href);
  url.searchParams.delete('room');
  if (name === 'home') url.searchParams.delete('guide');
  else {
    url.searchParams.set('guide', name);
    url.hash = '';
  }
  if (name !== 'home' || lang !== 'ko' || browserLanguage(navigator.language) !== 'ko') url.searchParams.set('lang', lang);
  else url.searchParams.delete('lang');
  return url;
}

// Keep each visit independent, including repeated visits to the same list.
history.scrollRestoration = 'manual';
const visits = new Map();
let currentEntry = history.state?.entry ?? 0;
let lastEntry = currentEntry;

function rememberVisit() {
  const screen = $('.screen.active');
  const state = { y: window.scrollY, open: $$('details', screen).map(item => item.open) };
  switch (screen.dataset.screen) {
    case 'restaurants':
      state.category = restaurantCategory;
      state.query = restaurantQuery;
      break;
    case 'tours':
      state.tour = tours.state();
      break;
    case 'gallery':
      state.gallery = galleryCategory;
      break;
    case 'airport':
    case 'airport-departure':
      state.airport = $('.airport-picker input:checked',screen)?.value;
      break;
  }
  visits.set(currentEntry, state);
}

function restoreVisit(name, state) {
  if (!state) return;
  if (name === 'restaurants') {
    restaurantCategory = state.category;
    restaurantQuery = state.query;
    renderRestaurants();
  }
  if (state.tour) tours.restore(state.tour);
  if (state.airport) {
    const choice = $$('.airport-picker input',screens.get(name)).find(input => input.value === state.airport);
    if (choice) choice.checked = true;
  }
  $$('details', screens.get(name)).forEach((item, i) => { item.open = !!state.open[i]; });
}

function updateGuideUrl(name, replace = false) {
  const url = guideUrl(name);
  if (name === 'gallery' && galleryRoom) url.searchParams.set('room',galleryRoom.id);
  if (!replace && url.href === location.href) return;
  if (!replace) currentEntry = ++lastEntry;
  const state = { screen: name, language: lang, entry: currentEntry };
  if (replace) history.replaceState(state, '', url);
  else history.pushState(state, '', url);
}

function renderStayStory(){const a=D.about;if(!a)return;const kicker=$('#stayStoryKicker'),title=$('#stayStoryTitle'),body=$('#stayStoryBody'),facts=$('#stayStoryFacts'),labels=['ROOMS','SHOWER','LOCATION'];if(kicker)kicker.textContent=a.kicker;if(title)title.textContent=a.title;if(body)body.textContent=t(a.body);if(facts)facts.innerHTML=(a.facts||[]).map((fact,i)=>'<div class="stay-story-fact"><small>'+labels[i]+'</small><span>'+esc(t(fact))+'</span></div>').join('')}
function renderRulesPage(){const r=D.pages.rules,content=$('#rulesContent');if(!r||!content)return;$('.rules-hero .page-title').textContent=pageLabel('rules');content.innerHTML='<article class="checkin-guide-card"><div class="checkin-card-header"><span class="checkin-card-icon">'+rulesIconMarkup+'</span><span class="airport-copy"><small>HOUSE RULES</small><b>'+esc(t(r.title))+'</b></span></div><div class="checkin-card-body"><p class="rules-editorial-intro">'+esc(t(r.summary))+'</p>'+rulesEditorialMarkup(r)+'</div></article>';}
function parkingGuideMarkup(){const p=D.parking;if(!p)return '';const places=(p.places||[]).map(place=>'<div class="parking-place-row"><span class="parking-place-icon"><span class="mi">local_parking</span></span><div><strong>'+esc(t(place.name))+'</strong><small>'+esc(t(place.address))+'</small><p>'+esc(t(place.note))+'</p></div></div>').join('');return '<details class="checkin-accordion checkin-compact-accordion checkin-parking-card"><summary class="airport-summary"><span class="airport-icon"><span class="mi">local_parking</span></span><span class="airport-copy"><small>'+esc(p.kicker)+'</small><b>'+esc(t(p.title))+'</b></span><span class="mi airport-chevron">expand_more</span></summary><div class="airport-card-body"><p class="parking-guide-intro"><strong>'+esc(t(p.onSite))+'</strong>'+esc(t(p.intro))+'</p><div class="parking-place-list">'+places+'</div></div></details>'}
function renderBookingLinks() {
  const labels = bookingCopy[lang];
  const platforms = t(D.ota.hint);
  const linkMarkup = otaLinksMarkup();
  const bookingUrl = guideUrl('booking');
  $$('a[data-go="booking"]').forEach(link => link.href = bookingUrl);
  $('#homeBookingTitle').textContent = phrase('객실 예약','Book a room','客室を予約','预订客房','預訂客房');
  $('#homeBookingOptions').setAttribute('aria-label', platforms);
  $('#homeBookingOptions').innerHTML = linkMarkup;
  $('#bookingTitle').textContent = labels.title;
  $('#bookingSummary').textContent = labels.summary;
  $('#bookingOptions').setAttribute('aria-label', platforms);
  $('#bookingOptions').innerHTML = linkMarkup;
}

function contactGuide() {
  return `<details class="contact-guide">
    <summary>${esc(t(D.assistance.contactTitle))}${menuIcon('expand_more', '')}</summary>
    ${steps(D.assistance.steps)}
  </details>`;
}

function kioskHelp() {
  const issues = D.assistance.issues.map(([question, answer]) =>
    `<details class="faq-item">
      <summary>${esc(t(question))}${menuIcon('expand_more', '')}</summary>
      <p>${esc(t(answer))}</p>
    </details>`
  ).join('');
  return `<article class="checkin-guide-card kiosk-help" id="stay-help" tabindex="-1" aria-labelledby="kioskHelpTitle">
    <h3 id="kioskHelpTitle">${esc(t(D.assistance.title))}</h3>
    ${issues}
    ${contactGuide()}
  </article>`;
}

function applianceNoticeMarkup(){const n=D.applianceNotice;if(!n)return '';return '<article class="checkin-guide-card appliance-notice-card"><div class="checkin-card-header"><span class="checkin-card-icon"><span class="mi">tv</span></span><span class="airport-copy"><small>TV · OTT</small><b>'+esc(t(n.title))+'</b></span></div><div class="checkin-card-body"><p>'+esc(t(n.body))+'</p></div></article>'}
function renderCheckin() {
  const {checkin, checkout} = D.pages;
  const self = checkin.sections.find(section => section.steps);
  const card = (id, title, icon, kicker, body) => `
    <article id="${id}" class="checkin-guide-card" tabindex="-1" aria-labelledby="${id}-title">
      <div class="checkin-card-header">
        <span class="checkin-card-icon">${menuIcon(icon, '')}</span>
        <span class="airport-copy"><small>${kicker}</small><b id="${id}-title">${esc(t(title))}</b></span>
      </div>
      <div class="checkin-card-body">${body}</div>
    </article>`;
  $('.checkin-hero h2').textContent = menuText().entries[4][0];
  const shortcuts = [
    ['stay-in', checkin.title, D.essentials[0].value],
    ['stay-out', checkout.title, D.essentials[1].value],
    ['stay-bags', D.luggage.label, D.navigation.storage],
  ];
  const jumps = shortcuts.map(([id, label, value]) =>
    `<button type="button" aria-controls="${id}"><span>${esc(t(label))}</span><strong>${esc(t(value))}</strong>
      ${menuIcon('keyboard_arrow_down', '')}</button>`).join('');
  const root = $('#checkinContent');
  root.innerHTML = '<div class="stay-jumps">' + jumps + '</div>' +
    screenLink('transport', menuIcon('location_on', '') + '<span>' + esc(t(D.address)) + '<small>' +
      esc(t(D.station)) + '</small></span>' + menuIcon('chevron_right', ''), 'stay-address') +
    card('stay-in', self.title, 'login', 'SELF CHECK-IN', steps(self.steps) +
      imageFigure(checkin.kioskImage, t(self.title))) +
    kioskHelp() +
    card('stay-bags', D.luggage.label, 'luggage', 'LUGGAGE STORAGE', '<p>' + esc(t(D.luggage.value)) + '</p>') +
    card('stay-out', checkout.title, 'logout', 'DEPARTURE', '<p class="page-sub">' + esc(t(checkout.summary)) +
      '</p>' + checkout.sections.map(s => '<h4>' + esc(t(s.title)) + '</h4>' + steps(s.steps)).join('')) +
    parkingGuideMarkup();
  $$('.stay-jumps button', root).forEach(button => {
    button.onclick = () => {
      const target = document.getElementById(button.getAttribute('aria-controls'));
      target.focus({preventScroll: true});
      target.scrollIntoView({behavior: reduceMotion ? 'instant' : 'smooth', block: 'start'});
    };
  });
}

function travelLink(url, title, icon = 'map', primary = false) {
  return `<a class="hotel-btn${primary ? ' primary' : ''}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
    ${menuIcon(icon,'')}<span>${esc(title)}</span></a>`;
}

function directionsUrl(origin, destination, travelmode) {
  const params = new URLSearchParams({api:'1', origin, destination, travelmode});
  return 'https://www.google.com/maps/dir/?' + params;
}

function copyButton(address, label) {
  return `<button class="hotel-btn" type="button" data-copy="${esc(address)}">${menuIcon('content_copy','')}${esc(label)}</button>`;
}

const arrivalNav = $('.arrival-switch');
const arrivalStack = $('#transportContent');
function syncArrivalNav() {
  if (!screens.get('transport').classList.contains('active')) return;
  const header = $('.top').offsetHeight;
  const navHeight = arrivalNav.offsetHeight;
  const screen = screens.get('transport');
  for (const [key, value] of [['--arrival-top',header],['--arrival-tabs',navHeight]]) {
    if (screen.style.getPropertyValue(key) !== value + 'px') screen.style.setProperty(key, value + 'px');
  }
  const links = $$('a', arrivalNav);
  const threshold = arrivalNav.getBoundingClientRect().bottom + 12;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const selected = atEnd ? links.at(-1) : links.filter(a =>
    document.getElementById(a.getAttribute('aria-controls')).getBoundingClientRect().top <= threshold
  ).at(-1) || links[0];
  const previous = $('[aria-current]',arrivalNav);
  if (previous !== selected) {
    previous?.removeAttribute('aria-current');
    selected?.setAttribute('aria-current','location');
  }
}

function renderTransport() {
  const p = D.pages.transport;
  const parking = D.parking;
  const labels = menuText().entries[3];
  const walk = phrase('동대문역 도보','Station walk','駅から徒歩','车站步行','車站步行');
  const entrance = phrase('건물 입구','Entrance','建物入口','大楼入口','大樓入口');
  const parkingLabel = phrase('주차·엘리베이터','Parking & lift','駐車・エレベーター','停车与电梯','停車與電梯');
  const elevator = phrase('입구 안쪽 계단을 몇 칸 올라가 엘리베이터로 4층에 오세요.', 'Climb the few steps inside the entrance and take the lift to 4F.', '入口の階段を数段上がり、エレベーターで4階へお越しください。', '进门后上几级台阶，再乘电梯到4楼。', '進門後上幾級台階，再搭電梯到4樓。');
  $('#transportTitle').textContent = labels[0];
  $('#transportTitle + p').textContent = labels[1];
  arrivalNav.setAttribute('aria-label',labels[0]);
  arrivalNav.innerHTML = [['station-walk',walk],['entrance',entrance],['arrivalParking',parkingLabel]]
    .map(([id,title]) => `<a href="#${id}" aria-controls="${id}">${esc(title)}</a>`).join('');
  const brand = lang === 'ko' ? '익스테이 동대문' : 'EXTAY Dongdaemun';
  const place = (icon,label,value) => `${menuIcon(icon,'')}<div><small>${label}</small><b>${esc(value)}</b></div>`;
  const destination = `<article class="transport-card transport-destination-card"><div class="destination-graphic">
    <div class="destination-pin">${place('location_on','DESTINATION',brand)}</div>
    <div class="destination-grid">
      <div class="destination-chip">${place('pin_drop','ADDRESS',t(D.address))}</div>
      <div class="destination-chip">${place('subway','SUBWAY',t(D.station))}</div>
    </div>
    <div class="transport-actions">${travelLink(D.maps.naver,c().naverMap,'location_on',true)}${travelLink(D.maps.google,c().googleMap)}</div>
    <div class="arrival-taxi">
      <p lang="ko">${esc(D.address.ko)}</p>
      ${copyButton(D.address.ko,phrase('택시용 주소 복사','Copy taxi address','タクシー用住所をコピー','复制出租车地址','複製計程車地址'))}
      <button type="button" class="hotel-btn" id="expandTaxi" aria-haspopup="dialog">${menuIcon('search','')}${esc(t(D.taxi.expand))}</button>
    </div>
    <p class="arrival-stairs">${menuIcon('directions_walk','')}<span>${esc(elevator)}</span></p>
  </div></article>`;
  const card = (id,icon,title,content) => `<article class="checkin-card guide-card" id="${id}" tabindex="-1">
    <div class="checkin-card-header"><span class="checkin-card-icon">${menuIcon(icon,'')}</span>
      <div class="airport-copy"><h3>${esc(title)}</h3></div></div>${content}</article>`;
  const walkTitle = phrase('동대문역 6번 출구 바로 앞','Just outside Dongdaemun Exit 6','東大門駅6番出口の正面','东大门站6号出口正前方','東大門站6號出口正前方');
  const walkSteps = [
    phrase('1호선이나 4호선 동대문역에서 내려 6번 출구로 나오세요.', 'Take Line 1 or 4 to Dongdaemun Station and use Exit 6.', '1・4号線の東大門駅で降りて、6番出口へお進みください。', '乘1号线或4号线至东大门站，从6号出口出站。', '搭1號線或4號線至東大門站，從6號出口出站。'),
    t(p.walk[0].body)
  ];
  const map = directionsUrl('서울 동대문역 6번 출구','서울 종로구 종로 294 선일빌딩','walking');
  const walking = card('station-walk','directions_walk',walkTitle,
    `<div class="checkin-card-body guide-card-body">${steps(walkSteps)}
      <p class="walk-distance">${esc(t(p.destination.landmark))}</p>
      <div class="transport-actions">${travelLink(map,phrase('지도에서 도보 경로 보기','Walking directions','地図で徒歩ルートを見る','查看步行路线','查看步行路線'),'directions_walk')}</div></div>`);
  const photos = card('entrance','directions_walk',phrase('건물에서 입구 찾기','Finding the entrance','建物の入口を探す','找到大楼入口','找到大樓入口'),
    `<ol class="arrival-steps">${p.walk.map((step,i) => `<li>
      <div class="arrival-step-copy"><span class="arrival-step-number" aria-hidden="true">${i+1}</span>
        <div><h4>${esc(t(step.title))}</h4><p>${esc(t(step.body))}</p></div></div>
      ${imageFigure(step.image,t(step.title))}</li>`).join('')}</ol>`);
  const park = card('arrivalParking','local_parking',parkingLabel,
    `<div class="checkin-card-body guide-card-body"><p><strong>${esc(t(parking.onSite))}</strong> · ${esc(t(parking.intro))}</p>
    ${parking.places.map(item=>`<p>${esc(t(item.name))}<br>${esc(t(item.address))}<br>${esc(t(item.note))}</p>`).join('')}
    <p>${esc(elevator)}</p></div>`);
  arrivalStack.innerHTML = destination + walking + photos + park +
    screenLink('airport-transfers',esc(pageLabel('airport-transfers'))+menuIcon('chevron_right',''),'stay-info-link');
  $('#taxiDialogTitle').textContent = t(D.taxi.title);
  $('#taxiDestination').innerHTML = `<p>기사님, 여기로 가 주세요.</p><strong>${esc(D.address.ko)}</strong>
    <p>익스테이 동대문<br>동대문역 6번 출구 앞</p>`;
  $('#closeTaxi').setAttribute('aria-label', t(D.taxi.close));
  $('#expandTaxi').onclick = () => $('#taxiDialog').showModal();
  arrivalNav.onclick = event => {
    const link = event.target.closest('a[aria-controls]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    syncArrivalNav();
    const target = document.getElementById(link.getAttribute('aria-controls'));
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
    syncArrivalNav();
  };
  syncArrivalNav();
  renderAirportChoice();
  renderAirportRoutes($('#arrivalContent'), false);
  renderAirportRoutes($('#departureContent'), true);
}


const airportIllustrations={
  rail:'<path class="airport-icon-wash" d="M14 9h20v20H14z"/><rect x="11" y="6" width="26" height="31" rx="7"/><path d="M17 6V3h14v3M11 23h26M24 12v11M17 12h14M16 37l-5 7M32 37l5 7M15 41h18"/><circle cx="18" cy="30" r="1.5"/><circle cx="30" cy="30" r="1.5"/>',
  bus:'<path class="airport-icon-wash" d="M13 12h22v14H13z"/><rect x="10" y="6" width="28" height="34" rx="5"/><path d="M16 6V3h16v3M15 12h18v14H15zM24 12v14M6 15v9M42 15v9M6 19h4M38 19h4M15 40v4M33 40v4M17 35h14"/><path d="M14 31h4M30 31h4"/>',
  taxi:'<path class="airport-icon-wash" d="m15 14-4 12h26l-4-12Z"/><path d="m8 26 5-13h22l5 13M8 26h32v12H8zM7 23H4M41 23h3M18 13V8h12v5M24 17v9M12 38v5h5v-5M31 38v5h5v-5M13 31h4M31 31h4M21 33h6"/>',
  arrival:'<path class="airport-icon-wash" d="m7 12 14 9 15-2 5 4-18 5-9-6Z"/><path d="m5 11 5 1 10 8 14-1 7 5-17 5-10-7-7-1-2-10ZM21 21l-2 9 4 1 7-10M6 40h36M32 34l5 3 3-5"/>',
  departure:'<path class="airport-icon-wash" d="m6 23 7 3 22-14 6 2-12 15-16 4Z"/><path d="m5 23 5-1 6 3 18-13 8 2-14 16-15 4-6-5-2-6ZM21 22l-5-10 4-2 10 6M6 40h36M33 5h7v7M33 12l7-7"/>'
};
const airportIllustration=id=>`<svg class="airport-illustration" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${airportIllustrations[id]}</svg>`;
const airportFactIcon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${id==='fare'?'<circle cx="12" cy="12" r="9"/><path d="m6.5 8 2.75 9L12 9l2.75 8 2.75-9M6 12h12"/>':'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'}</svg>`;

function airportLabels() {
  return {
    routeShow: phrase("경로 보기","View route","ルートを見る","查看路线","查看路線"),
    routeHide: phrase("경로 접기","Hide route","ルートを閉じる","收起路线","收起路線"),
    routeClose: phrase("경로 접고 교통편 비교하기","Close route and compare options","ルートを閉じて交通手段を比較","收起路线并比较交通方式","收起路線並比較交通方式"),
    driver: phrase("기사님께 보여주세요","Show your driver","運転手に見せてください","请向司机出示","請向司機出示"),
    flightNote: phrase("항공권의 터미널과 항공사 권장 공항 도착시간을 먼저 확인하세요. 아래 시간에는 체크인·보안검색이 포함되지 않습니다.","Check your flight terminal and your airline’s recommended airport arrival time. Check-in and security are not included below.","航空券のターミナルと航空会社推奨の空港到着時刻を確認。以下にチェックイン・保安検査の時間は含みません。","先确认航站楼及航司建议抵达机场的时间。以下不含值机与安检。","先確認航廈及航空公司建議抵達機場的時間。以下不含報到與安檢。"),
    compare: phrase("한눈에 비교","Compare at a glance","ひと目で比較","一目了然","一目瞭然"),
    choose: phrase("어디로 가시나요?","Where are you headed?","どちらへ向かいますか？","您要去哪里？","您要去哪裡？"),
    arrival: phrase("숙소로 오기","To the stay","宿へ行く","去住宿地","前往住宿處"),
    departure: phrase("공항으로 가기","To the airport","空港へ行く","去机场","前往機場"),
    rail: phrase("철도","Rail","鉄道","铁路","鐵路"),
    bus: phrase("리무진 버스","Limousine bus","リムジンバス","机场大巴","機場巴士"),
    seoulFare: phrase("서울역 구간 운임","Fare to/from Seoul Stn","ソウル駅区間の運賃","首尔站区间票价","首爾站區間票價"),
    seoulTime: phrase("서울역 구간 시간","Time to/from Seoul Stn","ソウル駅区間の時間","首尔站区间车程","首爾站區間車程"),
    railTime: phrase("약 59~66분","Approx. 59–66 min","約59～66分","约59–66分钟","約59–66分鐘"),
    transfer: phrase("환승 안내","Transfer","乗換","换乘","轉乘"),
    once: phrase("서울역에서 1회","Once at Seoul Stn","ソウル駅で1回","首尔站换乘1次","首爾站轉乘1次"),
    lines: phrase("이용 노선","Routes","路線","路线","路線"),
    cabFare: phrase("요금 · 1대","Fare per car","1台の運賃","每车车费","每車車費"),
    meter: phrase("미터 요금","Metered","メーター制","按表计费","按錶計費"),
    drive: phrase("차량 경로","Driving route","車のルート","行车路线","行車路線"),
    eta: phrase("예상 시간","Travel time","所要時間","预计时间","預計時間"),
    mapTime: phrase("차량 경로에서 확인","See driving route","車のルートで確認","查看行车路线","查看行車路線"),
    domestic: phrase("국내선","Domestic","国内線","国内航站楼","國內航廈"),
    international: phrase("국제선","International","国際線","国际航站楼","國際航廈"),
    basis: phrase("철도는 공항과 서울역 사이 일반열차 기준입니다. 4호선 환승과 도보 시간은 별도이며, 운임과 시간표는 출발 전 확인해 주세요.","Rail figures cover the all-stop train between the airport and Seoul Station. Allow extra time for Line 4 and walking. Check fares and schedules before leaving.","鉄道は空港とソウル駅の間の一般列車が基準です。4号線への乗換と徒歩は別途。出発前に運賃と時刻表をご確認ください。","铁路信息为机场与首尔站间的普通列车，不含4号线换乘与步行时间。出发前请确认票价及时刻表。","鐵路資訊為機場與首爾站間的普通列車，不含4號線轉乘與步行時間。出發前請確認票價及時刻表。"),
    chooseAirport: phrase('이용 공항','Select airport','利用空港','选择机场','選擇機場'),
    back: phrase('이동 방향 다시 선택','Change direction','方向を選び直す','重新选择方向','重新選擇方向'),
    adult: phrase('성인 편도','Adult one way','大人片道','成人单程','成人單程'),
    taxi: phrase('택시','Taxi','タクシー','出租车','計程車'),
    official: phrase('공식 운임 안내','Official fares','公式運賃','官方票价','官方票價'),
    walk: phrase('정류장까지 도보','Walk to stop','乗り場への徒歩','步行至车站','步行至車站'),
    toStay: phrase('정류장에서 숙소까지','Walk to the stay','停留所から宿へ','从车站步行至住宿','從車站步行至住宿'),
    map: phrase('대중교통 길찾기','Transit directions','公共交通ルート','公共交通路线','公共交通路線'),
    alternate: phrase('다른 경로','Alternative','別ルート','其他路线','其他路線'),
    railBadge: phrase('요금 절약 추천','Budget pick','費用重視に','省钱推荐','省錢推薦'),
    busBadge: phrase('환승 줄이기','Fewer changes','乗換を減らす','减少换乘','減少轉乘'),
    taxiBadge: phrase('짐·일행 많을 때','Groups & bags','荷物・同行者が多い方','多人·行李多','多人・行李多'),
  };
}

function taxiGuide(icn, departing, u) {
  const terminals = icn ? [['T1','인천국제공항 제1여객터미널'],['T2','인천국제공항 제2여객터미널']] :
    [[u.domestic,'김포국제공항 국내선청사'],[u.international,'김포국제공항 국제선청사']];
  const address = D.address.ko;
  const driver = departing ? terminals.map(([label,point]) =>
    `<p lang="ko">${point}</p>${copyButton(point + ' 출발층',label+' · '+t(D.ui.copy))}`).join('') :
    `<p lang="ko">${esc(address)}</p>${copyButton(address,t(D.taxi.copy))}`;
  const actions = terminals.map(([label,point]) => {
    const url = directionsUrl(departing ? address : point, departing ? point : address, 'driving');
    return travelLink(url,label+' · '+u.drive);
  }).join('');
  return `<div class="driver-destination"><b>${esc(u.driver)}</b>${driver}</div>
    <div class="transport-actions">${actions}</div>`;
}

function airportComparison(code, departing, u) {
  const icn = code === 'icn';
  const index = icn ? 0 : 1;
  const airport = D.pages.departure.groups[index];
  const {routes} = departing ? airport : D.pages.transport.sections[index];
  const stay = lang === 'ko' ? '익스테이 동대문' : 'EXTAY Dongdaemun';
  const endpoints = [t(airport.title),stay];
  if (departing) endpoints.reverse();
  const fare = amount => new Intl.NumberFormat(lang,{style:'currency',currency:'KRW',maximumFractionDigits:0}).format(amount);
  const method = (mode,title,facts,content) => {
    const key = (departing ? 'departure' : 'arrival') + '-' + code + '-' + mode;
    return `<details class="trip-method" data-method="${key}">
      <summary id="summary-${key}" aria-controls="panel-${key}">
        <span class="trip-heading">${airportIllustration(mode)}<strong>${esc(title)}</strong>
          <small>${esc(u[mode+'Badge'])}</small>
          <span class="trip-toggle"><span>${esc(u.routeShow)}</span><span>${esc(u.routeHide)}</span>${menuIcon('expand_more','')}</span>
        </span>
        <span class="trip-facts">${facts.map(([label,value],i) => `<span><small>${airportFactIcon(i?'time':'fare')}${esc(label)}</small><b>${esc(value)}</b></span>`).join('')}</span>
      </summary>
      <div class="trip-panel" id="panel-${key}" role="region" aria-labelledby="summary-${key}">
        <h3>${esc(endpoints.join(' → '))}</h3>${content}
        ${departing ? '' : screenLink('transport',menuIcon('directions_walk','')+esc(pageLabel('transport'))+' ↗','trip-walk')}
        <button type="button" class="trip-close" data-close-route>${esc(u.routeClose)} ↑</button>
      </div>
    </details>`;
  };
  const routeSteps = route => departing ? `<p>${esc(t(route.text))}</p>` :
    steps(route.steps.map(step => t(step.title) + ' · ' + t(step.body)));
  const links = route => route.links.map(item => travelLink(item.url,t(item.label),'schedule')).join('');
  const station = icn ? '인천국제공항' : '김포국제공항';
  const stayStation = '동대문역 6번 출구';
  const trainMap = directionsUrl(departing ? stayStation : station, departing ? station : stayStation,'transit');
  const train = routes[0];
  const railFacts = [[u.seoulFare,icn ? fare(4750)+'–'+fare(5350) : fare(1750)],
    icn ? [u.seoulTime,u.railTime] : [u.transfer,u.once]];
  const railGuide = `<p class="trip-route">${departing ? '4 → AREX' : 'AREX → 4'}</p>
    ${routeSteps(train)}
    ${icn ? `<p>T1 ${fare(4750)} / T2 ${fare(5350)}</p><p>${esc(t(D.pages.transport.airportNotes.express))}</p>` :
      `<p class="trip-route">${esc(u.alternate)} · ${departing ? '4 → 5' : '5 → 4'}</p>${routeSteps(routes[1])}`}
    <div class="transport-actions">${travelLink(trainMap,u.map,'map',true)}${links(train)}
      ${travelLink('https://www.airportrailroad.com/train/normal/fare',u.official,'open_in_new')}</div>`;
  // Keep Dongdaemun's day and night routes together under the ICN bus comparison.
  let bus = '';
  if (icn) {
    const buses = routes.slice(1,-1);
    const busGuide = buses.map(route => {
      const walkMap = departing ? directionsUrl(D.address.ko,route.stop,'walking') :
        directionsUrl('동대문종합시장 종로6가 01771',D.address.ko,'walking');
      return `<p class="trip-route">${esc(t(route.title))} · ${esc(t(route.badge))}</p>
        ${routeSteps(route)}<div class="transport-actions">${links(route)}
        ${travelLink(walkMap,departing ? u.walk : u.toStay,'directions_walk')}</div>`;
    }).join('');
    bus = method('bus',u.bus,[[u.adult,t(buses[0].fare)],[u.lines,departing?'6702 · N6701':'6002']],busGuide);
  }
  const taxi = routes.find(route => route.mode === 'taxi');
  const taxiBody = routeSteps(taxi) + taxiGuide(icn,departing,u) +
    `<div class="transport-actions">${links(taxi)}</div>`;
  return `<div class="trip-methods" data-airport-option="${code}">
    ${method('rail',u.rail,railFacts,railGuide)}${bus}
    ${method('taxi',u.taxi,[[u.cabFare,u.meter],[u.eta,u.mapTime]],taxiBody)}
  </div>`;
}

function renderAirportRoutes(root, departing) {
  const u = airportLabels();
  const direction = departing ? 'departure' : 'arrival';
  const selected = $('input:checked',root)?.value || 'icn';
  const opened = new Set($('details',root) ? $$('details[open]',root).map(el => el.dataset.method) : []);
  root.setAttribute('role','region');
  root.setAttribute('aria-label',u.compare);
  root.innerHTML = `<fieldset class="airport-picker"><legend>${esc(u.chooseAirport)}</legend>
    ${['icn','gmp'].map((code,i) => `<label><input type="radio" name="airport-${direction}" value="${code}" ${code===selected?'checked':''}>
      <span>${esc(t(D.pages.departure.groups[i].title))} <small lang="en">${code.toUpperCase()}</small></span></label>`).join('')}
    </fieldset>
    ${airportComparison('icn',departing,u)}${airportComparison('gmp',departing,u)}
    <p class="trip-note">${esc(u.basis)}</p>
    ${departing ? `<p class="trip-note">${esc(u.flightNote)}</p>` : ''}
    ${screenLink('airport-transfers',menuIcon('chevron_left','')+esc(u.back),'trip-back')}`;
  $$('details',root).forEach(el => el.open = opened.has(el.dataset.method));
  root.onclick = event => {
    const close = event.target.closest('[data-close-route]');
    const summary = event.target.closest('summary');
    if (!close && !summary) return;
    const card = event.target.closest('details');
    if (close) {
      card.open = false;
      $('summary',card).focus({preventScroll:true});
    } else if (card.open) return;
    for (const other of $$('details[open]',card.parentElement)) if (other !== card) other.open = false;
    requestAnimationFrame(() => card.scrollIntoView({block:'start',behavior:'instant'}));
  };
  root.onchange = () => positionLauncher();
}

function restaurantDetails(place) {
  const nearby = D.pages.nearby;
  const info = nearby.info[place.id];
  if (!info) return '';
  return `<details class="place-details"><summary>${esc(t(nearby.details))}${menuIcon('expand_more', '')}</summary>
    <address lang="ko">${esc(info.address)}</address>
    <p>${esc(t(info.hours))}</p>
    <small>${esc(t(nearby.hoursNote))}</small>
    <a href="${esc(info.source)}" target="_blank" rel="noopener">${esc(restaurantLabels().detail)} ${menuIcon('open_in_new', '')}</a>
  </details>`;
}

function restaurantLabels(){return({ko:{reviews:'리뷰',places:'곳',detail:'상세',empty:'검색 결과가 없습니다. 다른 키워드를 입력해 보세요.'},en:{reviews:'reviews',places:'places',detail:'Detail',empty:'No matches. Try another search.'},ja:{reviews:'口コミ',places:'店',detail:'詳細',empty:'検索結果がありません。別のキーワードをお試しください。'},zh:{reviews:'条评论',places:'家',detail:'详情',empty:'没有搜索结果，请尝试其他关键词。'}, "zh-TW":{reviews:"條評論",places:"家",detail:"詳情",empty:"沒有搜尋結果，請嘗試其他關鍵字。"}})[lang]}
function renderRestaurantCards(){const p=D.pages.nearby,l=restaurantLabels(),q=restaurantQuery.trim().toLocaleLowerCase(lang);const places=p.places.filter(s=>{const category=restaurantCategory==='all'||(restaurantCategory==='host'?s.host:s.categories.includes(restaurantCategory));const hay=[...Object.values(s.name),t(s.category),t(s.text),p.info[s.id]?.address,...t(s.tags)].join(' ').toLocaleLowerCase(lang);return category&&(!q||hay.includes(q))});const list=$('#restaurantCards'),empty=$('#restaurantsEmpty');if(!list)return;const hostPick=$('#restaurantHostPick');if(hostPick){const showHostPick=restaurantCategory==='host';hostPick.hidden=!showHostPick;hostPick.style.display=showHostPick?'':'none'};list.innerHTML=places.map(s=>'<article tabindex="-1" data-place-id="'+esc(s.id)+'" class="restaurant-card '+(s.host?'is-host':'')+'"><figure class="restaurant-photo">'+placeMedia(s)+'</figure><div class="restaurant-body"><div class="restaurant-top"><h3 class="restaurant-name">'+esc(t(s.name))+'</h3><span class="restaurant-badge">'+esc(t(s.category))+'</span></div><div class="restaurant-rating"><span>'+esc(t(s.walk))+'</span></div><p class="restaurant-note">'+esc(t(s.text))+'</p><div class="restaurant-tags">'+t(s.tags).map(tag=>'<span>'+esc(tag)+'</span>').join('')+'</div>'+restaurantDetails(s)+'<div class="restaurant-actions"><a class="primary" href="'+esc(s.naver)+'" target="_blank" rel="noopener"><span class="mi">location_on</span>Naver</a><a href="'+esc(s.google)+'" target="_blank" rel="noopener"><span class="mi">map</span>Google</a>'+(s.detailUrl?'<a href="'+esc(s.detailUrl)+'" target="_blank" rel="noopener"><span class="mi">open_in_new</span>'+l.detail+'</a>':'')+'</div></div></article>').join('');empty.style.display=places.length?'none':'block';$('#restaurantCount').textContent=places.length;$('#restaurantCategoryLabel').textContent=t(p.categories.find(c=>c.id===restaurantCategory)?.label||p.categories[1].label)}
function renderRestaurants(){const p=D.pages.nearby,l=restaurantLabels();$('.restaurants-hero .section-kicker').textContent=p.kicker;$('.restaurants-hero h2').textContent=pageLabel('restaurants');$('.restaurants-hero p:last-child').textContent=t(p.summary);$('.restaurants-hero').style.backgroundImage="linear-gradient(180deg,rgba(35,26,18,.12),rgba(35,26,18,.86)),url('"+p.hero+"')";$('#restaurantsContent').innerHTML='<div class="restaurants-controls"><div class="restaurants-filter" role="group" aria-label="'+esc(pageLabel('restaurants'))+'">'+p.categories.map(cat=>'<button class="restaurant-chip '+(cat.id===restaurantCategory?'active':'')+'" type="button" data-restaurant-category="'+cat.id+'">'+esc(t(cat.label))+'</button>').join('')+'</div><label class="restaurant-search"><span class="mi">search</span><input id="restaurantSearch" type="search" value="'+esc(restaurantQuery)+'" placeholder="'+esc(t(p.searchPlaceholder))+'"></label></div><section class="restaurant-host-pick" id="restaurantHostPick"><div class="restaurant-host-pick-head"><span class="restaurant-host-pick-icon"><span class="mi">hotel_class</span></span><div><small>HOST’S PICK</small><strong>'+esc(t(p.hostTitle))+'</strong></div></div></section><div class="restaurant-summary"><b><span id="restaurantCount">0</span> '+l.places+'</b><span id="restaurantCategoryLabel"></span></div><div class="restaurants-list" id="restaurantCards"></div><div class="restaurants-empty" id="restaurantsEmpty">'+esc(l.empty)+'</div>';
  const search = $('#restaurantSearch');
  const filters = $$('[data-restaurant-category]');
  function filterBy(category) {
    restaurantCategory = category;
    filters.forEach(button => {
      const selected = button.dataset.restaurantCategory === category;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    renderRestaurantCards();
  }
  filters.forEach(button => {
    button.onclick = () => {
      search.value = restaurantQuery = '';
      filterBy(button.dataset.restaurantCategory);
    };
  });
  search.oninput = () => {
    restaurantQuery = search.value;
    filterBy('all');
  };
  search.setAttribute('aria-label', t(p.searchPlaceholder));
  filterBy(restaurantCategory);
}

function renderWifi() {
  const wifi = D.pages.wifi;
  $('.wifi-hero .page-title').textContent = pageLabel('wifi');
  $('#wifiContent').innerHTML = '<article class="wifi-card wifi-network-section">' +
    '<div class="wifi-network-graphic"><div class="wifi-network-card"><span class="mi">router</span><div><span>' +
    esc(t(wifi.networkLabel)) + '</span><strong>' + esc(wifi.network) + '</strong></div><button class="mini-btn" data-copy="' +
    esc(wifi.network) + '">' + esc(t(D.ui.copy)) + '</button></div><div class="wifi-network-card featured"><span class="mi">vpn_key</span>' +
    '<div class="wifi-access-label"><span>' + esc(t(wifi.accessLabel)) + '</span><p>' + esc(t(wifi.access)) +
    '</p></div></div><div class="wifi-visual-grid wifi-network-tips"><div class="wifi-visual-card"><span class="mi">wifi</span><div><strong>' +
    esc(t(wifi.tipLabel)) + '</strong><span>' + esc(t(wifi.tip)) + '</span></div></div></div></div></article>';
}
function sourceLink(d){const labels=({ko:['사용 설명서 보기','조작 도해 자료 보기'],en:['View user manual','View operation diagram'],ja:['取扱説明書を見る','操作図を見る'],zh:['查看使用说明书','查看操作图'], "zh-TW":["檢視使用說明書","檢視操作圖"]})[lang]||['사용 설명서 보기','조작 도해 자료 보기'];const links=[],manual=t(d.manualUrl),diagram=t(d.guideSourceUrl);if(manual)links.push([manual,labels[0]]);if(diagram)links.push([diagram,labels[1]]);return links.map(x=>'<a class="official-manual-link" href="'+esc(x[0])+'" target="_blank" rel="noopener"><span class="mi">menu_book</span><span>'+esc(x[1])+'</span><span aria-hidden="true">↗</span></a>').join('')}
function guideVisual(d){const localized=t(d.guideImages);const images=(localized||[d.guideImage]).map(t).filter(Boolean);if(!images.length)return '';const label=t(d.name||d.title)||'Operation guide';const figures=images.map((image,i)=>'<figure class="device-guide-visual"><button class="image-zoom" type="button"'+(images.length>1?' data-device-guide-index="'+i+'"':'')+' data-fullscreen-image="'+esc(image)+'" data-fullscreen-title="'+esc(label)+'"><img src="'+esc(image)+'" alt="'+esc(label)+(images.length>1?' '+(i+1):'')+'" loading="lazy"></button>'+(images.length>1?'<span class="device-guide-page" aria-hidden="true">'+String(i+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0')+'</span>':'')+'</figure>').join('');if(images.length===1)return figures;return '<div class="device-guide-swipe-label" aria-hidden="true"><span>SWIPE</span><span class="mi">swipe</span><span>LEFT / RIGHT</span></div><div class="device-guide-carousel" role="region" aria-label="'+esc(label)+'" tabindex="0">'+figures+'</div>'}
function modelLine(d){if(!d.model)return '';const label=({ko:'모델명',en:'Model',ja:'モデル名',zh:'型号', "zh-TW":"型號"})[lang]||'모델명';return '<p class="device-model"><span>'+esc(label)+':</span><strong>'+esc(t(d.model))+'</strong></p>'}
function deviceIcon(key){const paths={climate:'<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0Z"/><path d="M12 7v9"/><path d="M8 5H5M8 9H6"/>',microwave:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M15 5v14M5.5 8.5h6v7h-6z"/><circle cx="18" cy="9" r="1"/><circle cx="18" cy="13" r="1"/><path d="M17 16.5h2"/>',cooktop:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="11" r="5"/><circle cx="12" cy="11" r="2.5"/><path d="M7 18h10"/>',purifier:'<path d="M12 2C9 6 6 9.3 6 13a6 6 0 0 0 12 0c0-3.7-3-7-6-11Z"/><path d="M9 14.2c.7 1.2 1.7 1.8 3 1.8"/>',fridge:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M5 11h14M9 6v2.5M9 14v3"/>',guestbox:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9M8 5l9 4.5"/>',washer:'<rect x="3" y="2.5" width="18" height="19" rx="2"/><circle cx="12" cy="13" r="5.5"/><path d="M6 6h5M17 6h1M9 13c1 2 3 3 5 2"/>'};return '<svg class="device-icon-svg" viewBox="0 0 24 24" width="27" height="27" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(paths[key]||paths.guestbox)+'</svg>'}
function cautionBox(d){const value=t(d.caution);if(!value)return '';const label=({ko:'주의사항',en:'Caution',ja:'注意事項',zh:'注意事项', "zh-TW":"注意事項"})[lang]||'주의사항';return '<aside class="device-caution"><strong>'+esc(label)+'</strong><p>'+esc(value)+'</p></aside>'}
function deviceCard(d,icon){return '<article class="device"><div class="device-header"><span class="circle">'+deviceIcon(icon)+'</span><div><h3>'+esc(t(d.name))+'</h3></div></div><div class="device-body">'+modelLine(d)+(d.summary?'<p class="device-summary">'+esc(t(d.summary))+'</p>':'')+(d.showPhoto?imageFigure(d.image,t(d.name)):'')+steps(d.steps)+cautionBox(d)+guideVisual(d)+sourceLink(d)+'</div></article>'}
function laundryDevice(laundry) {
  return {name: laundry.title, image: laundry.photo, showPhoto: true, steps: laundry.sections[0].steps};
}
function renderGuides() {
  const p = D.pages.appliances;
  const l = D.pages.laundry;
  const washer = laundryDevice(l);
  const [climate, lounge] = p.devices;
  const devices = {climate, tv: p.tv, lounge, laundry: washer};
  const labels = menuText().entries;
  $('.screen[data-screen="appliances"] .page-title').textContent = labels[6][0];
  const action = name => {
    const device = devices[name];
    return screenLink(name, '<img loading="lazy" src="' + esc(device.image) + '" alt=""><span>' +
      esc(t(device.name)) + menuIcon('chevron_right', '') + '</span>', 'device-action');
  };
  const deviceGroup = (heading, ids) => '<section class="device-group"><h3>' + esc(heading) +
    '</h3><div class="device-actions">' + ids.map(action).join('') + '</div></section>';
  $('#appliancesContent').innerHTML = applianceNoticeMarkup() +
    deviceGroup(phrase('객실 가전','In the room','客室の家電','客房电器','客房家電'), ['climate','tv']) +
    deviceGroup(t(lounge.name), ['lounge','laundry']) + '</div>' +
    screenLink('facilities', esc(menuText().facilities[1]) + menuIcon('chevron_right', ''), 'travel-back');
  for (const name of devicePages) {
    const device = devices[name];
    const icon = name === 'climate' ? deviceIcon('climate') : menuIcon(name === 'tv' ? 'tv' : 'room_service', '');
    screens.get(name).innerHTML = screenLink('appliances', menuIcon('arrow_forward', 'back-icon') + esc(labels[6][0]), 'travel-back') +
      '<article class="device"><div class="device-header"><span class="circle">' + icon +
      '</span><h2>' + esc(t(device.name)) + '</h2></div><div class="device-body">' +
      imageFigure(device.image, t(device.name)) + steps(device.steps) + '</div></article>' +
      screenLink(name === 'lounge' ? 'facilities' : 'rules', esc(name === 'lounge' ? menuText().facilities[1] : pageLabel('rules')) +
        menuIcon('chevron_right', ''), 'travel-back');
  }
  renderFacilities();
  $('.screen[data-screen="laundry"] .page-title').textContent=pageLabel('laundry');$('#laundryContent').innerHTML=deviceCard(washer,'washer');const w=D.pages.trash;$('.screen[data-screen="trash"] .page-title').textContent=t(w.title);$('#trashContent').innerHTML='<article class="device trash-guide-card"><div class="device-header"><span class="circle"><span class="mi">delete_sweep</span></span><div><h3>'+esc(t(w.sections[0].title))+'</h3></div></div><div class="device-body"><p>'+esc(t(w.summary))+'</p>'+steps(w.sections[0].steps)+imageFigure(w.hero,t(w.title))+'</div></article>';}
// Room IDs and photo assignments checked against the property's four Booking.com
// albums. Shared or inconclusive photos remain in the general gallery only.
// The two city-view bedroom photos are property images 653674061 and 653674063.
const roomTypes = [
  { id:'twin', area:20, photos:['006','008'],
    title:['스탠다드 트윈룸','Standard Twin Room','スタンダード ツインルーム','标准双床间','標準雙床房'] },
  { id:'queen', area:20, photos:['001','011','016','002','010','003','020'],
    title:['스탠다드 퀸룸 - 퀸침대 2개','Standard Queen Room with Two Queen Beds','スタンダード クイーンルーム クイーンベッド2台','标准大号床间（两张大号床）','標準加大雙人床房（兩張加大雙人床）'] },
  { id:'deluxe', area:22, photos:['017','036','046','018','019'],
    title:['디럭스 퀸룸','Deluxe Queen Room','デラックス クイーンルーム','豪华大号床间','豪華加大雙人床房'] },
  { id:'triple', area:25, photos:['triple-room','triple-sofa','009'],
    title:['트리플룸 - 도시 전망','Triple Room with City View','トリプルルーム シティビュー','市景三人间','市景三人房'] }
];
const galleryGroups = D.galleryCategories.map(group => {
  if (group.id !== 'rooms') return group;
  return {...group, items:[...group.items,
    ['/assets/images/rooms/triple-room.jpg',{ko:'트리플룸 침대와 소파',en:'Triple room bed and sofa',ja:'トリプルルームのベッドとソファ',zh:'三人间的床和沙发','zh-TW':'三人房的床和沙發'}],
    ['/assets/images/rooms/triple-sofa.jpg',{ko:'트리플룸 창가 소파',en:'Sofa by the triple room window',ja:'トリプルルームの窓辺のソファ',zh:'三人间的窗边沙发','zh-TW':'三人房的窗邊沙發'}]
  ]};
});
const galleryPhotos = new Map(galleryGroups.flatMap(group => group.items)
  .map(item => [item[0].split('/').pop().split('.')[0],item]));
let galleryRoom = null;

function galleryAlbums() {
  if (!galleryRoom) return galleryGroups;
  return [
    {id:'rooms', label:galleryGroups.find(group => group.id === 'rooms').label,
      items:galleryRoom.photos.map(id => galleryPhotos.get(id))},
    {id:'bathroom', label:galleryGroups.find(group => group.id === 'bathroom').label,
      heading:phrase('전용 욕실 예시','Private bathroom example','専用バスルームの一例','独立浴室示例','私人衛浴範例'),
      items:['bathroom','shower'].map(id => galleryPhotos.get(id))},
    ...galleryGroups.filter(group => group.id === 'lounge' || group.id === 'facilities')
  ];
}

function currentGalleryItems(albums = galleryAlbums()) {
  return albums.filter(group => galleryCategory === 'all' || group.id === galleryCategory)
    .flatMap(group => group.items);
}

function renderRoomDirectory() {
  const directory = $('#roomDirectory');
  const title = phrase('객실별 사진','View rooms','客室別の写真','按房型查看','按房型查看');
  const bath = phrase('전용 욕실','Private bathroom','専用バスルーム','独立浴室','私人衛浴');
  const allSpaces = phrase('공간별 사진','All spaces','スペース別の写真','按空间查看','按空間查看');
  const heading = $('.gallery-head h2');
  heading.textContent = galleryRoom ? phrase(...galleryRoom.title) : pageLabel('gallery');
  $('#stayStory').hidden = !!galleryRoom;
  if (galleryRoom) {
    const back = phrase('객실 목록으로','All rooms','客室一覧へ','返回房型列表','返回房型列表');
    directory.innerHTML = screenLink('gallery',menuIcon('chevron_left','')+esc(back),'room-back',' data-section="roomDirectory"') +
      `<p class="room-amenities">${galleryRoom.area} m² · ${esc(bath)} · Wi-Fi</p>`;
    return;
  }
  const cards = roomTypes.map(room => {
    const url = guideUrl('gallery');
    url.searchParams.set('room',room.id);
    return `<a class="room-choice" data-go="gallery" data-room="${room.id}" href="${esc(url.href)}">
      <img src="${esc(galleryPhotos.get(room.photos[0])[0])}" alt="" loading="lazy">
      <span><strong>${esc(phrase(...room.title))}</strong><small>${room.area} m² · ${esc(bath)}</small></span>
      ${menuIcon('chevron_right','')}</a>`;
  }).join('');
  directory.innerHTML = `<h3>${esc(title)}</h3>${cards}<h3 class="space-title">${esc(allSpaces)}</h3>`;
}

function renderGallery() {
  renderRoomDirectory();
  const albums = galleryAlbums();
  const categories = [{id:'all', label:phrase('전체','All','すべて','全部','全部')}, ...albums];
  if (!categories.some(c => c.id === galleryCategory)) galleryCategory = 'all';
  const tabs = $('#galleryCategoryTabs'), magazine = $('#galleryMagazine');
  tabs.setAttribute('aria-label', pageLabel('gallery'));
  tabs.classList.toggle('room-filters', !!galleryRoom);
  tabs.innerHTML = categories.map(category => {
    const selected = category.id === galleryCategory;
    return `<button class="gallery-category${selected ? ' active' : ''}" type="button" aria-pressed="${selected}" data-gallery-category="${category.id}">${esc(t(category.label))}</button>`;
  }).join('');
  magazine.dataset.category = galleryCategory;
  magazine.classList.toggle('room-albums', !!galleryRoom);
  const zoom = phrase('크게 보기','Enlarge','拡大','放大','放大');
  let index = 0;
  function photo([src, label]) {
    const order = index++;
    const number = String(order+1).padStart(2,'0');
    const alt = esc(t(label));
    return `<button class="${galleryRoom ? 'room-photo' : 'gallery-magazine-card'}" type="button"
      data-gallery-lightbox-index="${order}" data-fullscreen-image="${esc(src)}" data-fullscreen-title="${alt}"
      aria-label="${alt} ${zoom} ${order+1}"><img src="${esc(src)}" alt="${alt}" loading="lazy" decoding="async">${galleryRoom ? '' : '<span>'+number+'</span>'}</button>`;
  }
  magazine.innerHTML = galleryRoom
    ? albums.filter(group => galleryCategory === 'all' || galleryCategory === group.id)
      .map(group => `<section class="room-album"><h3>${esc(group.heading || t(group.label))}</h3>
        <div class="room-images${galleryRoom.id === 'triple' && group.id === 'rooms' ? ' room-images-full' : ''}">${group.items.map(photo).join('')}</div></section>`).join('')
    : currentGalleryItems(albums).map(photo).join('');
}
function clampLightbox(value,min,max){return Math.max(min,Math.min(max,value));}
function applyLightboxTransform(){const image=$('#imageLightboxImg'),lightbox=$('#imageLightbox'),stage=$('#imageLightboxStage');if(!image||!lightbox||!stage||!lightboxBaseWidth||!lightboxBaseHeight)return;const width=lightboxBaseWidth*lightboxScale,height=lightboxBaseHeight*lightboxScale,maxX=Math.max(0,(width-stage.clientWidth)/2),maxY=Math.max(0,(height-stage.clientHeight)/2);lightboxOffsetX=clampLightbox(lightboxOffsetX,-maxX,maxX);lightboxOffsetY=clampLightbox(lightboxOffsetY,-maxY,maxY);image.style.setProperty('--lightbox-width',width.toFixed(1)+'px');image.style.setProperty('--lightbox-height',height.toFixed(1)+'px');image.style.setProperty('--lightbox-x',lightboxOffsetX.toFixed(1)+'px');image.style.setProperty('--lightbox-y',lightboxOffsetY.toFixed(1)+'px');lightbox.classList.toggle('is-zoomed',lightboxScale>1.01);}
function measureLightboxImage(){const image=$('#imageLightboxImg'),lightbox=$('#imageLightbox'),stage=$('#imageLightboxStage');if(!image?.naturalWidth||!image.naturalHeight||!stage?.clientWidth||!stage.clientHeight)return;const fit=Math.min(stage.clientWidth/image.naturalWidth,stage.clientHeight/image.naturalHeight);lightboxBaseWidth=image.naturalWidth*fit;lightboxBaseHeight=image.naturalHeight*fit;applyLightboxTransform();lightbox.classList.add('is-image-ready');}
function resetLightboxZoom(){lightboxScale=1;lightboxOffsetX=0;lightboxOffsetY=0;lightboxBaseWidth=0;lightboxBaseHeight=0;lightboxSwipeStartX=null;lightboxGesture=null;lightboxGestureMoved=false;lightboxPointers.clear();const image=$('#imageLightboxImg'),lightbox=$('#imageLightbox');image?.style.removeProperty('--lightbox-width');image?.style.removeProperty('--lightbox-height');image?.style.setProperty('--lightbox-x','0px');image?.style.setProperty('--lightbox-y','0px');lightbox?.classList.remove('is-zoomed','is-image-ready');}
function updateLightbox(){const item=lightboxItems[lightboxIndex];if(!item)return;resetLightboxZoom();const image=$('#imageLightboxImg'),caption=$('#imageLightboxCaption'),count=$('#imageLightboxCount'),lightbox=$('#imageLightbox');image.onload=()=>requestAnimationFrame(measureLightboxImage);image.src=item[0];image.alt=t(item[1])||'';caption.textContent=t(item[1])||'';count.textContent=lightboxItems.length>1?(lightboxIndex+1)+' / '+lightboxItems.length:'';lightbox.classList.toggle('has-gallery',lightboxItems.length>1);if(image.complete&&image.naturalWidth)requestAnimationFrame(measureLightboxImage);}
function openImageLightbox(src,title,items=[],index=0){lightboxItems=items.length?items:[[src,title||'']];lightboxIndex=Math.max(0,Math.min(Number(index)||0,lightboxItems.length-1));updateLightbox();$('#imageLightbox').classList.add('open');$('#imageLightboxBackdrop').classList.add('open');document.body.classList.add('image-lightbox-open');requestAnimationFrame(measureLightboxImage);}
function closeImageLightbox(){$('#imageLightbox').classList.remove('open');$('#imageLightboxBackdrop').classList.remove('open');document.body.classList.remove('image-lightbox-open');resetLightboxZoom();}
function moveLightbox(delta){if(lightboxItems.length<2)return;lightboxIndex=(lightboxIndex+delta+lightboxItems.length)%lightboxItems.length;updateLightbox();}
function updateHeroMotion(){const hero=$('.landing-hero'),isHome=document.body.classList.contains('is-home'),trigger=hero?Math.max(10,hero.offsetHeight-72):10;document.body.classList.toggle('hero-scrolled',isHome&&window.scrollY>=trigger);}
function updateGalleryParallax(){if(reduceMotion)return;const vh=window.innerHeight||document.documentElement.clientHeight||720;$$('.gallery-magazine-card img').forEach(img=>{const rect=img.getBoundingClientRect();if(rect.bottom<0||rect.top>vh)return;const center=rect.top+rect.height/2,offset=(center-vh/2)/vh,y=Math.max(-10,Math.min(10,-offset*18));img.style.setProperty('--parallax-y',y.toFixed(1)+'px');});}
function requestGalleryParallax(){if(parallaxTick)return;parallaxTick=true;requestAnimationFrame(()=>{parallaxTick=false;updateGalleryParallax();});}
function matchingTargets(root,selector){return [...(root.matches?.(selector)?[root]:[]),...(root.querySelectorAll?.(selector)||[])];}
function observeMotionTargets(root=document){if(!root)return;staggerGroups.forEach(selector=>matchingTargets(root,selector).forEach(group=>[...group.children].forEach((el,i)=>el.style.setProperty('--stagger',Math.min(i,8)*55+'ms'))));const motion=matchingTargets(root,motionSelector),media=matchingTargets(root,mediaSelector),carousels=matchingTargets(root,carouselSelector);motion.forEach(el=>el.classList.add('motion-item'));media.forEach(el=>el.classList.add('motion-media'));carousels.forEach(carousel=>{carousel.classList.add('motion-carousel');[...carousel.children].forEach((child,i)=>{child.classList.add('motion-carousel-card');child.style.setProperty('--carousel-stagger',Math.min(i,6)*90+'ms');});});const targets=[...new Set([...motion,...media,...carousels])];targets.forEach(el=>{if(el.dataset.motionObserved)return;el.dataset.motionObserved='true';if(reduceMotion||!revealObserver)el.classList.add('is-visible');else revealObserver.observe(el);});}
function markScreenExiting(previousName,nextName){if(reduceMotion||!previousName||previousName===nextName)return;$$('.screen.is-exiting').forEach(el=>el.classList.remove('is-exiting'));const previous=$('.screen.active[data-screen="'+previousName+'"]');if(!previous)return;previous.classList.add('is-exiting');clearTimeout(pageTransitionTimer);pageTransitionTimer=setTimeout(()=>previous.classList.remove('is-exiting'),260);}
function refreshMotionForScreen(name){observeMotionTargets($('.screen[data-screen="'+name+'"]')||document);setTimeout(()=>{updateHeroMotion();requestGalleryParallax();},80);}
function playBrandIntro() {
  const intro = $('#brandIntro');
  if (!intro) return;
  if (reduceMotion || !document.body.classList.contains('is-home')) {
    intro.remove();
    return;
  }
  const seenKey = 'extay-dongdaemun-brand-intro-v7';
  try {
    if (sessionStorage.getItem(seenKey) === '1') {
      intro.remove();
      return;
    }
    sessionStorage.setItem(seenKey, '1');
  } catch {
    // The decorative entry animation can still play without storage.
  }
  intro.hidden = false;
  intro.classList.add('is-running');
  setTimeout(() => {
    intro.classList.add('is-leaving');
    setTimeout(() => intro.remove(), 1440);
  }, 2000);
}

function clearHeroSlideClasses(){document.body.classList.remove('hero-slide-2','hero-slide-3','hero-slide-4','hero-slide-5');}
function updateHeroSlideState(){$$('.landing-hero .hero-photo').forEach((photo,index)=>photo.classList.toggle('is-active',index===heroSlideIndex));$$('.hero-slide-bar').forEach((bar,index)=>{const active=index===heroSlideIndex;bar.classList.toggle('is-active',active);if(active)bar.setAttribute('aria-current','true');else bar.removeAttribute('aria-current');});}
function scheduleHeroAuto(){clearTimeout(heroAutoTimer);if(reduceMotion||heroAutoComplete||heroSlideIndex>=heroSlideCount-1||!document.body.classList.contains('hero-carousel-ready')||!document.body.classList.contains('is-home'))return;heroAutoTimer=setTimeout(()=>{heroAutoTimer=0;if(!document.body.classList.contains('hero-carousel-ready')||!document.body.classList.contains('is-home'))return;setHeroSlide(heroSlideIndex+1,false);if(heroSlideIndex>=heroSlideCount-1)heroAutoComplete=true;else scheduleHeroAuto();},heroAutoDelay);}
function setHeroSlide(index,restartAuto=true){if(!document.body.classList.contains('hero-carousel-ready'))return;heroSlideIndex=(index+heroSlideCount)%heroSlideCount;clearHeroSlideClasses();updateHeroSlideState();if(restartAuto){heroAutoComplete=true;clearTimeout(heroAutoTimer);}}
function moveHeroSlide(delta){setHeroSlide(heroSlideIndex+delta);}
function armHeroCarousel() {
  document.body.classList.add('hero-carousel-ready');
  heroSlideIndex = 0;
  heroAutoComplete = false;
  updateHeroSlideState();
  scheduleHeroAuto();
}

const launcher = $('#conciergeWidget');
let lastScroll = 0;
let launcherFrame = 0;

function resetLauncherPosition() {
  lastScroll = Math.max(0, window.scrollY);
  launcher.classList.remove('scroll-hidden');
  launcher.style.removeProperty('--lift');
  positionLauncher();
}

function positionLauncher() {
  if (launcherFrame) return;
  launcherFrame = requestAnimationFrame(() => {
    launcherFrame = 0;
    if (launcher.classList.contains('scroll-hidden')) return;
    if (document.body.matches('.is-home:not(.hero-scrolled)')) {
      launcher.style.removeProperty('--lift');
      return;
    }
    // Clear map actions and other controls that share the bottom right corner.
    const left = launcher.getBoundingClientRect().left;
    const bottom = $('.bottom').getBoundingClientRect().top - 12;
    const actions = $$('.screen.active :is(.restaurant-actions,.leg-links,.trip-close,.trip-walk,.driver-destination button,.trip-choice,.arrival-taxi,.arrival-steps .image-zoom,#galleryCategoryTabs,.room-choice,.getting-actions,.transport-actions,.ota-link-list,.place-details a)');
    const rects = actions.map(el => el.getBoundingClientRect())
      .filter(rect => rect.right > left && rect.top < bottom && rect.bottom > bottom - 180)
      .sort((a, b) => b.bottom - a.bottom);
    let lift = 0;
    for (const rect of rects) {
      if (rect.bottom > bottom - lift - 52 && rect.top < bottom - lift) {
        lift = bottom - rect.top + 8;
      }
    }
    launcher.style.setProperty('--lift', lift + 'px');
  });
}

function onGuideScroll() {
  syncArrivalNav();
  const y = Math.max(0, window.scrollY);
  if (Math.abs(y - lastScroll) >= 8 || y === 0) {
    const hide = y > lastScroll && y > 24;
    launcher.classList.toggle('scroll-hidden', hide);
    if (hide && !$('#chatGreeting').hidden) dismissChatGreeting();
    lastScroll = y;
  }
  positionLauncher();
}

function initMotion() {
  window.addEventListener('scroll', onGuideScroll, { passive: true });
  window.addEventListener('resize', positionLauncher);
  window.addEventListener('resize', syncArrivalNav);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(syncArrivalNav);
    observer.observe(arrivalNav);
    observer.observe($('.top'));
  }
  document.addEventListener('toggle', positionLauncher, true);
  document.addEventListener('click', positionLauncher);
  window.addEventListener('scroll', updateHeroMotion, { passive: true });
  window.addEventListener('resize', updateHeroMotion);
  document.body.classList.add('motion-ready');
  armHeroCarousel();
  updateHeroMotion();

  if (reduceMotion) {
    observeMotionTargets();
    return;
  }

  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }), { threshold:.1, rootMargin:'0px 0px -5% 0px' });
  }
  observeMotionTargets();
  requestGalleryParallax();
  let mutationQueued = false;
  motionMutationObserver = new MutationObserver(records => {
    if (mutationQueued || !records.some(record => record.addedNodes.length)) return;
    mutationQueued = true;
    queueMicrotask(() => {
      mutationQueued = false;
      observeMotionTargets();
    });
  });
  motionMutationObserver.observe(document.body, { childList:true, subtree:true });
  window.addEventListener('scroll', requestGalleryParallax, { passive: true });
  window.addEventListener('resize', requestGalleryParallax);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') scheduleHeroAuto();
    else clearTimeout(heroAutoTimer);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) scheduleHeroAuto();
  });
}

function renderGuidebook() {
  const labels = menuText();
  $('.guidebook-hero h2').textContent = t(D.navigation.tabs)[2];
  $('.guidebook-hero p:last-child').textContent = t(D.navigation.guideIntro);
  const rows = menuEntries.slice(2, 9).map(([name, icon], index) => {
    const [title, subtitle] = labels.entries[index + 2];
    return screenLink(name, navIcon(icon) +
      '<span class="menu-copy"><strong>' + esc(title) + '</strong><small>' + esc(subtitle) + '</small></span>' +
      menuIcon('chevron_right', 'menu-chevron'), 'menu-link');
  });
  $('#homeGuideRows').innerHTML = rows.join('');
  $('#guidebookContent').innerHTML = '<div class="guidebook-index">' + rows.join('') +
    '<button class="btn primary" id="printGuide">' + menuIcon('menu_book', '') + esc(t(D.ui.print)) + '</button></div>';
  $('#printGuide').onclick = () => print();
}

function renderChatLauncher(){const labels={ko:['익스테이 동대문 챗봇 열기','상담창 닫기'],en:['Open Extay Dongdaemun chat','Close chat'],ja:['Extay Dongdaemun チャットを開く','チャットを閉じる'],zh:['打开 Extay Dongdaemun 聊天','关闭聊天'], "zh-TW":["開啟 Extay Dongdaemun 聊天","關閉聊天"]};const [open,close]=labels[lang]||labels.en;const messages={ko:['숙소 컨시어지','무엇을 도와드릴까요?'],en:['Stay Concierge','How can I help you?'],ja:['宿泊案内','何かお困りですか？'],zh:['住宿助手','有什么可以帮您？'], "zh-TW":["住宿助手","有什麼可以幫您？"]};const [label,message]=messages[lang]||messages.en;$('#chatLauncherLabel').textContent=label;$('#chatLauncherMessage').textContent=message;$('#openChatFab').setAttribute('aria-label',message+' · '+label+' · '+open);$('#openChatFab').title=open;const compact={ko:'숙소 안내',en:'Stay Guide',ja:'宿泊案内',zh:'住宿指南', "zh-TW":"住宿指南"};const dismiss={ko:'말풍선 닫기',en:'Dismiss greeting',ja:'案内を閉じる',zh:'关闭提示', "zh-TW":"關閉提示"};$('#chatLauncherCompact').textContent=compact[lang]||compact.en;$('#dismissChatGreeting').setAttribute('aria-label',dismiss[lang]||dismiss.en);$('#closeChat').setAttribute('aria-label',close);}
let chatReturnFocus=null;
let chatGreetingTimer=null,chatGreetingObserver=null,chatGreetingStarted=false;
const chatGreetingSessionKey='extay-dongdaemun-chat-greeting-v1';
function dismissChatGreeting(){clearTimeout(chatGreetingTimer);chatGreetingObserver?.disconnect();document.removeEventListener('visibilitychange',tryShowChatGreeting);chatGreetingStarted=true;const greeting=$('#chatGreeting');const restoreFocus=greeting.contains(document.activeElement);greeting.hidden=true;if(restoreFocus)$('#openChatFab').focus();try{sessionStorage.setItem(chatGreetingSessionKey,'1')}catch(error){}}
function tryShowChatGreeting(){if(chatGreetingStarted||document.visibilityState==='hidden'||getComputedStyle($('#conciergeWidget')).visibility!=='visible')return;chatGreetingStarted=true;chatGreetingObserver?.disconnect();document.removeEventListener('visibilitychange',tryShowChatGreeting);$('#chatGreeting').hidden=false;try{sessionStorage.setItem(chatGreetingSessionKey,'1')}catch(error){}chatGreetingTimer=setTimeout(dismissChatGreeting,5000);}
function initChatGreeting(){try{if(sessionStorage.getItem(chatGreetingSessionKey)==='1'){chatGreetingStarted=true;return}}catch(error){}chatGreetingObserver=new MutationObserver(tryShowChatGreeting);chatGreetingObserver.observe(document.body,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});document.addEventListener('visibilitychange',tryShowChatGreeting);tryShowChatGreeting();}

function renderChatLabels(){
const ui={
ko:{scope:'숙소 이용 안내만 답변합니다.',suggestions:['체크인은 몇 시야?','와이파이 알려줘','동대문역에서 어떻게 가?'],copied:'복사했습니다',menu:'메뉴',close:'메뉴 닫기',language:'언어 선택'},
en:{scope:'Ask about your stay at Extay Dongdaemun.',suggestions:['What time is check-in?','What is the Wi-Fi password?','How do I get here from Dongdaemun Station?'],copied:'Copied',menu:'Menu',close:'Close menu',language:'Select language'},
ja:{scope:'Extay Dongdaemunの宿泊案内についてお答えします。',suggestions:['チェックインは何時ですか？','Wi-Fiのパスワードは？','東大門駅からの行き方は？'],copied:'コピーしました',menu:'メニュー',close:'メニューを閉じる',language:'言語を選択'},
zh:{scope:'为您解答 Extay Dongdaemun 住宿相关问题。',suggestions:['几点可以入住？','Wi-Fi密码是什么？','从东大门站怎么走？'],copied:'已复制',menu:'菜单',close:'关闭菜单',language:'选择语言'},
'zh-TW':{scope:'為您解答 Extay Dongdaemun 住宿相關問題。',suggestions:['幾點可以入住？','Wi-Fi密碼是什麼？','從東大門站怎麼走？'],copied:'已複製',menu:'選單',close:'關閉選單',language:'選擇語言'}
}[lang];
$('.chat-head p').textContent=ui.scope;$$('.suggestion').forEach((button,index)=>button.textContent=ui.suggestions[index]);$('#toast').textContent=ui.copied;$('#menuTop').setAttribute('aria-label',ui.menu);$('#menuPanel').setAttribute('aria-label',ui.menu);$('#closeMenu').setAttribute('aria-label',ui.close);$('#homeLangToggle').setAttribute('aria-label',ui.language);
}
function renderGuestHelp() {
  const heading = phrase('안내가 더 필요하신가요?', 'Need a little help?', 'お困りですか？', '需要更多帮助吗？', '需要更多協助嗎？');
  for (const name of ['wifi', 'appliances', 'facilities', ...servicePages, 'rules', 'guidebook']) {
    const screen = screens.get(name);
    let help = $('.guide-help', screen);
    if (!help) {
      help = document.createElement('aside');
      help.className = 'guide-help';
      screen.append(help);
    }
    help.innerHTML = `<h3>${esc(heading)}</h3><p>${esc(t(D.contact))}</p>${contactGuide()}`;
  }
}

function renderAll(){renderChatLauncher();renderChatLabels();document.documentElement.lang=lang;$('#homeLangText').textContent=langCode[lang];renderMenu();renderHome();$('#conciergeGreeting').textContent=c().greeting;renderStayStory();renderCheckin();renderRulesPage();renderBookingLinks();renderTransport();renderRestaurants();tours.render();renderWifi();renderGuides();renderGallery();renderGuidebook();renderGuestHelp();$('.chat-log .msg.bot').textContent=c().hello;$('.chat-note').textContent=c().note;$('#chatInput').placeholder=c().question;}
function show(name, push = true, placeId = '', sectionId = '', roomId = '') {
  if (push) rememberVisit();
  const visit = push ? null : visits.get(currentEntry);
  if (!screens.has(name)) name = 'home';
  if ($('#taxiDialog').open) $('#taxiDialog').close();
  const previous = $('.screen.active')?.dataset.screen || '';
  if (name === 'gallery') {
    const id = push ? roomId : new URL(location.href).searchParams.get('room');
    galleryRoom = roomTypes.find(room => room.id === id) || null;
    galleryCategory = visit?.gallery || 'all';
    renderGallery();
  }
  restoreVisit(name, visit);
  if (push && (name === 'airport' || name === 'airport-departure')) {
    $$('details.trip-method[open]', screens.get(name)).forEach(card => card.open = false);
  }
  if (placeId && name === 'restaurants') {
    restaurantCategory = 'all';
    restaurantQuery = '';
    renderRestaurants();
  }
  if (placeId && name === 'tours') {
    tours.restore({selectedCourse: 0, category: 'all', query: ''});
  }
  markScreenExiting(previous, name);
  screens.forEach((screen, id) => screen.classList.toggle('active', id === name));

  renderActiveNavigation(name);
  const ready = document.body.classList.contains('motion-ready');
  const carouselReady = document.body.classList.contains('hero-carousel-ready');
  document.body.className = 'is-' + name + (ready ? ' motion-ready' : '') +
    (carouselReady ? ' hero-carousel-ready' : '');
  updateHeroSlideState();
  closeHomeLanguage();
  closeMenu();
  syncArrivalNav();
  const section = sectionId && screens.get(name).querySelector('#' + CSS.escape(sectionId));
  const card = section || (placeId && $$('[data-place-id]', screens.get(name)).find(item => item.dataset.placeId === placeId));
  if (card) {
    if (!$('#chatGreeting').hidden) dismissChatGreeting();
    const details = section ? $('.contact-guide, .checkin-parking-card', section) : $('details', card);
    if (details) details.open = true;
    card.classList.add('is-visible');
    // Scroll the window only. The exiting page temporarily overflows the app wrapper.
    const top = window.scrollY + card.getBoundingClientRect().top - $('.top').offsetHeight - (name === 'transport' ? arrivalNav.offsetHeight : 0) - 10;
    window.scrollTo({top, behavior: 'instant'});
    card.focus({ preventScroll: true });
  } else {
    window.scrollTo({ top: visit?.y ?? 0, behavior: 'instant' });
  }
  updateHeroMotion();
  resetLauncherPosition();
  refreshMotionForScreen(name);
  if (name === 'home') scheduleHeroAuto();
  else clearTimeout(heroAutoTimer);
  if (push) {
    updateGuideUrl(name);
    if (!card) focusScreen(name);
  }
}

function focusScreen(name) {
  const heading = $('h1, h2', screens.get(name));
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function openMenu() {
  if (menuPanel.open) return;
  menuPanel.classList.add('open');
  menuPanel.showModal();
  menuPanel.scrollTop = 0;
  $('#menuTop').setAttribute('aria-expanded', 'true');
}

function closeMenu() {
  if (!menuPanel.open) return;
  menuPanel.close();
  menuPanel.classList.remove('open');
  $('#menuTop').setAttribute('aria-expanded', 'false');
}
function openChat(){dismissChatGreeting();const panel=$('#chatPanel');if(!panel.classList.contains('open'))chatReturnFocus=document.activeElement;panel.inert=false;panel.classList.add('open');$('#chatBackdrop').classList.add('open');$('#openChatFab').setAttribute('aria-expanded','true');setTimeout(()=>{if(panel.classList.contains('open'))$('#chatInput').focus()},80)}function closeChat(){const panel=$('#chatPanel');if(!panel.classList.contains('open'))return;panel.classList.remove('open');panel.inert=true;$('#chatBackdrop').classList.remove('open');$('#openChatFab').setAttribute('aria-expanded','false');if(chatReturnFocus?.isConnected)chatReturnFocus.focus();chatReturnFocus=null;}
function answer(q){const s=q.toLowerCase();
if(/짐|luggage|bag storage|荷物|行李/.test(s))return t(D.luggage.value);
if(/주차|parking|駐車|停车|停車/.test(s))return t(D.parking.onSite)+' '+t(D.parking.intro);
if(/규칙|rule|quiet|ルール|规则|規則/.test(s))return t(D.pages.rules.sections[0].steps).join(' ');
if(/wifi|wi-fi|와이파이|ネット|网络|網路|網絡/.test(s))return t(D.pages.wifi.summary);if(/체크인|check.?in|入住|チェックイン/.test(s))return t(D.pages.checkin.summary);if(/체크아웃|check.?out|退房|チェックアウト/.test(s))return t(D.pages.checkout.summary);if(/주소|위치|교통|동대문|airport|station|交通|アクセス|地址|機場|机场|車站|车站|東大門|东大门/.test(s))return t(D.pages.transport.summary)+' '+t(D.address);if(/세탁|laundry|washer|洗濯|洗衣/.test(s))return t(D.pages.laundry.summary);if(/쓰레기|trash|waste|ごみ|垃圾/.test(s))return t(D.pages.trash.summary);if(/냉방|난방|전자레인지|쿡탑|정수기|냉장고|게스트박스|appliance|refrigerator|guest box|设备|設備|冷氣|暖氣|冷暖氣|空調|空调|微波爐|微波炉|冰箱|飲水機|饮水机/.test(s))return t(D.pages.appliances.summary);return t(D.ui.noAnswer)}
document.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go){
  if (go.matches('a[href]')) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
  }
  show(go.dataset.go, true, go.dataset.place, go.dataset.section, go.dataset.room);
  return;
}const categoryButton=e.target.closest('[data-gallery-category]');if(categoryButton){galleryCategory=categoryButton.dataset.galleryCategory;renderGallery();$('#galleryCategoryTabs .active').focus({preventScroll:true});observeMotionTargets($('.screen[data-screen="gallery"]'));return}const cp=e.target.closest('[data-copy]');if(cp){
  const notifyCopy = message => {
    $('#toast').textContent = message;
    $('#toast').classList.add('show');
    setTimeout(() => $('#toast').classList.remove('show'), 2000);
  };
  const fallback = () => {
    const text = cp.dataset.copy;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;left:-9999px';
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    field.remove();
    cp.focus({preventScroll:true});
    if (copied) notifyCopy(t(D.ui.copied));
    else if (cp.closest('#transportContent,.driver-destination')) notifyCopy(t(D.taxi.copyHelp));
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(cp.dataset.copy).then(() => notifyCopy(t(D.ui.copied)), fallback);
  } else fallback();
  return
}const deviceGuideZoom=e.target.closest('[data-device-guide-index]');if(deviceGuideZoom){const guideCarousel=deviceGuideZoom.closest('.device-guide-carousel'),guideButtons=guideCarousel?[...guideCarousel.querySelectorAll('[data-device-guide-index]')]:[],guideItems=guideButtons.map(button=>[button.dataset.fullscreenImage,button.dataset.fullscreenTitle||'']);openImageLightbox(deviceGuideZoom.dataset.fullscreenImage,deviceGuideZoom.dataset.fullscreenTitle||'',guideItems,deviceGuideZoom.dataset.deviceGuideIndex);return}const galleryZoom=e.target.closest('[data-gallery-lightbox-index]');if(galleryZoom){const galleryItems=currentGalleryItems().map(item=>[item[0],t(item[1])]);openImageLightbox(galleryZoom.dataset.fullscreenImage,galleryZoom.dataset.fullscreenTitle,galleryItems,galleryZoom.dataset.galleryLightboxIndex);return}const zoom=e.target.closest('[data-fullscreen-image]');if(zoom)openImageLightbox(zoom.dataset.fullscreenImage,zoom.dataset.fullscreenTitle||'');});
$('#menuTop').onclick = openMenu;
$('#closeMenu').onclick = closeMenu;
menuPanel.addEventListener('cancel', event => {
  event.preventDefault();
  closeMenu();
});
menuPanel.addEventListener('click', event => {
  if (event.target !== menuPanel) return;
  const bounds = menuPanel.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) closeMenu();
});
const homeLanguage = $('#homeLanguage');
const homeLangToggle = $('#homeLangToggle');
const languageOptions = $$('.home-language-option');

function closeHomeLanguage(restoreFocus = false) {
  if (restoreFocus && homeLanguage.classList.contains('open')) homeLangToggle.focus();
  homeLanguage.classList.remove('open');
  homeLangToggle.setAttribute('aria-expanded', 'false');
}

homeLangToggle.onclick = () => {
  if (homeLanguage.classList.contains('open')) {
    closeHomeLanguage();
    return;
  }
  homeLanguage.classList.add('open');
  homeLangToggle.setAttribute('aria-expanded', 'true');
  languageOptions.find(option => option.dataset.language === lang)?.focus();
};

languageOptions.forEach(option => {
  option.onclick = () => {
    const next = knownLanguage(option.dataset.language);
    if (!next) return;
    lang = next;
    try {
      localStorage.setItem(languageKey, lang);
    } catch {
      // The language remains available through the current URL.
    }
    closeHomeLanguage(true);
    const expandedRoute = $$('.screen.active .trip-method[open] summary').find(el=>el.offsetWidth)?.id;
    renderAll();
    if (expandedRoute) {
      const card = document.getElementById(expandedRoute)?.closest('details');
      if (card) {
        card.open = true;
        card.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    updateGuideUrl($('.screen.active').dataset.screen, true);
  };
});

homeLanguage.addEventListener('keydown', event => {
  if (!homeLanguage.classList.contains('open')) return;
  const focused = languageOptions.indexOf(document.activeElement);
  const current = focused >= 0 ? focused :
    languageOptions.findIndex(option => option.dataset.language === lang);
  const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  const next = (current + step + languageOptions.length) % languageOptions.length;
  languageOptions[next].focus();
});

document.addEventListener('click',e=>{if(!homeLanguage.contains(e.target))closeHomeLanguage()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeChat();closeHomeLanguage(true);closeMenu();closeImageLightbox();return}if(!$('#imageLightbox').classList.contains('open'))return;if(e.key==='ArrowLeft')moveLightbox(-1);if(e.key==='ArrowRight')moveLightbox(1);});
document.addEventListener('keydown',e=>{if(e.key!=='Tab'||!$('#chatPanel').classList.contains('open'))return;const items=$('button:not([disabled]),textarea:not([disabled]),input:not([disabled]),a[href],[tabindex="0"]',$('#chatPanel')).filter(el=>el.getClientRects().length);const first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||!$('#chatPanel').contains(document.activeElement))){e.preventDefault();last?.focus()}else if(!e.shiftKey&&(document.activeElement===last||!$('#chatPanel').contains(document.activeElement))){e.preventDefault();first?.focus()}});
$('#openChatGreeting').addEventListener('click',openChat);$('#dismissChatGreeting').addEventListener('click',dismissChatGreeting);
$('#openChatFab')?.addEventListener('click',openChat);$('#closeChat').onclick=closeChat;$('#chatBackdrop').onclick=closeChat;
$('#closeImageLightbox').onclick=closeImageLightbox;$('#imageLightboxBackdrop').onclick=closeImageLightbox;
$('#lightboxPrev').onclick=e=>{e.stopPropagation();moveLightbox(-1)};$('#lightboxNext').onclick=e=>{e.stopPropagation();moveLightbox(1)};
const lightboxStage=$('#imageLightboxStage');
function lightboxPointPair(){const points=[...lightboxPointers.values()];if(points.length<2)return null;const [a,b]=points,distance=Math.hypot(b.x-a.x,b.y-a.y),centerX=(a.x+b.x)/2,centerY=(a.y+b.y)/2;return{distance,centerX,centerY};}
function beginLightboxGesture(){if(lightboxPointers.size>=2){const pair=lightboxPointPair(),stage=$('#imageLightboxStage'),rect=stage?.getBoundingClientRect();lightboxGesture=pair&&rect?{type:'pinch',distance:pair.distance||1,centerX:pair.centerX,centerY:pair.centerY,focusX:pair.centerX-rect.left-stage.clientWidth/2-lightboxOffsetX,focusY:pair.centerY-rect.top-stage.clientHeight/2-lightboxOffsetY,scale:lightboxScale,offsetX:lightboxOffsetX,offsetY:lightboxOffsetY}:null;lightboxGestureMoved=true;lightboxSwipeStartX=null;}else if(lightboxPointers.size===1){const point=[...lightboxPointers.values()][0];lightboxGesture={type:lightboxScale>1.01?'pan':'swipe',x:point.x,y:point.y,offsetX:lightboxOffsetX,offsetY:lightboxOffsetY};lightboxSwipeStartX=point.x;lightboxGestureMoved=false;}}
lightboxStage.addEventListener('pointerdown',e=>{if(e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0))return;lightboxPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});beginLightboxGesture();try{lightboxStage.setPointerCapture?.(e.pointerId)}catch(error){}});
lightboxStage.addEventListener('pointermove',e=>{if(!lightboxPointers.has(e.pointerId))return;lightboxPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(lightboxPointers.size>=2){if(!lightboxGesture||lightboxGesture.type!=='pinch')beginLightboxGesture();const pair=lightboxPointPair();if(!pair||!lightboxGesture)return;lightboxScale=clampLightbox(lightboxGesture.scale*(pair.distance/lightboxGesture.distance),1,4);const ratio=lightboxScale/lightboxGesture.scale;lightboxOffsetX=lightboxGesture.offsetX+(pair.centerX-lightboxGesture.centerX)-lightboxGesture.focusX*(ratio-1);lightboxOffsetY=lightboxGesture.offsetY+(pair.centerY-lightboxGesture.centerY)-lightboxGesture.focusY*(ratio-1);lightboxGestureMoved=true;applyLightboxTransform();e.preventDefault();return;}if(lightboxScale>1.01&&lightboxGesture?.type==='pan'){lightboxOffsetX=lightboxGesture.offsetX+(e.clientX-lightboxGesture.x);lightboxOffsetY=lightboxGesture.offsetY+(e.clientY-lightboxGesture.y);lightboxGestureMoved=true;applyLightboxTransform();e.preventDefault();}});
function endLightboxPointer(e){const swipeStart=lightboxSwipeStartX,wasSwipe=lightboxGesture?.type==='swipe'&&!lightboxGestureMoved&&lightboxScale<=1.01;lightboxPointers.delete(e.pointerId);if(wasSwipe&&swipeStart!==null){const delta=e.clientX-swipeStart;if(Math.abs(delta)>=42)moveLightbox(delta<0?1:-1);}if(lightboxPointers.size)beginLightboxGesture();else{lightboxGesture=null;lightboxSwipeStartX=null;lightboxGestureMoved=false;}}
lightboxStage.addEventListener('pointerup',endLightboxPointer);
lightboxStage.addEventListener('pointercancel',endLightboxPointer);
lightboxStage.addEventListener('wheel',e=>{if(!$('#imageLightbox').classList.contains('open'))return;e.preventDefault();lightboxScale=clampLightbox(lightboxScale*(e.deltaY<0?1.15:.87),1,4);if(lightboxScale<=1.01){lightboxOffsetX=0;lightboxOffsetY=0;}applyLightboxTransform();},{passive:false});
window.addEventListener('resize',()=>{if($('#imageLightbox').classList.contains('open'))requestAnimationFrame(measureLightboxImage);});
const landingHero=$('.landing-hero');
$('#heroSwipePrev').onclick=e=>{e.stopPropagation();moveHeroSlide(-1)};
$('#heroSwipeNext').onclick=e=>{e.stopPropagation();moveHeroSlide(1)};
$$('.hero-slide-bar').forEach(bar=>bar.onclick=e=>{e.stopPropagation();setHeroSlide(Number(bar.dataset.heroSlide));});
landingHero.addEventListener('pointerdown',e=>{if(!document.body.classList.contains('hero-carousel-ready')||(e.pointerType==='mouse'&&e.button!==0)||e.target.closest('button,a,input,textarea,select'))return;heroSwipeStartX=e.clientX;try{landingHero.setPointerCapture?.(e.pointerId)}catch(error){}});
landingHero.addEventListener('pointerup',e=>{if(heroSwipeStartX===null)return;const delta=e.clientX-heroSwipeStartX;heroSwipeStartX=null;if(Math.abs(delta)>=42)moveHeroSlide(delta<0?1:-1);});
landingHero.addEventListener('pointercancel',()=>{heroSwipeStartX=null});
$$('.scroll-cue').forEach(b=>b.onclick=()=>$(b.dataset.scrollTarget)?.scrollIntoView({behavior:'smooth'}));
let chatPending = false;
let chatHistory = [];
async function ask(question) {
  const message = String(question || '').trim().slice(0, 650);
  if (!message || chatPending) return;
  openChat();
  chatPending = true;
  const log = $('#chatLog');
  const button = $('.send-btn');
  const response = document.createElement('div');
  response.className = 'msg bot typing';
  response.textContent = '…';
  log.insertAdjacentHTML('beforeend', '<div class="msg user">' + esc(message) + '</div>');
  log.append(response);
  log.scrollTop = log.scrollHeight;
  $('#chatInput').value = '';
  button.disabled = true;
  let result = answer(message);
  try {
    const api = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language: lang, history: chatHistory }),
      signal: AbortSignal.timeout(14_000),
    });
    if (api.ok) {
      const data = await api.json();
      if (typeof data.answer === 'string' && data.answer.trim()) result = data.answer;
    }
  } catch {
    // The same guide also answers known questions when offline.
  } finally {
    response.textContent = result;
    response.classList.remove('typing');
    chatHistory = [...chatHistory, { role: 'user', content: message }, { role: 'assistant', content: result }].slice(-4);
    log.scrollTop = log.scrollHeight;
    chatPending = false;
    button.disabled = false;
  }
}
$('#chatForm').onsubmit=e=>{e.preventDefault();ask($('#chatInput').value)};$('#conciergeAskForm').onsubmit=e=>{e.preventDefault();ask($('#conciergeAskInput').value);$('#conciergeAskInput').value=''};$$('.suggestion').forEach(b=>b.onclick=()=>ask(b.textContent));
window.addEventListener('popstate', event => {
  rememberVisit();
  currentEntry = event.state?.entry ?? 0;
  lastEntry = Math.max(currentEntry, lastEntry);
  const nextLanguage = languageFromLocation(event.state);
  if (nextLanguage !== lang) {
    lang = nextLanguage;
    renderAll();
  }
  const name = screenFromLocation();
  show(name, false);
  focusScreen(name);
});
const initialScreen = screenFromLocation();
renderAll();
initMotion();
show(initialScreen, false);
playBrandIntro();
initChatGreeting();
updateGuideUrl(initialScreen, true);

})();
