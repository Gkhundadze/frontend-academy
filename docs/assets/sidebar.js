/*
  Shared Sidebar Navigation
  -------------------------
  Single source of truth for the docs sidebar.
  Every doc page renders from this config, so adding a lesson only requires
  editing THIS file.

  Items are lessons ({ href, label }) or sub-headings ({ heading }) that
  group the lessons after them inside a Part.

  Usage in a doc page:
    <nav class="sidebar" data-current-title="Semantic HTML"></nav>
    <script src="assets/sidebar.js"></script>
  (sidebar.js must load BEFORE script.js so active-link highlighting works)
*/

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // SIDEBAR CONFIG — edit here to change navigation across the whole site
  // ---------------------------------------------------------------------------
  const NAV_CONFIG = [
    {
      title: 'Part 0: Computer & IT Foundations',
      items: [
        { href: 'computer-hardware-boot.html',      label: 'Inside the Machine: Hardware & Boot' },
        { href: 'binary-data-representation.html',  label: 'Bits, Electricity & Digital Data' },
        { href: 'operating-systems-processes.html', label: 'Operating Systems, Processes & Files' },
        { href: 'how-code-runs.html',               label: 'How Code Runs' },
        { href: 'it-ecosystem-roles.html',          label: 'The Modern IT Ecosystem' },
      ]
    },
    {
      title: 'Part 1: HTML',
      items: [
        { href: 'web-fundamentals.html', label: 'Web Fundamentals' },
        { href: 'html-basics.html',      label: 'HTML Basics' },
        { href: 'html-links-media.html', label: 'Links, Images & Media' },
        { href: 'html-tables.html',      label: 'Tables' },
        { href: 'semantic-html.html',    label: 'Semantic HTML' },
        { href: 'html-head-seo.html',    label: 'Head, Meta & SEO' },
        { href: 'html-forms.html',       label: 'HTML Forms' },
        { href: 'html-interactive.html', label: 'Interactive Elements' },
      ]
    },
    {
      title: 'Part 2: CSS',
      items: [
        { href: 'css-basics.html',               label: 'CSS Basics' },
        { href: 'css-colors.html',               label: 'CSS Colors' },
        { href: 'css-units.html',                label: 'CSS Units' },
        { href: 'css-typography.html',           label: 'Typography & Web Fonts' },
        { href: 'box-model.html',                label: 'Box Model' },
        { href: 'css-positioning.html',          label: 'Positioning & z-index' },
        { href: 'css-pseudo-classes.html',       label: 'Pseudo-Classes & Pseudo-Elements' },
        { href: 'flexbox.html',                  label: 'Flexbox' },
        { href: 'css-grid.html',                 label: 'CSS Grid' },
        { href: 'responsive-design.html',        label: 'Responsive Design' },
        { href: 'responsive-images.html',        label: 'Responsive Images' },
        { href: 'css-transitions-animations.html', label: 'Transitions & Animations' },
        { href: 'scss-basics.html',              label: 'SCSS Basics' },
        { href: 'css-architecture.html',         label: 'CSS Architecture' },
      ]
    },
    {
      title: 'Part 3: JavaScript',
      items: [
        { href: 'javascript-basics.html',         label: 'JavaScript Basics' },
        { href: 'javascript-objects-arrays.html', label: 'Objects & Arrays' },
        { href: 'array-methods.html',             label: 'Array Methods' },
        { href: 'dom-manipulation.html',          label: 'DOM Manipulation' },
        { href: 'web-storage.html',               label: 'Web Storage API' },
        { href: 'event-handling.html',            label: 'Event Handling' },
        { href: 'async-javascript.html',          label: 'Async JavaScript' },
        { href: 'fetch-api.html',                 label: 'Fetch & Working with APIs' },
        { href: 'advanced-javascript.html',       label: 'Advanced JavaScript' },
        { href: 'modern-javascript.html',         label: 'Modern JS (ES6+)' },
        { href: 'javascript-classes.html',        label: 'JavaScript Classes' },
        { href: 'canvas-basics.html',             label: 'Canvas & Animation' },
        { href: 'debugging-algorithms.html',      label: 'Debugging & Algorithmic Thinking' },
      ]
    },
    {
      title: 'Part 4: Tooling & TypeScript',
      items: [
        { href: 'terminal-npm-vite.html',           label: 'Terminal, npm & Vite Tooling' },
        { href: 'typescript-basics.html',           label: 'TypeScript Fundamentals' },
        { href: 'typescript-interfaces-unions.html', label: 'Interfaces, Unions & Type Narrowing' },
        { href: 'typescript-generics-async.html',   label: 'Generics, Utility Types & APIs' },
        { href: 'typescript-dom-migration.html',    label: 'TypeScript with the DOM & Setup' },
      ]
    },
    {
      title: 'Part 5: React',
      items: [
        { href: 'react-introduction.html',      label: 'React Introduction' },
        { href: 'react-components.html',        label: 'Components & JSX' },
        { href: 'react-props-state.html',       label: 'Props & State' },
        { href: 'react-events.html',            label: 'Event Handling' },
        { href: 'react-lists.html',             label: 'Lists & Keys' },
        { href: 'react-forms.html',             label: 'Forms in React' },
        { href: 'react-hooks.html',             label: 'React Hooks' },
        { href: 'react-context.html',           label: 'Context API' },
        { href: 'react-hooks-usecontext.html',  label: 'Context: Best Practices' },
        { heading: 'React Ecosystem' },
        { href: 'react-typescript.html',          label: 'React with TypeScript' },
        { href: 'react-router.html',              label: 'Routing & Multi-Page Apps' },
        { href: 'react-data-fetching.html',       label: 'Server State & Data Fetching' },
        { href: 'react-supabase-auth.html',       label: 'Full-Stack React: Auth & Database' },
        { href: 'nextjs-rendering-overview.html', label: 'Rendering & Next.js Overview' },
        { heading: 'Styling React' },
        { href: 'react-styling.html',           label: 'Styling Approaches' },
        { href: 'tailwind-css.html',            label: 'Tailwind CSS' },
      ]
    },
    {
      title: 'Part 6: Design Thinking',
      items: [
        { href: 'design-thinking-intro.html', label: 'Introduction to Design Thinking' },
        { href: 'user-research.html',         label: 'User Research & Personas' },
        { href: 'wireframing.html',           label: 'Wireframing & Prototyping' },
      ]
    },
    {
      title: 'Part 7: Professional Skills',
      items: [
        { href: 'performance-optimization.html', label: 'Performance Optimization' },
        { href: 'accessibility.html',            label: 'Web Accessibility' },
        { href: 'git-workflow.html',             label: 'Git & GitHub' },
        { href: 'team-collaboration.html',       label: 'Team Collaboration' },
        { href: 'deployment.html',               label: 'Deployment' },
      ]
    },
    {
      title: 'Projects',
      items: [
        { href: '../projects/landing-page/index.html',      label: 'Landing Page',     newTab: true },
        { href: '../projects/dark-mode/index.html',         label: 'Dark Mode Toggle', newTab: true },
        { href: '../projects/burger-menu/index.html',       label: 'Burger Menu',      newTab: true },
        { href: '../projects/snake-game/index.html',        label: 'Snake Game',       newTab: true },
        { href: '../projects/memory-game/index.html',       label: 'Memory Game',      newTab: true },
        { href: '../projects/quiz-app/index.html',          label: 'Quiz App',         newTab: true },
        { href: '../projects/react-tic-tac-toe/index.html', label: 'Tic Tac Toe',      newTab: true },
      ]
    },
    {
      title: 'Quick Links',
      items: [
        { href: '../index.html', label: '← Back to Home' },
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // RENDERER
  // ---------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function buildSidebarHTML(currentPageTitle) {
    const safeTitle = escapeHtml(currentPageTitle || 'Documentation');

    const headerHTML =
      '<div class="sidebar-header">' +
        '<h1>Frontend Course</h1>' +
        '<p>' + safeTitle + '</p>' +
        '<button type="button" class="search-trigger" data-search-open aria-label="Search course">' +
          '<fa-icon name="search"></fa-icon>' +
          '<span class="search-trigger-label">Search…</span>' +
          '<kbd data-search-kbd>Ctrl K</kbd>' +
        '</button>' +
      '</div>';

    const sectionsHTML = NAV_CONFIG.map(function (section) {
      const itemsHTML = section.items.map(function (item) {
        // { heading: '...' } groups the lessons that follow inside a Part
        if (item.heading) {
          return '<li class="nav-subheading" role="presentation">' + escapeHtml(item.heading) + '</li>';
        }
        const href = escapeHtml(item.href);
        const label = escapeHtml(item.label);
        const target = item.newTab ? ' target="_blank" rel="noopener"' : '';
        return '<li><a href="' + href + '"' + target + '>' + label + '</a></li>';
      }).join('');

      return (
        '<div class="nav-section">' +
          '<div class="nav-section-title">' + escapeHtml(section.title) + '</div>' +
          '<ul class="nav-list">' + itemsHTML + '</ul>' +
        '</div>'
      );
    }).join('');

    return headerHTML + sectionsHTML;
  }

  function renderSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    // Read page title from data-attribute (falls back to document.title)
    const pageTitle = sidebar.dataset.currentTitle || document.title;
    sidebar.innerHTML = buildSidebarHTML(pageTitle);

    // Give the landmark a name so screen readers can tell it apart from
    // other <nav> elements on the page
    if (!sidebar.hasAttribute('aria-label')) {
      sidebar.setAttribute('aria-label', 'Course navigation');
    }

    // Mark the current page for assistive technology (and for styling)
    const currentFile = window.location.pathname.split('/').pop();
    let currentLink = null;
    sidebar.querySelectorAll('a').forEach(function (link) {
      if (link.getAttribute('href') === currentFile) {
        link.setAttribute('aria-current', 'page');
        currentLink = link;
      }
    });

    restoreSidebarScroll(sidebar, currentLink);
  }

  // ---------------------------------------------------------------------------
  // SCROLL MEMORY
  // Every lesson is a separate page, so the sidebar is rebuilt on each
  // navigation and would start at the top again. We remember its scroll
  // position for the browser tab (sessionStorage) and put it back.
  // ---------------------------------------------------------------------------
  const SCROLL_KEY = 'frontend-academy:sidebar-scroll';

  function saveSidebarScroll(sidebar) {
    try {
      sessionStorage.setItem(SCROLL_KEY, String(sidebar.scrollTop));
    } catch (e) { /* storage disabled: nothing to remember */ }
  }

  function restoreSidebarScroll(sidebar, currentLink) {
    let saved = null;
    try {
      saved = sessionStorage.getItem(SCROLL_KEY);
    } catch (e) { /* storage disabled */ }

    if (saved !== null) {
      sidebar.scrollTop = Number(saved) || 0;
    }

    // Arrived some other way (prev/next button, bookmark, first visit) and the
    // current lesson is out of view: center it. offsetTop is measured from the
    // sidebar itself, because the sidebar is position: fixed.
    if (currentLink) {
      const top = currentLink.offsetTop;
      const bottom = top + currentLink.offsetHeight;
      const visible = top >= sidebar.scrollTop &&
                      bottom <= sidebar.scrollTop + sidebar.clientHeight;
      if (!visible) {
        sidebar.scrollTop = top - (sidebar.clientHeight - currentLink.offsetHeight) / 2;
      }
    }

    // Remember the position right before leaving the page
    // (pagehide also fires when the page goes into the back/forward cache)
    sidebar.addEventListener('click', function (event) {
      if (event.target.closest('a')) saveSidebarScroll(sidebar);
    });
    window.addEventListener('pagehide', function () {
      saveSidebarScroll(sidebar);
    });
  }

  // Run as soon as the sidebar element exists — ideally before script.js so
  // the active-link highlighter in script.js sees the rendered links.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderSidebar);
  } else {
    renderSidebar();
  }

  // Expose for debugging / future extension
  window.FrontendAcademyNav = { config: NAV_CONFIG, render: renderSidebar };
})();
