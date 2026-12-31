(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Theme Toggle (Light / Dark)
     -------------------------------------------------------------------------- */
  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    var metaTheme = document.querySelector('meta[name="theme-color"]');

    function applyTheme(theme, persist) {
      document.documentElement.setAttribute('data-theme', theme);
      if (metaTheme) {
        metaTheme.setAttribute('content', theme === 'dark' ? '#0b1120' : '#5B52D6');
      }
      if (persist) {
        try {
          localStorage.setItem('minicp-theme', theme);
        } catch (e) {}
      }
    }

    var current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current, false);

    if (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    }
  }

  /* --------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function initMobileDrawer() {
    var menuBtn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    if (!menuBtn || !drawer || !backdrop) return;

    function setOpen(isOpen) {
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      drawer.classList.toggle('open', isOpen);
      document.body.classList.toggle('drawer-open', isOpen);

      if (isOpen) {
        backdrop.hidden = false;
        requestAnimationFrame(function () {
          backdrop.classList.add('open');
        });
      } else {
        backdrop.classList.remove('open');
        setTimeout(function () {
          if (!drawer.classList.contains('open')) {
            backdrop.hidden = true;
          }
        }, 220);
      }
    }

    menuBtn.addEventListener('click', function () {
      var expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    backdrop.addEventListener('click', function () {
      setOpen(false);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        setOpen(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && drawer.classList.contains('open')) {
        setOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. External & PDF Links (Safe New Tab)
     -------------------------------------------------------------------------- */
  function initLinks() {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var isExternal = /^https?:\/\//i.test(href) && a.hostname !== window.location.hostname;
      var isPdf = /\.pdf(\?|#|$)/i.test(href);
      if (isExternal || isPdf) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  /* --------------------------------------------------------------------------
     4. Enhance Video Modules into Interactive Responsive Cards + Search Filter
     -------------------------------------------------------------------------- */
  function enhanceVideoModules() {
    var videosSection = document.getElementById('videos');
    if (!videosSection) return;

    var moduleSections = Array.prototype.slice.call(videosSection.querySelectorAll(':scope > section'));
    if (!moduleSections.length) return;

    // Create Filter Bar
    var filterBar = document.createElement('div');
    filterBar.className = 'module-filter-bar';
    filterBar.innerHTML =
      '<div class="module-search-wrap">' +
        '<svg class="module-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
        '</svg>' +
        '<input type="search" class="module-search-input" id="module-filter-input" placeholder="Search modules (e.g., LNS, Table, DFS)..." aria-label="Filter course modules" />' +
        '<button type="button" class="module-search-clear" id="module-filter-clear" aria-label="Clear filter">&times;</button>' +
      '</div>' +
      '<div class="module-count-pill" id="module-count-pill">' + moduleSections.length + ' modules</div>';

    var grid = document.createElement('div');
    grid.className = 'modules-grid';

    var cards = [];

    moduleSections.forEach(function (sec) {
      var heading = sec.querySelector('h4, h3');
      var rawTitle = '';
      if (heading) {
        var clone = heading.cloneNode(true);
        var perm = clone.querySelector('.headerlink');
        if (perm) perm.remove();
        rawTitle = clone.textContent.trim();
      }

      var match = rawTitle.match(/^(\d{2})\s*[:\-]\s*(.+)$/);
      var num = match ? match[1] : '';
      var cleanTitle = match ? match[2] : rawTitle;

      var videoLink = null;
      var slidesLink = null;
      var summaryHTML = '';

      sec.querySelectorAll('li').forEach(function (li) {
        var strong = li.querySelector('strong');
        var label = strong ? strong.textContent.trim().toLowerCase() : '';
        if (label.indexOf('link') === 0) {
          var a = li.querySelector('a');
          if (a) videoLink = { href: a.getAttribute('href'), text: a.textContent.trim() };
        } else if (label.indexOf('slides') === 0) {
          var s = li.querySelector('a');
          if (s) slidesLink = { href: s.getAttribute('href'), text: s.textContent.trim() };
        } else if (label.indexOf('summary') === 0) {
          var p = li.querySelector('p') || li;
          var pClone = p.cloneNode(true);
          var firstStrong = pClone.querySelector('strong');
          if (firstStrong && firstStrong.textContent.trim().toLowerCase().indexOf('summary') === 0) {
            firstStrong.remove();
          }
          summaryHTML = pClone.innerHTML.trim().replace(/^[:\s]+/, '');
        }
      });

      var card = document.createElement('article');
      card.className = 'module-card' + (num === '00' ? ' is-trailer' : '');
      if (sec.id) card.id = sec.id;
      card.setAttribute('data-search', (rawTitle + ' ' + sec.textContent).toLowerCase());

      var headerHTML =
        '<div class="module-card-header">' +
          (num ? '<span class="module-num">' + num + '</span>' : '') +
          '<h4 class="module-card-title">' + escapeHtml(cleanTitle) + '</h4>' +
        '</div>';

      var summaryBlock = summaryHTML
        ? '<p class="module-card-summary">' + summaryHTML + '</p>'
        : '';

      var actions = '';
      if (videoLink) {
        var videoLabel = num === '00' ? 'Watch Trailer' : 'Watch Videos';
        actions +=
          '<a class="action-pill action-pill-video" href="' + escapeAttr(videoLink.href) + '" target="_blank" rel="noopener noreferrer">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>' +
            videoLabel +
          '</a>';
      }
      if (slidesLink) {
        actions +=
          '<a class="action-pill action-pill-slides" href="' + escapeAttr(slidesLink.href) + '" target="_blank" rel="noopener noreferrer">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>' +
            'Slides (PDF)' +
          '</a>';
      }

      card.innerHTML =
        headerHTML +
        summaryBlock +
        (actions ? '<div class="module-card-actions">' + actions + '</div>' : '');

      grid.appendChild(card);
      cards.push(card);
      sec.remove();
    });

    var emptyMsg = document.createElement('div');
    emptyMsg.className = 'modules-empty';
    emptyMsg.hidden = true;
    emptyMsg.textContent = 'No modules match your search. Try another keyword like "Table", "LNS", or "Scheduling".';
    grid.appendChild(emptyMsg);

    var h3 = videosSection.querySelector('h3');
    if (h3 && h3.nextSibling) {
      videosSection.insertBefore(filterBar, h3.nextSibling);
      videosSection.insertBefore(grid, filterBar.nextSibling);
    } else {
      videosSection.appendChild(filterBar);
      videosSection.appendChild(grid);
    }

    // Wire up live filter
    var input = document.getElementById('module-filter-input');
    var clearBtn = document.getElementById('module-filter-clear');
    var countPill = document.getElementById('module-count-pill');

    function applyFilter() {
      var q = (input.value || '').trim().toLowerCase();
      clearBtn.classList.toggle('visible', q.length > 0);
      var visibleCount = 0;

      cards.forEach(function (card) {
        var hay = card.getAttribute('data-search') || '';
        var match = !q || hay.indexOf(q) !== -1;
        card.classList.toggle('is-hidden', !match);
        if (match) visibleCount++;
      });

      emptyMsg.hidden = visibleCount > 0;
      countPill.textContent = visibleCount === cards.length
        ? cards.length + ' modules'
        : visibleCount + ' of ' + cards.length + ' modules';
    }

    input.addEventListener('input', applyFilter);
    clearBtn.addEventListener('click', function () {
      input.value = '';
      applyFilter();
      input.focus();
    });
  }

  /* --------------------------------------------------------------------------
     5. Enhance Exercises Callout CTA
     -------------------------------------------------------------------------- */
  function enhanceExercises() {
    var sec = document.getElementById('exercises-and-assessment');
    if (!sec) return;
    var paragraphs = sec.querySelectorAll(':scope > p');
    var lastP = paragraphs[paragraphs.length - 1];
    if (!lastP) return;
    var link = lastP.querySelector('a');
    if (!link) return;

    var href = link.getAttribute('href');
    var label = link.textContent.trim();
    link.remove();

    var wrap = document.createElement('div');
    wrap.className = 'inginious-cta-wrap';

    // Clean trailing colon or whitespace
    lastP.innerHTML = lastP.innerHTML.replace(/:\s*$/, '.');
    lastP.parentNode.insertBefore(wrap, lastP);
    wrap.appendChild(lastP);

    var cta = document.createElement('a');
    cta.className = 'btn btn-warm';
    cta.href = href;
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    cta.innerHTML =
      escapeHtml(label) +
      ' <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
    wrap.appendChild(cta);
  }

  /* --------------------------------------------------------------------------
     6. Enhance Past Exams Downloads
     -------------------------------------------------------------------------- */
  function enhancePastExams() {
    var sec = document.getElementById('past-exams');
    if (!sec) return;
    sec.querySelectorAll('a.download').forEach(function (a) {
      var badge = document.createElement('span');
      badge.className = 'pdf-badge';
      badge.textContent = 'PDF';

      var arrow = document.createElement('span');
      arrow.className = 'download-arrow';
      arrow.innerHTML =
        '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';

      a.insertBefore(badge, a.firstChild);
      a.appendChild(arrow);
    });
  }

  /* --------------------------------------------------------------------------
     7. Enhance Code / BibTeX Blocks with Header & 1-Click Copy Button
     -------------------------------------------------------------------------- */
  function enhanceCodeBlocks() {
    document.querySelectorAll('.doc-body div[class^="highlight-"]').forEach(function (block) {
      var pre = block.querySelector('pre');
      if (!pre) return;

      var isBibtex = /@article\{|@inproceedings\{|@book\{/i.test(pre.textContent);
      var langLabel = isBibtex ? 'BibTeX Citation' : 'Code';

      var header = document.createElement('div');
      header.className = 'code-header';

      var title = document.createElement('span');
      title.className = 'code-lang';
      title.textContent = langLabel;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-code-btn';
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
        '<span>Copy</span>';

      btn.addEventListener('click', function () {
        // Strip line numbers if any exist
        var preClone = pre.cloneNode(true);
        preClone.querySelectorAll('.linenos').forEach(function (n) { n.remove(); });
        var text = preClone.textContent.trim();

        copyText(text).then(function () {
          btn.classList.add('copied');
          btn.querySelector('span').textContent = 'Copied!';
          setTimeout(function () {
            btn.classList.remove('copied');
            btn.querySelector('span').textContent = 'Copy';
          }, 2000);
        });
      });

      header.appendChild(title);
      header.appendChild(btn);
      block.insertBefore(header, block.firstChild);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
      resolve();
    });
  }

  /* --------------------------------------------------------------------------
     8. Enhance Javadoc, GitHub, and Getting Help into Clean Resource Cards
     -------------------------------------------------------------------------- */
  function enhanceResources() {
    var repoSec = document.getElementById('javadoc-and-github-repository');
    if (repoSec) {
      repoSec.querySelectorAll('li').forEach(function (li) {
        var a = li.querySelector('a');
        if (!a) return;
        var href = a.getAttribute('href') || '';
        var title = a.textContent.trim();
        var isGithub = /github\.com/i.test(href);

        var iconSvg = isGithub
          ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>'
          : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';

        var desc = isGithub
          ? 'Browse the Java source code, issues, and tests on GitHub'
          : 'Explore classes, interfaces, and solver API documentation';

        li.innerHTML =
          '<a class="resource-card" href="' + escapeAttr(href) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="resource-icon' + (isGithub ? '' : ' warm') + '">' + iconSvg + '</span>' +
            '<span class="resource-body">' +
              '<span class="resource-title">' + escapeHtml(title) + '</span>' +
              '<span class="resource-desc">' + desc + '</span>' +
            '</span>' +
            '<svg class="resource-arrow" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>' +
          '</a>';
      });
    }

    var helpSec = document.getElementById('getting-help-with-minicp');
    if (helpSec) {
      var helpLink = helpSec.querySelector('a');
      if (helpLink) {
        var card = document.createElement('a');
        card.className = 'resource-card help-card';
        card.href = helpLink.getAttribute('href');
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.innerHTML =
          '<span class="resource-icon mint">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
          '</span>' +
          '<span class="resource-body">' +
            '<span class="resource-title">MiniCP Google User Group</span>' +
            '<span class="resource-desc">Ask questions, share teaching resources, and connect with the CP community</span>' +
          '</span>' +
          '<svg class="resource-arrow" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
        helpSec.appendChild(card);
      }
    }
  }

  /* --------------------------------------------------------------------------
     9. Enhance About Section into Author Cards
     -------------------------------------------------------------------------- */
  function enhanceAuthors() {
    var aboutSec = document.getElementById('about');
    if (!aboutSec) return;

    var paragraphs = Array.prototype.slice.call(aboutSec.querySelectorAll(':scope > p'));
    if (!paragraphs.length) return;

    var grid = document.createElement('div');
    grid.className = 'authors-grid';

    paragraphs.forEach(function (p) {
      var a = p.querySelector('a');
      if (!a) return;

      var name = a.textContent.trim();
      var href = a.getAttribute('href') || '#';
      var fullText = p.textContent.trim();
      var role = fullText.replace(name, '').replace(/^\s*is\s+/i, '').replace(/\.$/, '').trim();

      var parts = name.split(/\s+/);
      var initials = parts.length >= 2
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : name.slice(0, 2).toUpperCase();

      var card = document.createElement('a');
      card.className = 'author-card';
      card.href = href;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.innerHTML =
        '<span class="author-avatar" aria-hidden="true">' + escapeHtml(initials) + '</span>' +
        '<span class="author-info">' +
          '<span class="author-name">' + escapeHtml(name) + '</span>' +
          '<span class="author-role">' + escapeHtml(role) + '</span>' +
        '</span>';

      grid.appendChild(card);
      p.remove();
    });

    if (grid.children.length) {
      aboutSec.appendChild(grid);
    }
  }

  /* --------------------------------------------------------------------------
     10. Clean Up Desktop TOC & Scroll-Spy
     -------------------------------------------------------------------------- */
  function initTocScrollSpy() {
    var tocTree = document.getElementById('toc-tree');
    if (!tocTree) return;

    // Unwrap redundant top-level document title item in Sphinx TOC
    var topUl = tocTree.querySelector(':scope > ul');
    if (topUl && topUl.children.length === 1) {
      var nestedUl = topUl.children[0].querySelector(':scope > ul');
      if (nestedUl) {
        tocTree.innerHTML = '';
        tocTree.appendChild(nestedUl);
      }
    }

    var links = Array.prototype.slice.call(tocTree.querySelectorAll('a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    var linkMap = {};
    var targets = [];

    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var el = document.getElementById(id);
      if (el) {
        linkMap[id] = link;
        targets.push(el);
      }
    });

    if (!targets.length) return;

    function setActive(id) {
      links.forEach(function (l) { l.classList.remove('active'); });
      if (linkMap[id]) linkMap[id].classList.add('active');
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 }
    );

    targets.forEach(function (t) { observer.observe(t); });
  }

  /* --------------------------------------------------------------------------
     11. Back to Top Button
     -------------------------------------------------------------------------- */
  function initBackToTop() {
    var btn = document.getElementById('back-to-top');
    if (!btn) return;

    function onScroll() {
      btn.classList.toggle('visible', window.scrollY > 420);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Utilities */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMobileDrawer();
    enhanceVideoModules();
    enhanceExercises();
    enhancePastExams();
    enhanceCodeBlocks();
    enhanceResources();
    enhanceAuthors();
    initLinks();
    initTocScrollSpy();
    initBackToTop();
  });
})();
