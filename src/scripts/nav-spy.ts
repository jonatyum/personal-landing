const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy-link]')];
const menuLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy-menu]')];
const list = document.querySelector<HTMLElement>('[data-spy-list]');
const label = document.querySelector<HTMLElement>('[data-spy-current]');
const toTop = document.querySelector<HTMLElement>('[data-to-top]');
const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];

if (sections.length > 0 && 'IntersectionObserver' in window) {
  const order = sections.map((section) => section.dataset.section!);
  const visible = new Set<string>();
  let current: string | undefined;

  const mark = (link: HTMLAnchorElement, active: boolean) => {
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  };

  const movePill = () => {
    const active = links.find((link) => link.dataset.spyLink === current);
    if (!list) return;
    list.toggleAttribute('data-active', !!active);
    if (!active) return;
    list.style.setProperty('--pill-x', `${active.offsetLeft}px`);
    list.style.setProperty('--pill-width', `${active.offsetWidth}px`);
  };

  const sync = () => {
    current = order.find((id) => visible.has(id));
    for (const link of links) mark(link, link.dataset.spyLink === current);
    for (const link of menuLinks) mark(link, link.dataset.spyMenu === current);
    if (label) label.textContent = links.find((link) => link.dataset.spyLink === current)?.textContent?.trim() ?? '';
    toTop?.toggleAttribute('data-visible', current !== undefined);
    movePill();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).dataset.section!;
        if (entry.isIntersecting) visible.add(id);
        else visible.delete(id);
      }
      sync();
    },
    { rootMargin: '-30% 0px -55% 0px' },
  );

  for (const section of sections) observer.observe(section);
  window.addEventListener('resize', movePill);
  document.fonts?.ready.then(movePill);
}
