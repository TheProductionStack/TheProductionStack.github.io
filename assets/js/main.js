(function () {
  var root = document.documentElement;

  /* Theme toggle (dark by default) */
  var tbtn = document.getElementById('theme-toggle');
  function current() { return root.dataset.theme === 'light' ? 'light' : 'dark'; }
  function label() { tbtn.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); }
  tbtn.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    label();
  });
  label();

  /* Blog page: topic filter + load more */
  var grid = document.getElementById('post-grid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var more = document.getElementById('load-more');
    var count = document.getElementById('result-count');
    var PAGE = 9, shown = PAGE, active = 'all';

    function apply() {
      var total = 0, visible = 0;
      cards.forEach(function (c) {
        var match = active === 'all' || c.dataset.tags.split(' ').indexOf(active) > -1;
        if (match) { total++; c.hidden = visible >= shown; if (!c.hidden) visible++; }
        else c.hidden = true;
      });
      chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === active ? 'true' : 'false'); });
      more.hidden = total <= shown;
      count.textContent = 'Showing ' + visible + ' of ' + total + ' article' + (total === 1 ? '' : 's');
    }
    function setFromHash() {
      var h = decodeURIComponent(location.hash.slice(1));
      var ok = chips.some(function (b) { return b.dataset.filter === h; });
      active = ok ? h : 'all';
      shown = PAGE;
      apply();
    }
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        active = b.dataset.filter;
        shown = PAGE;
        history.replaceState(null, '', active === 'all' ? location.pathname : '#' + active);
        apply();
      });
    });
    more.addEventListener('click', function () { shown += PAGE; apply(); });
    window.addEventListener('hashchange', setFromHash);
    setFromHash();
  }

  /* Post: table of contents */
  var prose = document.querySelector('.post .prose');
  var tocList = document.getElementById('toc-list');
  if (prose && tocList) {
    var heads = Array.prototype.filter.call(prose.querySelectorAll('h2, h3'), function (h) { return h.id; });
    if (heads.length < 3) {
      tocList.closest('.toc').hidden = true;
    } else {
      heads.forEach(function (h) {
        var li = document.createElement('li');
        if (h.tagName === 'H3') li.className = 'sub';
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        tocList.appendChild(li);
      });
      if ('IntersectionObserver' in window) {
        var links = tocList.querySelectorAll('a');
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id); });
            }
          });
        }, { rootMargin: '0px 0px -70% 0px' });
        heads.forEach(function (h) { io.observe(h); });
      }
    }
  }

  /* Post: reading progress, heading anchors, copy link */
  var bar = document.getElementById('progress');
  if (prose && bar) {
    var update = function () {
      var r = prose.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.4;
      var done = total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 0;
      bar.style.width = (done * 100) + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
  if (prose) {
    prose.querySelectorAll('h2[id], h3[id]').forEach(function (h) {
      var a = document.createElement('a');
      a.className = 'anchor';
      a.href = '#' + h.id;
      a.setAttribute('aria-label', 'Link to this section');
      a.textContent = '#';
      h.appendChild(a);
    });
  }
  var copyLink = document.getElementById('copy-link');
  if (copyLink && navigator.clipboard) {
    copyLink.addEventListener('click', function () {
      navigator.clipboard.writeText(copyLink.dataset.url).then(function () {
        copyLink.textContent = 'Copied';
        setTimeout(function () { copyLink.textContent = 'Copy link'; }, 1500);
      });
    });
  } else if (copyLink) { copyLink.hidden = true; }

  /* Code blocks: language label and copy button */
  document.querySelectorAll('div.highlighter-rouge').forEach(function (block) {
    var m = block.className.match(/language-([\w+-]+)/);
    var bar = document.createElement('div');
    bar.className = 'code-bar';
    var lang = document.createElement('span');
    lang.textContent = m ? m[1] : 'text';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var code = block.querySelector('code').innerText;
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done);
    });
    bar.appendChild(lang);
    bar.appendChild(btn);
    block.insertBefore(bar, block.firstChild);
  });

  /* Search */
  var dlg = document.getElementById('search');
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  var index = null, loading = null;

  function say(text) {
    results.textContent = '';
    var li = document.createElement('li');
    li.className = 'search-hint';
    li.textContent = text;
    results.appendChild(li);
  }
  function unavailable() { say('Search is unavailable right now. Please try again later.'); }
  function load() {
    if (index) return Promise.resolve(index);
    if (!loading) {
      loading = fetch(window.SEARCH_URL, { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) { index = d; return d; })
        .catch(function (err) { loading = null; console.error('Search index failed to load:', err); throw err; });
    }
    return loading;
  }
  function openSearch() {
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    input.focus();
    load().catch(unavailable);
  }
  function run() {
    var q = input.value.trim().toLowerCase();
    results.textContent = '';
    if (!q || !index) return;
    var terms = q.split(/\s+/);
    var hits = [];
    index.forEach(function (p) {
      var title = (p.title || '').toLowerCase();
      var tags = (p.tags || []).join(' ').toLowerCase();
      var text = (p.text || '').toLowerCase();
      var score = 0, ok = terms.every(function (t) {
        var s = (title.indexOf(t) > -1 ? 5 : 0) + (tags.indexOf(t) > -1 ? 3 : 0) + (text.indexOf(t) > -1 ? 1 : 0);
        score += s;
        return s > 0;
      });
      if (ok) hits.push({ p: p, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    if (!hits.length) { say('No articles match "' + input.value + '". Try fewer or different words.'); return; }
    hits.slice(0, 8).forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = h.p.url;
      a.textContent = h.p.title;
      var small = document.createElement('small');
      var text = h.p.text || '';
      var i = text.toLowerCase().indexOf(terms[0]);
      var snip = i > -1 ? text.slice(Math.max(0, i - 50), i + 110) : text.slice(0, 140);
      small.textContent = (h.p.category === 'news' ? 'News \u00b7 ' : '') + h.p.date + ' \u2014 ' + snip;
      a.appendChild(small);
      li.appendChild(a);
      results.appendChild(li);
    });
  }
  document.getElementById('search-open').addEventListener('click', openSearch);
  input.addEventListener('input', function () {
    if (!input.value.trim()) { results.textContent = ''; return; }
    load().then(run).catch(unavailable);
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close ? dlg.close() : dlg.removeAttribute('open'); } });
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea') { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape' && !dlg.showModal) dlg.removeAttribute('open');
  });
    /* Open external links in a new tab */
  document.querySelectorAll('a[href]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (!/^https?:\/\//i.test(href)) return;      // skips relative links, #anchors, mailto: and tel:
    var url;
    try { url = new URL(href, location.href); } catch (e) { return; }
    if (url.host === location.host) return;        // links to your own site stay in the tab
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
    /* Contact form: send in the background and show a status message */
  var cform = document.getElementById('contact-form');
  if (cform) {
    var status = document.getElementById('contact-status');
    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = cform.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Sending...';
      status.className = 'form-status';
      status.textContent = '';
      fetch(cform.action, { method: 'POST', body: new FormData(cform), headers: { Accept: 'application/json' } })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            return { ok: r.ok && d.success !== false, data: d };
          });
        })
        .then(function (res) {
          if (!res.ok) throw new Error((res.data && res.data.message) || 'Request failed');
          cform.reset();
          status.classList.add('ok');
          status.textContent = 'Thanks! Your message has been sent. We will reply by email.';
        })
        .catch(function (err) {
          console.error('Contact form failed:', err);
          status.classList.add('err');
          status.textContent = 'Sorry, something went wrong. Please try again in a moment.';
        })
        .then(function () { btn.disabled = false; btn.textContent = 'Send message'; });
    });
  }
})();
