'use strict';
var assert = require('assert');
require('../data.js');
require('../core.js');
var D = global.ChronoData;
var C = global.ChronoCore;
var passed = 0;
function test(name, run) {
  try { run(); passed++; console.log('  ✓ ' + name); }
  catch (error) { console.error('  ✗ ' + name); throw error; }
}
function stateFor(w) {
  return { stage: 'refine', eraId: C.byId(D.chapters, w.chapter).era, chapterId: w.chapter, groupId: C.groups(w.chapter).find(function (g) { return !!C.byId(g.windows, w.id); }).id, windowId: w.id, answers: [] };
}

console.log('Chronoatlas core tests');
test('every record is well-formed and has a unique ID', function () {
  [D.eras, D.chapters, D.windows, D.milestones].forEach(function (list) {
    assert.strictEqual(new Set(list.map(function (item) { return item.id; })).size, list.length);
  });
  D.windows.forEach(function (w) {
    assert(C.byId(D.chapters, w.chapter)); assert(w.title); assert(w.clues.length >= 2);
    assert(w.regions.length); assert(w.start <= w.end); assert(w.start !== 0 && w.end !== 0);
    assert(Number.isInteger(w.start) && Number.isInteger(w.end));
  });
});
test('all calendar years from 3100 BCE through 2026 CE have a candidate', function () {
  for (var y = -3100; y <= D.coverageEnd; y++) {
    if (y === 0) continue;
    assert(D.windows.some(function (w) { return w.start <= y && w.end >= y; }), 'Uncovered year: ' + y);
  }
});
test('ranges and year counts handle BCE, CE, and no year zero', function () {
  assert.strictEqual(C.range(-331, -301), '331–301 BCE');
  assert.strictEqual(C.range(1, 43), '1–43 CE');
  assert.strictEqual(C.range(-1, 1), '1 BCE – 1 CE');
  assert.strictEqual(C.range(43, 43), '43 CE');
  assert.strictEqual(C.count(-1, 1), 2);
  assert.strictEqual(C.count(-1000, -900), 101);
  assert.strictEqual(C.count(1980, 1989), 10);
});
test('precision targets mean strictly less than 100 or 10 possible years', function () {
  assert.strictEqual(C.target(-3100).limit, 251);
  assert.strictEqual(C.target(-1000).limit, 99);
  assert.strictEqual(C.target(-1).limit, 99);
  assert.strictEqual(C.target(1).limit, 9);
});
test('router groups contain every window exactly once, in chronological order', function () {
  D.chapters.forEach(function (ch) {
    var groups = C.groups(ch.id);
    assert(groups.length <= 5);
    var flattened = [].concat.apply([], groups.map(function (g) { return g.windows; }));
    assert.deepStrictEqual(flattened, C.chapterWindows(ch.id));
    groups.forEach(function (g) {
      assert(g.windows.length <= 12);
      assert.strictEqual(g.start, g.windows[0].start);
      assert.strictEqual(g.end, g.windows[g.windows.length - 1].end);
    });
  });
});
test('initial, era, group, and candidate states validate', function () {
  assert(C.validState(C.initial()));
  D.windows.forEach(function (w) { assert(C.validState(stateFor(w)), w.id); });
});
test('malformed saved and shared states are rejected', function () {
  assert(!C.validState(null)); assert(!C.validState({}));
  var s = stateFor(D.windows[0]);
  s.eraId = 'modern'; assert(!C.validState(s));
  s = stateFor(D.windows[0]); s.groupId = '404'; assert(!C.validState(s));
  s = stateFor(D.windows[0]); s.answers = [{ id: 'unknown', value: 'after' }]; assert(!C.validState(s));
  var w = D.windows.find(function (item) { return item.start === 1994; });
  var m = D.milestones.find(function (item) { return item.year === 1997; });
  s = stateFor(w); s.answers = [{ id: m.id, value: '<script>' }]; assert(!C.validState(s));
  s.answers = [{ id: m.id, value: 'after' }, { id: m.id, value: 'after' }]; assert(!C.validState(s));
});
test('every refinement is attached to at least one candidate window', function () {
  D.milestones.forEach(function (m) {
    assert(m.question && m.before && m.after && m.region);
    assert(D.windows.some(function (w) { return w.chapter === m.chapter && m.year > w.start && m.year <= w.end; }), m.id);
  });
});
test('cross-checks retain the transition year rather than claiming month precision', function () {
  var w = D.windows.find(function (item) { return item.start === 1994; });
  var m = D.milestones.find(function (item) { return item.year === 1997; });
  assert.deepStrictEqual(C.bounds(w.id, [{ id: m.id, value: 'before' }]), { start: 1994, end: 1997 });
  assert.deepStrictEqual(C.bounds(w.id, [{ id: m.id, value: 'after' }]), { start: 1997, end: 1999 });
  assert.deepStrictEqual(C.bounds(w.id, [{ id: m.id, value: 'skip' }]), { start: 1994, end: 1999 });
});
test('unrelated milestones cannot change a candidate’s bounds', function () {
  var w = D.windows[0];
  assert.deepStrictEqual(C.bounds(w.id, [{ id: D.milestones[D.milestones.length - 1].id, value: 'after' }]), { start: w.start, end: w.end });
});
test('every before/after/skip path terminates in a valid interval', function () {
  var paths = 0;
  function visit(w, answers) {
    var s = stateFor(w); s.answers = answers;
    assert(C.validState(s), w.id + ' ' + JSON.stringify(answers));
    var b = C.bounds(w.id, answers);
    assert(b.start >= w.start && b.end <= w.end);
    var m = C.nextMilestone(w.id, answers);
    if (!m) { paths++; return; }
    assert(answers.length < D.milestones.length);
    ['before', 'after', 'skip'].forEach(function (value) { visit(w, answers.concat([{ id: m.id, value: value }])); });
  }
  D.windows.forEach(function (w) { visit(w, []); });
  console.log('    ' + paths + ' complete cross-check paths checked');
});
test('atlas supports case-insensitive clue search and combined filters', function () {
  assert(C.filterWindows({ query: 'PARTHIA' }).length > 0);
  assert(C.filterWindows({ query: '1861' }).length > 0);
  var list = C.filterWindows({ era: 'modern', region: 'China', query: 'Qing' });
  assert(list.length > 0);
  list.forEach(function (w) { assert(C.byId(D.chapters, w.chapter).era === 'modern'); assert(w.regions.indexOf('China') >= 0); });
  assert.strictEqual(C.filterWindows({ query: 'there-is-no-such-civilization' }).length, 0);
});
test('precision filter excludes wide starting windows without inventing dates', function () {
  var list = C.filterWindows({ narrow: true });
  assert(list.length > 0 && list.length < D.windows.length);
  list.forEach(function (w) { assert(C.count(w.start, w.end) <= C.target(w.start).limit); });
  assert(!list.some(function (w) { return w.start === 1980; }));
});
console.log(passed + ' core tests passed. ' + D.windows.length + ' windows, ' + D.milestones.length + ' cross-check markers.');
