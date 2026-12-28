// Run with: node --test tests/
const test = require('node:test'), assert = require('node:assert');
const M = require('../filter.js');
const table = st => require(`../data/places/${st}.json`);
const pts = p => p && (table(p.state)[M.normName(p.city)] || null);
const home = { lat: 39.762, lon: -104.881, miles: 40 };
const judge = (lines, area = home) => { const c = M.readCard(lines); return M.classify(c, pts(c.place), area); };

test('inside: towns near Denver', () => {
  for (const town of ['Denver', 'Aurora', 'Lakewood', 'Golden', 'Boulder', 'Castle Rock', 'Longmont'])
    assert.equal(judge(['$20', 'Bike', `${town}, CO`]), 'inside', town);
});
test('outside', () => {
  for (const t of ['Pueblo, CO', 'Fort Collins, CO', 'Colorado Springs, CO', 'Seattle, WA', 'Aurora, IL'])
    assert.notEqual(judge(['$20', 'Bike', t]), 'inside', t);
  assert.equal(judge(['$20', 'Bike', 'Pueblo, CO']), 'outside');
});
test('edge: exactly on the radius counts as inside, a hair less is outside', () => {
  const [lat, lon] = table('CO').greeley, d = M.milesBetween(home.lat, home.lon, lat, lon);
  assert.ok(d > 40 && d < 50, `Greeley is ${d}`);
  assert.equal(judge(['$5', 'x', 'Greeley, CO'], { ...home, miles: d }), 'inside');
  assert.equal(judge(['$5', 'x', 'Greeley, CO'], { ...home, miles: d - 0.01 }), 'outside');
});
test('shipped', () => {
  assert.equal(judge(['$20', 'Phone case', 'Ships to you']), 'shipped');
  assert.equal(judge(['$20', 'Phone case', 'Pueblo, CO', 'Ships to you']), 'outside');
  assert.equal(judge(['$20', 'Phone case', 'Denver, CO', 'Ships to you']), 'inside');
  assert.equal(judge(['$20', 'Ships to you', 'Denver, CO']), 'inside', 'title is not a shipping note');
});
test('real signed-in cards', () => {
  const near = { lat: 39.762, lon: -104.881, miles: 22 };
  assert.equal(judge(['$10', 'Inateck 2.5” External Enclosure', 'Ships to you'], near), 'shipped');
  assert.equal(judge(['Partner listing', '$19', 'Huge Phone Case Bundle'], near), 'shipped');
  assert.equal(judge(['Free', '$5', 'FREE!!! Cases', 'Denver, CO'], near), 'inside');
  assert.equal(judge(['Just listed', '$5', 'Tape decks', 'Aurora, CO'], near), 'inside');
  for (const p of ['Boulder, CO', 'Center Valley, PA', 'Yakima, WA', 'Athens, GA']) assert.equal(judge(['$5', 'x', p], near), 'outside', p);
});
test('unknown location', () => {
  assert.equal(judge(['$20', 'Mystery box']), 'unknown');
  assert.equal(judge(['$20', 'Mystery box', 'Nowhereville Zzz, CO']), 'unknown');
  assert.equal(judge([]), 'unknown');
});
test('same-named towns that disagree are unknown, that agree are decided', () => {
  const card = { place: { city: 'X', state: 'CO' }, ships: false };
  assert.equal(M.classify(card, [39.76, -104.9, 38.27, -104.6], home), 'unknown');
  assert.equal(M.classify(card, [38.3, -104.6, 38.27, -104.6], home), 'outside');
});
test('card layouts', () => {
  assert.deepEqual(M.readCard(['Just listed', '$80', '$175', 'Giant Boulder', 'Denver, CO']).place, { city: 'Denver', state: 'CO' });
  assert.deepEqual(M.readCard(['$9,000', '2010 Subaru', 'Aurora, CO', '120K miles']).place, { city: 'Aurora', state: 'CO' });
  assert.equal(M.readCard(['$5', 'Shirt from Pueblo, CO']).place, null, 'a title is not a location');
});
test('location button', () => {
  const want = { place: { city: 'Denver', state: 'CO' }, miles: 40 };
  for (const s of ['Location: Denver, Colorado, Within 40 mi', 'Denver, Colorado Within 40 mi', 'Denver, Colorado · Within 40 mi'])
    assert.deepEqual(M.parseLocationLabel(s), want, s);
  assert.ok(Math.abs(M.parseLocationLabel('Denver, Colorado Within 65 km').miles - 40.39) < .01);
  assert.equal(M.parseLocationLabel('Notify me'), null);
});
test('page data radius is km', () => {
  const d = M.parsePageData('x"location":{"radius":65,"latitude":39.762,"longitude":-104.881,"vanityPageId":"1"}');
  assert.ok(Math.abs(d.miles - 40.39) < .01); assert.equal(d.lat, 39.762);
});
test('pages', () => {
  for (const p of ['/marketplace/', '/marketplace/123/search/', '/marketplace/category/free', '/marketplace/item/5/']) assert.ok(M.isBrowsePath(p), p);
  for (const p of ['/', '/marketplace/you/selling', '/marketplace/inbox', '/groups/marketplace']) assert.ok(!M.isBrowsePath(p), p);
});
test('names', () => {
  assert.equal(M.normName("Coeur d'Alene"), 'coeur dalene'); assert.ok(table('ID')['coeur dalene']);
  assert.equal(M.normName('St. Louis'), 'saint louis'); assert.ok(table('MO')['saint louis']);
  assert.equal(M.normName('Cañon City'), 'canon city'); assert.ok(table('CO')['canon city']);
});
