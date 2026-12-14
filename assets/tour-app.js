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

  const phrases = (ko, en, ja, zh, tw) => ({ ko, en, ja, zh, 'zh-TW': tw });

  const courses = [
    {
      name: phrases('동대문 야경 산책','Dongdaemun at night','東大門の夜散歩','东大门夜游','東大門夜遊'),
      meta: phrases('동대문 · 도보','Dongdaemun · Walk','東大門 · 徒歩','东大门 · 步行','東大門 · 步行'),
      cover: 'heunginjimun', mode: 'walk',
      walks: ['8–12', '5–8', '3–5'],
      stops: ['heunginjimun', 'ddp', 'doota-mall', 'cheonggyecheon'],
    },
    {
      name: phrases('성곽길 따라 대학로까지','City wall to Daehangno','城郭沿いに大学路へ','沿城墙走到大学路','沿城牆走到大學路'),
      meta: phrases('낙산 · 도보','Naksan · Walk','駱山 · 徒歩','骆山 · 步行','駱山 · 步行'),
      cover: 'naksan', mode: 'walk',
      walks: ['15–20', '8–12', '10–15'],
      stops: ['wall-museum', 'naksan', 'ihwa', 'daehangno'],
    },
    {
      name: phrases('동묘에서 광장시장까지','Dongmyo to Gwangjang Market','東廟から広蔵市場へ','从东庙到广藏市场','從東廟到廣藏市場'),
      meta: phrases('동묘 · 도보','Dongmyo · Walk','東廟 · 徒歩','东庙 · 步行','東廟 · 步行'),
      cover: 'gwangjang', mode: 'walk',
      walks: ['8–12', '12–18', '10–15'],
      stops: ['dongmyo', 'toy-market', 'shopping-complex', 'gwangjang'],
    },
    {
      name: phrases('창덕궁과 한옥 골목','Changdeokgung and hanok lanes','昌徳宮と韓屋の路地','昌德宫与韩屋小巷','昌德宮與韓屋巷弄'),
      meta: phrases('종로 · 대중교통·도보','Jongno · Transit & walk','鐘路 · 公共交通・徒歩','钟路 · 公交及步行','鐘路 · 大眾運輸及步行'),
      cover: 'changdeokgung', mode: 'transit',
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

  const batchSize = 4;
  let visibleCount = batchSize;
  const categoryLabels = new Map(DATA.categories.map(item => [item.id, item.label]));
  const normalize = value => value.toLocaleLowerCase().replace(/\s+/g, '');

  function filtered() {
    const term = normalize(query);
    return DATA.places.filter(place => {
      if (category !== 'all' && category !== place.category) return false;
      if (!term) return true;
      const fields = [place.name, place.address, place.area, place.query, place.text, place.travel,
        place.tags, categoryLabels.get(place.category)];
      return normalize(fields.flatMap(field => typeof field === 'string' ? field : Object.values(field)).join('|')).includes(term);
    });
  }

  function card(place, hidden) {
    const name = t(place.name);
    const alt = lang() === 'ko' || name === place.name.ko ? 'en' : 'ko';
    const index = DATA.places.indexOf(place);
    const number = String(index + 1).padStart(2, '0');
    const directions = routeUrl(place, 'transit');
    const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span aria-hidden="true">↗</span></a>`;
    const zoom = local('사진 확대','Enlarge photo','写真を拡大','放大照片','放大照片');
    const map = local('네이버 지도','Naver Map','NAVERマップ','NAVER地图','NAVER地圖');
    const from = local('숙소에서 길찾기','Directions from the stay','宿からのルート','从住宿出发导航','從住宿出發導航');
    const details = local('주소 · 영업정보','Address & opening information','住所・営業情報','地址与营业信息','地址與營業資訊');
    const hours = local('지도에서 당일 영업시간과 휴무를 확인해 주세요.','Check today’s opening hours and closures on the map.','当日の営業時間・休業は地図でご確認ください。','请在地图确认当天营业时间及休息日。','請在地圖確認當天營業時間及公休日。');
    const tip = local('숙소에서 ','From the hotel · ','宿から','从住宿出发，','從住宿出發，');
    return `<article class="discovery-item" tabindex="-1" data-place-id="${esc(place.id)}"${hidden ? ' hidden' : ''}>
      <div class="discovery-meta"><span>${number} / ${esc(place.area)}</span><span>${esc(t(categoryLabels.get(place.category)))}</span></div>
      <h3>${esc(name)}</h3>
      <p class="place-original" lang="${alt}">${esc(place.name[alt])}</p>
      <figure class="place-feature-photo">
        <button type="button" data-sight-photo="${index}" aria-label="${esc(name+' · '+zoom)}">
          <img src="${esc(place.image)}" alt="${esc(name)}" loading="lazy" decoding="async" width="1280" height="800">
          <span aria-hidden="true">↗</span>
        </button>
      </figure>
      <p class="place-body">${esc(t(place.text))}</p>
      <div class="place-map-links">${link(place.naver,map)}${link(directions,from)}</div>
      <details class="place-details">
        <summary>${details}</summary>
        <dl class="place-facts">
          <div><dt>${local('주소','Address','住所','地址','地址')}</dt><dd lang="ko">${esc(place.address)}</dd></div>
          <div><dt>${local('방문 팁','Before you go','訪問のヒント','出发前参考','出發前參考')}</dt><dd>${tip}${esc(t(place.travel))}</dd></div>
          <div><dt>${local('영업 · 운영 안내','Hours & availability','営業・開館情報','营业·开放信息','營業・開放資訊')}</dt><dd>${hours}</dd></div>
        </dl>
        ${link(place.google,local('구글 지도','Google Maps','Googleマップ','谷歌地图','Google 地圖'))}
        ${link(place.official,local('공식 소개 보기','Official information','公式案内を見る','查看官方介绍','查看官方介紹'))}
      </details>
    </article>`;
  }

  function renderCards() {
    const list = filtered();
    $('#tourCount').textContent = `${String(list.length).padStart(2,'0')} / ${DATA.places.length} PLACES`;
    $('#tourCards').innerHTML = list.map((place,i) => card(place, i >= visibleCount)).join('');
    $('#toursEmpty').hidden = list.length > 0;
    updateMore(list.length);
  }

  function updateMore(total) {
    const more = $('#tourMore');
    more.hidden = total <= visibleCount;
    const count = Math.min(batchSize, total - visibleCount);
    if (!more.hidden) more.textContent = local(`${count}개 더 보기`,`Show ${count} more`,`${count}件をさらに見る`,`再看${count}个`,`再看${count}個`);
  }

  function revealMore(root) {
    const next = $$('#tourCards .discovery-item[hidden]', root).slice(0, batchSize);
    if (!next.length) return;
    next.forEach(item => { item.hidden = false; });
    visibleCount += next.length;
    updateMore($('#tourCards', root).childElementCount);
    scrollToCourse(next[0], $('.top').offsetHeight + $('.filter-tabs',root).offsetHeight);
  }

  function cover(place) {
    return `<figure class="nearby-card-media">
      <img src="${esc(place.image)}" alt="${esc(t(place.name))}" loading="eager" decoding="async">
    </figure>`;
  }

  function courseMarkup() {
    const count = DATA.places.length;
    const skip = local(`명소 ${count}곳 보기`,`View ${count} sights`,`名所${count}件を見る`,`查看${count}个景点`,`查看${count}個景點`);
    const title = local('하루를 엮는 네 가지 방법','Four ways to plan a day','一日をつなぐ4つのコース','四种方式，串起一天','四種方式，串起一天');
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
    </section>`;
  }

  const stayName = () => lang() === 'ko' ? '익스테이 동대문' : 'EXTAY DONGDAEMUN';
  // Naver Maps uses longitude, latitude, label and two optional fields per point.
  function routeUrl(place, mode) {
    const point = (coords, name) => `${coords},${encodeURIComponent(name.replaceAll(',', '，'))},,`;
    return `https://map.naver.com/p/directions/${point('127.0107296,37.5712691', stayName())}/${point(place.point, t(place.name))}/-/${mode}`;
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
    const stay = stayName();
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
        <a href="${esc(routeUrl(first,course.mode))}" target="_blank" rel="noopener noreferrer" aria-label="${stay} → ${esc(firstName)} · ${directions}">${directions}<span aria-hidden="true">↗</span></a>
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
    const search = esc(t(DATA.searchPlaceholder));
    const empty = local('조건에 맞는 장소가 없습니다.','No places match your search.','条件に合うスポットがありません。','没有符合条件的地点。','沒有符合條件的地點。');
    root.innerHTML = `${courseMarkup()}<section class="discovery-list sights-directory" aria-labelledby="sights-directory">
      <h2 id="sights-directory" tabindex="-1">${esc(local('장소별로 둘러보기','Explore all places','スポットから探す','按景点浏览','依景點瀏覽'))}</h2>
      <label class="search-field"><span class="mi" aria-hidden="true">search</span>
        <input id="tourSearch" type="search" value="${esc(query)}" placeholder="${search}" aria-label="${search}" aria-controls="tourResults">
      </label>
      <div class="filter-tabs" role="group" aria-labelledby="sights-directory">${DATA.categories.map(item => `
        <button type="button" data-tour-category="${esc(item.id)}" aria-pressed="${item.id === category}" aria-controls="tourResults">${esc(t(item.label))}</button>`).join('')}
      </div>
      <div id="tourResults">
        <p class="result-count" role="status" id="tourCount"></p>
        <div id="tourCards"></div>
        <p class="empty-state" id="toursEmpty" hidden>${esc(empty)}</p>
      </div>
      <button type="button" id="tourMore" class="show-more" aria-controls="tourCards" hidden></button>
    </section>`;
    $('#tourMore',root).onclick = () => revealMore(root);
    $$('[data-course]', root).forEach(button => {
      button.onclick = () => chooseCourse(root, button);
    });
    $('.course-skip', root).onclick = () => {
      scrollToCourse($('#sights-directory', root), $('.top').getBoundingClientRect().bottom + 12);
    };
    renderCourse(root);
    $$('[data-tour-category]', root).forEach((button) => {
      button.onclick = () => {
        const menu = button.closest('.filter-tabs');
        const results = $('#tourResults', root);
        const wasReading = results.getBoundingClientRect().top < menu.getBoundingClientRect().bottom - 2;
        category = button.dataset.tourCategory;
        $$('[data-tour-category]', root).forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        visibleCount = batchSize;
        renderCards();
        if (wasReading) {
          const top = scrollY + results.getBoundingClientRect().top - $('.top').offsetHeight - menu.offsetHeight;
          window.scrollTo({top:Math.ceil(top), behavior:'instant'});
        }
      };
    });
    $('#tourSearch').oninput = (event) => {
      query = event.target.value;
      visibleCount = batchSize;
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
        ${cover(place)}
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
      return { selectedCourse, category, query, visibleCount };
    },
    restore(state) {
      selectedCourse = state.selectedCourse;
      category = state.category;
      query = state.query;
      visibleCount = state.visibleCount || batchSize;
      renderTours();
    },
  };
})();
