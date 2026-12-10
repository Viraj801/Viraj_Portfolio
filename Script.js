/* Portfolio interactions: typing effect, mobile menu, scroll reveal,
   scrollspy, counters, project filters, card spotlight, parallax, back-to-top. */
(function () {
    'use strict';

    var doc = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hasObserver = 'IntersectionObserver' in window;

    function $(s, c) { return (c || document).querySelector(s); }
    function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

    /* ---------- Typing effect ---------- */
    var typed = $('.typed');
    if (typed) {
        var words = typed.getAttribute('data-words').split('|');
        if (reduceMotion) {
            typed.textContent = words[0];
        } else {
            var w = 0, i = 0, deleting = false;
            (function type() {
                var word = words[w];
                i += deleting ? -1 : 1;
                typed.textContent = word.slice(0, i);
                var delay = deleting ? 40 : 80;
                if (!deleting && i === word.length) { deleting = true; delay = 1600; }
                else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
                window.setTimeout(type, delay);
            })();
        }
    }

    /* ---------- Mobile menu ---------- */
    var toggle = $('.nav-toggle');
    var links = $('.nav-links');
    if (toggle && links) {
        toggle.addEventListener('click', function () {
            var open = links.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open);
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        $$('a', links).forEach(function (a) {
            a.addEventListener('click', function () {
                links.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-label', 'Open menu');
            });
        });
    }

    /* ---------- Scroll reveal (staggered per parent) ---------- */
    var revealEls = $$('.reveal');
    var counts = new Map();
    revealEls.forEach(function (el) {
        var n = counts.get(el.parentElement) || 0;
        counts.set(el.parentElement, n + 1);
        el.style.setProperty('--d', Math.min(n, 6) * 90 + 'ms');
    });

    function markIn(el) {
        el.classList.add('is-in');
        var d = parseInt(el.style.getPropertyValue('--d'), 10) || 0;
        window.setTimeout(function () { el.classList.add('reveal-done'); }, d + 900);
    }

    if (hasObserver && !reduceMotion) {
        var ro = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { markIn(e.target); ro.unobserve(e.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        revealEls.forEach(function (el) { ro.observe(el); });
    } else {
        revealEls.forEach(markIn);
    }

    /* ---------- Animated counters ---------- */
    var counters = $$('[data-count]');
    function runCounter(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var start = performance.now();
        (function tick(now) {
            var p = Math.min((now - start) / 1400, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1) { window.requestAnimationFrame(tick); }
        })(start);
    }
    if (hasObserver && !reduceMotion) {
        counters.forEach(function (el) { el.textContent = '0' + (el.getAttribute('data-suffix') || ''); });
        var co = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); }
            });
        }, { threshold: 0.6 });
        counters.forEach(function (el) { co.observe(el); });
    }

    /* ---------- Scrollspy ---------- */
    var navLinks = $$('.nav-links a');
    var ids = ['Home', 'About', 'Experience', 'Projects', 'Stack', 'Contact'];
    function setActive(id) {
        navLinks.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id && !a.classList.contains('nav-cta'));
        });
    }
    if (hasObserver) {
        var so = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { setActive(e.target.id); } });
        }, { rootMargin: '-40% 0px -55% 0px' });
        ids.forEach(function (id) { var s = document.getElementById(id); if (s) { so.observe(s); } });
    }

    /* ---------- Project filters ---------- */
    var filters = $$('.filter');
    var cards = $$('.project-card');
    filters.forEach(function (btn) {
        btn.addEventListener('click', function () {
            filters.forEach(function (b) { b.classList.toggle('active', b === btn); });
            var f = btn.getAttribute('data-filter');
            cards.forEach(function (c) {
                var show = f === 'all' || c.getAttribute('data-cat') === f;
                c.classList.toggle('is-hidden', !show);
                if (show) { markIn(c); }
            });
        });
    });

    /* ---------- Scroll-linked UI ---------- */
    var bar = $('.scroll-progress');
    var header = $('.site-header');
    var toTop = $('.to-top');
    var timeline = $('.timeline');
    var ticking = false;

    function onScroll() {
        var y = window.pageYOffset || doc.scrollTop;
        var max = doc.scrollHeight - window.innerHeight;
        if (bar) { bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')'; }
        if (header) { header.classList.toggle('is-scrolled', y > 10); }
        if (toTop) { toTop.classList.toggle('show', y > window.innerHeight * 0.6); }
        if (timeline) {
            var r = timeline.getBoundingClientRect();
            var p = (window.innerHeight * 0.65 - r.top) / r.height;
            timeline.style.setProperty('--progress', Math.max(0, Math.min(p, 1)).toFixed(3));
        }
        if (max > 0 && y >= max - 4) { setActive('Contact'); }
        ticking = false;
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- Card spotlight ---------- */
    cards.forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    /* ---------- Hero parallax ---------- */
    var hero = $('.hero');
    var visual = $('.hero-visual');
    if (hero && visual && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            visual.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
            visual.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        });
        hero.addEventListener('pointerleave', function () {
            visual.style.setProperty('--px', 0);
            visual.style.setProperty('--py', 0);
        });
    }
})();

/* ---------- GitHub repositories (loaded live, with a built-in fallback) ---------- */
(function () {
    'use strict';
    var grid = document.querySelector('[data-repos]');
    if (!grid) { return; }
    var meta = document.querySelector('[data-gh-meta]');
    var USER = 'Viraj801';
    var HIDE = ['viraj801', 'readme'];

    // Friendly titles and descriptions for repos that have none on GitHub
    var INFO = {
        'aparnafoods_purchasemodule_fullstack': ['Aparna Foods · Purchase ERP', 'Full stack purchase and milling ERP for a basmati rice mill: purchase orders, truck intake, purchase inward, JWT roles and dashboards.'],
        'newweb_aparna': ['Aparna Foods · Website', 'Responsive company website for a basmati rice exporter with product range, gallery, certifications and export reach.'],
        'viraj_portfolio': ['Viraj Portfolio', 'This website: a dark, animated personal portfolio built with HTML, CSS and JavaScript, deployed on GitHub Pages.'],
        'appointmentbookingangularcode': ['Appointment Booking · Angular', 'Angular frontend for a doctor appointment booking system with search, scheduling and reviews.'],
        'appointmnet-booking-app': ['Appointment Booking · API', 'ASP.NET backend APIs for the appointment booking system.'],
        'employeeapp': ['Employee App', 'Angular application for managing employee records.'],
        'nextjsstart': ['Next.js Starter', 'Learning project exploring Next.js and TypeScript.']
    };

    // Live demo links for repos that have no website set on GitHub
    var LIVE = {
        'viraj_portfolio': 'https://viraj801.github.io/Viraj_Portfolio/',
        'newweb_aparna': 'https://aparanafoodweb.vercel.app'
    };

    var COLORS = { 'C#': '#178600', 'TypeScript': '#3178c6', 'JavaScript': '#f1e05a', 'HTML': '#e34c26', 'CSS': '#663399', 'Python': '#3572A5' };

    // Used if the GitHub API is unreachable or rate-limited
    var FALLBACK = [
        { name: 'AparnaFoods_PurchaseModule_FullStack', language: 'TypeScript', stargazers_count: 0, homepage: '' },
        { name: 'NewWeb_Aparna', language: 'HTML', stargazers_count: 0, homepage: 'https://aparanafoodweb.vercel.app' },
        { name: 'Viraj_Portfolio', language: 'CSS', stargazers_count: 0, homepage: 'https://viraj801.github.io/Viraj_Portfolio/' },
        { name: 'AppointmentBookingAngularcode', language: 'HTML', stargazers_count: 1, homepage: '' },
        { name: 'Appointmnet-Booking-App', language: 'C#', stargazers_count: 0, homepage: '' },
        { name: 'EmployeeApp', language: 'TypeScript', stargazers_count: 0, homepage: '' },
        { name: 'NextJSStart', language: 'TypeScript', stargazers_count: 0, homepage: '' }
    ];

    function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function pretty(name) { return name.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2'); }
    function ago(iso) {
        if (!iso) { return ''; }
        var d = new Date(iso);
        return 'Updated ' + d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    }
    function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }

    for (var i = 0; i < 6; i++) { grid.insertAdjacentHTML('beforeend', '<div class="repo-skeleton"></div>'); }

    function render(repos, live) {
        repos = repos.filter(function (r) {
            return !r.fork && HIDE.indexOf(r.name.toLowerCase()) === -1 && (r.size === undefined || r.size > 0);
        });
        if (meta) {
            meta.textContent = repos.length + ' public projects' + (live ? ' · loaded live from GitHub' : '');
        }
        grid.innerHTML = repos.map(function (r) {
            var info = INFO[r.name.toLowerCase()] || [];
            var title = info[0] || pretty(r.name);
            var desc = info[1] || r.description || 'A project by Viraj on GitHub.';
            var url = 'https://github.com/' + USER + '/' + encodeURIComponent(r.name);
            var home = safeUrl(r.homepage) || safeUrl(LIVE[r.name.toLowerCase()]);
            if (home && home.indexOf('github.com/' + USER) !== -1) { home = ''; }
            var lang = r.language ? '<span><span class="lang-dot" style="background:' + (COLORS[r.language] || '#8b5cf6') + '"></span>' + esc(r.language) + '</span>' : '';
            var stars = '<span><i class="fa-regular fa-star"></i> ' + (r.stargazers_count || 0) + '</span>';
            var updated = r.pushed_at ? '<span>' + ago(r.pushed_at) + '</span>' : '';
            return '<article class="repo-card">' +
                '<div class="repo-top"><i class="fa-regular fa-folder-open"></i><h3><a href="' + url + '" target="_blank" rel="noopener noreferrer">' + esc(title) + '</a></h3></div>' +
                '<p>' + esc(desc) + '</p>' +
                '<div class="repo-foot">' + lang + stars + updated +
                '<span class="repo-actions">' +
                (home ? '<a href="' + esc(home) + '" target="_blank" rel="noopener noreferrer" aria-label="Live demo of ' + esc(title) + '"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>' : '') +
                '<a href="' + url + '" target="_blank" rel="noopener noreferrer" aria-label="Code for ' + esc(title) + '"><i class="fa-brands fa-github"></i></a>' +
                '</span></div></article>';
        }).join('');
    }

    fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed')
        .then(function (res) { if (!res.ok) { throw new Error(res.status); } return res.json(); })
        .then(function (data) { render(data, true); })
        .catch(function () { render(FALLBACK, false); });
})();
