(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  ready(function () {
    var toggle = document.querySelector("[data-mobile-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");
    if (toggle && mobileNav) {
      toggle.addEventListener("click", function () {
        mobileNav.classList.toggle("is-open");
      });
    }

    var hero = document.querySelector("[data-hero]");
    if (hero) {
      var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
      var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
      var prev = hero.querySelector("[data-hero-prev]");
      var next = hero.querySelector("[data-hero-next]");
      var active = 0;
      var timer = null;

      function show(index) {
        if (!slides.length) {
          return;
        }
        active = (index + slides.length) % slides.length;
        slides.forEach(function (slide, slideIndex) {
          slide.classList.toggle("is-active", slideIndex === active);
        });
        dots.forEach(function (dot, dotIndex) {
          dot.classList.toggle("is-active", dotIndex === active);
        });
      }

      function start() {
        stop();
        timer = window.setInterval(function () {
          show(active + 1);
        }, 5000);
      }

      function stop() {
        if (timer) {
          window.clearInterval(timer);
        }
      }

      dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
          show(Number(dot.getAttribute("data-hero-dot")) || 0);
          start();
        });
      });

      if (prev) {
        prev.addEventListener("click", function () {
          show(active - 1);
          start();
        });
      }

      if (next) {
        next.addEventListener("click", function () {
          show(active + 1);
          start();
        });
      }

      hero.addEventListener("mouseenter", stop);
      hero.addEventListener("mouseleave", start);
      show(0);
      start();
    }

    var filterInput = document.getElementById("site-search-input");
    var yearSelect = document.querySelector("[data-filter-select]");
    var categorySelect = document.querySelector("[data-category-select]");
    var clearButton = document.querySelector("[data-clear-search]");
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-movie-card]"));

    if (filterInput && cards.length) {
      var params = new URLSearchParams(window.location.search);
      var query = params.get("q") || "";
      if (query) {
        filterInput.value = query;
      }

      if (yearSelect) {
        var years = cards.map(function (card) {
          return card.getAttribute("data-year") || "";
        }).filter(Boolean);
        var existing = Array.prototype.slice.call(yearSelect.options).map(function (option) {
          return option.value;
        });
        years.filter(function (year, index) {
          return years.indexOf(year) === index && existing.indexOf(year) === -1;
        }).sort().reverse().forEach(function (year) {
          var option = document.createElement("option");
          option.value = year;
          option.textContent = year;
          yearSelect.appendChild(option);
        });
      }

      function applyFilter() {
        var text = filterInput.value.trim().toLowerCase();
        var year = yearSelect ? yearSelect.value : "";
        var category = categorySelect ? categorySelect.value : "";
        cards.forEach(function (card) {
          var searchable = (card.getAttribute("data-search") || "").toLowerCase();
          var title = (card.getAttribute("data-title") || "").toLowerCase();
          var cardYear = card.getAttribute("data-year") || "";
          var cardCategory = card.getAttribute("data-category") || "";
          var matchedText = !text || searchable.indexOf(text) !== -1 || title.indexOf(text) !== -1;
          var matchedYear = !year || cardYear === year;
          var matchedCategory = !category || cardCategory === category;
          card.classList.toggle("is-hidden-by-filter", !(matchedText && matchedYear && matchedCategory));
        });
      }

      filterInput.addEventListener("input", applyFilter);
      if (yearSelect) {
        yearSelect.addEventListener("change", applyFilter);
      }
      if (categorySelect) {
        categorySelect.addEventListener("change", applyFilter);
      }
      if (clearButton) {
        clearButton.addEventListener("click", function () {
          filterInput.value = "";
          if (yearSelect) {
            yearSelect.value = "";
          }
          if (categorySelect) {
            categorySelect.value = "";
          }
          applyFilter();
        });
      }
      applyFilter();
    }
  });
})();
