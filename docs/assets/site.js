// RESONANT — site: idioma (PT/EN), tema (claro/escuro), imagens das telas, galeria e versão mais recente.
(function () {
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  };
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function lang() { return root.lang === 'en' ? 'en' : 'pt'; }
  function theme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  // Cada imagem com data-shot mostra a tela no idioma e no tema escolhidos.
  function refreshShots() {
    var suffix = '-' + lang() + '-' + theme() + '.png';
    document.querySelectorAll('img[data-shot]').forEach(function (img) {
      var src = 'images/' + img.getAttribute('data-shot') + suffix;
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
    document.querySelectorAll('img[data-logo]').forEach(function (img) {
      img.setAttribute('src', 'images/logo-' + theme() + '.png');
    });
    document.querySelectorAll('[data-title-' + lang() + ']').forEach(function (el) {
      document.title = el.getAttribute('data-title-' + lang());
    });
  }

  function applyLang(value) {
    root.lang = value === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === (value === 'en' ? 'en' : 'pt')));
    });
    refreshShots();
  }

  function applyTheme(value) {
    root.setAttribute('data-theme', value === 'dark' ? 'dark' : 'light');
    refreshShots();
  }

  // Idioma: escolha guardada, senão o do navegador (português → PT; o resto → EN).
  var savedLang = store.get('resonant-lang');
  var navLang = (navigator.language || 'pt').toLowerCase();
  applyLang(savedLang || (navLang.indexOf('pt') === 0 ? 'pt' : 'en'));

  // Tema: escolha guardada, senão o do sistema (e acompanha a troca do sistema).
  var savedTheme = store.get('resonant-theme');
  applyTheme(savedTheme || (media && media.matches ? 'dark' : 'light'));
  if (media && media.addEventListener) {
    media.addEventListener('change', function (e) {
      if (!store.get('resonant-theme')) applyTheme(e.matches ? 'dark' : 'light');
    });
  }

  document.addEventListener('click', function (e) {
    var langBtn = e.target.closest('[data-set-lang]');
    if (langBtn) {
      var v = langBtn.getAttribute('data-set-lang');
      store.set('resonant-lang', v);
      applyLang(v);
      return;
    }
    if (e.target.closest('[data-toggle-theme]')) {
      var next = theme() === 'dark' ? 'light' : 'dark';
      store.set('resonant-theme', next);
      applyTheme(next);
    }
  });

  // Galeria: abas trocam a tela; clique abre em tamanho grande.
  var stage = document.getElementById('stage-img');
  var tabs = document.querySelectorAll('[data-tab]');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      stage.setAttribute('data-shot', tab.getAttribute('data-tab'));
      document.querySelectorAll('[data-caption]').forEach(function (c) {
        c.hidden = c.getAttribute('data-caption') !== tab.getAttribute('data-tab');
      });
      refreshShots();
    });
  });

  var box = document.getElementById('lightbox');
  if (box) {
    var boxImg = box.querySelector('img');
    document.querySelectorAll('[data-zoom]').forEach(function (frame) {
      frame.addEventListener('click', function () {
        var img = frame.querySelector('img');
        boxImg.src = img.src;
        boxImg.alt = img.alt;
        box.classList.add('open');
      });
    });
    box.addEventListener('click', function () { box.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('open'); });
  }

  // Versão mais recente e link direto do instalador (sem a API, os botões levam à página de versões).
  var links = document.querySelectorAll('[data-download]');
  if (links.length && window.fetch) {
    fetch('https://api.github.com/repos/thgdsrbrANJOS/resonant-releases/releases/latest')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        if (!rel) return;
        var asset = (rel.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); })[0];
        var version = (rel.tag_name || '').replace(/^v/, '');
        if (asset) links.forEach(function (a) { a.href = asset.browser_download_url; });
        if (version) document.querySelectorAll('[data-version]').forEach(function (el) { el.textContent = version; });
      })
      .catch(function () { });
  }
})();
