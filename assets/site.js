const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key in node) node[key] = value; else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
};
const projectUrl = (p) => `project.html?id=${p.id}`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function media(file, alt, poster) {
  if (file.endsWith('.mp4')) {
    const video = el('video', { muted: true, loop: true, playsInline: true, controls: true, preload: 'metadata', src: `assets/video/${file}` });
    video.setAttribute('aria-label', alt);
    if (poster) video.poster = `assets/img/${poster}`;
    if (!calm) new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()), { threshold: 0.4 }).observe(video);
    return video;
  }
  return el('img', { src: `assets/img/${file}`, alt, loading: 'lazy' });
}
const factList = (p) => el('dl', { className: 'facts' }, ...p.facts.map(([value, label]) => el('div', {}, el('dt', {}, value), el('dd', {}, label))));
const tagList = (p) => el('ul', { className: 'tags' }, ...p.tags.map((t) => el('li', {}, t)));

function renderFeatured(root) {
  PROJECTS.filter((p) => p.featured).forEach((p) => {
    root.append(el('article', { className: 'feature' },
      el('div', { className: 'feature-media' }, media(p.video || p.cover, p.alt, p.cover)),
      el('div', { className: 'feature-text' },
        el('h3', {}, el('a', { href: projectUrl(p) }, p.title)),
        el('p', {}, p.summary), factList(p),
        el('p', { className: 'context' }, p.context))));
  });
}

function renderAll(root, filters, count) {
  const names = ['All', ...new Set(PROJECTS.map((p) => p.category))];
  const show = (name) => {
    const list = PROJECTS.filter((p) => name === 'All' || p.category === name);
    root.replaceChildren(...list.map((p) => el('article', { className: 'card' },
      el('div', { className: 'card-media' }, media(p.cover, p.alt)),
      el('h2', {}, el('a', { href: projectUrl(p) }, p.title)),
      el('p', {}, p.summary), el('p', { className: 'context' }, p.category))));
    count.textContent = `${list.length} ${list.length === 1 ? 'project' : 'projects'}`;
    filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === name));
  };
  names.forEach((name) => filters.append(el('button', { type: 'button', onclick: () => show(name) }, name)));
  show('All');
}

function renderProject(root) {
  const index = PROJECTS.findIndex((p) => p.id === new URLSearchParams(location.search).get('id'));
  if (index < 0) {
    root.append(el('h1', {}, 'Project not found'), el('p', {}, el('a', { href: 'projects.html' }, 'See all projects')));
    return;
  }
  const p = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  document.title = `${p.title} | Fikri Fauzi`;
  document.querySelector('meta[name=description]').content = p.summary;
  root.append(
    el('header', { className: 'project-head' }, el('h1', {}, p.title), el('p', { className: 'lead' }, p.summary), el('p', { className: 'context' }, p.context)),
    el('div', { className: 'project-cover' }, media(p.video || p.cover, p.alt, p.cover)), factList(p),
    el('div', { className: 'project-body' },
      el('div', {}, ...p.body.map((t) => el('p', {}, t)),
        ...(p.links.length ? [el('p', { className: 'actions' }, ...p.links.map(([t, href], i) => el('a', { href, className: i ? 'button quiet' : 'button' }, t)))] : [])),
      el('div', {}, el('h2', {}, 'What it includes'), el('ul', {}, ...p.points.map((t) => el('li', {}, t))), tagList(p))));
  if (p.gallery.length) {
    root.append(el('div', { className: 'gallery' }, ...p.gallery.map(([file, caption]) =>
      el('figure', {}, media(file, caption), el('figcaption', {}, caption)))));
  }
  root.append(el('nav', { className: 'next', 'aria-label': 'More projects' }, el('a', { href: projectUrl(next) }, `Next: ${next.title}`), el('a', { href: 'projects.html' }, 'All projects')));
}

function renderContact(root) {
  [['cv', 'Download CV'], ['email', 'Email me'], ['linkedin', 'LinkedIn'], ['github', 'GitHub']]
    .filter(([key]) => PROFILE[key])
    .forEach(([key, label], i) => root.append(el('a', { className: i ? 'button quiet' : 'button', href: key === 'email' ? `mailto:${PROFILE.email}` : PROFILE[key] }, label)));
}

const byId = (id) => document.getElementById(id);
if (byId('featured')) renderFeatured(byId('featured'));
if (byId('all-projects')) renderAll(byId('all-projects'), byId('filters'), byId('count'));
if (byId('project')) renderProject(byId('project'));
document.querySelectorAll('[data-contact]').forEach(renderContact);
document.querySelectorAll('[data-total]').forEach((n) => { n.textContent = PROJECTS.length; });

byId('theme').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme
    ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = dark ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch {}
});
