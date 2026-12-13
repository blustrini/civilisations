/* Optional, local-only reference illustrations. Never part of dating state. */
(function (root) {
  'use strict';
  var snapshots = [
    {
      year: 200,
      title: 'One Roman Mediterranean',
      description: 'Trace the same Roman colour from Britain around the Mediterranean. Compare this broad pattern with the divided empire in 400 CE.',
      alt: 'Selected polity in 200 CE: a single Roman Empire surrounds the Mediterranean, with territory in Britain, Iberia, Italy, North Africa and the eastern Mediterranean.',
      legend: [['roman', 'Roman Empire']]
    },
    {
      year: 400,
      title: 'Two Roman administrations',
      description: 'Britain, Gaul, Iberia and Italy are shown with Western Rome; the eastern Mediterranean has a separate Eastern Roman colour. This is an administrative distinction within the Roman world, not a modern nation-state border.',
      alt: 'Selected polities in 400 CE: Western Rome in green includes Britain, Gaul, Iberia, Italy and western North Africa; Eastern Rome in terracotta includes the Balkans, Anatolia, the Levant and Egypt.',
      legend: [['roman', 'Western Rome'], ['eastern', 'Eastern Rome']]
    },
    {
      year: 500,
      title: 'Successors in the west',
      description: 'Compare Italy under the Ostrogoths, Visigothic Iberia and southern Gaul, Vandal North Africa, and the Salian Franks in Gaul. Eastern Rome remains in the east. Only these selected polities are coloured—not every western successor.',
      alt: 'Selected polities in 500 CE: Eastern Rome in terracotta, Ostrogoths in purple in Italy, Visigoths in ochre in Iberia and southern Gaul, Vandals in blue in North Africa, and Salian Franks in rose in Gaul. Britain is uncoloured; other polities are omitted.',
      legend: [['eastern', 'Eastern Rome'], ['ostrogoth', 'Ostrogoths'], ['visigoth', 'Visigoths'], ['vandal', 'Vandals'], ['frank', 'Salian Franks']]
    }
  ];
  function render(chapter) {
    if (chapter !== 'rome') return '';
    return '<details class="visual-aid"><summary><span class="visual-aid-mark" aria-hidden="true">◫</span><span><strong>See the change: the Roman Mediterranean</strong><small>Optional map comparison · 200 / 400 / 500 CE</small></span></summary><div class="visual-aid-body"><p class="eyebrow">VISUAL FIELD NOTE / PILOT</p><p class="visual-aid-intro">Same region. Same scale. Three reference snapshots—not a map of every year in your candidate window.</p><div class="visual-years" role="group" aria-label="Reference map year">' + snapshots.map(function (s, i) {
      return '<button type="button" data-visual-year="' + s.year + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + s.year + ' CE</button>';
    }).join('') + '</div>' + snapshots.map(function (s, i) {
      return '<figure class="visual-snapshot" data-snapshot="' + s.year + '"' + (i ? ' hidden' : '') + '><img data-map-src="./assets/maps/rome-' + s.year + '.svg" width="816" height="456" alt="' + s.alt + '" decoding="async"><figcaption><h3>' + s.title + '</h3><p>' + s.description + '</p><ul class="visual-legend" aria-label="Selected polities">' + s.legend.map(function (item) {
        return '<li><span class="map-swatch swatch-' + item[0] + '" aria-hidden="true"></span>' + item[1] + '</li>';
      }).join('') + '</ul></figcaption></figure>';
    }).join('') + '<p class="visual-aid-caution"><strong>A recognition aid, not dating evidence.</strong> Reconstructed, approximate borders; modern coastline. Uncoloured land means “not highlighted,” not empty, independent, or unknown. These examples never narrow your result or answer a cross-check for you.</p><p class="visual-credit">Adapted from <a href="https://github.com/Seshat-Global-History-Databank/cliopatria/tree/v0.2.2">Cliopatria v0.2.2</a>, Seshat Global History Databank contributors (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>); selected polygons, rounded coordinates, editorial colours and labels. Base: <a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth</a> v5.1.2, public domain. <a href="./assets/maps/README.md">Sources &amp; limitations</a> · <a href="./assets/maps/world-land.svg">World SVG base</a></p></div></details>';
  }
  function loadVisible(panel) {
    var image = panel.querySelector('.visual-snapshot:not([hidden]) img');
    if (panel.open && image && !image.hasAttribute('src')) image.src = image.dataset.mapSrc;
  }
  var main = document.getElementById('main');
  main.addEventListener('toggle', function (event) {
    if (event.target.matches('.visual-aid')) loadVisible(event.target);
  }, true);
  main.addEventListener('click', function (event) {
    var button = event.target.closest('[data-visual-year]');
    if (!button) return;
    var panel = button.closest('.visual-aid');
    panel.querySelectorAll('[data-visual-year]').forEach(function (b) {
      b.setAttribute('aria-pressed', b === button ? 'true' : 'false');
    });
    panel.querySelectorAll('[data-snapshot]').forEach(function (figure) {
      figure.hidden = figure.dataset.snapshot !== button.dataset.visualYear;
    });
    loadVisible(panel);
  });
  root.ChronoVisuals = { render: render };
})(window);
