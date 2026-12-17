const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const window = {};
const eventScript = fs.readFileSync(path.join(__dirname, '../assets/local-events.js'),'utf8');
vm.runInNewContext(eventScript, {window});
const at = time => window.extayEvents.schedule(Date.parse(time + '+09:00'));
const event = (time,id) => at(time).find(card => card.id === id);
const ids = time => Array.from(at(time), e => e.id);

test('Rank major Seoul festivals by prior daily attendance and keep rank after closing', () => {
  assert.deepEqual(ids('2026-12-10T23:59'), []);
  assert.deepEqual(ids('2026-12-11T00:00'), ['market','lantern','gate']);
  assert.deepEqual(ids('2026-12-16T23:59'), ['market','lantern','gate']);
  for (const h of ['00:00','18:00','22:00','23:59']) {
    const cards = at('2026-12-17T'+h);
    assert.deepEqual(Array.from(cards,c=>c.id),['market','lantern','gate','ddp']);
    assert.deepEqual(Array.from(cards,c=>c.dailyVisitors),[178567,135998,131168,57026]);
  }
});

test('Use Seoul local time for weekday, weekend and Christmas sessions', () => {
  const thursday = event('2026-12-17T21:59','market');
  assert.equal(thursday.sessions[0].open,'17:30');
  assert.equal(thursday.sessions[0].close,'22:00');
  const friday = event('2026-12-17T22:00','market');
  assert.equal(friday.date,'2026-12-18');
  assert.equal(friday.offset,1);
  assert.equal(friday.sessions[0].close,'22:30');
  assert.equal(event('2026-12-18T00:00','market').offset,0);
  assert.equal(event('2026-12-17T17:00','ddp').sessions[0].close,'22:00');
  for (const day of [18,19,24,25]) {
    const ddp = event('2026-12-'+day+'T22:30','ddp');
    assert.equal(ddp.offset,0);
    assert.equal(ddp.sessions[0].close,'23:00');
  }
});

test('Keep only the remaining sessions, including countdowns after midnight', () => {
  const start = '2026-12-31T21:59';
  for (const id of ['gate','ddp']) {
    assert.equal(event(start,id).sessions.length,2);
    const countdown = event('2026-12-31T22:00',id);
    assert.equal(countdown.sessions.length,1);
    assert.equal(countdown.note.ko,'새해맞이 카운트다운');
    assert.equal(countdown.sessions[0].open,id==='gate'?'22:00':'23:00');
    assert.equal(countdown.sessions[0].closeDate,'2027-01-01');
  }
  for (const id of ['market','gate','ddp']) {
    assert.equal(event('2027-01-01T00:29',id).offset,-1);
  }
  for (const id of ['market','gate']) {
    assert.equal(event('2027-01-01T00:30',id).offset,0);
  }
  assert.equal(event('2027-01-01T00:59','ddp').offset,-1);
  assert.equal(event('2027-01-01T01:00','ddp'),undefined);
});

test('Change Gwanghwamun program, retire finished events and eventually show none', () => {
  assert.match(event('2027-01-03T22:59','gate').note.ko,/외벽/);
  assert.equal(event('2027-01-03T23:00','gate').note.ko,'빛 조형물 전시');
  assert.deepEqual(ids('2027-01-10T22:00'),['lantern','gate']);
  assert.deepEqual(ids('2027-01-10T23:00'),['lantern']);
  assert.deepEqual(ids('2027-01-31T22:59'),['lantern']);
  assert.deepEqual(ids('2027-01-31T23:00'),[]);
  assert.deepEqual(ids('2027-02-01T00:00'),[]);
});

test('Each festival has a city source, destination and five-language copy', () => {
  for (const card of at('2026-12-31T17:00')) {
    assert.match(card.url,/^https:\/\/(festival|news)\.seoul\.go\.kr\//);
    assert.ok(card.destination.includes('서울특별시'));
    for (const label of [card.title,card.venue,card.category,card.note,...card.sessions.map(s=>s.note).filter(Boolean)]) {
      for (const lang of ['ko','en','ja','zh','zh-TW']) assert.ok(label[lang]?.trim());
    }
  }
});

// The two guides have independent deployments. Compare the actual event catalog
// and scheduler when both checkouts are available, without loading the other site.
const reference = path.resolve(__dirname, '../../005_extaycheongnyangni/assets/local-events.js');
test('Use the same festival registrations and scheduling rules as Cheongnyangni', {
  skip: fs.existsSync(reference) ? false : 'Cheongnyangni guide is not available in this checkout'
}, () => {
  const normalize = source => source.replaceAll('\r\n','\n').trimEnd();
  assert.equal(normalize(eventScript),normalize(fs.readFileSync(reference,'utf8')),
    'Review assets/local-events.js against the Cheongnyangni festival list and schedule');
});

test('Advance the displayed date in Seoul without moving the card when the day changes', () => {
  const before = at('2026-12-17T23:59');
  const after = at('2026-12-18T00:00');
  assert.equal(before.length,4);
  assert.deepEqual(Array.from(before,c=>c.id),Array.from(after,c=>c.id));
  for (const [index,card] of before.entries()) {
    const next = after[index];
    assert.equal(card.offset,1);
    assert.equal(next.offset,0);
    assert.equal(card.date,next.date);
    assert.deepEqual(card.sessions,next.sessions);
  }
});
