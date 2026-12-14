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

  const phrases = (ko, en, ja, zh, tw) => ({ ko, en, ja, zh, 'zh-TW': tw });

  const courses = [
    {
      name: phrases('동대문 야경 산책','Dongdaemun at night','東大門の夜散歩','东大门夜游','東大門夜遊'),
      meta: phrases('동대문 · 도보','Dongdaemun · Walk','東大門 · 徒歩','东大门 · 步行','東大門 · 步行'),
      cover: 'heunginjimun', mode: 'walk', point: '127.0095691,37.5711397',
      walks: ['8–12', '5–8', '3–5'],
      stops: ['heunginjimun', 'ddp', 'doota-mall', 'cheonggyecheon'],
    },
    {
      name: phrases('성곽길 따라 대학로까지','City wall to Daehangno','城郭沿いに大学路へ','沿城墙走到大学路','沿城牆走到大學路'),
      meta: phrases('낙산 · 도보','Naksan · Walk','駱山 · 徒歩','骆山 · 步行','駱山 · 步行'),
      cover: 'naksan', mode: 'walk', point: '127.0086173,37.5729295',
      walks: ['15–20', '8–12', '10–15'],
      stops: ['wall-museum', 'naksan', 'ihwa', 'daehangno'],
    },
    {
      name: phrases('동묘에서 광장시장까지','Dongmyo to Gwangjang Market','東廟から広蔵市場へ','从东庙到广藏市场','從東廟到廣藏市場'),
      meta: phrases('동묘 · 도보','Dongmyo · Walk','東廟 · 徒歩','东庙 · 步行','東廟 · 步行'),
      cover: 'gwangjang', mode: 'walk', point: '127.017712,37.573169',
      walks: ['8–12', '12–18', '10–15'],
      stops: ['dongmyo', 'toy-market', 'shopping-complex', 'gwangjang'],
    },
    {
      name: phrases('창덕궁과 한옥 골목','Changdeokgung and hanok lanes','昌徳宮と韓屋の路地','昌德宫与韩屋小巷','昌德宮與韓屋巷弄'),
      meta: phrases('종로 · 대중교통·도보','Jongno · Transit & walk','鐘路 · 公共交通・徒歩','钟路 · 公交及步行','鐘路 · 大眾運輸及步行'),
      cover: 'changdeokgung', mode: 'transit', point: '126.9900257,37.5778787',
      walks: ['8–12', '5–10', '8–12'],
      stops: ['changdeokgung', 'seosulla', 'ikseon', 'insadong'],
    },
  ];
  const placesById = new Map(DATA.places.map(place => [place.id, place]));
  const local = (...values) => t(phrases(...values));
  let courseCardTop = 0;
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
    const count = DATA.places.length;
    const skip = local(`명소 ${count}곳 보기`,`View ${count} sights`,`名所${count}件を見る`,`查看${count}个景点`,`查看${count}個景點`);
    const title = local('하루를 엮는 네 가지 방법','Four ways to plan a day','一日をつなぐ4つのコース','四种方式，串起一天','四種方式，串起一天');
    const directory = local('장소별로 둘러보기','Explore all places','スポットから探す','按景点浏览','依景點瀏覽');
    const label = local('관광지 · 추천 코스','Sights & itineraries','観光・モデルコース','景点·推荐路线','景點・推薦路線');
    const choices = courses.map((course, index) => `
      <button type="button" class="course-choice" data-course="${index}" aria-controls="tourCourseDetail" aria-expanded="${selectedCourse === index}">
        <img src="${esc(placesById.get(course.cover).image)}" alt="" decoding="async" loading="lazy">
        <span class="course-caption"><strong>${esc(t(course.name))}</strong><small>${esc(t(course.meta))}</small><i aria-hidden="true"></i></span>
      </button>`).join('');
    return `<section class="day-courses" aria-labelledby="tourCourseTitle">
      <div class="course-heading"><p id="tourTitle">${esc(label)}</p>
        <button class="course-skip" type="button" aria-controls="sights-directory">${esc(skip)} <span aria-hidden="true">↓</span></button>
      </div>
      <h2 id="tourCourseTitle">${esc(title)}</h2>
      <div class="course-choices">${choices}</div>
      <div class="course-detail" id="tourCourseDetail" hidden></div>
    </section><h2 id="sights-directory" tabindex="-1">${esc(directory)}</h2>`;
  }

  // Naver Maps uses longitude, latitude, label and two optional fields per point.
  function firstRoute(course, stay, first) {
    const point = (coords, name) => `${coords},${encodeURIComponent(name.replaceAll(',', '，'))},,`;
    return `https://map.naver.com/p/directions/${point('127.0107296,37.5712691', stay)}/${point(course.point, first)}/-/${course.mode}`;
  }

  function renderCourse(root) {
    $$('[data-course]', root).forEach(button => {
      button.setAttribute('aria-expanded', String(Number(button.dataset.course) === selectedCourse));
    });
    const detail = $('#tourCourseDetail', root);
    const course = courses[selectedCourse];
    detail.hidden = !course;
    if (!course) {
      detail.replaceChildren();
      return;
    }
    const first = placesById.get(course.stops[0]);
    const firstName = t(first.name);
    const stay = lang() === 'ko' ? '익스테이 동대문' : 'EXTAY DONGDAEMUN';
    const directions = local('네이버 길찾기','Naver route','NAVERルート','NAVER路线','NAVER路線');
    const map = local('지도','Map','地図','地图','地圖');
    const close = local('코스 다시 고르기','Choose again','コースを選び直す','重选路线','重選路線');
    const enlarge = local('코스 사진 확대','Enlarge course photo','コース写真を拡大','放大路线照片','放大路線照片');
    const walk = m => local(`도보 약 ${m}분`,`Walk ${m} min`,`徒歩約${m}分`,`步行约${m}分钟`,`步行約${m}分鐘`);
    const stops = course.stops.map((id, i) => {
      const place = placesById.get(id);
      const name = esc(t(place.name));
      const leg = course.walks[i];
      return `<li><a href="${esc(place.naver)}" target="_blank" rel="noopener noreferrer" aria-label="${name} · ${map}">
        <span class="course-sequence" aria-hidden="true">${i+1}</span><span>${name}</span>
        <span class="course-map-label"><span class="mi" aria-hidden="true">location_on</span>${map}</span></a>
        ${leg ? `<span class="course-leg">${walk(leg)}</span>` : ''}</li>`;
    }).join('');
    detail.innerHTML = `<header><h3 tabindex="-1">${esc(t(course.name))}</h3>
      <button type="button" class="course-close"><span aria-hidden="true">↑</span>${close}</button></header>
      <div class="course-access">
        <p><span>${stay} →</span> <strong>${esc(firstName)}</strong></p>
        <span class="course-access-summary">${esc(t(first.travel))}</span>
        <a href="${esc(firstRoute(course,stay,firstName))}" target="_blank" rel="noopener noreferrer" aria-label="${stay} → ${esc(firstName)} · ${directions}">${directions}<span aria-hidden="true">↗</span></a>
      </div>
      <ol class="course-stops">${stops}</ol>
      <button class="course-enlarge" type="button" data-fullscreen-image="${esc(placesById.get(course.cover).image)}" data-fullscreen-title="${esc(t(course.name))}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1"/><path d="m3 16 6-6 5 5 3-3 4 4"/><circle cx="16" cy="8" r="1"/></svg>${enlarge}</button>`;
    $('.course-close', detail).onclick = () => chooseCourse(root, null);
  }

  function scrollToCourse(element, top) {
    element.focus({preventScroll:true});
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    window.scrollBy({top:element.getBoundingClientRect().top - top, behavior});
  }

  function chooseCourse(root, button) {
    const previous = $('.course-choice[aria-expanded="true"]', root);
    const headerBottom = $('.top').getBoundingClientRect().bottom;
    selectedCourse = button && button !== previous ? Number(button.dataset.course) : null;
    if (selectedCourse !== null) courseCardTop = button.getBoundingClientRect().top;
    renderCourse(root);
    if (selectedCourse !== null) {
      scrollToCourse($('#tourCourseDetail h3', root), headerBottom + 12);
    } else if (previous) {
      const limit = $('.bottom').getBoundingClientRect().top - previous.getBoundingClientRect().height - 4;
      scrollToCourse(previous, Math.max(headerBottom + 4, Math.min(courseCardTop, limit)));
    }
  }

  function renderTours() {
    const root = $('#toursContent');
    if (!root) return;
    const l = labels();
    root.innerHTML = `${courseMarkup()}<div class="restaurants-controls">
      <div class="restaurants-filter" role="group" aria-label="${esc(t(DATA.title))}">${DATA.categories.map((item) => `<button class="restaurant-chip ${item.id === category ? 'active' : ''}" type="button" data-tour-category="${esc(item.id)}" aria-pressed="${item.id===category}">${esc(t(item.label))}</button>`).join('')}</div>
      <label class="restaurant-search"><span class="mi">search</span><input id="tourSearch" type="search" value="${esc(query)}" placeholder="${esc(t(DATA.searchPlaceholder))}"></label>
    </div>
    <section class="restaurant-host-pick" id="tourHostPick"><div class="restaurant-host-pick-head"><span class="restaurant-host-pick-icon"><span class="mi">hotel_class</span></span><div><small>HOST’S PICK</small><strong>${esc(t(DATA.hostTitle))}</strong></div></div></section>
    <div class="restaurant-summary"><b><span id="tourCount">0</span> ${esc(l.places)}</b><span id="tourCategoryLabel"></span></div>
    <div class="restaurants-list" id="tourCards"></div>
    <div class="restaurants-empty" id="toursEmpty">${esc(l.empty)}</div>`;
    $$('[data-course]', root).forEach(button => {
      button.onclick = () => chooseCourse(root, button);
    });
    $('.course-skip', root).onclick = () => {
      scrollToCourse($('#sights-directory', root), $('.top').getBoundingClientRect().bottom + 12);
    };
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
