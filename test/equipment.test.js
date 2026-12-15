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
  for (const slide of slides) {
    assert.ok(fs.statSync(path.join(root,slide.image)).size > 2000);
    for (const language of Object.keys(languages)) {
      assert.ok(slide.label[language].trim());
      assert.ok(slide.copy[language].trim());
      assert.ok(knowledge(language).includes(slide.copy[language]));
    }
  }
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
