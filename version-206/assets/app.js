function qs(selector, root) {
  return (root || document).querySelector(selector);
}

function qsa(selector, root) {
  return Array.from((root || document).querySelectorAll(selector));
}

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function setupMobileMenu() {
  var button = qs('.menu-toggle');
  var panel = qs('.mobile-panel');
  if (!button || !panel) {
    return;
  }
  button.addEventListener('click', function () {
    panel.classList.toggle('is-open');
  });
}

function setupHero() {
  var hero = qs('[data-hero]');
  if (!hero) {
    return;
  }
  var slides = qsa('.hero-slide', hero);
  var dots = qsa('.hero-dot', hero);
  var prev = qs('.hero-prev', hero);
  var next = qs('.hero-next', hero);
  var current = 0;
  var timer;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === current);
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === current);
    });
  }

  function start() {
    timer = window.setInterval(function () {
      show(current + 1);
    }, 5000);
  }

  function restart() {
    window.clearInterval(timer);
    start();
  }

  if (prev) {
    prev.addEventListener('click', function () {
      show(current - 1);
      restart();
    });
  }

  if (next) {
    next.addEventListener('click', function () {
      show(current + 1);
      restart();
    });
  }

  dots.forEach(function (dot, index) {
    dot.addEventListener('click', function () {
      show(index);
      restart();
    });
  });

  show(0);
  start();
}

function periodMatch(value, period) {
  var year = parseInt(value || '0', 10);
  if (period === 'all') {
    return true;
  }
  if (period === '2020') {
    return year >= 2020;
  }
  if (period === '2010') {
    return year >= 2010 && year < 2020;
  }
  if (period === '2000') {
    return year >= 2000 && year < 2010;
  }
  if (period === '1990') {
    return year >= 1990 && year < 2000;
  }
  if (period === 'older') {
    return year > 0 && year < 1990;
  }
  return true;
}

function setupFilters() {
  qsa('[data-filter-panel]').forEach(function (panel) {
    var section = panel.parentElement;
    var grid = qs('[data-filter-grid]', section);
    var empty = qs('.filter-empty', section);
    if (!grid) {
      return;
    }
    var input = qs('.filter-input', panel);
    var period = qs('.filter-period', panel);
    var region = qs('.filter-region', panel);
    var type = qs('.filter-type', panel);
    var cards = qsa('.filter-card', grid);

    function apply() {
      var keyword = normalizeText(input ? input.value : '');
      var selectedPeriod = period ? period.value : 'all';
      var selectedRegion = region ? region.value : 'all';
      var selectedType = type ? type.value : 'all';
      var visible = 0;

      cards.forEach(function (card) {
        var haystack = normalizeText([
          card.dataset.title,
          card.dataset.region,
          card.dataset.type,
          card.dataset.genre,
          card.dataset.tags
        ].join(' '));
        var okKeyword = !keyword || haystack.indexOf(keyword) !== -1;
        var okPeriod = periodMatch(card.dataset.year, selectedPeriod);
        var okRegion = selectedRegion === 'all' || card.dataset.region === selectedRegion;
        var okType = selectedType === 'all' || card.dataset.type === selectedType;
        var ok = okKeyword && okPeriod && okRegion && okType;
        card.hidden = !ok;
        if (ok) {
          visible += 1;
        }
      });

      if (empty) {
        empty.classList.toggle('is-visible', visible === 0);
      }
    }

    [input, period, region, type].forEach(function (control) {
      if (control) {
        control.addEventListener('input', apply);
        control.addEventListener('change', apply);
      }
    });

    apply();
  });
}

function makeResultCard(movie) {
  var tags = (movie.tags || []).slice(0, 3).map(function (tag) {
    return '<span>' + escapeHtml(tag) + '</span>';
  }).join('');
  return '<article class="movie-card">' +
    '<a href="' + movie.url + '" class="poster-link">' +
    '<img src="' + movie.image + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
    '<span class="poster-shade"></span>' +
    '<span class="duration-pill">' + escapeHtml(movie.year || movie.type || '') + '</span>' +
    '<span class="play-pill">播放</span>' +
    '</a>' +
    '<div class="movie-card-body">' +
    '<a class="movie-title" href="' + movie.url + '">' + escapeHtml(movie.title) + '</a>' +
    '<div class="movie-tags">' + tags + '</div>' +
    '<p>' + escapeHtml(movie.description || '') + '</p>' +
    '<div class="movie-meta"><a href="' + movie.categoryUrl + '">' + escapeHtml(movie.category || '') + '</a><span>' + escapeHtml(movie.region || '') + '</span></div>' +
    '</div>' +
    '</article>';
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"]/g, function (char) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;'
    }[char];
  });
}

function setupSearchPage() {
  var page = qs('[data-search-page]');
  if (!page || !window.GJD_MOVIES) {
    return;
  }
  var form = qs('.search-page-form', page);
  var input = form ? qs('input[name="q"]', form) : null;
  var results = qs('[data-search-results]', page);
  var defaults = qs('.search-default', page);
  var params = new URLSearchParams(window.location.search);
  var initial = params.get('q') || '';

  if (input) {
    input.value = initial;
  }

  function render(query) {
    var q = normalizeText(query);
    if (!q) {
      results.innerHTML = '';
      if (defaults) {
        defaults.hidden = false;
      }
      return;
    }
    var list = window.GJD_MOVIES.filter(function (movie) {
      return normalizeText([
        movie.title,
        movie.year,
        movie.region,
        movie.type,
        movie.genre,
        (movie.tags || []).join(' '),
        movie.description
      ].join(' ')).indexOf(q) !== -1;
    }).slice(0, 96);
    if (defaults) {
      defaults.hidden = true;
    }
    results.innerHTML = '<div class="section-heading"><p>搜索结果</p><h2>' + escapeHtml(query) + '</h2><a href="./categories.html">分类浏览</a></div>' +
      (list.length ? '<div class="movie-grid">' + list.map(makeResultCard).join('') + '</div>' : '<div class="empty-state">没有找到相关内容</div>');
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = input ? input.value.trim() : '';
      var url = value ? './search.html?q=' + encodeURIComponent(value) : './search.html';
      history.replaceState(null, '', url);
      render(value);
    });
  }

  render(initial);
}

function initializePlayer(videoId, overlayId, streamUrl) {
  var video = document.getElementById(videoId);
  var overlay = document.getElementById(overlayId);
  if (!video || !overlay || !streamUrl) {
    return;
  }
  var hlsInstance = null;
  var attached = false;

  function reveal() {
    overlay.classList.add('is-hidden');
  }

  function restore() {
    overlay.classList.remove('is-hidden');
  }

  function start() {
    reveal();
    if (attached) {
      video.play().catch(restore);
      return;
    }
    attached = true;
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
      video.play().catch(restore);
      return;
    }
    if (window.Hls && Hls.isSupported()) {
      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hlsInstance.attachMedia(video);
      hlsInstance.on(Hls.Events.MEDIA_ATTACHED, function () {
        hlsInstance.loadSource(streamUrl);
      });
      hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
        video.play().catch(restore);
      });
      hlsInstance.on(Hls.Events.ERROR, function (event, data) {
        if (data && data.fatal) {
          restore();
        }
      });
      return;
    }
    video.src = streamUrl;
    video.play().catch(restore);
  }

  overlay.addEventListener('click', start);
  video.addEventListener('click', function () {
    if (!attached) {
      start();
    }
  });
  video.addEventListener('play', reveal);
  video.addEventListener('ended', restore);
  window.addEventListener('beforeunload', function () {
    if (hlsInstance) {
      hlsInstance.destroy();
    }
  });
}

window.initializePlayer = initializePlayer;

document.addEventListener('DOMContentLoaded', function () {
  setupMobileMenu();
  setupHero();
  setupFilters();
  setupSearchPage();
});
