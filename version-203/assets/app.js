(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
      return;
    }
    callback();
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function initMobileMenu() {
    var toggle = document.querySelector('.mobile-toggle');
    var panel = document.querySelector('.mobile-panel');
    if (!toggle || !panel) {
      return;
    }
    toggle.addEventListener('click', function () {
      var isOpen = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  function initHeaderSearch() {
    document.querySelectorAll('form.site-search').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        var input = form.querySelector('input[name="q"]');
        if (!input) {
          return;
        }
        var value = input.value.trim();
        if (!value) {
          event.preventDefault();
          window.location.href = './search.html';
        }
      });
    });
  }

  function initHero() {
    var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
    if (!slides.length) {
      return;
    }
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
    var prev = document.querySelector('[data-hero-prev]');
    var next = document.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        start();
      });
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        show(dotIndex);
        start();
      });
    });

    show(0);
    start();
  }

  function initCatalogFilters() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('.catalog-section, .ranking-page-section'));
    sections.forEach(function (section) {
      var search = section.querySelector('.filter-search');
      var sort = section.querySelector('.filter-sort');
      var type = section.querySelector('.filter-type');
      var list = section.querySelector('.catalog-grid') || section.querySelector('.full-rank-list');
      if (!list) {
        return;
      }
      var items = Array.prototype.slice.call(list.querySelectorAll('.movie-card, .rank-row'));

      function applyInitialQuery() {
        if (!document.body.classList.contains('search-page') || !search) {
          return;
        }
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q');
        if (query) {
          search.value = query;
        }
      }

      function itemText(item) {
        return normalize([
          item.getAttribute('data-title'),
          item.getAttribute('data-region'),
          item.getAttribute('data-type'),
          item.getAttribute('data-year'),
          item.getAttribute('data-tags')
        ].join(' '));
      }

      function filterItems() {
        var query = normalize(search ? search.value : '');
        var typeValue = normalize(type ? type.value : '');
        items.forEach(function (item) {
          var matchesQuery = !query || itemText(item).indexOf(query) !== -1;
          var itemType = normalize(item.getAttribute('data-type'));
          var matchesType = !typeValue || itemType.indexOf(typeValue) !== -1;
          item.classList.toggle('is-hidden', !(matchesQuery && matchesType));
        });
      }

      function sortItems() {
        var value = sort ? sort.value : 'newest';
        var sorted = items.slice().sort(function (a, b) {
          var ay = parseInt(a.getAttribute('data-year') || '0', 10);
          var by = parseInt(b.getAttribute('data-year') || '0', 10);
          var at = normalize(a.getAttribute('data-title'));
          var bt = normalize(b.getAttribute('data-title'));
          if (value === 'oldest') {
            return ay - by || at.localeCompare(bt, 'zh-Hans-CN');
          }
          if (value === 'title') {
            return at.localeCompare(bt, 'zh-Hans-CN') || by - ay;
          }
          return by - ay || at.localeCompare(bt, 'zh-Hans-CN');
        });
        sorted.forEach(function (item) {
          list.appendChild(item);
        });
        items = sorted;
        filterItems();
      }

      applyInitialQuery();
      if (search) {
        search.addEventListener('input', filterItems);
      }
      if (type) {
        type.addEventListener('change', filterItems);
      }
      if (sort) {
        sort.addEventListener('change', sortItems);
      }
      sortItems();
      filterItems();
    });
  }

  function initPlayers() {
    document.querySelectorAll('.movie-player').forEach(function (player) {
      var video = player.querySelector('video');
      var button = player.querySelector('.player-overlay');
      var message = player.querySelector('.player-message');
      var source = player.getAttribute('data-video');
      var hlsInstance = null;
      var started = false;

      if (!video || !button || !source) {
        return;
      }

      function setMessage(text) {
        if (message) {
          message.textContent = text || '';
        }
      }

      function playVideo() {
        var promise = video.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(function () {
            setMessage('点击播放器继续观看');
          });
        }
      }

      function attachSource() {
        if (started) {
          playVideo();
          return;
        }
        started = true;
        player.classList.add('is-playing');
        setMessage('正在载入播放源');

        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: false });
          hlsInstance.loadSource(source);
          hlsInstance.attachMedia(video);
          hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
            setMessage('');
            playVideo();
          });
          hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
            if (data && data.fatal) {
              setMessage('播放源载入失败，请稍后重试');
              if (hlsInstance) {
                hlsInstance.destroy();
                hlsInstance = null;
              }
              video.src = source;
            }
          });
          return;
        }

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = source;
          video.addEventListener('loadedmetadata', function () {
            setMessage('');
            playVideo();
          }, { once: true });
          return;
        }

        video.src = source;
        setMessage('');
        playVideo();
      }

      button.addEventListener('click', attachSource);
      video.addEventListener('click', function () {
        if (!started) {
          attachSource();
        }
      });
    });
  }

  ready(function () {
    initMobileMenu();
    initHeaderSearch();
    initHero();
    initCatalogFilters();
    initPlayers();
  });
}());
