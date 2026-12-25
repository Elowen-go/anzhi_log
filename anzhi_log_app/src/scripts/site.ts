const siteHeader = document.querySelector<HTMLElement>('[data-site-header]');
if (siteHeader) {
  let compact = false;
  let scrollFrame = 0;

  function updateHeader() {
    scrollFrame = 0;
    // Different enter/exit thresholds keep the header steady near the boundary.
    const next = window.scrollY > (compact ? 32 : 96);
    if (next === compact) return;
    compact = next;
    siteHeader?.toggleAttribute('data-compact', compact);
  }

  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
  }, { passive: true });
  window.addEventListener('pageshow', updateHeader);
  updateHeader();
}

document.querySelectorAll<HTMLElement>('[data-nav-hover]').forEach(nav => {
  const highlight = nav.querySelector<HTMLElement>('.nav-highlight');
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('.nav-link')];
  if (!highlight) return;

  const current = links.find(link => link.getAttribute('aria-current') === 'page');
  const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
  let hovered: HTMLAnchorElement | undefined;

  function updateHighlight() {
    if (!highlight || !nav.offsetWidth) return;
    const focused = links.find(link => link.matches(':focus-visible'));
    const target = focused ?? hovered ?? current;
    links.forEach(link => link.toggleAttribute('data-highlighted', link === target));
    nav.toggleAttribute('data-highlight-visible', Boolean(target));
    if (!target) return;

    // Measure within the nav so the highlight stays aligned as the header shrinks.
    highlight.style.width = `${target.offsetWidth}px`;
    highlight.style.height = `${target.offsetHeight}px`;
    highlight.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
    nav.setAttribute('data-nav-ready', '');
  }

  links.forEach(link => link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch' || !hoverMedia.matches) return;
    hovered = link;
    updateHighlight();
  }));
  const resetHover = () => { hovered = undefined; updateHighlight(); };
  nav.addEventListener('pointerleave', resetHover);
  nav.addEventListener('pointercancel', resetHover);
  nav.addEventListener('focusin', updateHighlight);
  nav.addEventListener('focusout', () => requestAnimationFrame(updateHighlight));
  hoverMedia.addEventListener('change', resetHover);

  const resizeObserver = new ResizeObserver(updateHighlight);
  resizeObserver.observe(nav);
  links.forEach(link => resizeObserver.observe(link));
  updateHighlight();
  // Place the first highlight before enabling travel animations.
  requestAnimationFrame(() => requestAnimationFrame(() => nav.setAttribute('data-nav-animated', '')));
});

const searchDialog = document.querySelector<HTMLDialogElement>('#search-dialog');
const menuDialog = document.querySelector<HTMLDialogElement>('#mobile-menu');
const searchInput = document.querySelector<HTMLInputElement>('#search-input');
let lastTrigger: HTMLElement | null = null;

function openDialog(dialog: HTMLDialogElement | null, trigger?: HTMLElement) {
  if (!dialog || dialog.open) return;
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(open => open.close());
  lastTrigger = trigger ?? document.activeElement as HTMLElement;
  dialog.showModal();
  document.documentElement.classList.add('dialog-open');
  if (dialog === menuDialog) document.querySelector('[data-open-menu]')?.setAttribute('aria-expanded', 'true');
  if (dialog === searchDialog) searchInput?.focus();
}

document.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => {
  dialog.querySelectorAll<HTMLButtonElement>('[data-close-dialog]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('dialog-open');
    if (dialog === menuDialog) document.querySelector('[data-open-menu]')?.setAttribute('aria-expanded', 'false');
    lastTrigger?.focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

document.querySelectorAll<HTMLElement>('[data-open-search]').forEach(button => button.addEventListener('click', () => openDialog(searchDialog, button)));
document.querySelector<HTMLElement>('[data-open-menu]')?.addEventListener('click', event => openDialog(menuDialog, event.currentTarget as HTMLElement));
document.querySelector<HTMLElement>('[data-open-photo]')?.addEventListener('click', event => openDialog(document.querySelector('#photo-lightbox'), event.currentTarget as HTMLElement));
document.addEventListener('keydown', event => {
  const target = event.target as HTMLElement;
  if (event.key === 'Escape') {
    const open = document.querySelector<HTMLDialogElement>('dialog[open]');
    if (open) { event.preventDefault(); open.close(); return; }
  }
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !target.closest('input, textarea, [contenteditable="true"]') && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    openDialog(searchDialog);
  }
});

const normalize = (value: string) => value.normalize('NFKC').trim().toLocaleLowerCase();
function searchArticles() {
  const query = normalize(searchInput?.value ?? '');
  let count = 0;
  document.querySelectorAll<HTMLElement>('[data-search-item]').forEach(item => {
    const match = normalize(item.dataset.searchText ?? '').includes(query);
    item.hidden = !match;
    if (match) count++;
  });
  const countLabel = document.querySelector('[data-search-count]');
  if (countLabel) countLabel.textContent = query ? `找到 ${count} 篇相关文章` : `共 ${count} 篇文章`;
  const empty = document.querySelector<HTMLElement>('[data-search-empty]');
  if (empty) empty.hidden = count > 0;
}
searchInput?.addEventListener('input', searchArticles);
document.querySelector('[data-clear-search]')?.addEventListener('click', () => {
  if (searchInput) { searchInput.value = ''; searchArticles(); searchInput.focus(); }
});

const themeToggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
function updateThemeLabel() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle?.setAttribute('aria-label', `切换到${dark ? '浅' : '深'}色模式`);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1b1d1b' : '#fbfaf7');
}
themeToggle?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('anzhi-theme', next); } catch { /* 无存储权限时仍然支持当前页面切换。 */ }
  updateThemeLabel();
});
updateThemeLabel();

const articleTimeline = document.querySelector<HTMLElement>('[data-article-timeline]');
let timelineReveal: IntersectionObserver | null = null;
let refreshArticleTimeline: (() => void) | undefined;
if (articleTimeline && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  timelineReveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      timelineReveal?.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
  articleTimeline.dataset.revealReady = '';
  articleTimeline.querySelectorAll<HTMLElement>('.timeline-entry').forEach(entry => timelineReveal?.observe(entry));

  const progress = articleTimeline.querySelector<HTMLElement>('.article-timeline-progress');
  const entries = [...articleTimeline.querySelectorAll<HTMLElement>('.timeline-entry')];
  let timelineFrame = 0;
  const updateTimeline = () => {
    timelineFrame = 0;
    const bounds = articleTimeline.getBoundingClientRect();
    const railBounds = articleTimeline.querySelector('.article-timeline-rail')?.getBoundingClientRect();
    const start = railBounds?.top ?? bounds.top;
    const end = Math.max(start + 1, railBounds?.bottom ?? bounds.bottom);
    const readingLine = window.innerHeight * 0.7;
    const ratio = Math.max(0, Math.min(1, (readingLine - start) / (end - start)));
    progress?.style.setProperty('--timeline-progress', String(ratio));

    let active: HTMLElement | undefined;
    const isCompact = document.documentElement.dataset.articleDensity === 'compact';
    for (const entry of entries) {
      if (entry.hidden) continue;
      const entryBounds = entry.getBoundingClientRect();
      const nodeOffset = isCompact ? entryBounds.height / 2 : 38;
      if (entryBounds.top + nodeOffset <= readingLine) active = entry;
    }
    entries.forEach(entry => entry.toggleAttribute('data-timeline-active', entry === active));
  };
  const scheduleTimelineUpdate = () => {
    if (!timelineFrame) timelineFrame = requestAnimationFrame(updateTimeline);
  };
  refreshArticleTimeline = scheduleTimelineUpdate;
  window.addEventListener('scroll', scheduleTimelineUpdate, { passive: true });
  window.addEventListener('resize', scheduleTimelineUpdate);
  new ResizeObserver(scheduleTimelineUpdate).observe(articleTimeline);
  updateTimeline();
}

const articleDensityControls = document.querySelector<HTMLElement>('[data-article-density-controls]');
if (articleTimeline && articleDensityControls) {
  const buttons = [...articleDensityControls.querySelectorAll<HTMLButtonElement>('[data-article-density]')];
  function applyArticleDensity(value: string) {
    const density = value === 'compact' ? 'compact' : 'comfortable';
    document.documentElement.dataset.articleDensity = density;
    articleDensityControls?.setAttribute('data-density', density);
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.articleDensity === density)));
    refreshArticleTimeline?.();
  }
  applyArticleDensity(document.documentElement.dataset.articleDensity ?? 'comfortable');
  buttons.forEach(button => button.addEventListener('click', () => {
    const density = button.dataset.articleDensity ?? 'comfortable';
    applyArticleDensity(density);
    try { localStorage.setItem('anzhi-article-density', density); } catch { /* 存储不可用时仍可切换本页的显示密度。 */ }
  }));
  articleDensityControls.hidden = false;
}

document.querySelectorAll<HTMLElement>('[data-filter-root]').forEach(root => {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  function applyFilter(category: string) {
    const selected = buttons.some(button => button.dataset.filter === category) ? category : 'all';
    let count = 0;
    root.querySelectorAll<HTMLElement>('[data-filter-item]').forEach(item => {
      const show = selected === 'all' || item.dataset.category === selected;
      item.hidden = !show;
      if (item.classList.contains('timeline-entry')) {
        if (show) timelineReveal?.observe(item);
        else {
          timelineReveal?.unobserve(item);
          item.classList.remove('is-visible');
          item.removeAttribute('data-timeline-active');
        }
      }
      if (show) count++;
    });
    root.querySelectorAll<HTMLElement>('.timeline-year-group').forEach(group => {
      const entries = [...group.querySelectorAll<HTMLElement>('.timeline-entry')];
      const visibleCount = entries.filter(entry => !entry.hidden).length;
      group.hidden = visibleCount === 0;
      const countLabel = group.querySelector<HTMLElement>('.timeline-year-count');
      if (countLabel) countLabel.textContent = `${String(visibleCount).padStart(2, '0')} 篇`;
    });
    refreshArticleTimeline?.();
    buttons.forEach(button => {
      const active = button.dataset.filter === selected;
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const label = root.querySelector('[data-filter-count]');
    if (label) label.textContent = `共 ${count} ${root.querySelector('.photo-card') ? '张' : '篇'}`;
    const empty = root.querySelector<HTMLElement>('[data-filter-empty]');
    if (empty) empty.hidden = count > 0;
  }
  function navigateFilter(category: string) {
    const url = new URL(window.location.href);
    if (category === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', category);
    history.pushState(null, '', url);
    applyFilter(category);
  }
  buttons.forEach(button => button.addEventListener('click', () => navigateFilter(button.dataset.filter ?? 'all')));
  root.querySelector('[data-clear-filters]')?.addEventListener('click', () => navigateFilter('all'));
  window.addEventListener('popstate', () => applyFilter(new URLSearchParams(location.search).get('category') ?? 'all'));
  applyFilter(new URLSearchParams(location.search).get('category') ?? 'all');
});

document.querySelectorAll<HTMLButtonElement>('[data-copy-code]').forEach(button => {
  button.addEventListener('click', async () => {
    const code = button.closest('.code-block')?.querySelector('pre')?.textContent;
    const label = button.querySelector('span');
    if (!code || !label) return;
    try {
      await navigator.clipboard.writeText(code);
      label.textContent = '已复制';
    } catch { label.textContent = '请选中代码复制'; }
    button.setAttribute('aria-live', 'polite');
    setTimeout(() => { label.textContent = '复制代码'; }, 2200);
  });
});

const outlineLinks = [...document.querySelectorAll<HTMLAnchorElement>('.article-toc a[href^="#"]')];
const readingSections = outlineLinks.flatMap(link => {
  const section = document.getElementById(link.hash.slice(1));
  return section ? [{ link, section }] : [];
});
if (readingSections.length) {
  let outlineFrame = 0;
  const updateOutline = () => {
    outlineFrame = 0;
    let active = readingSections[0];
    for (const entry of readingSections) {
      if (entry.section.getBoundingClientRect().top <= 140) active = entry;
    }
    for (const entry of readingSections) {
      if (entry === active) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    }
  };
  window.addEventListener('scroll', () => {
    if (!outlineFrame) outlineFrame = requestAnimationFrame(updateOutline);
  }, { passive: true });
  window.addEventListener('resize', updateOutline);
  updateOutline();
}
