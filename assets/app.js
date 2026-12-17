(()=>{
'use strict';
const D = window.EXTAY_DONGDAEMUN_DATA;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const facilityKeys = ['climate', 'tv', 'facilities', 'lounge', 'laundry', 'trash'];
let currentFacility = '';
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
  return name === 'rules' || facilityKeys.includes(name) ? 'appliances' : screens.has(name) ? name : 'home';
}

// Old guide links and bookmarks now open a panel under the same parent heading.
function facilityFromLocation() {
  const params = new URL(location.href).searchParams;
  const guide = params.get('guide');
  const item = guide === 'appliances' ? params.get('item') : guide;
  return facilityKeys.includes(item) ? item : '';
}

// Older bookmarks opened the stand-alone rules page.
function opensHouseRules() {
  const url = new URL(location.href);
  return url.searchParams.get('guide') === 'rules' || url.hash === '#rulesContent';
}

function languageFromLocation(state) {
  const value = new URL(location.href).searchParams.get('lang');
  return knownLanguage(value) || knownLanguage(state?.language) || savedLanguage();
}

let lang = languageFromLocation();
let restaurantCategory = 'all', restaurantQuery = '';
let lightboxItems = [], lightboxIndex = 0, lightboxScale = 1;
let onLightboxClose = null;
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
const motionSelector='.hotel-section,.stay-story,.previous-gallery-preview,.concierge-hub,.quick-tile,.getting-card,.nearby-card,.stay-info-link,.guide-heading,.checkin-text-section,.checkin-accordion,.checkin-guide-card,.transport-card,.station-walk-step,.wifi-card,.gallery-head,.gallery-magazine-card,.restaurants-controls,.restaurant-host-pick,.restaurant-summary,.restaurant-card,.tour-card,.device,.contact-card';
const mediaSelector='.previous-gallery-mosaic button,.station-walk-step .image-zoom,.figure .image-zoom,.device-guide-visual,.gallery-magazine-card';
const carouselSelector='.device-guide-carousel';
const staggerGroups=['.quick-access-grid','.previous-gallery-mosaic','.nearby-list','.checkin-stack','.transport-stack','.wifi-stack','.restaurants-list','.device-card-stack','.guidebook-index','.station-walk-guide','.menu-panel'];
const copy={
ko:{ask:'무엇을 도와드릴까요?',greeting:'필요한 정보를 바로 찾아드릴게요.',placeholder:'체크인, 교통, Wi-Fi를 물어보세요.',quickTitle:'자주 찾는 안내',quick:['찾아오는 길', '체크인', '짐 보관', 'Wi-Fi', '체크아웃', '공항 교통편'],naverMap:'네이버 지도',googleMap:'Google Maps',gallery:'객실 둘러보기',all:'전체보기 →',location:'위치와 교통',airport:'공항에서 익스테이 동대문까지',nearby:'주변 맛집',nearbyAll:'주변 맛집 전체 보기',use:'객실 · 시설 이용 안내',laundry:'세탁 안내',trash:'쓰레기 분리배출 안내',tabs:['홈','와이파이','사용법','세탁','쓰레기'],hello:'안녕하세요. 체크인, 교통, Wi-Fi, 기기 사용법을 물어보세요.',note:'Wi-Fi 비밀번호는 와이파이 메뉴에서, 출입번호는 예약 메시지에서 확인해 주세요.',question:'질문을 입력하세요'},
en:{ask:'How can we help?',greeting:'Find the information you need right away.',placeholder:'Ask about check-in, transport or Wi-Fi.',quickTitle:'Quick guides',quick:['Directions', 'Check-in', 'Luggage', 'Wi-Fi', 'Check-out', 'Airport'],naverMap:'Naver Maps',googleMap:'Google Maps',gallery:'Room Gallery',all:'View all →',location:'Location & Transport',airport:'From the airport to Extay Dongdaemun',nearby:'Nearby Restaurants',nearbyAll:'View nearby restaurants',use:'Rooms & facilities',laundry:'Laundry guide',trash:'Waste & recycling guide',tabs:['Home','Wi-Fi','Guide','Laundry','Waste'],hello:'Hello. Ask about check-in, transport, Wi-Fi, or appliances.',note:'Find the Wi-Fi password in the Wi-Fi menu and entry codes in your booking message.',question:'Type a question'},
ja:{ask:'何をお手伝いしましょうか？',greeting:'必要な情報をすぐに見つけます。',placeholder:'チェックイン・交通・Wi-Fiについて聞く',quickTitle:'よく使うガイド',quick:['アクセス', 'チェックイン', '荷物預かり', 'Wi-Fi', 'チェックアウト', '空港交通'],naverMap:'Naver Maps',googleMap:'Google Maps',gallery:'客室を見る',all:'すべて見る →',location:'場所と交通',airport:'空港からExtay Dongdaemunまで',nearby:'周辺グルメ',nearbyAll:'周辺グルメを見る',use:'客室・設備案内',laundry:'洗濯案内',trash:'ごみ分別案内',tabs:['ホーム','Wi-Fi','設備','洗濯','ごみ'],hello:'チェックイン、交通、Wi-Fi、設備についてお尋ねください。',note:'Wi-FiのパスワードはWi-Fiメニューで、入館コードは予約メッセージでご確認ください。',question:'質問を入力'},
zh:{ask:'需要什么帮助？',greeting:'立即为您找到所需信息。',placeholder:'询问入住、交通或 Wi-Fi。',quickTitle:'常用指南',quick:['交通路线', '入住', '行李寄存', 'Wi-Fi', '退房', '机场交通'],naverMap:'Naver Maps',googleMap:'Google Maps',gallery:'客房浏览',all:'查看全部 →',location:'位置与交通',airport:'从机场前往Extay Dongdaemun',nearby:'周边美食',nearbyAll:'查看周边美食',use:'客房与设施指南',laundry:'洗衣指南',trash:'垃圾分类指南',tabs:['首页','Wi-Fi','设备','洗衣','垃圾'],hello:'可询问入住、交通、Wi-Fi或设备使用。',note:'请在 Wi-Fi 菜单中查看密码，在预订消息中查看门禁码。',question:'输入问题'}, "zh-TW":{ask:"需要什麼幫助？",greeting:"立即為您找到所需資訊。",placeholder:"詢問入住、交通或 Wi-Fi。",quickTitle:'常用指南',quick:['交通路線', '入住', '行李寄放', 'Wi-Fi', '退房', '機場交通'],naverMap:"Naver Maps",googleMap:"Google Maps",gallery:"客房瀏覽",all:"檢視全部 →",location:"位置與交通",airport:"從機場前往Extay Dongdaemun",nearby:"周邊美食",nearbyAll:"查看周邊美食",use:"客房與設施指南",laundry:"洗衣指南",trash:"垃圾分類指南",tabs:["首頁","Wi-Fi","裝置","洗衣","垃圾"],hello:"可詢問入住、交通、Wi-Fi或裝置使用。",note:"請在 Wi-Fi 選單中查看密碼，在訂房訊息中查看門禁碼。",question:"輸入問題"}
};
// Keep the same destinations in the drawer, stay index and home guide.
const menuEntries = [
  ['home', 'home'], ['gallery', 'gallery'], ['airport-transfers', 'transport'],
  ['transport', 'transport'], ['checkin', 'checkin'], ['wifi', 'wifi'],
  ['appliances', 'appliances'],
  ['restaurants', 'nearby'], ['tours', 'tours']
];
const navPaths={home:'<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',gallery:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="m3 16 6-6 5 5 3-3 4 4"/><circle cx="16" cy="8" r="1"/>',guide:'<path d="M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3Z"/><path d="M12 6v16M6 8h3M15 8h3M6 12h3M15 12h3"/>',nearby:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',book:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 2v6M16 2v6M8 14h3M13 17h3"/>',checkin:'<path d="M13 3h8v18h-8M3 12h13m-4-4 4 4-4 4"/>',wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1"/>',transport:'<rect x="5" y="2" width="14" height="17" rx="4"/><path d="M5 10h14M9 19l-3 3M15 19l3 3"/><path d="M8 15h1M15 15h1"/>',appliances:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',tours:'<path d="m3 4 6-2 6 3 6-2v17l-6 2-6-3-6 2Z"/><path d="M9 2v17M15 5v17"/>'};
const navIcon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navPaths[key]}</svg>`;
const menuCopy = {
  ko: {
    menu: ['전체 메뉴', '메뉴 닫기'], booking: '예약하기',
    entries: [
      ['홈', '익스테이 동대문 한눈에 보기'],
      ['객실 둘러보기', '객실 타입·공용 공간·외관 사진'],
      ['공항 교통편', '인천·김포공항 왕복 · 교통편 비교'],
      ['숙소 찾아오기', '주소·대중교통·입구 사진'],
      ['체크인·체크아웃·짐보관', '입실·퇴실 방법과 짐 보관'],
      ['와이파이', '네트워크 연결과 비밀번호 안내'],
      ['객실 · 시설 안내', '냉난방 · TV · 욕실 · 라운지 · 세탁·건조 · 쓰레기 배출'],
      ['맛집 · 카페', '동대문·광장시장·경동시장'],
      ['관광지 · 추천 코스', '서울 명소 21곳과 추천 코스']
    ],
    travel: ['이동 방향을 선택해 주세요.', '숙소로 오기', '인천·김포공항 → 익스테이 동대문', '공항으로 가기', '익스테이 동대문 → 인천·김포공항', '공항에서 숙소로', '공항 교통편으로 돌아가기'],
    facilities: {room: '객실 내 욕실', waste: '쓰레기 배출'}
  },
  en: {
    menu: ['All pages', 'Close menu'], booking: 'Book your stay',
    entries: [
      ['Home', 'EXTAY Dongdaemun at a glance'],
      ['Explore rooms', 'Room types, shared spaces and exterior'],
      ['Airport transfer', 'Compare trips to and from Incheon and Gimpo'],
      ['Getting to the stay', 'Address, public transport and entrance'],
      ['Check-in, checkout & luggage', 'Arrival, departure and luggage storage'],
      ['Wi-Fi', 'Network connection and password help'],
      ['Rooms & facilities', 'Heating & cooling, TV, lounge, laundry and waste'],
      ['Food & cafés', 'Dongdaemun, Gwangjang and Gyeongdong markets'],
      ['Sights & itineraries', '21 Seoul sights and suggested routes']
    ],
    travel: ['Choose your direction.', 'To the property', 'Incheon or Gimpo Airport → EXTAY Dongdaemun', 'To the airport', 'EXTAY Dongdaemun → Incheon or Gimpo Airport', 'From the airport', 'Back to airport transfers'],
    facilities: {room: 'Room & bath', waste: 'Waste & recycling'}
  },
  ja: {
    menu: ['全メニュー', 'メニューを閉じる'], booking: '予約する',
    entries: [
      ['ホーム', 'EXTAY 東大門をひと目で'],
      ['客室を見る', '客室タイプ・共用スペース・外観の写真'],
      ['空港アクセス', '仁川・金浦空港への往復を比較'],
      ['宿へのアクセス', '住所・公共交通・入口の写真'],
      ['チェックイン・チェックアウト・荷物預かり', '入退室方法と荷物のお預かり'],
      ['Wi-Fi', '接続方法とパスワードのご案内'],
      ['客室・設備案内', '冷暖房・テレビ・ラウンジ・洗濯・ごみの分別'],
      ['グルメ・カフェ', '東大門・広蔵市場・京東市場'],
      ['観光・モデルコース', 'ソウルの名所21選とおすすめコース']
    ],
    travel: ['移動する方向をお選びください。', '宿へ行く', '仁川・金浦空港 → EXTAY 東大門', '空港へ行く', 'EXTAY 東大門 → 仁川・金浦空港', '空港から宿へ', '空港アクセスに戻る'],
    facilities: {room: '客室・浴室', waste: 'ごみの分別'}
  },
  zh: {
    menu: ['全部菜单', '关闭菜单'], booking: '预订住宿',
    entries: [
      ['首页', '一览EXTAY 东大门'],
      ['客房一览', '房型、公共空间与外观照片'],
      ['机场交通', '比较仁川、金浦机场往返交通'],
      ['前往住宿', '地址、公共交通与入口照片'],
      ['入住、退房与行李寄存', '入住、退房与行李寄存'],
      ['无线网络', '网络连接与密码说明'],
      ['客房与设施', '空调、电视、休息区、洗衣及垃圾分类'],
      ['美食·咖啡馆', '东大门、广藏市场与京东市场'],
      ['景点·推荐路线', '首尔21处景点与推荐路线']
    ],
    travel: ['请选择出行方向。', '前往住宿', '仁川或金浦机场 → EXTAY 东大门', '前往机场', 'EXTAY 东大门 → 仁川或金浦机场', '从机场前往住宿', '返回机场交通'],
    facilities: {room: '客房与浴室', waste: '垃圾分类'}
  },
  'zh-TW': {
    menu: ['全部選單', '關閉選單'], booking: '預訂住宿',
    entries: [
      ['首頁', '一覽EXTAY 東大門'],
      ['客房一覽', '房型、公共空間與外觀照片'],
      ['機場交通', '比較仁川、金浦機場往返交通'],
      ['前往住宿', '地址、公共交通與入口照片'],
      ['入住、退房與行李寄存', '入住、退房與行李寄存'],
      ['無線網路', '網路連線與密碼說明'],
      ['客房與設施', '冷暖氣、電視、休息區、洗衣與垃圾分類'],
      ['美食・咖啡館', '東大門、廣藏市場與京東市場'],
      ['景點・推薦路線', '首爾21處景點與推薦路線']
    ],
    travel: ['請選擇移動方向。', '前往住宿', '仁川或金浦機場 → EXTAY 東大門', '前往機場', 'EXTAY 東大門 → 仁川或金浦機場', '從機場前往住宿', '返回機場交通'],
    facilities: {room: '客房與浴室', waste: '垃圾分類'}
  }
};
const menuText = () => menuCopy[lang];
const menuPanel = $('#menuPanel');
const homeTitle = document.title;
const airportPages = ['airport-transfers', 'airport', 'airport-departure'];
const phrase = (ko, en, ja, zh, tw) => t({ko, en, ja, zh, 'zh-TW': tw});
const pageLabel = name => menuText().entries[menuEntries.findIndex(([id]) => id === name)]?.[0];

function guideDrawing(name, isRule = false) {
  const type = isRule ? 'rule-drawing' : 'facility-drawing';
  const viewBox = isRule ? '0 0 64 64' : '0 0 112 76';
  return `<svg class="${type}" viewBox="${viewBox}" aria-hidden="true" focusable="false">
    <use href="/assets/images/facility-drawings.svg?v=3#${name}"></use>
  </svg>`;
}

function screenLink(name, content, className = '', attributes = '') {
  const item = facilityKeys.includes(name);
  const target = item ? 'appliances' : name;
  if (item) attributes += ' data-facility="' + name + '"';
  return '<a class="' + className + '" href="' + esc(guideUrl(name).href) + '" data-go="' + target + '"' + attributes + '>' + content + '</a>';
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
    tabs.innerHTML = ['restaurants', 'tours'].map(name =>
      screenLink(name, esc(pageLabel(name)), '', name === active ? ' aria-current="page"' : '')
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
  const title = name === 'gallery' && galleryRoom ? albumName(galleryRoom) :
    name === 'appliances' && currentFacility ? facilityItems()[currentFacility].title :
    index >= 0 ? labels.entries[index][0] : {
    airport: tripTitle(false),
    'airport-departure': tripTitle(true),
    booking: labels.booking,
    guidebook: t(D.navigation.tabs)[2]
  }[name];
  document.title = name !== 'home' && title
    ? title + ' | ' + (lang === 'ko' ? '익스테이 동대문' : 'EXTAY Dongdaemun')
    : phrase(homeTitle, 'EXTAY Dongdaemun | Guest Guide', 'EXTAY 東大門 | ご宿泊ガイド', 'EXTAY 东大门 | 入住指南', 'EXTAY 東大門 | 住宿指南');
  const menuDestination = airportPages.includes(name) ? airportPages[0] : name;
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
  const routes = [
    phrase('공항에서\n익스테이 동대문으로','Airport to\nEXTAY Dongdaemun','空港から\nEXTAY 東大門へ','从机场到\nExtay 东大门','從機場到\nExtay 東大門'),
    phrase('익스테이 동대문에서\n공항으로','EXTAY Dongdaemun\nto airport','EXTAY 東大門から\n空港へ','从 Extay 东大门\n到机场','從 Extay 東大門\n到機場')
  ];
  $('#arrivalTitle').textContent = tripTitle(false);
  $('#departureTitle').textContent = tripTitle(true);
  $('#arrivalSummary').textContent = arrival;
  $('#departureSummary').textContent = departure;
  const choices = [false,true].map(departing => {
    const home = menuIcon('home','');
    const start = departing ? home : airportIllustration('arrival');
    const end = departing ? airportIllustration('departure') : home;
    return screenLink(departing ? 'airport-departure' : 'airport',
      `<span class="trip-direction" aria-hidden="true">${start}${airportRouteArrow()}${end}</span>
        <strong>${esc(routes[Number(departing)])}</strong><small>${esc(phrase('교통편 보기','View options','交通手段を見る','查看交通方式','查看交通方式'))} ›</small>`, 'trip-choice');
  }).join('');
  const nav = $('#airportChoiceContent');
  nav.setAttribute('aria-label', pageLabel('airport-transfers'));
  nav.innerHTML = choices;

}

const c=()=>copy[lang]||copy.ko;
function steps(items){return '<ol class="steps">'+t(items).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'}
function imageFigure(src,alt){return src?'<figure class="figure"><button class="image-zoom" type="button" data-fullscreen-image="'+src+'" data-fullscreen-title="'+esc(alt)+'"><img src="'+src+'" alt="'+esc(alt)+'" loading="lazy"></button></figure>':''}
function placeMedia(place, loading = 'lazy') {
  return `<img src="${esc(place.image)}" alt="${esc(t(place.name))}" loading="${loading}" decoding="async">`;
}

function renderEditorial() {
  $('#homeEditorialTitle').textContent = t(D.editorial.headline);
  $('#homeEditorialIntro').textContent = t(D.editorial.intro);
}

const eventSketches = {
  market: `<circle cx="99" cy="27" r="20" fill="#faebc9" stroke="none"/>
    <path d="M5 67h132M20 71h42m14 0h42M13 65V36h46v29M10 36l8-15h36l8 15z" fill="#faf6ee"/>
    <path d="M10 36v3q4 7 9 0 4 7 9 0 4 7 8 0 4 7 8 0 4 7 9 0 4 7 9 0v-3zM13 54h46v4H13z" fill="#f3dda5"/>
    <path d="M19 36l5-15m4 15 2-15m6 15V21m8 15-2-15m11 15-5-15M20 44v9m32-9v9m-27 11v-6m11 6v-6m11 6v-6M29 54v-6h7v6m4 0v-8h5v8M9 8q27 14 59 1"/>
    <path d="M17 12v5m10-2v4m10-3v3m10-4v4m10-6v4M89 66v-8h6v8"/>
    <path d="M92 15 77 34h8L70 47h9L63 60h58l-16-13h9L99 34h8z" fill="#faf6ee"/>
    <path d="M92 4l2 5 6 .5-5 4 1 6-4-3-5 3 1-6-5-4 7-.5z" fill="#f3dda5"/>
    <path d="M81 29q7 4 20 0M76 42q17 7 32 0M72 53q24 8 41-1M123 17v10m-5-5h10m-2 14v6m-3-3h6"/>
    <g fill="#b28c5a" stroke="none"><circle cx="91" cy="31" r="2.4"/><circle cx="82" cy="44" r="2.4"/><circle cx="100" cy="45" r="2.4"/><circle cx="93" cy="56" r="2.4"/></g>`,
  gate: `<circle cx="103" cy="23" r="19" stroke="none" fill="#f3dda5"/>
    <path d="M30 43h82l5 23H25z" fill="#faf6ee"/><path d="M26 62h9m16 0h9m22 0h9m16 0h9M36 66v-6a7 7 0 0 1 14 0v6m12 0V56a9 9 0 0 1 18 0v10m12 0v-6a7 7 0 0 1 14 0v6" fill="white"/>
    <path d="M39 34V19h64v15M31 42v-9h80v9" fill="#faf6ee"/>
    <path d="M47 9h48q6 9 19 7-5 7-18 6H46q-13 1-18-6 13 2 19-7ZM38 26h66q9 7 20 4-6 7-20 7H38q-14 0-20-7 11 3 20-4Z" fill="#faebc9"/>
    <path d="M42 7h58M28 43h86M9 66h124M38 71h66M50 22v4m12-4v4m18-4v4m12-4v4M41 37v6m12-6v6m9-6v6m18-6v6m9-6v6m12-6v6M66 37h10v6H66zM46 32h50M54 16h34M14 20V9M9 14.5h10m111 28v11m-5-5.5h10M7 45l10 13m1-15 3 10m103 7 9-5" stroke-width="1.25"/>`,
  lantern: `<path d="M7 9 Q72 32 135 8 M33 17V26 M71 20V33 M109 16V24"/>
    <g fill="#f3dda5"><ellipse cx="33" cy="38" rx="12" ry="11"/><ellipse cx="71" cy="46" rx="14" ry="12"/><ellipse cx="109" cy="36" rx="11" ry="10"/></g>
    <path d="M29 27 Q33 24 37 27 M29 49H37 M33 49V55 M33 27 Q23 38 33 49 Q43 38 33 27 M65 34H77 M65 58H77 M71 58V64 M71 34 Q58 46 71 58 Q84 46 71 34 M105 25H113 M105 46H113 M109 46V52 M109 26 Q100 36 109 46 Q118 36 109 26 M8 62Q26 58 54 64 M21 68H41 M51 71H94 M86 63Q104 58 134 61 M106 67H123"/>`,
  ddp: `<circle cx="98" cy="26" r="17" fill="#f3dda5" stroke="none"/>
    <path d="M6 58 Q32 54 47 39 Q63 22 95 30 C116 35 128 46 133 55 Q111 68 66 61 Q35 55 6 58Z" fill="#faf6ee"/>
    <path d="M10 58 C52 54 70 13 116 40 M18 58 C58 56 88 26 126 48 M38 59 Q77 51 132 55 M49 57 Q81 42 125 48 M32 55 Q40 56 45 59 M46 48 Q62 48 67 61 M58 39 Q86 42 91 63 M77 33 Q106 37 114 60 M62 62 L69 68 H114 L121 60 M12 68 H132 M72 63 V68 M81 63 V68 M90 63 V68 M99 63 V68 M108 63 V68" stroke-width="1"/>
    <path d="M31 17 Q31 26 24 26 Q31 26 31 35 Q31 26 38 26 Q31 26 31 17Z M52 10V19 M48 14.5H56"/>`
};

let eventsVersion = '';
function renderLocalEvents() {
  const section = $('#localEvents');
  const cards = window.extayEvents?.schedule() || [];
  const version = lang + cards.map(e => e.id + e.date + '/' + e.offset + '/' + e.sessions[0].open).join(',');
  if (version === eventsVersion) return;
  eventsVersion = version;
  section.hidden = !cards.length;
  const deck = $('.events-deck',section);
  const previous = $('.event-card[aria-current="true"]',deck)?.dataset.event;
  if (!cards.length) {
    deck.replaceChildren();
    positionLauncher();
    return;
  }

  $('#localEventsTitle').textContent = phrase('지금 서울에서','What’s on in Seoul','ソウルのイベント','首尔热门活动','首爾熱門活動');
  const nav = $('.events-nav',section);
  nav.hidden = cards.length < 2;
  const [prev, next] = $$('button',nav);
  prev.setAttribute('aria-label',phrase('이전 행사','Previous event','前のイベント','上一个活动','上一個活動'));
  next.setAttribute('aria-label',phrase('다음 행사','Next event','次のイベント','下一个活动','下一個活動'));
  const directions = phrase('숙소에서 길찾기','Directions from EXTAY','宿からのルート','从住宿出发','從住宿出發');
  const details = phrase('공식 안내','Event details','公式案内','官方详情','官方詳情');
  const free = phrase('무료','Free','無料','免费','免費');
  const localDate = (date, year) => new Intl.DateTimeFormat(
    {ko:'ko-KR',en:'en-GB',ja:'ja-JP',zh:'zh-CN','zh-TW':'zh-TW'}[lang],
    {timeZone:'UTC',year:year?'numeric':undefined,month:lang==='en'?'short':'numeric',day:'numeric'}
  ).format(new Date(date+'T00:00Z'));

  deck.innerHTML = cards.map(event => {
    const {id, title, category, venue, note, date, offset, sessions, start, end, url} = event;
    const when = offset === 0 ? phrase('오늘','Today','本日','今天','今天')
      : offset === 1 ? phrase('내일','Tomorrow','明日','明天','明天')
      : phrase('진행 중','Now open','開催中','进行中','進行中');
    const nextDay = phrase('다음 날','next day','翌日','次日','翌日');
    const times = sessions.map(({open,close,closeDate,note:show},index) => {
      const closing = '<time datetime="' + closeDate + 'T' + close + '+09:00">' + close + '</time>';
      if (offset < 0) {
        const until = phrase('{time}까지','until {time}','{time}まで','至 {time}','至 {time}');
        return when + ' · ' + until.replace('{time}',closing);
      }
      const label = index ? esc(t(show)) : when;
      const overnight = closeDate !== date ? nextDay + ' ' : '';
      return label + ' <time datetime="' + date + 'T' + open + '+09:00">' + open + '</time>–' + overnight + closing;
    }).join('<br>');
    const route = directionsUrl(D.address.ko.split(',')[0], event.destination, 'transit');
    const name = esc(t(title));
    const yearsDiffer = start.slice(0,4) !== end.slice(0,4);
    return `<article class="event-card" data-event="${id}" aria-labelledby="event-${id}">
      <header>
        <svg class="event-art" viewBox="0 0 142 76" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${eventSketches[id]}</svg>
        <p class="event-type"><span>${event.fee ? esc(t(event.fee)) : free}</span> ${esc(t(category))}</p>
        <h3 id="event-${id}">${name}</h3>
      </header>
      <p class="event-venue">${esc(t(venue))} · ${esc(t(note))}</p>
      <div class="event-hours">
        <p>${navIcon('book')}<span><time datetime="${start}">${localDate(start,yearsDiffer || lang!=='en')}</time> – <time datetime="${end}">${localDate(end,yearsDiffer || lang==='en')}</time></span></p>
        <p><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg><span>${times}</span></p>
      </div>
      <div class="event-links">
        <a href="${esc(route)}" target="_blank" rel="noopener noreferrer" aria-label="${directions} · ${name}">${navIcon('nearby')}${directions}</a>
        <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${details} · ${name}">${details}<span class="mi" aria-hidden="true">open_in_new</span></a>
      </div>
    </article>`;
  }).join('');

  const items = Array.from(deck.children);
  let current = -1;
  function select(index) {
    if (index === current || !items[index]) return;
    current = index;
    $('.events-count',nav).textContent = (index+1)+' / '+items.length;
    items.forEach((item, i) => {
      item.setAttribute('aria-current',String(i === index));
      item.inert = i !== index;
    });
    positionLauncher();
  }
  function go(index) {
    const target = (index+items.length)%items.length;
    deck.scrollTo({left:target*deck.clientWidth,behavior:'instant'});
    select(target);
  }
  prev.onclick = () => go(current-1);
  next.onclick = () => go(current+1);
  deck.onscroll = () => {
    if (deck.clientWidth) select(Math.round(deck.scrollLeft/deck.clientWidth));
  };
  go(Math.max(0, cards.findIndex(card => card.id === previous)));
}

// Recheck the next opening when a guest returns to a tab or leaves it open overnight.
window.addEventListener('pageshow',renderLocalEvents);
document.addEventListener('visibilitychange',() => {
  if (!document.hidden) renderLocalEvents();
});
setInterval(() => {
  if (!document.hidden) renderLocalEvents();
}, 60000);

function renderHome(){renderEditorial();renderLocalEvents();const x=c();const heroEyebrow=$('.landing-hero .eyebrow');if(heroEyebrow)heroEyebrow.textContent=t(D.heroSubtitle);const gallerySub=$('.previous-gallery-subtitle');if(gallerySub)gallerySub.textContent=pageLabel('gallery');const galleryHeadline=$('.gallery-head h2');if(galleryHeadline)galleryHeadline.textContent=pageLabel('gallery');$('#aiTitle').textContent=x.ask;$('#conciergeAskInput').placeholder=x.placeholder;
  $('#quickAccessTitle').textContent = x.quickTitle;
  const [checkIn, checkOut, , luggage] = D.essentials;
  const hints = [
    phrase('동대문역 6번 출구','Dongdaemun Exit 6','東大門駅6番出口','东大门站6号出口','東大門站6號出口'),
    t(checkIn.display),
    t(luggage.display),
    phrase('연결 안내','How to connect','接続方法','连接指南','連線指南'),
    t(checkOut.display),
    phrase('인천 · 김포','ICN · GMP','仁川・金浦','仁川 · 金浦','仁川 · 金浦')
  ];
  $$('.quick-tile').forEach((tile, index) => {
    $('b', tile).textContent = index === 3 ? pageLabel('wifi') : x.quick[index];
    $('small', tile).textContent = hints[index];
  });
  const gh=$('.home-gallery-head h2');if(gh)gh.textContent=pageLabel('gallery');const ga=$('.home-gallery-all');if(ga)ga.textContent=x.all;const homeGallery=D.homeGallery||D.gallery;$$('.previous-gallery-mosaic img').forEach((e,i)=>{if(homeGallery[i]){e.src=homeGallery[i][0];e.alt=t(homeGallery[i][1])}});$('.getting-section .getting-title').textContent=x.location;$$('.getting-actions a span:last-child').forEach((e,i)=>e.textContent=[x.naverMap,x.googleMap][i]);$('.nearby-title').textContent=pageLabel('restaurants');$('.nearby-all span:first-child').textContent=phrase('맛집 · 카페 전체 보기','All food & cafés','グルメ・カフェをすべて見る','查看所有美食与咖啡馆','查看所有美食與咖啡館');$('#homeAddress').textContent=t(D.address);$('#homeStation').textContent=t(D.station);
  const picks = D.pages.nearby.homePicks.map(id => D.pages.nearby.places.find(place => place.id === id));
$('#homeNearby').innerHTML = picks.map(place =>
  '<button class="nearby-card" type="button" data-go="restaurants" data-place="' + esc(place.id) + '"><span class="nearby-card-media">' +
  placeMedia(place, 'eager') + '</span><span class="nearby-card-copy"><span class="nearby-card-label">' +
  esc(t(place.walk)) + '</span><strong>' + esc(t(place.name)) + '</strong><p>' +
  esc(t(place.text)) + '</p><span class="mi">arrow_forward</span></span></button>'
).join('');
renderFaq();
}

function renderFaq() {
  $('#faqHeading').textContent = t(D.faqTitle);
  $('#faqList').innerHTML = D.faqs.map(([question, answer, name, section]) => {
    const target = section ? ` data-section="${section}"` : '';
    const label = !name ? '' : section === 'stay-help' ? t(D.assistance.contactTitle) :
      section === 'stay-bags' ? t(D.luggage.label) :
      section === 'arrivalParking' ? t(D.parking.title) : pageLabel(name) || t(D.pages[name].title);
    return `<details class="faq-item">
      <summary>${esc(t(question))}${menuIcon('expand_more', '')}</summary>
      <p>${esc(t(answer))}</p>
      ${name ? screenLink(name, esc(label) + menuIcon('chevron_right', ''), '', target) : ''}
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
  url.searchParams.delete('item');
  if (url.hash === '#rulesContent') url.hash = '';
  if (name === 'home') url.searchParams.delete('guide');
  else {
    const item = facilityKeys.includes(name);
    url.searchParams.set('guide', item ? 'appliances' : name);
    if (item) url.searchParams.set('item', name);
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
    case 'checkin':
      state.stayTab = $('.stay-jumps [aria-current]', screen)?.getAttribute('aria-controls');
      break;
    case 'restaurants':
      state.category = restaurantCategory;
      state.query = restaurantQuery;
      break;
    case 'tours':
      state.tour = tours.state();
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

function updateGuideUrl(name, replace = false, sectionId = '') {
  const url = guideUrl(name === 'appliances' && currentFacility ? currentFacility : name);
  if (name === 'appliances' && !currentFacility && (sectionId === 'rulesContent' || (replace && opensHouseRules()))) {
    url.hash = 'rulesContent';
  }
  if (name === 'gallery' && galleryRoom) url.searchParams.set('room',galleryRoom.id);
  if (!replace && url.href === location.href) return;
  if (!replace) currentEntry = ++lastEntry;
  const state = { screen: name, language: lang, entry: currentEntry };
  if (replace) history.replaceState(state, '', url);
  else history.pushState(state, '', url);
}

function renderStayStory(){const a=D.about;if(!a)return;const kicker=$('#stayStoryKicker'),title=$('#stayStoryTitle'),body=$('#stayStoryBody'),facts=$('#stayStoryFacts'),labels=['ROOMS','SHOWER','LOCATION'];if(kicker)kicker.textContent=a.kicker;if(title)title.textContent=a.title;if(body)body.textContent=t(a.body);if(facts)facts.innerHTML=(a.facts||[]).map((fact,i)=>'<div class="stay-story-fact"><small>'+labels[i]+'</small><span>'+esc(t(fact))+'</span></div>').join('')}
function renderHouseRules() {
  const rules = D.pages.rules;
  const icons = ['rule-smoke', 'rule-quiet', 'rule-cooking', 'rule-camera'];
  const items = rules.sections.flatMap(section => t(section.steps));
  $('#rulesContent').innerHTML = `
    <header class="rules-heading">
      ${guideDrawing('rule-list', true)}
      <div>
        ${lang === 'en' ? '' : '<small lang="en">HOUSE RULES</small>'}
        <h3 id="rulesTitle">${esc(t(rules.title))}</h3>
      </div>
    </header>
    <div class="rules-body">
      <p>${esc(t(rules.summary))}</p>
      <ul class="rules-unordered">${items.map((rule, i) =>
        `<li>${guideDrawing(icons[i] || 'rule-list', true)}<span>${esc(rule)}</span></li>`
      ).join('')}</ul>
    </div>`;
}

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
// A shared pictogram pairs each shortcut with its destination.
const stayMarks = {
  'stay-bags': '<rect x="10" y="13" width="28" height="28" rx="5"/><path d="M19 13V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v7M17 19v16m7-16v16m7-9v9M15 41v3h3v-3m12 0v3h3v-3M31 13l-1 4"/><path d="m30 17 3 1 1.8 5-5 1.7-1.8-5Z"/>',
  'stay-in': '<rect x="9" y="4" width="30" height="33" rx="3"/><rect x="14" y="9" width="20" height="16" rx="1"/><path d="m19 17 3.5 3.5L29 14M16 31h9m6 0h1M19 37v6m10-6v6m-15 0h20"/>',
  'stay-out': '<path d="M7 42V6h25v9M32 34v8H7m0-36 16 4v34L7 42m11-17v2m10-3h16m-6-6 6 6-6 6"/>'
};
function stayMark(id) {
  return '<svg class="stay-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + stayMarks[id] + '</svg>';
}

function setStayTab(id) {
  $$('.stay-jumps button').forEach(button => {
    if (button.getAttribute('aria-controls') === id) button.setAttribute('aria-current','location');
    else button.removeAttribute('aria-current');
  });
}

function renderCheckin() {
  const {checkin, checkout} = D.pages;
  const self = checkin.sections.find(section => section.steps);
  const active = $('.stay-jumps [aria-current]')?.getAttribute('aria-controls');
  const card = (id, title, kicker, body) => `
    <article id="${id}" class="checkin-guide-card" tabindex="-1" aria-labelledby="${id}-title">
      <div class="checkin-card-header">
        <span class="checkin-card-icon">${stayMark(id)}</span>
        <span class="airport-copy"><small>${kicker}</small><b id="${id}-title">${esc(t(title))}</b></span>
      </div>
      <div class="checkin-card-body">${body}</div>
    </article>`;
  $('#checkinTitle').textContent = [t(checkin.title), t(checkout.title)].join(' · ');
  const shortcuts = [
    ['stay-bags', D.luggage.label, D.navigation.storage],
    ['stay-in', checkin.title, D.essentials[0].value],
    ['stay-out', checkout.title, D.essentials[1].value],
  ];
  const jumps = shortcuts.map(([id, label, value]) =>
    `<button type="button" aria-controls="${id}">${stayMark(id)}<span>${esc(t(label))}</span><strong>${esc(t(value))}</strong>
      ${menuIcon('keyboard_arrow_down', '')}</button>`).join('');
  const root = $('#checkinContent');
  root.innerHTML = '<div class="stay-jumps">' + jumps + '</div>' +
    card('stay-bags', D.luggage.label, 'LUGGAGE STORAGE', '<p>' + esc(t(D.luggage.value)) + '</p>') +
    card('stay-in', self.title, 'SELF CHECK-IN', steps(self.steps) +
      imageFigure(checkin.kioskImage, t(self.title))) +
    kioskHelp() +
    card('stay-out', checkout.title, 'DEPARTURE', '<p class="page-sub">' + esc(t(checkout.summary)) +
      '</p>' + checkout.sections.map(s => '<h4>' + esc(t(s.title)) + '</h4>' + steps(s.steps)).join(''));
  setStayTab(active || 'stay-bags');
  $$('.stay-jumps button', root).forEach(button => {
    button.onclick = () => {
      setStayTab(button.getAttribute('aria-controls'));
      const target = document.getElementById(button.getAttribute('aria-controls'));
      target.focus({preventScroll: true});
      target.scrollIntoView({behavior: 'instant', block: 'start'});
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
  const locationLabel = phrase('위치·지도','Location','地図','位置','位置');
  const entrance = phrase('건물 입구','Entrance','建物入口','大楼入口','大樓入口');
  const parkingLabel = t(parking.title);
  $('#transportTitle').textContent = labels[0];
  $('#transportTitle + p').textContent = labels[1];
  arrivalNav.setAttribute('aria-label',labels[0]);
  arrivalNav.innerHTML = [['arrivalMap',locationLabel],['entrance',entrance],['arrivalParking',parkingLabel]]
    .map(([id,title]) => `<a href="#${id}" aria-controls="${id}">${esc(title)}</a>`).join('');
  const brand = lang === 'ko' ? '익스테이 동대문' : 'EXTAY Dongdaemun';
  const place = (icon,label,value) => `${menuIcon(icon,'')}<div><small>${label}</small><b>${esc(value)}</b></div>`;
  const destination = `<article id="arrivalMap" tabindex="-1" class="transport-card transport-destination-card"><div class="destination-graphic">
    <div class="destination-pin">${place('location_on',phrase('목적지','Destination','目的地','目的地','目的地'),brand)}</div>
    <div class="destination-grid">
      <div class="destination-chip">${place('pin_drop',phrase('주소','Address','住所','地址','地址'),t(D.address))}</div>
      <div class="destination-chip">${place('subway',phrase('지하철','Subway','地下鉄','地铁','地鐵'),t(D.station))}</div>
    </div>
    <div class="transport-actions">${travelLink(D.maps.naver,c().naverMap,'location_on',true)}${travelLink(D.maps.google,c().googleMap)}</div>
  </div></article>`;
  const card = (id,icon,title,content) => `<article class="checkin-card guide-card" id="${id}" tabindex="-1">
    <div class="checkin-card-header"><span class="checkin-card-icon">${menuIcon(icon,'')}</span>
      <div class="airport-copy"><h3>${esc(title)}</h3></div></div>${content}</article>`;
  const walkTitle = phrase('동대문역 6번 출구 바로 앞','Just outside Dongdaemun Exit 6','東大門駅6番出口の正面','东大门站6号出口正前方','東大門站6號出口正前方');
  const entrySteps = [
    {...p.walk[0], title: phrase('선일빌딩 외관','Sunil Building','ソニルビル外観','Sunil 大厦外观','Sunil 大樓外觀')},
    {image: p.walk[1].image, title: entrance},
    p.walk[2]
  ];
  const photos = card('entrance','directions_walk',walkTitle,
    `<ol class="arrival-steps">${entrySteps.map((step,i) => `<li>
      <div class="arrival-step-copy"><span class="arrival-step-number" aria-hidden="true">${i+1}</span>
        <div><h4>${esc(t(step.title))}</h4>${step.body ? '<p>'+esc(t(step.body))+'</p>' : ''}</div></div>
      ${imageFigure(step.image,t(step.title))}</li>`).join('')}</ol>`);
  const park = card('arrivalParking','local_parking',parkingLabel,
    `<div class="checkin-card-body guide-card-body">
      <p><strong>${esc(t(parking.onSite))}</strong><br>${esc(t(parking.intro))}</p>
      ${parking.places.map(item => `<div class="arrival-lot">
        <h4>${esc(t(item.name))}</h4>
        <p>${esc(t(item.address))}</p><small>${esc(t(item.note))}</small>
      </div>`).join('')}
    </div>`);
  arrivalStack.innerHTML = destination + photos + park;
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

const airportRouteArrow=()=>'<svg viewBox="0 0 32 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 8h28m-7-6 7 6-7 6"/></svg>';

function airportLabels() {
  return {
    routeShow: phrase("경로 보기","View route","ルートを見る","查看路线","查看路線"),
    routeHide: phrase("경로 접기","Hide route","ルートを閉じる","收起路线","收起路線"),
    routeClose: phrase("경로 접고 교통편 비교하기","Close route and compare options","ルートを閉じて交通手段を比較","收起路线并比较交通方式","收起路線並比較交通方式"),
    driver: phrase("기사님께 보여주세요","Show your driver","運転手に見せてください","请向司机出示","請向司機出示"),
    flightNote: phrase("항공권의 터미널과 항공사 권장 공항 도착시간을 먼저 확인하세요. 아래 시간에는 체크인·보안검색이 포함되지 않습니다.","Check your flight terminal and your airline’s recommended airport arrival time. Check-in and security are not included below.","航空券のターミナルと航空会社推奨の空港到着時刻を確認。以下にチェックイン・保安検査の時間は含みません。","先确认航站楼及航司建议抵达机场的时间。以下不含值机与安检。","先確認航廈及航空公司建議抵達機場的時間。以下不含報到與安檢。"),
    compare: phrase("한눈에 비교","Compare at a glance","ひと目で比較","一目了然","一目瞭然"),
    choose: phrase("어디로 가시나요?","Where are you headed?","どちらへ向かいますか？","您要去哪里？","您要去哪裡？"),
    rail: phrase("공항철도 · 지하철","Airport rail & subway","空港鉄道・地下鉄","机场铁路·地铁","機場鐵路·地鐵"),
    bus: phrase("리무진 버스","Limousine bus","リムジンバス","机场大巴","機場巴士"),
    seoulFare: phrase("서울역 구간 운임","Fare to/from Seoul Stn","ソウル駅区間の運賃","首尔站区间票价","首爾站區間票價"),
    seoulTime: phrase("서울역 구간 시간","Time to/from Seoul Stn","ソウル駅区間の時間","首尔站区间车程","首爾站區間車程"),
    railTime: phrase("약 59~66분","Approx. 59–66 min","約59～66分","约59–66分钟","約59–66分鐘"),
    transfer: phrase("환승 안내","Transfer","乗換","换乘","轉乘"),
    once: phrase("서울역에서 1회","Once at Seoul Stn","ソウル駅で1回","首尔站换乘1次","首爾站轉乘1次"),
    cabFare: phrase("요금 · 1대","Fare per car","1台の運賃","每车车费","每車車費"),
    drive: phrase("차량 경로","Driving route","車のルート","行车路线","行車路線"),
    eta: phrase("예상 시간","Travel time","所要時間","预计时间","預計時間"),
    domestic: phrase("국내선","Domestic","国内線","国内航站楼","國內航廈"),
    international: phrase("국제선","International","国際線","国际航站楼","國際航廈"),
    chooseAirport: phrase('이용 공항','Select airport','利用空港','选择机场','選擇機場'),
    adult: phrase('성인 편도','Adult one way','大人片道','成人单程','成人單程'),
    taxi: phrase('택시','Taxi','タクシー','出租车','計程車'),
    conditions: phrase('운임 및 이용 안내','Fares & travel tips','運賃・利用案内','票价及乘车说明','票價及乘車說明'),
    sources: phrase('공식 안내','Official information','公式案内','官方信息','官方資訊'),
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
  const airport = t(D.pages.departure.groups[icn ? 0 : 1].title);
  const departures = phrase('출발층','Departures','出発階','出发层','出境大廳');
  const destination = (local, korean) =>
    `<p>${lang === 'ko' ? '' : esc(local)}<span lang="ko">${esc(korean)}</span></p>`;
  const driver = departing ? terminals.map(([label,point]) =>
    destination(airport+' · '+label+' · '+departures, point+' 출발층') +
    copyButton(point+' 출발층',label+' · '+t(D.ui.copy))).join('') :
    destination(t(D.address),address) + copyButton(address,t(D.taxi.copy));
  const actions = terminals.map(([label,point]) => {
    const url = directionsUrl(departing ? address : point, departing ? point : address, 'driving');
    return travelLink(url,label+' · '+u.drive);
  }).join('');
  return `<div class="driver-destination"><b>${esc(u.driver)}</b>${driver}</div>
    <div class="transport-actions">${actions}</div>`;
}

function stationDiagram(airport, departing, alternate = false) {
  const points = [
    airport,
    alternate ? phrase('동대문역사문화공원역','Dongdaemun History & Culture Park','東大門歴史文化公園駅','东大门历史文化公园站','東大門歷史文化公園站')
      : phrase('서울역','Seoul Station','ソウル駅','首尔站','首爾站'),
    phrase('동대문역','Dongdaemun','東大門駅','东大门站','東大門站')
  ];
  const four = phrase('4호선','Line 4','4号線','4号线','4號線');
  const five = phrase('5호선','Line 5','5号線','5号线','5號線');
  const legs = [[alternate ? five : 'AREX', alternate ? '#86569e' : '#397995'], [four,'#1682ac']];
  if (departing) { points.reverse(); legs.reverse(); }
  return `<div class="rail-diagram" role="img" aria-label="${esc([points[0],legs[0][0],points[1],legs[1][0],points[2]].join(' → '))}">
    <div class="rail-legend">${legs.map(([name,color])=>`<span style="color:${color}">${esc(name)}</span>`).join('')}</div>
    <svg aria-hidden="true" viewBox="0 0 300 30" fill="none" stroke-width="5">
      ${legs.map(([,color],i)=>`<g stroke="${color}" transform="translate(${100*i} 0)">
        <path d="M50 15H150"/><path d="m95 9 7 6-7 6" stroke-width="2.5"/>
        <circle cx="${i ? 150 : 50}" cy="15" r="7" fill="white" stroke-width="3"/></g>`).join('')}
      <circle cx="150" cy="15" r="10" stroke-width="2" stroke="currentColor" fill="white"/>
      <circle cx="150" cy="15" r="5" fill="currentColor"/>
    </svg>
    <div class="rail-stations">${points.map(name=>`<span>${esc(name)}</span>`).join('')}</div>
  </div>`;
}

function airportComparison(code, departing, u) {
  const icn = code === 'icn';
  const index = icn ? 0 : 1;
  const airport = D.pages.departure.groups[index];
  const {routes} = departing ? airport : D.pages.transport.sections[index];
  const notes = D.pages.transport.airportNotes;
  const airportName = t(airport.title);
  const stay = lang === 'ko' ? '익스테이 동대문' : 'EXTAY Dongdaemun';
  const endpoints = departing ? [stay,airportName] : [airportName,stay];
  const time = route => route.minutes ? route.minutes + t(notes.minutes) : t(route.tags)[0];
  const links = route => route.links.map(item => travelLink(item.url,t(item.label),'schedule')).join('');
  const diagram = (route, mode, alternate) => {
    // The directions and station names are Dongdaemun's, including the GMP alternative.
    const stations = mode === 'rail' ? stationDiagram(airportName, departing, alternate) : '';
    const points = route.steps || [{title:route.title, label:mode.toUpperCase(), body:route.text}];
    return `<section class="airport-route-infographic">
      <div class="airport-route-endpoints"><span>${esc(endpoints[0])}</span>${airportRouteArrow()}<span>${esc(endpoints[1])}</span></div>
      ${stations}
      <ol class="airport-timeline">${points.map((step,i) => `<li>
        <span class="airport-step-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span>
        <div><span class="airport-line-label">${esc(t(step.label))}</span>
          <h4>${esc(t(step.title))}</h4><p>${esc(t(step.body))}</p></div>
      </li>`).join('')}</ol>
      ${route.note ? `<aside class="airport-key-note">${esc(t(route.note))}</aside>` : ''}
    </section>`;
  };
  function method(mode, route, contents, actions, notesText, sources) {
    const key = (departing ? 'departure' : 'arrival') + '-' + code + '-' + mode;
    const allStop = mode === 'rail' && icn;
    const fareLabel = allStop ? phrase('일반열차 · 성인','All-stop · adult','一般列車・大人','普通列车·成人','普通列車·成人') :
      mode === 'taxi' ? u.cabFare : u.adult;
    const price = t(route.fare);
    const facts = [[fareLabel, allStop ? price.slice(price.indexOf('₩')) : price], [u.eta, time(route)]];
    return `<details class="trip-method" data-method="${key}">
      <summary id="summary-${key}" aria-controls="panel-${key}">
        <span class="trip-heading">
          <span class="method-label">${airportIllustration(mode)}<strong>${esc(u[mode])}</strong><small>${esc(u[mode+'Badge'])}</small></span>
          <span class="trip-toggle"><span>${esc(u.routeShow)}</span><span>${esc(u.routeHide)}</span>${menuIcon('expand_more','')}</span>
        </span>
        <span class="trip-facts">${facts.map(([label,value],i) => `<span><small>${airportFactIcon(i?'time':'fare')}${esc(label)}</small><b>${esc(value)}</b></span>`).join('')}</span>
      </summary>
      <div class="trip-panel" id="panel-${key}" role="region" aria-labelledby="summary-${key}">
        ${departing ? `<aside class="airport-trip-note">${esc(u.flightNote)}</aside>` : ''}
        ${contents}${actions}
        <details class="airport-conditions"><summary>${esc(u.conditions)}</summary><p>${esc(notesText)}</p></details>
        <div class="airport-sources"><h4>${esc(u.sources)}</h4><div class="transport-actions">${sources}</div></div>
        <button type="button" class="trip-close" data-close-route>${esc(u.routeClose)} ↑</button>
      </div>
    </details>`;
  }
  const station = icn ? '인천국제공항' : '김포국제공항';
  const stop = '동대문역 6번 출구';
  const trainMap = directionsUrl(departing ? stop : station, departing ? station : stop,'transit');
  const train = routes[0];
  const otherTrain = icn ? '' : `<h4 class="trip-route">${esc(u.alternate)} · ${esc(time(routes[1]))}</h4>${diagram(routes[1],'rail',true)}`;
  const fare = amount => new Intl.NumberFormat(lang,{style:'currency',currency:'KRW',maximumFractionDigits:0}).format(amount);
  const railInfo = icn ? `${u.seoulFare} · T1 ${fare(4750)} / T2 ${fare(5350)}. ${u.seoulTime} · ${u.railTime}. ${t(notes.express)}` :
    `${u.seoulFare} · ${fare(1750)}. ${u.transfer} · ${u.once}.`;
  const rail = method('rail',train,diagram(train,'rail') + otherTrain,
    `<div class="transport-actions">${travelLink(trainMap,u.map,'map',true)}</div>`,railInfo,
    links(train)+travelLink('https://www.airportrailroad.com/train/normal/fare',u.official,'open_in_new'));
  let bus = '';
  if (icn) {
    const buses = routes.slice(1,-1);
    const body = buses.map(route => {
      const walkMap = departing ? directionsUrl(D.address.ko,route.stop,'walking') :
        directionsUrl('동대문종합시장 종로6가 01771',D.address.ko,'walking');
      return `<h4 class="trip-route">${esc(t(route.title))} · ${esc(time(route))}</h4>
        ${diagram(route,'bus')}<div class="transport-actions">${travelLink(walkMap,departing ? u.walk : u.toStay,'directions_walk')}</div>`;
    }).join('');
    const schedules = buses.map(r=>t(r.title)+' · '+t(r.fare)+' · '+time(r)).join(' / ');
    bus = method('bus',buses[0],body,'',schedules,buses.map(links).join(''));
  }
  const taxi = routes.find(route => route.mode === 'taxi');
  return `<div class="trip-methods" data-airport-option="${code}">${rail}${bus}
    ${method('taxi',taxi,diagram(taxi,'taxi'),taxiGuide(icn,departing,u),t(notes.estimates),links(taxi))}
  </div>`;
}

function renderAirportRoutes(root, departing) {
  const u = airportLabels();
  const direction = departing ? 'departure' : 'arrival';
  const selected = $('input:checked',root)?.value || 'icn';
  const opened = new Set($$('.trip-method[open]',root).map(el => el.dataset.method));
  root.setAttribute('role','region');
  root.setAttribute('aria-label',u.compare);
  root.innerHTML = `<fieldset class="airport-picker"><legend>${esc(u.chooseAirport)}</legend>
    ${['icn','gmp'].map((code,i) => `<label><input type="radio" name="airport-${direction}" value="${code}" ${code===selected?'checked':''}>
      <span>${esc(t(D.pages.departure.groups[i].title))} <small lang="en">${code.toUpperCase()}</small></span></label>`).join('')}
    </fieldset>
    ${airportComparison('icn',departing,u)}${airportComparison('gmp',departing,u)}
    <p class="trip-note">${esc(t(D.pages.transport.airportNotes.estimates))}</p>`;
  $$('.trip-method',root).forEach(card => {
    card.open = opened.has(card.dataset.method);
    card.ontoggle = () => {
      if (!card.isConnected || !card.open) return;
      const top = card.getBoundingClientRect().top;
      for (const other of $$('.trip-method[open]',card.parentElement)) if (other !== card) other.open = false;
      const shift = card.getBoundingClientRect().top - top;
      if (shift && card.offsetWidth) window.scrollBy({top:shift,behavior:'instant'});
    };
  });
  root.onclick = event => {
    const close = event.target.closest('[data-close-route]');
    if (!close) return;
    const card = close.closest('.trip-method');
    card.open = false;
    $('summary',card).focus({preventScroll:true});
    card.scrollIntoView({block:'start',behavior:'instant'});
  };
  root.onchange = () => positionLauncher();
}

// A simple set of line drawings keeps the local filters recognisable at a glance.
const foodMarks = {
  all: '<path d="M5 29h38M9 29a15 15 0 0 1 30 0M24 14v-3m-3 0h6M7 33h34l-4 4H11zM14 25q2-5 6-6"/>',
  host: '<path d="M24 6l5.5 11.4L42 19l-9 8.8 2.2 12.5L24 34.4l-11.2 5.9L15 28l-9-9 12.5-1.6zM10 7l3 4m25-4-3 4"/>',
  korean: '<path d="M5 23h38c-1 9-8 14-19 14S6 32 5 23zm5 5h28M17 37v3h14v-3M12 20c-2-4 4-4 1-8m6 8c-2-4 4-4 1-8m7 9L41 6m-9 15L44 9"/>',
  market: '<path d="M8 19v21h32V19M4 15l5-8h30l5 8v2a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0zm1 0h38M14 15l2-8m8 0v8m8-8 2 8M8 31h32M14 31v-5h7v5m6 0v-5h7v5"/>',
  global: '<circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="9"/><path d="M4 8v9q3 5 6 0V8M7 8v32m35 0V8q-5 4-4 15l4 2"/>',
  cafe: '<path d="M8 17h26v6c0 9-5 13-13 13S8 32 8 23zm26 3h3c8 0 7 11-5 10M5 38h34m-27 3h20M16 12c-3-4 4-4 0-8m9 8c-3-4 4-4 0-8"/>'
};
function isDiningCategory(place, key) {
  return key === 'all' || (key === 'host' ? place.host : place.categories.includes(key));
}
function diningTab(cat) {
  const count = D.pages.nearby.places.filter(place => isDiningCategory(place, cat.id)).length;
  return `<button type="button" data-restaurant-category="${cat.id}">
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${foodMarks[cat.id]}</svg>
    <span>${esc(t(cat.label))}</span><small>${count}</small>
  </button>`;
}

function restaurantDetails(place) {
  const nearby = D.pages.nearby;
  const info = nearby.info[place.id];
  const name = t(place.name);
  const alt = lang === 'ko' || name === place.name.ko ? place.name.en : place.name.ko;
  const address = phrase('주소','Address','住所','地址','地址');
  const hours = phrase('영업시간','Hours','営業時間','营业时间','營業時間');
  const source = phrase('상세 정보','More information','詳しく見る','详细信息','詳細資訊');
  const directions = phrase('길찾기','Directions','行き方','路线','路線');
  const zoom = phrase('사진 확대','Enlarge photo','写真を拡大','放大照片','放大照片');
  const map = directionsUrl(D.address.ko, info.address, 'walking');
  const link = (href,label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span aria-hidden="true">↗</span></a>`;
  const number = String(nearby.places.indexOf(place)+1).padStart(2,'0');
  return `<article class="discovery-item" data-place-id="${esc(place.id)}" tabindex="-1">
    <div class="discovery-meta"><span>${number} / ${esc(t(place.walk))}</span><span>${esc(t(place.category))}</span></div>
    <h3>${esc(name)}</h3><p class="place-original" lang="${alt === place.name.en ? 'en' : 'ko'}">${esc(alt)}</p>
    <figure class="place-feature-photo">
      <button type="button" data-fullscreen-image="${esc(place.image)}" data-fullscreen-title="${esc(name)}"
        aria-label="${esc(name+' · '+zoom)}">${placeMedia(place)}<span aria-hidden="true">↗</span></button>
    </figure>
    <p class="place-menu">${esc(t(place.tags).join(' · '))}</p>
    <p class="place-body">${esc(t(place.text))}</p>
    <div class="place-map-links">${link(place.naver,c().naverMap)}${link(map,directions)}</div>
    <details class="place-details">
      <summary>${esc(t(nearby.details))}</summary>
      <dl class="place-facts">
        <div><dt>${esc(address)}</dt><dd>${lang !== 'ko' && info.localAddress ? esc(t(info.localAddress)) : ''}<span lang="ko">${esc(info.address)}</span></dd></div>
        <div><dt>${esc(hours)}</dt><dd>${info.hours ? esc(t(info.hours)) : ''}<small>${esc(t(nearby.hoursNote))}</small></dd></div>
      </dl>
      ${link(place.google,c().googleMap)}${link(info.source,source)}
    </details>
  </article>`;
}

function renderRestaurantCards() {
  const p = D.pages.nearby;
  const q = restaurantQuery.trim().toLocaleLowerCase(lang);
  const places = p.places.filter(s => {
    const category = isDiningCategory(s, restaurantCategory);
    const hay = [...Object.values(s.name), t(s.category), t(s.text), t(s.walk), p.info[s.id].address, t(p.info[s.id].localAddress), ...t(s.tags)].join(' ').toLocaleLowerCase(lang);
    return category && (!q || hay.includes(q));
  });
  $('#restaurantCount').textContent = String(places.length).padStart(2,'0') + ' / ' + p.places.length + ' ' + pageLabel('restaurants');
  $('#restaurantCards').innerHTML = places.map(restaurantDetails).join('');
  $('#restaurantsEmpty').hidden = !!places.length;
}

function renderRestaurants() {
  const p = D.pages.nearby;
  $('#diningTitle').textContent = pageLabel('restaurants');
  $('#diningSummary').textContent = t(p.summary);
  const empty = phrase('검색 결과가 없습니다. 다른 키워드를 입력해 보세요.','No matches. Try another search.','検索結果がありません。別のキーワードをお試しください。','没有搜索结果，请尝试其他关键词。','沒有搜尋結果，請嘗試其他關鍵字。');
  $('#restaurantsContent').innerHTML = `<section class="discovery-list">
    <h2 class="discovery-list-title">${esc(phrase('무엇을 드시겠어요?', 'What are you in the mood for?', '何を食べたいですか？', '想吃点什么？', '想吃點什麼？'))}</h2>
    <label class="search-field">${menuIcon('search','')}<input id="restaurantSearch" aria-label="${esc(t(p.searchPlaceholder))}" type="search" value="${esc(restaurantQuery)}" placeholder="${esc(t(p.searchPlaceholder))}"></label>
    <div class="filter-tabs" role="group" aria-label="${esc(pageLabel('restaurants'))}">
      ${p.categories.map(diningTab).join('')}
    </div>
    <p class="result-count" id="restaurantCount" role="status"></p>
    <div id="restaurantCards"></div>
    <p id="restaurantsEmpty" hidden>${esc(empty)}</p>
  </section>`;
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
      if (restaurantCategory !== button.dataset.restaurantCategory) search.value = restaurantQuery = '';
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

async function renderWifi() {
  const wifi = D.pages.wifi;
  const root = $('#wifiContent');
  $('#wifiTitle').textContent = pageLabel('wifi');
  if (!root.closest('.screen').classList.contains('active')) {
    root.replaceChildren();
    return;
  }

  const card = (id, icon, label, value) => `
    <div class="wifi-network-card${value ? '' : ' featured'}">
      <span class="mi" aria-hidden="true">${icon}</span>
      <div><span>${esc(t(label))}</span></div>
      <strong id="${id}" dir="ltr" aria-live="polite">${esc(value || '…')}</strong>
      <button class="mini-btn" type="button" aria-label="${esc(t(label)+' · '+t(D.ui.copy))}"
        ${value ? 'data-copy="'+esc(value)+'"' : 'disabled'}>${esc(t(D.ui.copy))}</button>
    </div>`;
  root.innerHTML = `<article class="wifi-card wifi-network-section">
    <div class="wifi-network-graphic">
      ${card('wifiName','router',wifi.networkLabel,wifi.network)}
      ${card('wifiPassword','vpn_key',wifi.accessLabel)}
      <div class="wifi-visual-grid wifi-network-tips"><div class="wifi-visual-card">
        <span class="mi" aria-hidden="true">location_on</span>
        <div><strong>${esc(t(wifi.routerLabel))}</strong><span>${esc(t(wifi.routerLocation))}</span></div>
      </div><div class="wifi-visual-card">
        <span class="mi" aria-hidden="true">wifi</span>
        <div><strong>${esc(t(wifi.tipLabel))}</strong><span>${esc(t(wifi.tip))}</span></div>
      </div></div>
    </div>
  </article>`;
  const field = $('#wifiPassword', root);
  const button = field.nextElementSibling;
  try {
    const response = await fetch('/api/wifi', {method:'POST', cache:'no-store', signal:window.AbortSignal?.timeout?.(7000)});
    if (!response.ok) throw new Error('Unavailable');
    const {password} = await response.json();
    if (!field.isConnected) return;
    if (typeof password !== 'string' || !password) throw new Error('Unavailable');
    field.textContent = password;
    button.dataset.copy = password;
    button.disabled = false;
  } catch {
    if (!field.isConnected) return;
    field.textContent = t(wifi.unavailable);
    field.classList.add('wifi-unavailable');
    button.textContent = t(wifi.retry);
    button.removeAttribute('aria-label');
    button.disabled = false;
    button.onclick = renderWifi;
  }
}

function facilityItems() {
  const {appliances, laundry, trash} = D.pages;
  const [climate, lounge] = appliances.devices;
  const labels = menuText().facilities;
  const device = d => ({title: t(d.name), steps: t(d.steps)});
  return {
    climate: device(climate),
    tv: device(appliances.tv),
    facilities: {title: labels.room, steps: t(appliances.bathroom)},
    lounge: device(lounge),
    laundry: {title: t(laundry.title), steps: t(laundry.sections[0].steps)},
    trash: {title: labels.waste, steps: [t(trash.summary), ...t(trash.sections[0].steps)]}
  };
}

// Numbered labels match the original diagram. Keep the Korean lettering visible
// alongside its translation so guests can match it to the actual controls.
function renderPanelKey(root, keys) {
  root.replaceChildren();
  root.hidden = lang === 'ko' || !keys?.length;
  if (root.hidden) return;
  const rows = entries => '<dl>' + entries.map(key =>
    `<div><dt lang="ko">${key.number ? '<b>'+key.number+'</b>' : ''}${esc(key.ko)}</dt><dd>${esc(t(key))}</dd></div>`
  ).join('') + '</dl>';
  const more = phrase('나머지 버튼 보기','More controls','その他のボタン','其他按键','其他按鍵');
  root.innerHTML = keys.length <= 4 ? rows(keys) : rows(keys.slice(0,2)) +
    `<details><summary>${esc(more)}</summary>${rows(keys.slice(2).sort((a,b)=>a.number-b.number))}</details>`;
  const details = $('details',root);
  if (details && root.closest('#imageLightbox')) {
    details.ontoggle = () => requestAnimationFrame(measureLightboxImage);
  }
  root.scrollTop = 0;
}

function englishManualLink(device) {
  if (lang !== 'en') return '';
  const {file, pages} = D.englishManual;
  const page = pages[device];
  const url = page ? file+'#page='+page : file;
  return `<a class="guest-manual" target="_blank" rel="noopener noreferrer" href="${esc(url)}">
    <svg width="22" height="24" viewBox="0 0 22 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <path d="M4 2h9l5 5v15H4z M13 2v6h5 M7.5 12h7 M7.5 16h5"/>
    </svg><span>English appliance guide<small>${page ? 'Open PDF · Page '+page+' of 8' : 'PDF · 8 appliances · 0.5 MB'}</small></span>
    ${menuIcon('open_in_new','')}
  </a>`;
}

function renderDeviceGuide(root, guides, sharedSteps, selection) {
  const previous = phrase('이전 사진','Previous image','前の画像','上一张','上一張');
  const next = phrase('다음 사진','Next image','次の画像','下一张','下一張');
  const enlarge = phrase('크게 보기','Enlarge','拡大','放大','放大');
  const manual = phrase('제조사 도해 보기','Manufacturer’s guide (Korean)','メーカーの資料（韓国語）','厂商说明（韩语）','廠商說明（韓文）');
  const example = phrase('제조사 예시로, 실제 버튼 위치는 다를 수 있어요.',
    'Manufacturer example. Button positions may vary.',
    'メーカーの例です。実際のボタンの位置は異なる場合があります。',
    '厂商示意图，实际按键位置可能不同。','廠商示意圖，實際按鍵位置可能不同。');
  const hint = phrase('좌우로 넘기거나 눌러서 확대하세요.','Swipe to browse. Tap an image to enlarge it.',
    '左右にスワイプ、タップで拡大。','左右滑动，点击放大。','左右滑動，點選放大。');
  const nav = document.createElement('div');
  nav.className = 'manual-picks';
  const content = document.createElement('div');
  content.className = 'manual-content';
  if (guides.length > 1) {
    nav.innerHTML = guides.map(d=>`<button type="button" data-manual="${d.id}">${esc(t(d.name))}</button>`).join('');
    root.append(nav);
    nav.onclick = e => {
      const button = e.target.closest('[data-manual]');
      if (button && button.getAttribute('aria-pressed') !== 'true') show(guides.find(d=>d.id===button.dataset.manual));
    };
  }
  root.append(content);
  function show(device, initial = 0) {
    const {id, slides} = device;
    const diagramLabel = phrase('공식 도해','diagram','公式図','官方图示','官方圖示');
    for (const b of nav.children) b.setAttribute('aria-pressed', String(b.dataset.manual === id));
    const illustrated = lang === 'en' && slides.some(s=>s.englishDiagram);
    let original = false;
    const sourceFor = s => illustrated && !original && s.englishDiagram ? s.englishDiagram : s.image;
    const photos = slides.map(s=>[sourceFor(s),t(s.label),s.keys]);
    const name = t(device.name);
    const count = slides.length;
    const arrows = (n,label,icon) => `<button type="button" data-turn="${n}" aria-label="${esc(label)}">${menuIcon(icon,'')}</button>`;
    content.innerHTML = `
      <div class="manual-gallery" data-device="${esc(id)}" role="group" aria-label="${esc(name)}">
        <div class="manual-track">
          ${slides.map(({label,source},i)=>`
            <button type="button" class="manual-image ${source?'manual-diagram':''} manual-${id}" data-slide="${i}"
              aria-label="${esc(t(label))} · ${esc(enlarge)}" tabindex="${i ? -1:0}">
              <img src="${esc(photos[i][0])}" alt="${esc(t(label))}" draggable="false" decoding="async">
              <span class="manual-zoom" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg></span>
            </button>`).join('')}
        </div>
        <div class="manual-switch">
          ${arrows(-1,previous,'chevron_left')}
          <div aria-live="polite" aria-atomic="true"><span></span><strong></strong></div>
          ${arrows(1,next,'chevron_right')}
        </div>
      </div>
      ${illustrated ? `<div class="diagram-choice" role="group" aria-label="Diagram language" hidden>
        <button type="button" data-art="english" aria-pressed="true">English diagram</button>
        <button type="button" data-art="original" aria-pressed="false">Original (KR)</button>
      </div>` : ''}
      <div class="panel-key" hidden></div>
      <p class="manual-hint">${esc(hint)}</p>
      ${steps([...slides.map(s=>t(s.copy)), ...sharedSteps])}
      ${englishManualLink(id)}
      <div class="manual-source"><span>${esc(example)}</span><a target="_blank" rel="noopener noreferrer">${esc(manual)} ↗</a></div>`;
    const track = content.querySelector('.manual-track');
    const credit = content.querySelector('.manual-source');
    const choice = content.querySelector('.diagram-choice');
    if (choice) choice.onclick = e => {
      const option = e.target.closest('[data-art]');
      if (!option || option.getAttribute('aria-pressed') === 'true') return;
      original = option.dataset.art === 'original';
      for (const item of choice.children) item.setAttribute('aria-pressed',String(item === option));
      slides.forEach((slide, i) => {
        if (!slide.englishDiagram) return;
        photos[i][0] = sourceFor(slide);
        $('img',track.children[i]).src = photos[i][0];
      });
      update(index, true);
    };
    const position = content.querySelector('.manual-switch div span');
    const caption = content.querySelector('.manual-switch strong');
    let index = -1;
    function update(i, force = false) {
      if (index === i && !force) return;
      index = i;
      const {source} = slides[i];
      const brand = source ? new URL(source).hostname : '';
      const provider = {'downloadcenter.samsung.com':'Samsung', 'www.lge.co.kr':'LG'}[brand] || '';
      if (choice) choice.hidden = !slides[i].englishDiagram;
      const translated = illustrated && !original && slides[i].englishDiagram;
      if (illustrated) $('span',credit).textContent = translated
        ? 'EXTAY quick guide based on '+provider+' examples. Your controls may differ.' : example;
      const mark = translated ? 'EXTAY · English' : source ? (provider + ' ' + diagramLabel).trim() : phrase('숙소 사진','On site','現地写真','实拍','實拍');
      position.textContent = mark+' · '+(i+1)+' / '+count;
      caption.textContent = photos[i][1];
      renderPanelKey($('.panel-key',content), slides[i].keys);
      positionLauncher();
      credit.hidden = !slides[i].source;
      if (slides[i].source) credit.querySelector('a').href = slides[i].source;
      else credit.querySelector('a').removeAttribute('href');
      Array.from(track.children).forEach((button,n)=>{button.tabIndex=n===i?0:-1;});
    }
    const move = (delta,focus) => {
      const i = (index+delta+count)%count;
      if (focus) track.children[i].focus({preventScroll:true});
      const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({left:track.clientWidth*i,behavior:instant?'instant':'smooth'});
      if (instant) update(i);
    };
    update(initial);
    if (initial) track.scrollTo({left:track.clientWidth * initial,behavior:'instant'});
    track.onscroll = () => {
      if (track.clientWidth) update(Math.max(0, Math.min(count-1,Math.round(track.scrollLeft/track.clientWidth))));
    };
    track.onkeydown = e => {
      if ($('#imageLightbox').classList.contains('open')) return;
      if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
      e.preventDefault();
      move(e.key==='ArrowRight'?1:-1,true);
    };
    content.onclick = e => {
      const turn = e.target.closest('[data-turn]');
      if (turn) return move(Number(turn.dataset.turn), false);
      const slide = e.target.closest('[data-slide]');
      if (slide) {
        const i = Number(slide.dataset.slide);
        openImageLightbox(photos[i][0], photos[i][1], photos, i, next => {
          // Unlocking body scroll can change the snap width, so restore after layout.
          if (!track.isConnected || !track.clientWidth) return;
          update(next);
          const target = track.children[next];
          target.focus({preventScroll:true});
          const align = () => {
            if (!track.isConnected || !track.clientWidth) return;
            track.scrollTo({left: track.clientWidth * next, behavior: 'instant'});
            update(next);
          };
          align();
          requestAnimationFrame(align);
        });
      }
    };
  }
  const previousDevice = guides.find(guide => guide.id === selection.id);
  if (previousDevice) show(previousDevice, Math.min(selection.slide, previousDevice.slides.length-1));
  else show(guides[0]);
}

function renderFacilityPanel(items = facilityItems()) {
  const panel = $('#facilityDetail');
  // A language change rebuilds the panel. Keep the same device and slide.
  const selection = {
    id: $('.manual-gallery',panel)?.dataset.device,
    slide: Number($('.manual-image[tabindex="0"]',panel)?.dataset.slide || 0)
  };
  $('#facilityIndex').hidden = !!currentFacility;
  panel.hidden = !currentFacility;
  if (!currentFacility) {
    panel.replaceChildren();
    return;
  }
  const item = items[currentFacility];
  const devices = D.equipmentGroups[currentFacility];
  const index = facilityKeys.indexOf(currentFacility);
  const count = facilityKeys.length;
  const neighbor = (delta, icon) => {
    const key = facilityKeys[(index + delta + count) % count];
    return screenLink(key, menuIcon(icon, ''), 'facility-switch', ' aria-label="' + esc(items[key].title) + '"');
  };
  const list = phrase('전체 목록', 'All facilities', '一覧に戻る', '全部设施', '全部設施');
  panel.innerHTML = `
    <nav class="facility-controls" aria-label="${esc(pageLabel('appliances'))}">
      ${screenLink('appliances', menuIcon('chevron_left', '') + esc(list), 'facility-return')}
      ${neighbor(-1, 'chevron_left')}
      <span class="facility-count">${index + 1} / ${count}</span>
      ${neighbor(1, 'chevron_right')}
    </nav>
    <article class="facility-sheet" aria-labelledby="facilityTitle">
      <header>${guideDrawing(currentFacility)}<h3 id="facilityTitle">${esc(item.title)}</h3></header>
      ${devices ? '' : steps(item.steps)}
    </article>`;
  if (devices) {
    const guides = devices.map(id => ({
      id, name: D.equipmentNames[id] || item.title, slides: D.equipment[id]
    }));
    renderDeviceGuide($('.facility-sheet', panel), guides, item.steps, selection);
  }
}

function renderGuides() {
  const items = facilityItems();
  const heading = pageLabel('appliances');
  $('#facilitiesTitle').textContent = heading;
  const cards = facilityKeys.map(key => screenLink(key, guideDrawing(key) +
    '<span>' + esc(items[key].title) + '</span>' + menuIcon('chevron_right', 'facility-arrow'), 'device-action'));
  $('#appliancesContent').innerHTML = applianceNoticeMarkup() +
    '<nav class="device-actions" aria-label="' + esc(heading) + '">' + cards.join('') + '</nav>' + englishManualLink();
  renderHouseRules();
  renderFacilityPanel(items);
}

// Room IDs and photo assignments checked against the property's four Booking.com
// albums. The same two bathroom views appear in all four room types.
// The two city-view bedroom photos are property images 653674061 and 653674063.
const roomTypes = D.roomTypes;
const galleryGroups = D.galleryCategories.map(group => {
  if (group.id !== 'rooms') return group;
  return {...group, items:[...group.items,
    ['/assets/images/rooms/triple-room.jpg',{ko:'트리플룸 침대와 소파',en:'Triple room bed and sofa',ja:'トリプルルームのベッドとソファ',zh:'三人间的床和沙发','zh-TW':'三人房的床和沙發'}],
    ['/assets/images/rooms/triple-sofa.jpg',{ko:'트리플룸 창가 소파',en:'Sofa by the triple room window',ja:'トリプルルームの窓辺のソファ',zh:'三人间的窗边沙发','zh-TW':'三人房的窗邊沙發'}]
  ]};
});
const galleryPhotos = new Map(galleryGroups.flatMap(group => group.items)
  .map(item => [item[0].split('/').pop().split('.')[0],item]));
// Every viewer and swipe sequence belongs to exactly one album.
const sharedSpaces = galleryGroups.filter(group => ['lounge', 'facilities', 'exterior'].includes(group.id));
const rooms = roomTypes.map(room => ({
  ...room,
  items: [...room.photos, ...room.vanity, 'bathroom', 'shower'].map(id => galleryPhotos.get(id))
}));
const albums = [...rooms, ...sharedSpaces];
const albumName = album => album.title ? phrase(...album.title) : t(album.label);
const currentGalleryItems = () => galleryRoom?.items || [];
let galleryRoom = null;

// Line drawings for the four room choices. Shared spaces keep the list layout.
const roomMarks = {
  twin: 'M4 5v23M28 5v23M4 12h24M4 24h24M4 8h6q3 0 3 4M4 20h6q3 0 3 4M19 8v20M25 8v20M19 16h6m-6 4h6',
  queen: 'M4 17V9q0-3 3-3h18q3 0 3 3v8M7 17v-4q0-2 2-2h4q3 0 3 3v3m0-3q0-3 3-3h4q2 0 2 2v4M5 17h22q3 0 3 3v4H2v-4q0-3 3-3ZM5 24v3m22-3v3',
  deluxe: 'M4 18v-7q0-3 3-3h10M7 18v-3q0-2 2-2h4q3 0 3 3v2m0-2q0-3 3-3h1M5 18h22q3 0 3 3v3H2v-3q0-3 3-3ZM5 24v3m22-3v3M25 2q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Z',
  triple: 'M5 14v-3q0-4 4-4h14q4 0 4 4v3M12 7v11M20 7v11M7 18h18m-18 0v-2a2.5 2.5 0 0 0-5 0v5q0 3 3 3h22q3 0 3-3v-5a2.5 2.5 0 0 0-5 0v2M6 24v3m20-3v3'
};

function renderGallery() {
  const directory = $('#roomDirectory');
  const magazine = $('#galleryMagazine');
  const roomLabel = phrase('객실 타입별 사진','Rooms','客室タイプ別','房型','房型');
  const sharedLabel = phrase('공용 공간','Shared spaces','共用スペース','公共空间','公共空間');
  $('.gallery-head h2').textContent = galleryRoom ? albumName(galleryRoom) : pageLabel('gallery');
  $('#stayStory').hidden = !!galleryRoom;
  magazine.hidden = !galleryRoom;
  magazine.classList.toggle('room-albums', !!galleryRoom);
  if (!galleryRoom) {
    const choice = album => {
      const url = guideUrl('gallery');
      url.searchParams.set('room', album.id);
      return `<a class="room-choice" data-go="gallery" data-room="${album.id}" href="${esc(url.href)}">
        <img src="${esc(album.items[0][0])}" alt="" loading="lazy">
        ${roomMarks[album.id] ? '<svg class="room-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="'+roomMarks[album.id]+'"/></svg>' : ''}
        <span><strong>${esc(albumName(album))}</strong></span>
        ${menuIcon('chevron_right','')}</a>`;
    };
    directory.innerHTML = `<h3>${esc(roomLabel)}</h3><div class="room-grid">${rooms.map(choice).join('')}</div>
      <h3 class="space-title" id="sharedSpaces">${esc(sharedLabel)}</h3>${sharedSpaces.map(choice).join('')}`;
    magazine.replaceChildren();
    return;
  }

  const back = phrase('목록으로','All albums','一覧へ','返回列表','返回列表');
  const section = sharedSpaces.includes(galleryRoom) ? 'sharedSpaces' : 'roomDirectory';
  const hint = phrase('사진을 누르면 확대됩니다. 좌우로 밀어 다른 사진을 보세요.',
    'Tap a photo to enlarge it. Swipe left or right to browse.',
    '写真をタップして拡大し、左右にスワイプしてご覧ください。',
    '点按照片放大，左右滑动切换照片。','點按照片放大，左右滑動切換照片。');
  directory.innerHTML = screenLink('gallery',menuIcon('chevron_left','')+esc(back),'room-back',' data-section="'+section+'"') +
    `<p class="album-hint">${menuIcon('swipe','')}<span>${esc(hint)}</span></p>`;
  const zoom = phrase('크게 보기','Enlarge','拡大','放大','放大');
  const items = currentGalleryItems();
  const photo = ([src, label], order) => {
    const alt = esc(t(label));
    return `<button class="room-photo" type="button" data-gallery-lightbox-index="${order}"
      data-fullscreen-image="${esc(src)}" data-fullscreen-title="${alt}" aria-label="${alt} ${zoom} ${order+1}">
      <img src="${esc(src)}" alt="${alt}" loading="lazy" decoding="async">
      <span aria-hidden="true">${String(order+1).padStart(2,'0')}</span></button>`;
  };
  // Number once so the lightbox can swipe across the section boundary.
  const photos = items.map(photo);
  const spreads = group => {
    let html = '';
    for (let i = 0; i < group.length;) {
      const size = (group.length - i) % 2 ? 3 : 2;
      html += `<div class="room-spread">${group.slice(i, i + size).join('')}</div>`;
      i += size;
    }
    return html;
  };
  if (!galleryRoom.photos) {
    magazine.innerHTML = spreads(photos);
    return;
  }
  const split = galleryRoom.photos.length;
  const roomHeading = phrase('객실', 'Room', '客室', '客房', '客房');
  const bathHeading = phrase('객실 내 욕실', 'Private bathroom', '客室内のバスルーム', '客房独立卫浴', '客房獨立衛浴');
  const group = (id, heading, pictures) => `
    <section class="album-section" aria-labelledby="${id}">
      <h3 id="${id}">${esc(heading)}</h3>
      <div class="album-spreads">${spreads(pictures)}</div>
    </section>`;
  magazine.innerHTML = group('albumRoom', roomHeading, photos.slice(0, split)) +
    group('albumBathroom', bathHeading, photos.slice(split));
}

function clampLightbox(value,min,max){return Math.max(min,Math.min(max,value));}
function applyLightboxTransform(){const image=$('#imageLightboxImg'),lightbox=$('#imageLightbox'),stage=$('#imageLightboxStage');if(!image||!lightbox||!stage||!lightboxBaseWidth||!lightboxBaseHeight)return;const width=lightboxBaseWidth*lightboxScale,height=lightboxBaseHeight*lightboxScale,maxX=Math.max(0,(width-stage.clientWidth)/2),maxY=Math.max(0,(height-stage.clientHeight)/2);lightboxOffsetX=clampLightbox(lightboxOffsetX,-maxX,maxX);lightboxOffsetY=clampLightbox(lightboxOffsetY,-maxY,maxY);image.style.setProperty('--lightbox-width',width.toFixed(1)+'px');image.style.setProperty('--lightbox-height',height.toFixed(1)+'px');image.style.setProperty('--lightbox-x',lightboxOffsetX.toFixed(1)+'px');image.style.setProperty('--lightbox-y',lightboxOffsetY.toFixed(1)+'px');lightbox.classList.toggle('is-zoomed',lightboxScale>1.01);}
function measureLightboxImage(){const image=$('#imageLightboxImg'),lightbox=$('#imageLightbox'),stage=$('#imageLightboxStage');if(!image?.naturalWidth||!image.naturalHeight||!stage?.clientWidth||!stage.clientHeight)return;const fit=Math.min(stage.clientWidth/image.naturalWidth,stage.clientHeight/image.naturalHeight);lightboxBaseWidth=image.naturalWidth*fit;lightboxBaseHeight=image.naturalHeight*fit;applyLightboxTransform();lightbox.classList.add('is-image-ready');}
function resetLightboxZoom(){lightboxScale=1;lightboxOffsetX=0;lightboxOffsetY=0;lightboxBaseWidth=0;lightboxBaseHeight=0;lightboxGesture=null;lightboxGestureMoved=false;lightboxPointers.clear();const image=$('#imageLightboxImg'),lightbox=$('#imageLightbox');image?.style.removeProperty('--lightbox-width');image?.style.removeProperty('--lightbox-height');image?.style.setProperty('--lightbox-x','0px');image?.style.setProperty('--lightbox-y','0px');lightbox?.classList.remove('is-zoomed','is-image-ready');}
function updateLightbox(){
  $('#swipeHint').textContent = phrase('좌우로 밀기','Swipe left or right','左右にスワイプ','左右滑动','左右滑動');
  $('.image-lightbox-zoom-hint span:last-child').textContent = phrase('두 손가락으로 확대','Pinch to zoom','ピンチで拡大','双指缩放','雙指縮放');
  const item=lightboxItems[lightboxIndex];
  if (!item) return;
  renderPanelKey($('#imageLightboxKey'), item[2]);
  resetLightboxZoom();
  const image=$('#imageLightboxImg'),caption=$('#imageLightboxCaption'),count=$('#imageLightboxCount'),lightbox=$('#imageLightbox');image.onload=()=>requestAnimationFrame(measureLightboxImage);image.src=item[0];image.alt=t(item[1])||'';caption.textContent=t(item[1])||'';count.textContent=lightboxItems.length>1?(lightboxIndex+1)+' / '+lightboxItems.length:'';lightbox.classList.toggle('has-gallery',lightboxItems.length>1);if(image.complete&&image.naturalWidth)requestAnimationFrame(measureLightboxImage);}
let imageReturnFocus = null;
function openImageLightbox(src,title,items=[],index=0,onClose=null){
  onLightboxClose = onClose;
  lightboxItems = items.length ? items : [[src,title||'']];
  lightboxIndex = Math.max(0, Math.min(Number(index)||0, lightboxItems.length-1));
  imageReturnFocus = document.activeElement;
  const dialog = $('#imageLightbox');
  // Leave the entire control panel visible, including the numbers at its edges.
  const controls = Array.isArray(lightboxItems[0][2]) ? $('.image-viewer-tools',dialog) : $('#imageLightboxStage');
  controls.prepend($('#lightboxPrev'), $('#lightboxNext'));
  updateLightbox();
  dialog.inert = false;
  dialog.classList.add('open');
  $('#imageLightboxBackdrop').classList.add('open');
  document.body.classList.add('image-lightbox-open');
  $('#closeImageLightbox').focus({preventScroll:true});
  requestAnimationFrame(measureLightboxImage);
}
function closeImageLightbox() {
  const restore = onLightboxClose;
  onLightboxClose = null;
  $('#imageLightbox').classList.remove('open');
  $('#imageLightbox').inert = true;
  $('#imageLightboxBackdrop').classList.remove('open');
  document.body.classList.remove('image-lightbox-open');
  resetLightboxZoom();
  if (!restore && imageReturnFocus?.isConnected) imageReturnFocus.focus({preventScroll:true});
  imageReturnFocus = null;
  restore?.(lightboxIndex);
}
function moveLightbox(delta) {
  if (lightboxItems.length < 2) return;
  lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
  updateLightbox();
}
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
    launcher.classList.remove('covers-album');
    if (document.body.matches('.is-home:not(.hero-scrolled)')) {
      launcher.style.removeProperty('--lift');
      return;
    }
    // Clear map actions and other controls that share the bottom right corner.
    const left = launcher.getBoundingClientRect().left;
    const bottom = $('.bottom').getBoundingClientRect().top - 12;
    const actions = $$('.screen.active :is(.restaurant-actions,.place-map-links,.place-details summary,#tourMore,[data-sight-photo] span,.filter-tabs button,.course-access a,.course-stops a,.course-enlarge,.trip-close,.driver-destination button,.trip-choice,.arrival-steps .image-zoom,.room-photo span,.room-choice,.device-action > span:not(.mi),.guest-manual,.rules-body,.facility-controls a,.facility-sheet li,.getting-actions,.events-nav,.event-links,.transport-actions,.ota-link-list,.place-details a)');
    const rects = actions.map(el => el.getBoundingClientRect())
      .filter(rect => rect.right > left && rect.top < bottom && rect.bottom > bottom - 180)
      .sort((a, b) => b.bottom - a.bottom);
    // The floating chat button must leave room for the key and carousel arrows.
    const manual = $('.screen.active .manual-content');
    if (manual && $$('.panel-key:not([hidden]), .manual-switch, .manual-zoom, .diagram-choice:not([hidden]), .guest-manual', manual).some(el => {
      const r = el.getBoundingClientRect();
      return r.right > left && r.top < bottom && r.bottom > bottom - 90;
    })) {
      launcher.classList.add('covers-album');
      return;
    }
    let lift = 0;
    for (const rect of rects) {
      if (rect.bottom > bottom - lift - 52 && rect.top < bottom - lift) {
        lift = bottom - rect.top + 8;
      }
    }
    if (galleryRoom && document.body.classList.contains('is-gallery') && lift > 100) {
      // Keep image numbers and tap targets clear while browsing a spread.
      launcher.classList.add('covers-album');
      return;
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
  $('#guidebookTitle').textContent = t(D.navigation.tabs)[2];
  $('#guidebookSummary').textContent = t(D.navigation.guideIntro);
  const rows = menuEntries.slice(2, menuEntries.findIndex(([name]) => name === 'restaurants')).map(([name, icon], index) => {
    const [title, subtitle] = labels.entries[index + 2];
    return screenLink(name, navIcon(icon) +
      '<span class="menu-copy"><strong>' + esc(title) + '</strong><small>' + esc(subtitle) + '</small></span>' +
      menuIcon('chevron_right', 'menu-chevron'), 'menu-link');
  });
  $('#guidebookContent').innerHTML = '<div class="guidebook-index">' + rows.join('') +
    '<button class="btn primary" id="printGuide">' + menuIcon('menu_book', '') + esc(t(D.ui.print)) + '</button></div>';
  $('#printGuide').onclick = () => print();
}

function renderChatLauncher(){const labels={ko:['익스테이 동대문 챗봇 열기','상담창 닫기'],en:['Open Extay Dongdaemun chat','Close chat'],ja:['Extay Dongdaemun チャットを開く','チャットを閉じる'],zh:['打开 Extay Dongdaemun 聊天','关闭聊天'], "zh-TW":["開啟 Extay Dongdaemun 聊天","關閉聊天"]};const [open,close]=labels[lang]||labels.en;const messages={ko:['숙소 컨시어지','무엇을 도와드릴까요?'],en:['Stay Concierge','How can I help you?'],ja:['宿泊案内','何かお困りですか？'],zh:['住宿助手','有什么可以帮您？'], "zh-TW":["住宿助手","有什麼可以幫您？"]};const [label,message]=messages[lang]||messages.en;$('#chatLauncherLabel').textContent=label;$('#chatLauncherMessage').textContent=message;$('#openChatFab').setAttribute('aria-label',message+' · '+label+' · '+open);$('#openChatFab').title=open;const compact={ko:'숙소 안내',en:'Stay Guide',ja:'宿泊案内',zh:'住宿指南', "zh-TW":"住宿指南"};const dismiss={ko:'말풍선 닫기',en:'Dismiss greeting',ja:'案内を閉じる',zh:'关闭提示', "zh-TW":"關閉提示"};$('#chatLauncherCompact').textContent=compact[lang]||compact.en;$('#dismissChatGreeting').setAttribute('aria-label',dismiss[lang]||dismiss.en);$('#closeChat').setAttribute('aria-label',close);}
let chatReturnFocus=null;
let chatGreetingTimer=null,chatGreetingObserver=null,chatGreetingStarted=false;
const chatGreetingSessionKey='extay-dongdaemun-chat-greeting-v1';
function dismissChatGreeting(){clearTimeout(chatGreetingTimer);chatGreetingObserver?.disconnect();document.removeEventListener('visibilitychange',tryShowChatGreeting);chatGreetingStarted=true;const greeting=$('#chatGreeting');const restoreFocus=greeting.contains(document.activeElement);greeting.hidden=true;if(restoreFocus)$('#openChatFab').focus();try{sessionStorage.setItem(chatGreetingSessionKey,'1')}catch(error){}}
function tryShowChatGreeting(){if(!document.body.classList.contains('is-home')||chatGreetingStarted||document.visibilityState==='hidden'||getComputedStyle($('#conciergeWidget')).visibility!=='visible')return;chatGreetingStarted=true;chatGreetingObserver?.disconnect();document.removeEventListener('visibilitychange',tryShowChatGreeting);$('#chatGreeting').hidden=false;try{sessionStorage.setItem(chatGreetingSessionKey,'1')}catch(error){}chatGreetingTimer=setTimeout(dismissChatGreeting,5000);}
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
function renderPhotoLabels() {
  const label = (selector, value) => $$(selector).forEach(el => el.setAttribute('aria-label', value));
  label('.brand-home', phrase('홈으로 이동','Go to home','ホームに戻る','返回首页','回到首頁'));
  label('.hero-swipe-controls', phrase('메인 사진 선택','Browse main photos','メイン写真を選択','选择首页照片','選擇首頁照片'));
  label('#heroSwipePrev, #lightboxPrev', phrase('이전 사진','Previous photo','前の写真','上一张照片','上一張照片'));
  label('#heroSwipeNext, #lightboxNext', phrase('다음 사진','Next photo','次の写真','下一张照片','下一張照片'));
  const photos = $$('[data-hero-slide]');
  const n = photos.length;
  label('.hero-slide-bars', phrase(`메인 사진 ${n}장`,`${n} main photos`,`メイン写真全${n}枚`,`首页照片，共${n}张`,`首頁照片，共${n}張`));
  photos.forEach((el, i) => {
    const num = i + 1;
    el.setAttribute('aria-label', phrase(`${num}번째 사진`, `Photo ${num} of ${n}`, `写真${num}枚目`, `第${num}张照片`, `第${num}張照片`));
  });
  label('.scroll-cue', phrase('자주 찾는 안내로 이동','Go to quick guides','よく使う案内へ','前往常用指南','前往常用指南'));
  label('#conciergeAskInput', phrase('숙소 안내 검색','Ask about your stay','宿泊について質問する','咨询住宿信息','詢問住宿資訊'));
  label('#conciergeAskForm button, .send-btn', phrase('질문 보내기','Send question','質問を送信','发送问题','傳送問題'));
  label('#chatInput', c().question);
  label('#imageLightbox', phrase('사진 크게 보기','Enlarged photo','写真を拡大','放大照片','放大照片'));
  label('#closeImageLightbox', t(D.taxi.close));
}

function renderAll(){renderPhotoLabels();renderChatLauncher();renderChatLabels();document.documentElement.lang=lang;$('#homeLangText').textContent=langCode[lang];renderMenu();renderHome();$('#conciergeGreeting').textContent=c().greeting;renderStayStory();renderCheckin();renderBookingLinks();renderTransport();renderRestaurants();tours.render();renderWifi();renderGuides();renderGallery();renderGuidebook();$('.chat-log .msg.bot').textContent=c().hello;$('.chat-note').textContent=c().note;$('#chatInput').placeholder=c().question;}
function show(name, push = true, placeId = '', sectionId = '', roomId = '') {
  if (push) rememberVisit();
  if (name !== 'home' && !$('#chatGreeting').hidden) dismissChatGreeting();
  const visit = push ? null : visits.get(currentEntry);
  const item = facilityKeys.includes(name) ? name : '';
  if (item) name = 'appliances';
  if (!screens.has(name)) name = 'home';
  currentFacility = name === 'appliances' ? (push ? item : facilityFromLocation()) : '';
  if (name === 'appliances') renderFacilityPanel();
  const rulesBookmark = !push && !visit && !currentFacility && name === 'appliances' && opensHouseRules();
  if (rulesBookmark) sectionId = 'rulesContent';
  if (!push && !visit && name === 'home' && location.hash === '#localEvents' && !$('#localEvents').hidden) {
    sectionId = 'localEvents';
  }
  const previous = $('.screen.active')?.dataset.screen || '';
  if (name === 'gallery') {
    const id = push ? roomId : new URL(location.href).searchParams.get('room');
    galleryRoom = albums.find(album => album.id === id) || null;
    renderGallery();
  }
  if (name === 'checkin') setStayTab(Object.hasOwn(stayMarks, sectionId) ? sectionId : visit?.stayTab || 'stay-bags');
  restoreVisit(name, visit);
  if (push && (name === 'airport' || name === 'airport-departure')) {
    $$('details.trip-method[open]', screens.get(name)).forEach(card => card.open = false);
  }
  if (placeId && name === 'restaurants') {
    restaurantCategory = 'all';
    restaurantQuery = '';
    renderRestaurants();
  }
  if (push && name === 'tours') {
    tours.restore({selectedCourse: null, category: 'all', query: ''});
  }
  // Avoid measuring the much taller home screen when opening a rules bookmark.
  if (!rulesBookmark) markScreenExiting(previous, name);
  screens.forEach((screen, id) => screen.classList.toggle('active', id === name));
  if (name === 'wifi' || previous === 'wifi') renderWifi();
  // A language change can rebuild the event deck while the home screen has zero width.
  if (name === 'home' && !$('#localEvents').hidden) {
    const deck = $('.events-deck');
    const selected = $('.event-card[aria-current="true"]',deck);
    const index = Array.from(deck.children).indexOf(selected);
    if (index >= 0) deck.scrollTo({left:index*deck.clientWidth,behavior:'instant'});
  }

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
    const details = section ? $('.contact-guide', section) : $('details', card);
    if (details) details.open = true;
    card.classList.add('is-visible');
    // Scroll the window only. The exiting page temporarily overflows the app wrapper.
    const stickyHeight = name === 'tours' ? $('#toursContent .filter-tabs').offsetHeight :
      name === 'transport' ? arrivalNav.offsetHeight : 0;
    const top = window.scrollY + card.getBoundingClientRect().top - $('.top').offsetHeight - stickyHeight - 10;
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
    updateGuideUrl(name, false, sectionId);
    if (!card) focusScreen(name);
  }
}

function focusScreen(name) {
  const heading = name === 'appliances' && currentFacility ? $('#facilityTitle') : $('h1, h2', screens.get(name));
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
const tip = D.stayAnswer(s,lang) || D.equipmentAnswer(s,lang);
if(tip) return tip;
if(/수건|타월|towel|タオル|毛巾/.test(s))return t(D.towelGuide);
if(/짐|luggage|bag storage|荷物|行李/.test(s))return t(D.luggage.value);
if(/주차|parking|駐車|停车|停車/.test(s))return [D.parking.onSite, D.parking.places[0].name, D.parking.places[0].note].map(t).join(' ');
if(/규칙|rule|quiet|ルール|规则|規則/.test(s))return t(D.pages.rules.sections[0].steps).join(' ');
if(/wifi|wi-fi|와이파이|ネット|网络|網路|網絡/.test(s))return t(D.pages.wifi.summary);if(/체크인|check.?in|入住|チェックイン/.test(s))return t(D.pages.checkin.summary);if(/체크아웃|check.?out|退房|チェックアウト/.test(s))return t(D.pages.checkout.summary);if(/주소|위치|교통|동대문|airport|station|交通|アクセス|地址|機場|机场|車站|车站|東大門|东大门/.test(s))return t(D.pages.transport.summary)+' '+t(D.address);if(/세탁|laundry|washer|洗濯|洗衣/.test(s))return t(D.pages.laundry.summary);if(/쓰레기|trash|waste|ごみ|垃圾/.test(s))return t(D.pages.trash.summary);if(/냉방|난방|전자레인지|쿡탑|정수기|냉장고|게스트박스|appliance|refrigerator|guest box|设备|設備|冷氣|暖氣|冷暖氣|空調|空调|微波爐|微波炉|冰箱|飲水機|饮水机/.test(s))return t(D.pages.appliances.summary);return t(D.ui.noAnswer)}
document.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go){
  if (go.matches('a[href]')) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
  }
  show(go.dataset.facility || go.dataset.go, true, go.dataset.place, go.dataset.section, go.dataset.room);
  return;
}const cp=e.target.closest('[data-copy]');if(cp){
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
}
  const sightPhoto = e.target.closest('[data-sight-photo]');
  if (sightPhoto) {
    const items = window.EXTAY_DONGDAEMUN_TOURS.places.map(place => [place.image, t(place.name)]);
    const index = Number(sightPhoto.dataset.sightPhoto);
    openImageLightbox(...items[index], items, index);
    return;
  }
const galleryZoom=e.target.closest('[data-gallery-lightbox-index]');if(galleryZoom){const galleryItems=currentGalleryItems().map(item=>[item[0],t(item[1])]);openImageLightbox(galleryZoom.dataset.fullscreenImage,galleryZoom.dataset.fullscreenTitle,galleryItems,galleryZoom.dataset.galleryLightboxIndex);return}const zoom=e.target.closest('[data-fullscreen-image]');if(zoom)openImageLightbox(zoom.dataset.fullscreenImage,zoom.dataset.fullscreenTitle||'');});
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
    const expandedRoute = $$('.screen.active .trip-method[open] > summary').find(el=>el.offsetWidth)?.id;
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
function beginLightboxGesture(){if(lightboxPointers.size>=2){const pair=lightboxPointPair(),stage=$('#imageLightboxStage'),rect=stage?.getBoundingClientRect();lightboxGesture=pair&&rect?{type:'pinch',distance:pair.distance||1,centerX:pair.centerX,centerY:pair.centerY,focusX:pair.centerX-rect.left-stage.clientWidth/2-lightboxOffsetX,focusY:pair.centerY-rect.top-stage.clientHeight/2-lightboxOffsetY,scale:lightboxScale,offsetX:lightboxOffsetX,offsetY:lightboxOffsetY}:null;lightboxGestureMoved=true;}else if(lightboxPointers.size===1){const point=[...lightboxPointers.values()][0];lightboxGesture={type:lightboxScale>1.01?'pan':'swipe',x:point.x,y:point.y,offsetX:lightboxOffsetX,offsetY:lightboxOffsetY};lightboxGestureMoved=false;}}
lightboxStage.addEventListener('pointerdown',e=>{if(e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0))return;lightboxPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});beginLightboxGesture();try{lightboxStage.setPointerCapture?.(e.pointerId)}catch(error){}});
lightboxStage.addEventListener('pointermove',e=>{if(!lightboxPointers.has(e.pointerId))return;lightboxPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(lightboxPointers.size>=2){if(!lightboxGesture||lightboxGesture.type!=='pinch')beginLightboxGesture();const pair=lightboxPointPair();if(!pair||!lightboxGesture)return;lightboxScale=clampLightbox(lightboxGesture.scale*(pair.distance/lightboxGesture.distance),1,4);const ratio=lightboxScale/lightboxGesture.scale;lightboxOffsetX=lightboxGesture.offsetX+(pair.centerX-lightboxGesture.centerX)-lightboxGesture.focusX*(ratio-1);lightboxOffsetY=lightboxGesture.offsetY+(pair.centerY-lightboxGesture.centerY)-lightboxGesture.focusY*(ratio-1);lightboxGestureMoved=true;applyLightboxTransform();e.preventDefault();return;}if(lightboxScale>1.01&&lightboxGesture?.type==='pan'){lightboxOffsetX=lightboxGesture.offsetX+(e.clientX-lightboxGesture.x);lightboxOffsetY=lightboxGesture.offsetY+(e.clientY-lightboxGesture.y);lightboxGestureMoved=true;applyLightboxTransform();e.preventDefault();}});
function endLightboxPointer(e) {
  if (!lightboxPointers.delete(e.pointerId)) return;
  if (e.type === 'pointerup' && lightboxGesture?.type === 'swipe' && !lightboxGestureMoved && lightboxScale <= 1.01) {
    const dx = e.clientX - lightboxGesture.x;
    const dy = e.clientY - lightboxGesture.y;
    if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)) moveLightbox(dx < 0 ? 1 : -1);
  }
  if (lightboxPointers.size) beginLightboxGesture();
  else { lightboxGesture = null; lightboxGestureMoved = false; }
}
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
if (initialScreen === 'appliances' && opensHouseRules()) {
  const entry = currentEntry;
  document.fonts.ready.then(() => {
    if (currentEntry !== entry || !opensHouseRules()) return;
    const rules = $('#rulesContent');
    const y = rules.getBoundingClientRect().top;
    if (y < $('.top').offsetHeight || y > window.innerHeight / 2) {
      rules.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  });
}

})();
