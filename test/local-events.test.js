const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/local-events.js'),'utf8'), {window});
const at = time => window.extayEvents.schedule(Date.parse(time + '+09:00'));
const event = (time,id) => at(time).find(card => card.id === id);

test('Events follow the calendar in Seoul even for guests in another time zone', () => {
  assert.equal(at('2026-11-16T23:59').length, 0);
  assert.equal(event('2026-12-16T23:59','ddp'), undefined);
  assert.equal(at('2026-12-17T00:00')[0].id, 'ddp');
  assert.equal(at('2026-12-17T12:00').length, 3);
  assert.equal(event('2026-12-17T12:00','ddp').close,'22:00');
  assert.equal(event('2026-12-17T22:00','ddp').date,'2026-12-18');
  for (const day of [18,19,24,25]) {
    const ddp = event('2026-12-'+day+'T22:30','ddp');
    assert.equal(ddp.offset,0);
    assert.equal(ddp.close,'23:00');
  }
});

test('Stop suggesting a museum visit after last admission, on Mondays and on Jan 1', () => {
  assert.equal(event('2026-12-20T17:29','museum').offset,0);
  assert.equal(event('2026-12-20T17:30','museum').date,'2026-12-22');
  assert.equal(event('2026-12-21T12:00','museum').offset,1);
  assert.equal(event('2026-12-31T18:00','museum').date,'2027-01-02');
  assert.equal(event('2027-01-01T10:00','museum').offset,1);
});

test('Remove a listing after the last session and the whole section after the final event', () => {
  assert.ok(event('2026-12-31T21:59','ddp'));
  assert.equal(event('2026-12-31T22:00','ddp'),undefined);
  assert.ok(event('2027-01-31T22:59','lantern'));
  assert.equal(event('2027-01-31T23:00','lantern'),undefined);
  assert.equal(at('2027-03-28T17:30').length,0);
  assert.equal(at('2027-03-29T00:00').length,0);
});

test('Every featured event has a city source, directions and text in all five languages', () => {
  for (const card of at('2026-12-17T10:00')) {
    assert.match(card.url,/^https:\/\/(festival|museum)\.seoul\.go\.kr\//);
    assert.ok(card.placeId || card.destination);
    for (const text of [card.title,card.venue,card.category,card.note]) {
      for (const lang of ['ko','en','ja','zh','zh-TW']) assert.ok(text[lang]?.trim());
    }
  }
});
