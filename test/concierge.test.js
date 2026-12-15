'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const topics = require('../api/_lib/topics');
const { knowledge, languages, fallback } = require('../api/_lib/concierge');
const chat = require('../api/chat');

test('Q002 through Q191 are accounted for without raw messages or credentials', () => {
  const ids = new Set(topics.flatMap(t => t.questions));
  assert.deepEqual([...ids].sort((a,b) => a-b), Array.from({length:190}, (_,i)=>i+2));
  for (const topic of topics) {
    // 6002 is the public airport bus route, not an access credential.
    const publicText = topic.id === 'shuttle' ? topic.answer.replace('6002번 공항버스', '공항버스') : topic.answer;
    assert.doesNotMatch(publicText, /\d{4,}|@|https?:|비밀번호\s*[:：]|환불처리했습니다/);
  }
});

test('guide coverage for every supported language', () => {
  for (const lang of Object.keys(languages)) {
    const guide = knowledge(lang);
    for(const [type,total] of Object.entries({Sight:21,Dining:20,Room:4,Itinerary:4,FAQ:8})) {
      assert.equal(guide.split('\n').filter(line=>line.startsWith(type+':')).length,total);
    }
    assert.match(guide,/6002/);
    assert.match(guide,/6702/);
    assert.match(guide,/104/);
    assert.match(guide,/EXTAY\]_WIFI/);
    assert.doesNotMatch(guide, /undefined|\[object Object\]|[년월일]에 환불 처리/);
  }
});

test('guide boundaries when the model is unavailable', () => {
  for (const [q,re] of [
    ['짐을 맡기고 싶어요',/104호/],['짐을 5일간 맡겨도 돼요?',/입실일과 퇴실일/],
    ['짐 배송을 대신 받아주나요?',/대신 수령/],['와이파이 비번',/와이파이 메뉴.*복사/],
    ['공유기 위치가 어디예요?',/공용 화장실 옆 직원 전용실/],
    ['출입문 비밀번호 알려줘',/예약 메시지/],['새벽 한 시에 체크인 가능해요?',/자정/],
    ['얼리 체크인이 되나요?',/불가/],['레이트 체크아웃 가능한가요?',/11시/],
    ['예약 확정됐나요?',/조회할 수 없/],['전액 환불해 주세요',/확정할 수 없/],
    ['체크인할 때 리모컨 건전지가 없으면요?',/게스트 박스/],
    ['숙소에서 공항 가는 버스',/N6701/],['인천공항에서 타는 버스',/6002/],
    ['수건 교체 알려주세요',/예약 메시지/],['어댑터 있나요?',/변압기/],
    ['공용 냉장고에 냉동실 있어요?',/냉동실/],['경복궁',/사직로/],
  ]) assert.match(fallback(q,'ko'),re,q);
});

test('handler distinguishes real model replies from local facts; test uses no network', async () => {
  const previous = process.env.OPENAI_API_KEY;
  const original = global.fetch;
  const req = {method:'POST',headers:{},body:{message:'짐보관 되나요?',language:'ko'}};
  const res = {setHeader(){},status(code){this.code=code;return this;},json(x){return x;}};
  try {
    delete process.env.OPENAI_API_KEY;
    assert.equal((await chat(req,res)).source,'guide');
    global.fetch = async (url,opts) => {
      assert.equal(url,'https://api.openai.com/v1/responses');
      const data = JSON.parse(opts.body);
      assert.equal(data.store,false);
      assert.match(data.instructions,/예약 메시지/);
      assert.match(data.instructions,/주차/);
      assert.match(data.instructions,/세탁/);
      return {ok:true,json:async()=>({output:[{content:[{type:'output_text',text:'테스트'}]}]})};
    };
    process.env.OPENAI_API_KEY = 'test-only';
    assert.deepEqual(await chat(req,res),{answer:'테스트',source:'openai'});
    global.fetch = async()=>({ok:false});
    assert.equal((await chat(req,res)).source,'guide');
    req.body.message = 'x'.repeat(651);
    assert.equal((await chat(req,res)).code,'question');
  } finally {
    global.fetch = original;
    if (previous === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previous;
  }
});

test('Wi-Fi returns only the configured guest password on request and keeps it out of chat', () => {
  const wifi = require('../api/wifi');
  const previous = process.env.DONGDAEMUN_GUEST_WIFI_PASSWORD;
  const sample = require('node:crypto').randomUUID();
  function request(method, site = 'same-origin') {
    const res = {
      headers: {}, setHeader(k, v) { this.headers[k] = v; },
      status(code) { this.code = code; return this; },
      json(value) { this.value = value; }, end() {}
    };
    wifi({method, headers: {'sec-fetch-site': site}}, res);
    assert.match(res.headers['Cache-Control'], /no-store/);
    return res;
  }
  try {
    delete process.env.DONGDAEMUN_GUEST_WIFI_PASSWORD;
    assert.equal(request('POST').code, 503);
    process.env.DONGDAEMUN_GUEST_WIFI_PASSWORD = sample;
    assert.equal(request('GET').code, 405);
    assert.equal(request('POST', 'cross-site').code, 403);
    const result = request('POST');
    assert.equal(result.code, 200);
    assert.deepEqual(result.value, {password: sample});
    for (const lang of Object.keys(languages)) {
      assert.ok(!knowledge(lang).includes(sample));
      assert.match(fallback('Wi-Fi', lang), /와이파이 메뉴|Wi-Fi on the home|Wi-Fiメニュー|Wi-Fi 菜单|Wi-Fi 選單/);
    }
  } finally {
    if (previous === undefined) delete process.env.DONGDAEMUN_GUEST_WIFI_PASSWORD;
    else process.env.DONGDAEMUN_GUEST_WIFI_PASSWORD = previous;
  }
});
