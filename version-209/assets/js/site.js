(function () {
    function ready(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
            return;
        }
        callback();
    }

    function normalize(value) {
        return String(value || '').trim().toLowerCase();
    }

    function initNavigation() {
        var toggle = document.querySelector('[data-menu-toggle]');
        var nav = document.querySelector('[data-main-nav]');
        if (!toggle || !nav) {
            return;
        }
        toggle.addEventListener('click', function () {
            nav.classList.toggle('is-open');
        });
    }

    function initSearchForms() {
        var forms = document.querySelectorAll('[data-search-form]');
        forms.forEach(function (form) {
            form.addEventListener('submit', function (event) {
                var input = form.querySelector('input[name="q"], input[type="search"]');
                if (!input || !input.value.trim()) {
                    return;
                }
                var target = form.getAttribute('action') || 'search.html';
                event.preventDefault();
                window.location.href = target + '?q=' + encodeURIComponent(input.value.trim());
            });
        });
    }

    function cardMatches(card, query, yearValue, typeValue) {
        var text = normalize(card.getAttribute('data-text'));
        var title = normalize(card.getAttribute('data-title'));
        var year = normalize(card.getAttribute('data-year'));
        var type = normalize(card.getAttribute('data-type'));
        var queryMatch = !query || text.indexOf(query) !== -1 || title.indexOf(query) !== -1;
        var yearMatch = !yearValue || year.indexOf(yearValue) !== -1;
        var typeMatch = !typeValue || type.indexOf(typeValue) !== -1;
        return queryMatch && yearMatch && typeMatch;
    }

    function initFilters() {
        var grids = document.querySelectorAll('[data-card-grid]');
        if (!grids.length) {
            return;
        }
        var queryInput = document.querySelector('[data-filter-input]');
        var yearSelect = document.querySelector('[data-filter-year]');
        var typeSelect = document.querySelector('[data-filter-type]');
        var count = document.querySelector('[data-filter-count]');
        var params = new URLSearchParams(window.location.search);
        var initialQuery = params.get('q') || '';
        if (queryInput && initialQuery) {
            queryInput.value = initialQuery;
        }

        function applyFilter() {
            var query = normalize(queryInput ? queryInput.value : initialQuery);
            var yearValue = normalize(yearSelect ? yearSelect.value : '');
            var typeValue = normalize(typeSelect ? typeSelect.value : '');
            var visible = 0;
            var total = 0;
            grids.forEach(function (grid) {
                var cards = grid.querySelectorAll('[data-movie-card]');
                cards.forEach(function (card) {
                    total += 1;
                    var matched = cardMatches(card, query, yearValue, typeValue);
                    card.classList.toggle('is-hidden', !matched);
                    if (matched) {
                        visible += 1;
                    }
                });
            });
            if (count) {
                count.textContent = '显示 ' + visible + ' / ' + total + ' 部';
            }
        }

        if (queryInput) {
            queryInput.addEventListener('input', applyFilter);
        }
        if (yearSelect) {
            yearSelect.addEventListener('change', applyFilter);
        }
        if (typeSelect) {
            typeSelect.addEventListener('change', applyFilter);
        }
        applyFilter();
    }

    ready(function () {
        initNavigation();
        initSearchForms();
        initFilters();
    });
}());
