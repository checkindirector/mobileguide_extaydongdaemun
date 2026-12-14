(() => {
  'use strict';

  const DATA = window.EXTAY_DONGDAEMUN_TOURS;
  if (!DATA) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
  const lang = () => document.documentElement.lang || 'ko';
  const t = (value) => value && typeof value === 'object' && !Array.isArray(value)
    ? (value[lang()] || value.ko || value.en || '')
    : value;
  const labels = () => ({
    ko: { places: '곳', from: '숙소에서', map: '지도', official: '상세 정보', empty: '조건에 맞는 장소가 없습니다.' },
    en: { places: 'places', from: 'FROM THE HOUSE', map: 'MAPS', official: 'DETAILS', empty: 'No places match your search.' },
    ja: { places: 'スポット', from: '宿から', map: '地図', official: '詳細情報', empty: '条件に合うスポットがありません。' },
    zh: { places: '处', from: '距住宿', map: '地图', official: '详细信息', empty: '没有符合条件的地点。' }, "zh-TW":{ places: "處", from: "距住宿", map: "地圖", official: "詳細資訊", empty: "沒有符合條件的地點。" },
  }[lang()] || {});

  const courses = [
    {
      name: { ko:'흥인지문과 동대문의 밤', en:'Heunginjimun and Dongdaemun at night', ja:'興仁之門と東大門の夜', zh:'兴仁之门与东大门夜景', 'zh-TW':'興仁之門與東大門夜景' },
      walks: ['8–12', '5–8', '3–5'],
      stops: ['heunginjimun', 'ddp', 'doota-mall', 'cheonggyecheon'],
    },
    {
      name: { ko:'한양도성에서 대학로까지', en:'City walls to Daehangno', ja:'漢陽都城から大学路へ', zh:'从汉阳都城到大学路', 'zh-TW':'從漢陽都城到大學路' },
      walks: ['15–20', '8–12', '10–15'],
      stops: ['wall-museum', 'naksan', 'ihwa', 'daehangno'],
    },
    {
      name: { ko:'동묘와 시장 골목', en:'Dongmyo and market alleys', ja:'東廟と市場の路地', zh:'东庙与市场小巷', 'zh-TW':'東廟與市場巷弄' },
      walks: ['8–12', '12–18', '10–15'],
      stops: ['dongmyo', 'toy-market', 'shopping-complex', 'gwangjang'],
    },
    {
      name: { ko:'궁궐과 한옥 골목', en:'Palaces and hanok lanes', ja:'宮殿と韓屋の路地', zh:'宫殿与韩屋小巷', 'zh-TW':'宮殿與韓屋巷弄' },
      walks: ['8–12', '5–10', '8–12'],
      stops: ['changdeokgung', 'seosulla', 'ikseon', 'insadong'],
    },
  ];
  const placesById = new Map(DATA.places.map(place => [place.id, place]));
  const courseLabels = () => ({
    ko: ['코스 고르기', '장소별로 보기'], en: ['Choose a route', 'Browse places'],
    ja: ['コースを選ぶ', '場所から探す'], zh: ['选择路线', '按地点浏览'], 'zh-TW': ['選擇路線', '按地點瀏覽'],
  }[lang()]);
  let selectedCourse = null;
  let category = 'all';
  let query = '';

  const normalized = (place) => [
    t(place.name), t(place.text), t(place.travel), ...(t(place.tags) || []),
  ].join(' ').toLowerCase();

  const filtered = () => DATA.places.filter((place) => {
    const inCategory = category === 'all'
      || (category === 'host' ? place.host : place.categories.includes(category));
    return inCategory && (!query || normalized(place).includes(query.toLowerCase()));
  });

  function cover(place, compact = false) {
    const className = compact ? 'nearby-card-media' : 'restaurant-photo';
    return `<figure class="${className}">
      <img src="${esc(place.image)}" alt="${esc(t(place.name))}" loading="${compact ? 'eager' : 'lazy'}" decoding="async">
    </figure>`;
  }

  function card(place) {
    const l = labels();
    return `<article class="restaurant-card tour-card" tabindex="-1" data-place-id="${esc(place.id)}">
      ${cover(place)}
      <div class="restaurant-card-body">
        <div class="restaurant-card-top"><div><p class="restaurant-category">${esc((t(place.tags) || []).slice(0, 2).join(' · '))}</p><h3>${esc(t(place.name))}</h3></div>${place.host ? '<span class="restaurant-pick-badge"><span class="mi">hotel_class</span> PICK</span>' : ''}</div>
        <div class="tour-travel"><span class="mi">directions_walk</span><div><small>${esc(l.from)}</small><strong>${esc(t(place.travel))}</strong></div></div>
        <p class="restaurant-copy">${esc(t(place.text))}</p>
        <div class="restaurant-tags">${(t(place.tags) || []).map((tag) => `<span>${esc(tag)}</span>`).join('')}</div>
        <div class="restaurant-actions">
          <a href="${esc(place.naver)}" target="_blank" rel="noopener"><span class="mi">location_on</span>NAVER</a>
          <a href="${esc(place.google)}" target="_blank" rel="noopener"><span class="mi">map</span>GOOGLE</a>
          ${place.official ? `<a href="${esc(place.official)}" target="_blank" rel="noopener"><span class="mi">open_in_new</span>${esc(l.official)}</a>` : ''}
        </div>
      </div>
    </article>`;
  }

  function renderCards() {
    const list = filtered();
    const count = $('#tourCount');
    const label = $('#tourCategoryLabel');
    const cards = $('#tourCards');
    const empty = $('#toursEmpty');
    if (!cards) return;
    const hostPick = $('#tourHostPick');
    if (hostPick) { const showHostPick = category === 'host'; hostPick.hidden = !showHostPick; hostPick.style.display = showHostPick ? '' : 'none'; }
    count.textContent = String(list.length);
    const selected = DATA.categories.find((item) => item.id === category);
    label.textContent = selected ? t(selected.label) : '';
    cards.innerHTML = list.map(card).join('');
    empty.hidden = list.length > 0;
  }

  function courseMarkup() {
    const [choose, browse] = courseLabels();
    return `<section class="tour-course-picker" aria-labelledby="tourCourseTitle">
      <h3 id="tourCourseTitle">${esc(choose)}</h3>
      <div class="tour-course-options">${courses.map((course, index) =>
        `<button type="button" data-course="${index}" aria-pressed="${index === selectedCourse}" aria-controls="tourCourseDetail" aria-expanded="${index === selectedCourse}">
          <img loading="lazy" src="${esc(placesById.get(course.stops[0]).image)}" alt="">
          <small>COURSE ${String(index + 1).padStart(2, '0')}</small><strong>${esc(t(course.name))}</strong>
        </button>`
      ).join('')}</div>
      <div class="course-detail" id="tourCourseDetail" aria-live="polite" hidden>
        <h4></h4><ol class="tour-course-stops" id="tourCourseStops"></ol>
      </div>
    </section><h3 class="tour-directory-title">${esc(browse)}</h3>`;
  }

  function renderCourse(root) {
    $$('[data-course]', root).forEach(button => {
      const active = Number(button.dataset.course) === selectedCourse;
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-expanded', String(active));
    });
    const course = courses[selectedCourse];
    const detail = $('#tourCourseDetail',root);
    detail.hidden = !course;
    if (!course) {
      $('#tourCourseStops',root).replaceChildren();
      $('h4',detail).textContent = '';
      return;
    }
    $('h4',detail).textContent = t(course.name);
    const [fromStay, walk, minutes, route, map] = {
      ko: ['숙소 출발', '도보 약 ', '분', '길찾기', '지도'],
      en: ['From the stay', 'Walk ≈ ', ' min', 'Directions', 'Map'],
      ja: ['宿から', '徒歩約', '分', '経路', '地図'],
      zh: ['从住宿出发', '步行约', '分钟', '路线', '地图'],
      'zh-TW': ['從住宿出發', '步行約', '分鐘', '路線', '地圖'],
    }[lang()];
    const stops = course.stops.map(id => placesById.get(id));
    const queryFor = place => place.id === 'cheonggyecheon' ? '청계천 오간수교' :
      new URL(place.google).searchParams.get('query');
    $('#tourCourseStops', root).innerHTML = stops.map((place, i) => {
      const previous = stops[i - 1];
      const start = previous ? t(previous.name) : fromStay;
      const travel = previous ? walk + course.walks[i - 1] + minutes : t(place.travel);
      const params = new URLSearchParams({
        api: '1',
        origin: previous ? queryFor(previous) : '서울 종로구 종로 294',
        destination: queryFor(place),
        travelmode: place.id === 'changdeokgung' ? 'transit' : 'walking',
      });
      return `<li>
        <div class="leg-info"><span>${esc(start)} →</span> <strong>${esc(travel)}</strong></div>
        <div class="leg-place"><img loading="lazy" src="${esc(place.image)}" alt="">
          <div><strong>${esc(t(place.name))}</strong>
            <div class="leg-links">
              <a href="https://www.google.com/maps/dir/?${esc(params.toString())}" target="_blank" rel="noopener">${route} ↗</a>
              <a href="${esc(place.google)}" target="_blank" rel="noopener">${map} ↗</a>
            </div>
          </div>
        </div>
      </li>`;
    }).join('');
  }

  function renderTours() {
    const root = $('#toursContent');
    const hero = $('.tours-hero');
    if (!root || !hero) return;
    const l = labels();
    $('.section-kicker', hero).textContent = DATA.kicker;
    $('h2', hero).textContent = t({ko:'관광지 · 추천 코스', en:'Sights & itineraries', ja:'観光・モデルコース', zh:'景点·推荐路线', 'zh-TW':'景點・推薦路線'});
    $('.tour-hero-summary', hero).textContent = t(DATA.summary);
    hero.style.backgroundImage = `linear-gradient(180deg,rgba(25,19,16,.08),rgba(25,19,16,.84)),url('${DATA.hero}')`;
    root.innerHTML = `${courseMarkup()}<div class="restaurants-controls">
      <div class="restaurants-filter" role="group" aria-label="${esc(t(DATA.title))}">${DATA.categories.map((item) => `<button class="restaurant-chip ${item.id === category ? 'active' : ''}" type="button" data-tour-category="${esc(item.id)}" aria-pressed="${item.id===category}">${esc(t(item.label))}</button>`).join('')}</div>
      <label class="restaurant-search"><span class="mi">search</span><input id="tourSearch" type="search" value="${esc(query)}" placeholder="${esc(t(DATA.searchPlaceholder))}"></label>
    </div>
    <section class="restaurant-host-pick" id="tourHostPick"><div class="restaurant-host-pick-head"><span class="restaurant-host-pick-icon"><span class="mi">hotel_class</span></span><div><small>HOST’S PICK</small><strong>${esc(t(DATA.hostTitle))}</strong></div></div></section>
    <div class="restaurant-summary"><b><span id="tourCount">0</span> ${esc(l.places)}</b><span id="tourCategoryLabel"></span></div>
    <div class="restaurants-list" id="tourCards"></div>
    <div class="restaurants-empty" id="toursEmpty">${esc(l.empty)}</div>`;
    $$('[data-course]', root).forEach(button => {
      button.onclick = () => {
        const next = Number(button.dataset.course);
        selectedCourse = next === selectedCourse ? null : next;
        renderCourse(root);
        const detail = $('#tourCourseDetail',root);
        if (!detail.hidden && detail.getBoundingClientRect().top > innerHeight - 250) {
          $('.tour-course-options',root).scrollIntoView({block:'start',behavior:'instant'});
        }
      };
    });
    renderCourse(root);
    $$('[data-tour-category]', root).forEach((button) => {
      button.onclick = () => {
        category = button.dataset.tourCategory;
        $$('[data-tour-category]', root).forEach(item => {
          item.classList.toggle('active', item === button);
          item.setAttribute('aria-pressed', String(item === button));
        });
        renderCards();
      };
    });
    $('#tourSearch').oninput = (event) => {
      query = event.target.value;
      renderCards();
    };
    renderCards();
  }

  function renderHomeTours() {
    const root = $('#homeTours');
    if (!root) return;
    const total = DATA.places.length;
    const homeLabels = {
      ko: ['관광지 · 추천 코스', `관광지 ${total}곳과 추천 코스 보기`],
      en: ['Sights & itineraries', `View ${total} sights & itineraries`],
      ja: ['観光・モデルコース', `観光スポット${total}選とモデルコース`],
      zh: ['景点·推荐路线', `查看${total}个景点与推荐路线`],
      'zh-TW': ['景點・推薦路線', `查看${total}個景點與推薦路線`],
    }[lang()];
    const homeTitle = $('#homeToursTitle');
    const browseLabel = $('#tourBrowseLabel');
    if (homeTitle) homeTitle.textContent = homeLabels[0];
    if (browseLabel) browseLabel.textContent = homeLabels[1];
    root.innerHTML = DATA.places.filter((place) => place.host).slice(0, 2).map((place) => `
      <button class="nearby-card tour-home-card" type="button" data-go="tours" data-place="${esc(place.id)}">
        ${cover(place, true)}
        <span class="nearby-card-copy"><small>${esc(t(place.travel))}</small><strong>${esc(t(place.name))}</strong><span>${esc((t(place.tags) || []).slice(0, 2).join(' · '))}</span></span>
        <span class="mi">arrow_forward</span>
      </button>`).join('');
  }

  window.extayTours = {
    render() {
      renderTours();
      renderHomeTours();
    },
    state() {
      return { selectedCourse, category, query };
    },
    restore(state) {
      selectedCourse = state.selectedCourse;
      category = state.category;
      query = state.query;
      renderTours();
    },
  };
})();
