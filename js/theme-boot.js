/* 테마를 화면이 그려지기 전에 적용합니다 (<head>에서 config.js 다음에 로드). */
var THEMES = ['forest', 'chalk', 'minimal', 'pastel', 'hanji', 'bluehour', 'postcard'];
var THEME_NAMES = {
  forest: '포레스트', chalk: '칠판', minimal: '미니멀', pastel: '파스텔',
  hanji: '한지 편지', bluehour: '블루 아워', postcard: '여행 엽서'
};

function resolveTheme(search, configTheme) {
  var m = /[?&]theme=([a-z]+)/.exec(search || '');
  if (m && THEMES.indexOf(m[1]) >= 0) return m[1];
  return THEMES.indexOf(configTheme) >= 0 ? configTheme : 'forest';
}

(function () {
  var cfg = window.WEDDING || {};
  var theme = resolveTheme(location.search, cfg.theme);
  document.documentElement.dataset.theme = theme;
  var link = document.getElementById('theme-css');
  if (link) link.href = 'css/themes/' + theme + '.css';

  if (!cfg.showThemeSwitcher) return;
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.className = 'theme-switcher';
    bar.setAttribute('aria-label', '테마 미리보기');
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'theme-switcher__toggle';
    toggle.textContent = '🎨 ' + THEME_NAMES[theme];
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function () {
      var open = bar.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    bar.appendChild(toggle);
    THEMES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = THEME_NAMES[t];
      if (t === theme) b.setAttribute('aria-pressed', 'true');
      b.addEventListener('click', function () {
        var q = location.search.replace(/([?&])theme=[a-z]*&?/, '$1').replace(/[?&]$/, '');
        location.search = (q ? q + '&' : '?') + 'theme=' + t;
      });
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
  });
})();
