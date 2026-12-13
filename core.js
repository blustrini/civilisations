(function (root) {
  'use strict';
  var data = root.ChronoData;
  function byId(list, id) { return list.find(function (item) { return item.id === id; }); }
  function year(value) { return Math.abs(value) + (value < 0 ? ' BCE' : ' CE'); }
  function range(start, end) {
    if (start === end) return year(start);
    if ((start < 0) === (end < 0)) return Math.abs(start) + '–' + Math.abs(end) + (end < 0 ? ' BCE' : ' CE');
    return year(start) + ' – ' + year(end);
  }
  function count(start, end) { return end - start + 1 - (start < 0 && end > 0 ? 1 : 0); }
  function chapterWindows(id) { return data.windows.filter(function (w) { return w.chapter === id; }); }
  function groups(id) {
    var list = chapterWindows(id);
    var size = list.length > 12 ? Math.ceil(list.length / 5) : list.length;
    var result = [];
    for (var i = 0; i < list.length; i += size) {
      var slice = list.slice(i, i + size);
      var tells = data.groupTells[slice[0].id];
      result.push({ id: String(result.length), start: slice[0].start, end: slice[slice.length - 1].end, windows: slice, title: slice[0].title, last: slice[slice.length - 1].title, tells: tells ? { lookFor: tells[0], laterIf: tells[1] } : null });
    }
    return result;
  }
  function bounds(windowId, answers) {
    var w = byId(data.windows, windowId);
    if (!w) return null;
    var result = { start: w.start, end: w.end };
    (answers || []).forEach(function (answer) {
      var m = byId(data.milestones, answer.id);
      if (!m || m.chapter !== w.chapter || m.year < w.start || m.year > w.end) return;
      // Both sides include the transition year: a map can depict either side
      // within that year. This deliberately avoids false annual precision.
      if (answer.value === 'before') result.end = Math.min(result.end, m.year);
      if (answer.value === 'after') result.start = Math.max(result.start, m.year);
    });
    return result.start <= result.end ? result : null;
  }
  function nextMilestone(windowId, answers) {
    var w = byId(data.windows, windowId);
    var b = bounds(windowId, answers);
    if (!w || !b) return null;
    var answered = (answers || []).map(function (a) { return a.id; });
    var midpoint = (b.start + b.end) / 2;
    return data.milestones.filter(function (m) {
      return m.chapter === w.chapter && m.year > b.start && m.year <= b.end && answered.indexOf(m.id) === -1;
    }).sort(function (a, c) { return Math.abs(a.year - midpoint) - Math.abs(c.year - midpoint); })[0] || null;
  }
  function target(start) { return start < -1000 ? { limit: 251, label: '≈250 years' } : start < 0 ? { limit: 99, label: 'under 100 years' } : { limit: 9, label: 'under 10 years' }; }
  function initial() { return { stage: 'era', eraId: null, chapterId: null, groupId: null, windowId: null, answers: [] }; }
  function validState(s) {
    if (!s || ['era', 'chapter', 'group', 'window', 'refine', 'result'].indexOf(s.stage) === -1 || !Array.isArray(s.answers)) return false;
    if (s.stage === 'era') return s.answers.length === 0;
    var era = byId(data.eras, s.eraId);
    if (!era) return false;
    if (s.stage === 'chapter') return era.chapters.length > 1;
    if (era.chapters.indexOf(s.chapterId) === -1) return false;
    var gs = groups(s.chapterId);
    if (s.stage === 'group') return gs.length > 1;
    var group = byId(gs, s.groupId);
    if (!group) return false;
    if (s.stage === 'window') return true;
    if (!byId(group.windows, s.windowId)) return false;
    var ids = [];
    for (var i = 0; i < s.answers.length; i++) {
      var a = s.answers[i];
      var m = a && byId(data.milestones, a.id);
      var w = byId(data.windows, s.windowId);
      if (!m || m.chapter !== s.chapterId || m.year < w.start || m.year > w.end || ids.indexOf(a.id) !== -1 || ['before', 'after', 'skip'].indexOf(a.value) === -1) return false;
      ids.push(a.id);
    }
    return !!bounds(s.windowId, s.answers);
  }
  function filterWindows(options) {
    var query = (options.query || '').toLowerCase().trim();
    return data.windows.filter(function (w) {
      var chapter = byId(data.chapters, w.chapter);
      return (!options.era || chapter.era === options.era) && (!options.region || w.regions.indexOf(options.region) !== -1) && (!options.narrow || count(w.start, w.end) <= target(w.start).limit) && (!query || [w.title, range(w.start, w.end), chapter.title].concat(w.clues, w.regions, w.tells ? [w.tells.lookFor, w.tells.laterIf] : []).join(' ').toLowerCase().indexOf(query) !== -1);
    });
  }
  root.ChronoCore = { byId: byId, year: year, range: range, count: count, chapterWindows: chapterWindows, groups: groups, bounds: bounds, nextMilestone: nextMilestone, target: target, initial: initial, validState: validState, filterWindows: filterWindows };
})(typeof window !== 'undefined' ? window : global);
