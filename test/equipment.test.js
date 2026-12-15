'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { fallback, knowledge, languages } = require('../api/_lib/concierge');
const root = path.resolve(__dirname, '..');

test('the browser loads the facility deck before the UI and all pictures are local', () => {
  const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
  const scripts = [...html.matchAll(/src="\/(assets\/[\w-]+\.js)\?v=/g)].map(m => m[1]);
  const scope = vm.createContext({window:{}});
  for (const script of scripts) {
    const code = fs.readFileSync(path.join(root,script),'utf8');
    new vm.Script(code, {filename:script});
    if (script.endsWith('-data.js')) vm.runInContext(code, scope);
    if (script==='assets/app.js') assert.ok(scope.window.EXTAY_DONGDAEMUN_DATA.equipment);
  }
  const decks = scope.window.EXTAY_DONGDAEMUN_DATA.equipment;
  const slides = Object.values(decks).flat();
  assert.equal(slides.length,24);
  const groups=scope.window.EXTAY_DONGDAEMUN_DATA.equipmentGroups;
  assert.deepEqual([...groups.lounge], ['microwave','water','fridge']);
  assert.deepEqual([...groups.laundry], ['wash','dry']);
  assert.deepEqual(Object.values(groups).flat().sort(),Object.keys(decks).sort());
  for (const [device,photos] of Object.entries(decks)) {
    assert.ok(photos.length >= 2);
    assert.ok(!photos[0].source, device + ' must start with a real property photo');
    const sources = photos.filter(x=>x.source).map(x=>x.source);
    if (device==='microwave') {
      assert.equal(sources.length,2);
      for (const url of sources) assert.match(url,/^https:\/\/downloadcenter\.samsung\.com\/content\/UM\/.*MS23K3535AK_KO_230403\.pdf#page=(14|19)$/);
    } else if (['climate','wash','dry'].includes(device)) {
      assert.ok(sources.length>=1);
      for (const url of sources) assert.match(url,/^https:\/\/www\.lge\.co\.kr\//);
    } else assert.equal(sources.length,0);
  }
  assert.equal(slides.filter(s=>s.source).length,8);
  assert.equal(new Set(slides.map(s=>s.image)).size,23);
  const data = scope.window.EXTAY_DONGDAEMUN_DATA;
  const visibleRooms = new Set([
    ...data.roomTypes.flatMap(r => [...r.photos, ...r.vanity]),
    ...[...data.homeGallery.map(h => h[0]), ...slides.map(s => s.image)]
      .filter(url => url.includes('/rooms/')).map(url => path.parse(url).name)
  ]);
  for (const name of fs.readdirSync(path.join(root,'assets/images/rooms'))) {
    if (/^[0-9]{3}\.webp$/.test(name)) assert.ok(visibleRooms.has(path.parse(name).name),name);
  }
  // Every space in the Drive set should be reachable from an album or a guest guide.
  const spaces = new Set([
    ...data.galleryCategories.filter(group=>['lounge','facilities','exterior'].includes(group.id))
      .flatMap(group=>group.items.map(([url])=>url)),
    ...slides.map(s=>s.image)
  ]);
  for (const name of fs.readdirSync(path.join(root,'assets/images/spaces'))) {
    if (name.endsWith('.webp')) assert.ok(spaces.has('/assets/images/spaces/'+name),name);
  }
  for (const file of ['laundry.webp','kiosk.webp','lounge.webp']) {
    assert.ok(spaces.has('/assets/images/'+file),file);
  }
  for (const file of spaces) assert.ok(fs.statSync(path.join(root,file)).isFile(),file);
  for (const slide of slides) {
    assert.ok(fs.statSync(path.join(root,slide.image)).size > 2000);
    for (const language of Object.keys(languages)) {
      assert.ok(slide.label[language].trim());
      assert.ok(slide.copy[language].trim());
      assert.ok(knowledge(language).includes(slide.copy[language]));
    }
  }
});
test('the check-in card and concierge give the same delivery time without publishing a code', () => {
  for (const [lang, question] of Object.entries({
    ko:'개인 출입번호는 언제 오나요?', en:'When do I get my access code?',
    ja:'入館コードはいつ届きますか', zh:'门禁密码什么时候发？', 'zh-TW':'何時會收到門禁密碼？'
  })) {
    const response = fallback(question,lang);
    assert.match(response, /15:00/);
    assert.doesNotMatch(response, /\d{4,}/);
    assert.ok(knowledge(lang).includes(response));
  }
  assert.doesNotMatch(fallback('Wi-Fi 비밀번호는 언제 오나요?', 'ko'), /15:00|출입번호/);
  assert.match(fallback('종량제 봉투는 어디서 받나요?', 'ko'), /예약 플랫폼/);
  assert.match(fallback('분리수거 시간', 'ko'), /11:00~15:00/);
  assert.match(fallback('건조기가 멈췄어요', 'ko'), /키오스크/);
  assert.match(fallback('The dryer stopped', 'en'), /kiosk/);
  assert.match(fallback('짐이 많은데 엘리베이터가 있나요?', 'ko'), /6번 출구.*4층/);
  assert.match(fallback('객실이 몇 개인가요?', 'ko'), /11객실.*44명/);
});

test('facility answers use the right appliance and exclude example product codes', () => {
  for (const language of Object.keys(languages)) {
    assert.doesNotMatch(knowledge(language),/SQ07GA3WBS|undefined|\[object Object\]/);
    assert.match(knowledge(language),/20,000/);
  }
  assert.match(fallback('건조기 어떻게 써요?', 'ko'),/필터/);
  assert.match(fallback('전자레인지 있어요?', 'ko'),/포일/);
  assert.match(fallback('세탁기는 어디서 켜나요?', 'ko'), /아래 줄/);
  assert.match(fallback('건조기 이용 방법', 'ko'), /위 줄/);
  assert.match(fallback('전자레인지 사용 방법', 'ko'), /시작\/\+30초/);
  assert.doesNotMatch(fallback('전자레인지 모델명', 'ko'), /MS23|LG|삼성/);
  assert.match(fallback('주차 요금', 'ko'),/20,000/);
  assert.match(fallback('Where is the microwave?', 'en'),/microwave-safe/);
  assert.match(fallback('テレビが映らない', 'ja'),/電源/);
  assert.match(fallback('如何使用烘干机', 'zh'),/滤网/);
  assert.match(fallback('飲水機', 'zh-TW'),/出水口/);
});

test('localized guides match the physical controls, names and street numbers', () => {
  const context = vm.createContext({window:{}});
  for (const name of ['site','tour','area','guide','equipment']) {
    vm.runInContext(fs.readFileSync(path.join(root,'assets',name+'-data.js'),'utf8'), context);
  }
  const {EXTAY_DONGDAEMUN_DATA: data, EXTAY_DONGDAEMUN_TOURS: tours} = context.window;
  const locales = Object.keys(languages);
  const foreign = locales.filter(l => l !== 'ko');
  const translated = record => {
    for (const lang of locales) {
      assert.ok(record[lang]?.trim(), lang+' missing for '+record.ko);
      if (lang !== 'ko') assert.doesNotMatch(record[lang], /[가-힣]/);
    }
  };
  const visit = value => {
    if (!value || typeof value !== 'object') return;
    if (Object.hasOwn(value, 'ko')) {
      for (const lang of foreign) {
        assert.ok(value[lang] && String(value[lang]).trim(), lang+' missing for '+value.ko);
        if (Array.isArray(value.ko)) assert.equal(value[lang].length, value.ko.length);
      }
    } else Object.values(value).forEach(visit);
  };
  visit([data,tours]);
  for (const room of data.roomTypes) assert.equal(room.title.filter(Boolean).length, locales.length);
  for (const slide of Object.values(data.equipment).flat()) {
    translated(slide.label);
    translated(slide.copy);
    slide.keys.forEach(translated);
    if (slide.source && !slide.image.endsWith('/washer-door.jpg')) assert.ok(slide.keys.length, slide.image);
  }
  const panel = data.equipment.microwave.find(s => s.image.endsWith('/samsung-panel.png'));
  assert.deepEqual(Array.from(panel.keys, key => key.number).sort((a,b)=>a-b), Array.from({length:13},(_,i)=>i+1));
  const addresses = [...Object.values(data.pages.nearby.info), ...tours.places];
  assert.equal(addresses.length, 41);
  for (const place of addresses) {
    assert.equal(place.localAddress.ko, place.address);
    translated(place.localAddress);
    const digits = s => (s.match(/\d+/g) || []).sort();
    for (const lang of foreign) assert.deepEqual(digits(place.localAddress[lang]), digits(place.address), place.address);
  }
});

test('English guest diagrams keep original slides and point to a complete PDF', () => {
  const context = vm.createContext({window:{}});
  for (const name of ['site','equipment']) {
    vm.runInContext(fs.readFileSync(path.join(root,'assets',name+'-data.js'),'utf8'), context);
  }
  const {englishManual, equipment} = context.window.EXTAY_DONGDAEMUN_DATA;
  const doc = fs.readFileSync(path.join(root, englishManual.file));
  assert.equal(doc.toString('ascii',0,5), '%PDF-');
  assert.equal((doc.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length, 8);
  assert.deepEqual(Object.keys(englishManual.pages).sort(), Object.keys(equipment).sort());
  assert.deepEqual(Object.values(englishManual.pages).sort(), [1,2,3,4,5,6,7,8]);
  const slides = Object.values(equipment).flat();
  const drawings = slides.filter(s=>s.englishDiagram);
  assert.equal(new Set(drawings.map(s=>s.englishDiagram)).size, 8);
  for (const slide of slides) {
    assert.equal(Boolean(slide.englishDiagram), Boolean(slide.source));
    if (slide.englishDiagram) {
      assert.notEqual(slide.image, slide.englishDiagram);
      assert.ok(fs.statSync(path.join(root,slide.englishDiagram)).size > 4000);
    }
  }
  assert.match(fallback('How do I use the microwave?', 'en'), /twice to cancel/);
  assert.match(fallback('How do I use the dryer?', 'en'), /filter/);
});
