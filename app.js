'use strict';

/* ============ config ============ */
const CFG = {
  base: 'https://api.themoviedb.org/3',
  img: 'https://image.tmdb.org/t/p',
  dl: 'https://dl.vidsrc.party',
  keys: [
    '60cb28c53754cfe4bb17da6007717e91',
    '4e44d9029b1270a757cddc766a1bcb63',
    '3fd2be6f0c70a2a598f084ddfb75487c'
  ],
  qualities: [
    { q: '340p', api: '360p', size: '~360 MB', note: 'Data saver' },
    { q: '460p', api: '480p', size: '~700 MB', note: 'Balanced' },
    { q: '1080p', api: '1080p', size: '~2.1 GB', note: 'Full HD', hd: true }
  ],
  ttl: 1000 * 60 * 60 * 6
};

const PH = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect width="200" height="300" fill="#111a15"/><g fill="#1f3324"><ellipse cx="100" cy="150" rx="52" ry="44"/><ellipse cx="100" cy="112" rx="30" ry="26"/></g><text x="100" y="250" font-family="sans-serif" font-size="16" fill="#3f6b34" text-anchor="middle">CineJoy</text></svg>'
);

const SEED = [
  { id: 1003596, media_type: 'movie', title: 'Avengers: Doomsday', poster_path: '/jzPwsojjFStf5lR5Nm07w2hH56G.jpg', backdrop_path: '/tXNt66khUBZcusc22INKCeGRr4l.jpg', release_date: '2026-12-15', vote_average: 7.9 },
  { id: 1170608, media_type: 'movie', title: 'Dune: Part Three', poster_path: '/4JUv2TCQ8nOE5joqLvmBc4KTv9.jpg', backdrop_path: '/Ab0xvjvnZIbqKUItfX08jf1qH17.jpg', release_date: '2026-12-15', vote_average: 5.2 },
  { id: 969681, media_type: 'movie', title: 'Spider-Man: Brand New Day', poster_path: '/bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg', backdrop_path: '/subj7knTn4DeS6KS7qI66EQKe9i.jpg', release_date: '2026-07-29', vote_average: 8.4 },
  { id: 1368337, media_type: 'movie', title: 'The Odyssey', poster_path: '/5rhTDKUhPYvpdQIijFIs5VoWsON.jpg', backdrop_path: '/CB00q3rBf09v8OC0FVNPlBtwmN.jpg', release_date: '2026-07-15', vote_average: 8.0 },
  { id: 1423191, media_type: 'movie', title: 'Resident Evil', poster_path: '/gAgWJhUSQWCgtKR8170nMkYlBda.jpg', backdrop_path: '/3icyRAqgakNcQn6aDVz9libFmBA.jpg', release_date: '2026-09-16', vote_average: 7.5 },
  { id: 1400940, media_type: 'movie', title: 'Clayface', poster_path: '/9l1NuFjel2j89hiuiJbsxfblqjy.jpg', backdrop_path: '/egKlexikp6Gty2xgd7TacPnS3oF.jpg', release_date: '2026-10-19', vote_average: 7.7 },
  { id: 27205, media_type: 'movie', title: 'Inception', poster_path: '/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg', backdrop_path: '/s3TBrRGB1iav7gFOCNx3H31MoES.jpg', release_date: '2010-07-16', vote_average: 8.4 },
  { id: 155, media_type: 'movie', title: 'The Dark Knight', poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg', backdrop_path: '/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg', release_date: '2008-07-18', vote_average: 8.5 },
  { id: 157336, media_type: 'movie', title: 'Interstellar', poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', backdrop_path: '/xJHokMbljvjADYdit5fK5VQsXEG.jpg', release_date: '2014-11-05', vote_average: 8.4 },
  { id: 603, media_type: 'movie', title: 'The Matrix', poster_path: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', backdrop_path: '/icmmSD4vTTDKOq2vvdulafOGw93.jpg', release_date: '1999-03-31', vote_average: 8.2 },
  { id: 496243, media_type: 'movie', title: 'Parasite', poster_path: '/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', backdrop_path: '/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg', release_date: '2019-05-30', vote_average: 8.5 },
  { id: 299534, media_type: 'movie', title: 'Avengers: Endgame', poster_path: '/or06FN3Dka5tukK1e9sl16pB3iy.jpg', backdrop_path: '/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg', release_date: '2019-04-24', vote_average: 8.2 }
];

/* ============ helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IMG = (p, size = 'w500') => (p ? `${CFG.img}/${size}${p}` : PH);
const year = d => (d ? String(d).slice(0, 4) : '');
const logo = () => $('#logo');

function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.hidden = true), ms);
}
function blink() {
  const l = logo(); if (!l) return;
  l.classList.add('blink');
  setTimeout(() => l.classList.remove('blink'), 240);
}
setInterval(blink, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) blink(); });

/* ============ cache ============ */
const CK = 'cj:c:';
function cGet(k) { try { return JSON.parse(localStorage.getItem(CK + k) || 'null'); } catch { return null; } }
function cSet(k, v) {
  try {
    localStorage.setItem(CK + k, JSON.stringify(v));
    const keys = Object.keys(localStorage).filter(x => x.startsWith(CK));
    if (keys.length > 90) keys.slice(0, 30).forEach(x => localStorage.removeItem(x));
  } catch { }
}

/* ============ api ============ */
let keyIdx = Number(localStorage.getItem('cj:key') || 0) % CFG.keys.length;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function raw(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 11000);
  try {
    const r = await fetch(url, { signal: ctl.signal, cache: 'no-store' });
    if (r.status === 401 || r.status === 403) { const e = new Error('key'); e.code = 'key'; throw e; }
    if (!r.ok) { const e = new Error('http'); e.code = 'http'; throw e; }
    return await r.json();
  } finally { clearTimeout(timer); }
}

async function api(path, params = {}) {
  const ck = path + '?' + new URLSearchParams(params);
  const cached = cGet(ck);
  if (cached && Date.now() - cached.t < CFG.ttl) return cached.d;

  for (let attempt = 0; attempt < 4; attempt++) {
    const url = `${CFG.base}${path}?${new URLSearchParams({ ...params, api_key: CFG.keys[keyIdx] })}`;
    try {
      const data = await raw(url);
      cSet(ck, { t: Date.now(), d: data });
      return data;
    } catch (err) {
      if (err.code === 'key') {
        keyIdx = (keyIdx + 1) % CFG.keys.length;
        localStorage.setItem('cj:key', keyIdx);
      } else if (attempt < 3) { await sleep(350 * (attempt + 1)); }
    }
  }
  if (cached) return cached.d;
  throw new Error('offline');
}

/* ============ router ============ */
const V = () => $('#view');
const setActive = name => $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === name));
const go = h => { location.hash = h; };

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', () => {
  if (!location.hash) location.replace('#/home');
  render();
  bootSW();
});

function render() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const head = parts[0] || 'home';
  setActive(head === 'genre' ? 'genres' : head);
  window.scrollTo(0, 0);
  const map = {
    home: renderHome, movies: () => renderGrid('movie'), series: () => renderGrid('tv'),
    anime: () => renderGrid('anime'), genres: renderGenres, genre: () => renderGenre(parts[1]),
    downloads: renderDownloads, search: renderSearch, title: () => renderTitle(parts[1], parts[2])
  };
  (map[head] || renderHome)(parts.slice(1));
}

/* ============ card ============ */
function card(item, type) {
  const t = type || item.media_type || 'movie';
  const title = item.title || item.name || 'Untitled';
  const date = item.release_date || item.first_air_date;
  const rate = item.vote_average ? Number(item.vote_average).toFixed(1) : '';
  return `<article class="card" data-key="${t}:${item.id}">
    <a href="#/title/${t}/${item.id}">
      <img class="poster" loading="lazy" src="${IMG(item.poster_path)}" alt="${esc(title)}" onerror="this.src='${PH}'">
      ${rate && rate !== '0.0' ? `<span class="rate"><svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .9-5 4.8 1.2 7-6.2-3.4L5.8 21 7 14.2 2 9.4l7-.9z"/></svg>${rate}</span>` : ''}
    </a>
    <div class="quick">
      <button data-act="play" data-t="${t}" data-id="${item.id}" aria-label="Play"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></button>
      <button data-act="dl" data-t="${t}" data-id="${item.id}" aria-label="Download"><svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 20h14"/></svg></button>
    </div>
    <div class="meta"><div class="t">${esc(title)}</div><div class="y">${year(date)}${t === 'tv' ? ' · Series' : ''}</div></div>
  </article>`;
}

function rail(title, items, type, link) {
  if (!items || !items.length) return '';
  return `<section class="section">
    <div class="section-head"><h2>${esc(title)}</h2>${link ? `<a class="link" href="${link}">See all</a>` : ''}</div>
    <div class="rail">${items.map(i => card(i, type)).join('')}</div>
  </section>`;
}

function skeleton() {
  V().innerHTML = `<div class="sk hero"></div><div class="sk row"><i></i><i></i><i></i><i></i></div><div class="sk row"><i></i><i></i><i></i><i></i></div>`;
}

/* ============ home ============ */
async function renderHome() {
  skeleton();
  let trending = [], top = [], fresh = [], anime = [], series = [];
  try {
    const [a, b, c, d, e] = await Promise.all([
      api('/trending/movie/week'), api('/movie/top_rated'), api('/movie/now_playing'),
      api('/discover/tv', { with_genres: 16, with_original_language: 'ja', sort_by: 'popularity.desc' }),
      api('/trending/tv/week')
    ]);
    trending = a.results || []; top = b.results || []; fresh = c.results || [];
    anime = d.results || []; series = e.results || [];
  } catch { trending = SEED; }
  if (!trending.length) trending = SEED;

  const heroes = trending.filter(x => x.backdrop_path).slice(0, 5);
  const h = heroes[0] || SEED[0];

  V().innerHTML = `
  <section class="hero" id="hero">
    <img class="bg on" data-i="0" src="${IMG(h.backdrop_path, 'w1280')}" alt="" onerror="this.src='${PH}'">
    <div class="inner">
      <span class="tagline"><svg width="12" height="12" viewBox="0 0 24 24" fill="#95ff50"><path d="M12 2l3 6.5 7 .9-5 4.8 1.2 7-6.2-3.4L5.8 21 7 14.2 2 9.4l7-.9z"/></svg> Trending now</span>
      <h1 id="heroTitle">${esc(h.title || h.name || '')}</h1>
      <div class="facts" id="heroFacts">
        <span>${year(h.release_date || h.first_air_date)}</span><span class="dot"></span>
        <span>${h.vote_average ? Number(h.vote_average).toFixed(1) + ' ★' : 'New'}</span>
      </div>
      <p class="ov" id="heroOv">${esc(h.overview || '')}</p>
      <div class="acts">
        <a class="btn btn-play" id="heroPlay" href="#/title/${h.media_type || 'movie'}/${h.id}"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg> Play</a>
        <a class="btn btn-ghost" id="heroInfo" href="#/title/${h.media_type || 'movie'}/${h.id}">More info</a>
      </div>
    </div>
    <div class="dots" id="heroDots">${heroes.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
  </section>

  <div id="myDl"></div>
  ${rail('Trending this week', trending.slice(0, 14), null, '#/movies')}
  ${rail('Top rated of all time', top.slice(0, 14), 'movie', '#/movies')}
  ${rail('New in cinemas', fresh.slice(0, 14), 'movie', '#/movies')}
  ${rail('Anime spotlight', anime.slice(0, 14), 'tv', '#/anime')}
  ${rail('Series everyone binges', series.slice(0, 14), 'tv', '#/series')}
  <p class="foot">This app uses third party sources.<span class="hot">The one rule: Tedy's always hot</span></p>`;

  renderMyDownloads();

  let i = 0;
  const swap = () => {
    if (!heroes.length) return;
    i = (i + 1) % heroes.length;
    const x = heroes[i];
    const imgs = $$('#hero .bg');
    const cur = imgs.find(im => im.classList.contains('on'));
    const next = imgs.find(im => im !== cur) || cur;
    next.src = IMG(x.backdrop_path, 'w1280');
    next.classList.remove('on'); void next.offsetWidth;
    next.classList.add('on');
    cur.classList.remove('on');
    $('#heroTitle').textContent = x.title || x.name || '';
    $('#heroFacts').innerHTML = `<span>${year(x.release_date || x.first_air_date)}</span><span class="dot"></span><span>${x.vote_average ? Number(x.vote_average).toFixed(1) + ' ★' : 'New'}</span>`;
    $('#heroOv').textContent = x.overview || '';
    const link = `#/title/${x.media_type || 'movie'}/${x.id}`;
    $('#heroPlay').href = link; $('#heroInfo').href = link;
    $$('#heroDots i').forEach((d, n) => d.classList.toggle('on', n === i));
    blink();
  };
  clearInterval(renderHome._t);
  renderHome._t = setInterval(swap, 6000);
}

async function renderMyDownloads() {
  const box = $('#myDl'); if (!box) return;
  const items = (await dlAll()).sort((a, b) => b.savedAt - a.savedAt).slice(0, 12);
  if (!items.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<section class="section">
    <div class="section-head"><h2>My downloads</h2><a class="link" href="#/downloads">See all</a></div>
    <div class="rail">${items.map(i => dlCard(i)).join('')}</div>
  </section>`;
  bindDlCards(box);
}

/* ============ grid ============ */
const ANIME_FILTERS = [
  { k: 'popular', label: 'Popular', params: { sort_by: 'popularity.desc' } },
  { k: 'airing', label: 'New', params: { sort_by: 'first_air_date.desc' } },
  { k: 'top', label: 'Top rated', params: { sort_by: 'vote_average.desc', 'vote_count.gte': 300 } },
  { k: 'movies', label: 'Anime films', params: { sort_by: 'popularity.desc' }, kind: 'movie' }
];
let animeFilter = 'popular';

async function renderGrid(kind) {
  const isAnime = kind === 'anime';
  const t = kind === 'tv' || isAnime ? 'tv' : 'movie';
  const title = isAnime ? 'Anime' : kind === 'tv' ? 'Series' : 'Movies';

  V().innerHTML = `<div class="page-head"><h1>${title}</h1><p>${isAnime ? 'Japanese animation, subbed and dubbed' : 'Browse the full catalogue'}</p></div>
    ${isAnime ? `<div class="chips">${ANIME_FILTERS.map(f => `<button class="chip ${f.k === animeFilter ? 'on' : ''}" data-af="${f.k}">${f.label}</button>`).join('')}</div>` : ''}
    <div class="grid" id="grid"></div><div id="sentinel" style="height:60px"></div>`;

  const grid = $('#grid');
  let page = 1, busy = false, done = false;

  async function load() {
    if (busy || done) return;
    busy = true;
    grid.insertAdjacentHTML('beforeend', `<div class="sk" style="height:190px"></div>`.repeat(3));
    const sk = $$('.sk', grid);
    try {
      let data;
      if (isAnime) {
        const f = ANIME_FILTERS.find(x => x.k === animeFilter) || ANIME_FILTERS[0];
        data = await api(`/discover/${f.kind || t}`, {
          with_genres: '16', with_original_language: 'ja', page, ...f.params
        });
      } else {
        data = await api(`/discover/${t}`, { page, sort_by: 'popularity.desc', 'vote_count.gte': 20 });
      }
      const results = (data.results || []).filter(x => x.poster_path);
      sk.forEach(s => s.remove());
      grid.insertAdjacentHTML('beforeend', results.map(x => card(x, t)).join(''));
      if (!results.length || page >= Math.min(data.total_pages || 1, 25)) done = true;
      page++;
    } catch {
      sk.forEach(s => s.remove());
      grid.insertAdjacentHTML('beforeend', SEED.map(x => card(x, 'movie')).join(''));
      done = true;
    }
    busy = false;
  }

  if (isAnime) $$('[data-af]').forEach(b => b.onclick = () => { animeFilter = b.dataset.af; renderGrid('anime'); });
  await load();
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) load(); }, { rootMargin: '600px' });
  const s = $('#sentinel'); if (s) io.observe(s);
}

/* ============ genres ============ */
async function renderGenres() {
  V().innerHTML = `<div class="page-head"><h1>Genres</h1><p>Jump straight into a mood</p></div><div class="genre-grid" id="gg"></div>`;
  const box = $('#gg');
  let list = [];
  try {
    const [m, t] = await Promise.all([api('/genre/movie/list'), api('/genre/tv/list')]);
    const seen = new Set();
    list = [...(m.genres || []), ...(t.genres || [])].filter(g => !seen.has(g.id) && seen.add(g.id));
  } catch { }
  if (!list.length) {
    list = [
      { id: 28, name: 'Action' }, { id: 12, name: 'Adventure' }, { id: 16, name: 'Animation' },
      { id: 35, name: 'Comedy' }, { id: 80, name: 'Crime' }, { id: 99, name: 'Documentary' },
      { id: 18, name: 'Drama' }, { id: 10751, name: 'Family' }, { id: 14, name: 'Fantasy' },
      { id: 27, name: 'Horror' }, { id: 9648, name: 'Mystery' }, { id: 10749, name: 'Romance' },
      { id: 878, name: 'Sci-Fi' }, { id: 53, name: 'Thriller' }, { id: 10752, name: 'War' }
    ];
  }
  box.innerHTML = list.map(g => `<a href="#/genre/${g.id}">${esc(g.name)}</a>`).join('');
}

async function renderGenre(gid) {
  V().innerHTML = `<div class="page-head"><h1>Genre</h1><p>Popular picks</p></div><div class="grid" id="grid"></div>`;
  const grid = $('#grid');
  try {
    const [m, t] = await Promise.all([
      api('/discover/movie', { with_genres: gid, sort_by: 'popularity.desc' }),
      api('/discover/tv', { with_genres: gid, sort_by: 'popularity.desc' })
    ]);
    const all = [...(m.results || []), ...(t.results || [])].filter(x => x.poster_path).sort((a, b) => b.popularity - a.popularity);
    if (!all.length) throw 0;
    grid.innerHTML = all.map(x => card(x, x.title ? 'movie' : 'tv')).join('');
  } catch {
    grid.innerHTML = SEED.map(x => card(x, 'movie')).join('');
  }
}

/* ============ search ============ */
function renderSearch() {
  V().innerHTML = `<div class="page-head"><h1>Search</h1><p>Movies, series and anime</p></div>
    <div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>
    <input id="q" type="search" placeholder="Type a title…" autocomplete="off" enterkeyhint="search"></div>
    <div class="grid" id="grid"></div>`;
  const input = $('#q'), grid = $('#grid');
  input.focus();
  let timer;
  input.oninput = () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { grid.innerHTML = ''; return; }
    timer = setTimeout(async () => {
      grid.innerHTML = `<div class="sk" style="height:190px"></div>`;
      try {
        const d = await api('/search/multi', { query: q, include_adult: 'false' });
        const r = (d.results || []).filter(x => x.poster_path && (x.media_type === 'movie' || x.media_type === 'tv'));
        grid.innerHTML = r.length ? r.map(x => card(x, x.media_type)).join('') :
          `<p class="empty" style="grid-column:1/-1">Nothing found for “${esc(q)}”</p>`;
      } catch {
        grid.innerHTML = `<p class="empty" style="grid-column:1/-1">Search needs a connection — your downloads still work.</p>`;
      }
    }, 360);
  };
}

/* ============ details ============ */
const EMBEDS = [
  (t, id, s, e) => t === 'movie' ? `https://vidlink.pro/movie/${id}?primaryColor=95ff50&autoplay=1` : `https://vidlink.pro/tv/${id}/${s}/${e}?primaryColor=95ff50&autoplay=1`,
  (t, id, s, e) => `https://bingeapi.st/embed/${t}/${id}${t === 'tv' ? `/${s}/${e}` : ''}?color=95ff50&autoplay=1`,
  (t, id, s, e) => t === 'movie' ? `https://vidsrc.xyz/embed/movie/${id}` : `https://vidsrc.xyz/embed/tv/${id}/${s}/${e}`,
  (t, id, s, e) => t === 'movie' ? `https://vidsrc.mov/embed/movie/${id}` : `https://vidsrc.mov/embed/tv/${id}/${s}/${e}`
];

async function renderTitle(type, id) {
  if (!id) return go('#/home');
  blink();
  V().innerHTML = `<div class="sk hero"></div>`;
  let d = null;
  try { d = await api(`/${type}/${id}`); } catch { d = SEED.find(x => String(x.id) === String(id)) || SEED[0]; }
  const title = d.title || d.name || 'Untitled';
  const date = d.release_date || d.first_air_date;
  const runtime = d.runtime ? `${d.runtime} min` : (d.number_of_seasons ? `${d.number_of_seasons} season${d.number_of_seasons > 1 ? 's' : ''}` : '');
  const genres = (d.genres || []).map(g => g.name);
  const rec = await dlHas(`${type}:${id}`);

  let people = [], similar = [];
  try {
    const [cr, rc] = await Promise.all([api(`/${type}/${id}/credits`), api(`/${type}/${id}/similar`)]);
    people = (cr.cast || []).slice(0, 12);
    similar = (rc.results || []).filter(x => x.poster_path).slice(0, 14);
  } catch { }

  let seasons = '';
  if (type === 'tv' && d.seasons) {
    const s = (d.seasons || []).filter(x => x.season_number > 0);
    seasons = `<div class="seasons"><select id="selS">${s.map(x => `<option value="${x.season_number}">Season ${x.season_number}</option>`).join('')}</select>
      <select id="selE">${Array.from({ length: 24 }, (_, i) => `<option value="${i + 1}">Episode ${i + 1}</option>`).join('')}</select></div>`;
  }

  V().innerHTML = `
  <section class="detail-hero">
    <img class="bg" src="${IMG(d.backdrop_path, 'w1280')}" alt="" onerror="this.src='${PH}'">
    <div class="inner">
      <img class="poster" src="${IMG(d.poster_path)}" alt="" onerror="this.src='${PH}'">
      <div><h1>${esc(title)}</h1>
        <div class="facts"><span>${year(date)}</span>${runtime ? `<span>· ${esc(runtime)}</span>` : ''}${d.vote_average ? `<span>· ${Number(d.vote_average).toFixed(1)} ★</span>` : ''}</div>
      </div>
    </div>
  </section>
  <div class="detail-body">
    <div class="actions">
      <button class="btn btn-play" id="btnPlay"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg> Play</button>
      <button class="btn btn-dl ${rec ? 'on' : ''}" id="btnDl"><svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 20h14"/></svg> ${rec ? 'Downloaded' : 'Download'}</button>
    </div>
    ${seasons}
    <p class="ov">${esc(d.overview || 'No synopsis available yet.')}</p>
    ${genres.length ? `<div class="sub">Genres</div><div class="chips" style="padding:0">${genres.map(g => `<span class="chip">${esc(g)}</span>`).join('')}</div>` : ''}
    ${people.length ? `<div class="sub">Cast</div><div class="people">${people.map(p => `<div><img loading="lazy" src="${IMG(p.profile_path, 'w185')}" alt="" onerror="this.src='${PH}'"><span>${esc(p.name)}</span></div>`).join('')}</div>` : ''}
  </div>
  ${rail('You might also like', similar, type)}`;

  $('#btnPlay').onclick = () => openPlayer(type, id, title, d, rec);
  $('#btnDl').onclick = () => askQuality(type, id, title, d, rec);
}

/* ============ player ============ */
let srvIndex = 0, failTimer = null;

function openPlayer(type, id, title, d, rec) {
  blink();
  const p = $('#player');
  const s = $('#selS')?.value || 1, e = $('#selE')?.value || 1;
  p.hidden = false;
  document.body.classList.add('lock');
  p.innerHTML = `
    <div class="pbar">
      <button id="pBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span class="ttl">${esc(title)}${type === 'tv' ? ` · S${s}E${e}` : ''}</span>
      <button id="pDl" aria-label="Download"><svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 20h14"/></svg></button>
      <button id="pFs" aria-label="Fullscreen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 15v5h-5M20 9V4h-5M4 15v5h5"/></svg></button>
    </div>
    <div class="frame" id="frame">
      <div class="load" id="load"><div class="spin"></div><p>Starting your movie…</p></div>
      <div class="unavail" id="unavail" hidden>
        <h3>This movie is not available yet</h3>
        <p>It hasn't reached the servers yet. Try another server or come back a little later.</p>
        <button id="retry">Try again</button>
      </div>
    </div>
    <div class="ctl">
      <div class="sl"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>
        <input id="bri" type="range" min="35" max="100" value="100" aria-label="Brightness"></div>
      <div class="sl"><svg viewBox="0 0 24 24"><path d="M4 9v6h3l5 4V5L7 9z"/><path d="M16 9c1.4 1.6 1.4 4.4 0 6"/></svg>
        <input id="vol" type="range" min="0" max="100" value="100" aria-label="Volume"></div>
      <button id="mute" aria-label="Mute"><svg viewBox="0 0 24 24"><path d="M4 9v6h3l5 4V5L7 9z"/><path d="M17 9l4 6M21 9l-4 6"/></svg></button>
    </div>
    <div class="srv" id="srv">${['Server 1', 'Server 2', 'Server 3', 'Server 4'].map((n, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-s="${i}">${n}</button>`).join('')}<span class="chip" style="pointer-events:none;opacity:.6">${rec ? rec.quality : 'auto'}</span></div>`;

  const frame = $('#frame');

  function load(i) {
    srvIndex = i;
    clearTimeout(failTimer);
    $('#unavail').hidden = true;
    $$('#srv [data-s]').forEach(b => b.classList.toggle('on', Number(b.dataset.s) === i));
    const holder = document.createElement('div');
    holder.style.cssText = 'position:absolute;inset:0';
    const f = document.createElement('iframe');
    f.src = EMBEDS[i](type, id, s, e);
    f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write';
    f.allowFullscreen = true;
    f.referrerPolicy = 'origin';
    f.onload = () => { clearTimeout(failTimer); $('#load')?.classList.add('hide'); };
    holder.appendChild(f);
    $$('#frame iframe').forEach(x => x.parentElement.remove());
    frame.appendChild(holder);
    failTimer = setTimeout(() => {
      if (i + 1 < EMBEDS.length) load(i + 1);
      else notAvailable();
    }, 7000);
  }

  function notAvailable() {
    clearTimeout(failTimer);
    $('#load')?.classList.add('hide');
    $('#unavail').hidden = false;
  }

  load(0);

  $$('#srv [data-s]').forEach(b => b.onclick = () => {
    $('#load')?.classList.remove('hide');
    load(Number(b.dataset.s));
  });

  $('#retry').onclick = () => { $('#load')?.classList.remove('hide'); load(0); };
  $('#pBack').onclick = closePlayer;
  $('#pDl').onclick = () => { closePlayer(); askQuality(type, id, title, d, rec); };
  $('#pFs').onclick = () => {
    const f = $('#frame iframe');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (f?.requestFullscreen) f.requestFullscreen().catch(() => { });
    else if (f?.webkitRequestFullscreen) f.webkitRequestFullscreen();
  };

  $('#bri').oninput = ev => { frame.style.filter = `brightness(${ev.target.value / 100})`; };
  let lastVol = 100;
  const send = (v, mute) => {
    const f = $('#frame iframe'); if (!f) return;
    const msgs = [
      { type: 'command', command: 'volume', value: v },
      { event: 'command', func: 'volume', args: [v] },
      { type: 'binge:command', command: 'setVolume', value: v },
      { type: 'setVolume', value: v },
      { type: 'command', command: 'mute', value: mute }
    ];
    msgs.forEach(m => { try { f.contentWindow.postMessage(m, '*'); } catch { } });
  };
  $('#vol').oninput = ev => {
    lastVol = Number(ev.target.value);
    send(lastVol / 100, lastVol === 0);
    $('#mute').style.opacity = lastVol === 0 ? .5 : 1;
  };
  $('#mute').onclick = () => {
    const inp = $('#vol');
    if (Number(inp.value) > 0) { inp.value = 0; send(0, true); $('#mute').style.opacity = .5; }
    else { inp.value = lastVol || 100; send((lastVol || 100) / 100, false); $('#mute').style.opacity = 1; }
  };

  history.pushState({ player: 1 }, '');
}

function closePlayer() {
  clearTimeout(failTimer);
  const p = $('#player');
  p.hidden = true; p.innerHTML = '';
  document.body.classList.remove('lock');
}
window.addEventListener('popstate', () => { if (!$('#player').hidden) closePlayer(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#player').hidden) closePlayer(); });

/* ============ downloads (real files) ============ */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('cinejoy-dl', 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('items')) db.createObjectStore('items', { keyPath: 'key' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function dlTx(mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction('items', mode);
    const req = fn(tx.objectStore('items'));
    let out;
    if (req) req.onsuccess = () => (out = req.result);
    tx.oncomplete = () => res(out);
    tx.onerror = () => rej(tx.error);
  });
}
const dlPut = it => dlTx('readwrite', st => st.put(it));
const dlDel = k => dlTx('readwrite', st => st.delete(k));
const dlAll = async () => (await dlTx('readonly', st => st.getAll())) || [];
const dlHas = async k => { try { return (await dlTx('readonly', st => st.get(k))) || null; } catch { return null; } };

async function toBlob(url) {
  try {
    const r = await fetch(url, { mode: 'cors', cache: 'force-cache' });
    if (!r.ok) return null;
    return await r.blob();
  } catch { return null; }
}

function dlUrl(type, id, s, e, q) {
  const mq = q === '1080p' ? '1080p' : q === '460p' ? '480p' : '360p';
  return type === 'movie'
    ? `${CFG.dl}/download/movie/${id}?quality=${mq}`
    : `${CFG.dl}/download/tv/${id}/${s || 1}/${e || 1}?quality=${mq}`;
}

async function resolveFile(type, id, s, e, q) {
  const mq = q === '1080p' ? '1080p' : q === '460p' ? '480p' : '360p';
  const tries = [
    `${CFG.dl}/api/download/${type}/${id}?quality=${mq}`,
    `${CFG.dl}/api/${type}/${id}?quality=${mq}`,
    `${CFG.dl}/api/movie/${id}?quality=${mq}`
  ];
  for (const u of tries) {
    try {
      const r = await fetch(u, { headers: { accept: 'application/json' } });
      if (!r.ok) continue;
      const j = await r.json();
      const link = j.mp4 || j.url || j.download || j.file ||
        (j.qualities && (j.qualities[mq] || j.qualities[q])) ||
        (Array.isArray(j.sources) && (j.sources.find(x => x.quality === mq) || j.sources[0])?.url);
      if (link) return new URL(link, CFG.dl).href;
    } catch { }
  }
  return dlUrl(type, id, s, e, q);
}

function askQuality(type, id, title, d, rec) {
  const sh = $('#sheet');
  sh.hidden = false;
  sh.innerHTML = `<div class="panel" id="panel">
    <h3>Download “${esc(title)}”</h3>
    <p>Choose a quality. The file downloads to your phone and shows up in Downloads.</p>
    <div class="qrow">
      ${CFG.qualities.map(q => `<button class="${q.hd ? 'hd' : ''}" data-q="${q.q}" type="button">
        <span>${q.q}${q.hd ? ' · HD' : ''}</span><small>${q.note} · ${q.size}</small></button>`).join('')}
    </div>
    <div class="progress" id="prog" hidden><i></i></div>
  </div>`;

  $$('[data-q]', sh).forEach(b => b.addEventListener('click', ev => {
    ev.preventDefault();
    ev.stopPropagation();
    saveTitle(type, id, title, d, b.dataset.q, rec);
  }));
  sh.addEventListener('click', ev => { if (ev.target === sh) sh.hidden = true; });
}

async function saveTitle(type, id, title, d, quality, rec) {
  const prog = $('#prog');
  if (prog) { prog.hidden = false; prog.firstElementChild.style.width = '20%'; }
  toast('Starting download…');

  const posterUrl = d.poster_path ? IMG(d.poster_path, 'w500') : null;
  const backdropUrl = d.backdrop_path ? IMG(d.backdrop_path, 'w780') : null;
  const s = $('#selS')?.value || 1, e = $('#selE')?.value || 1;
  const file = await resolveFile(type, id, s, e, quality);
  const [posterBlob, backdropBlob] = await Promise.all([
    posterUrl ? toBlob(posterUrl) : null,
    backdropUrl ? toBlob(backdropUrl) : null
  ]);
  if (prog) prog.firstElementChild.style.width = '65%';

  const key = `${type}:${id}`;
  await dlPut({
    key, type, id, quality,
    title,
    overview: d.overview || '',
    year: year(d.release_date || d.first_air_date),
    rating: d.vote_average || 0,
    poster: posterUrl, backdrop: backdropUrl,
    posterBlob: posterBlob || null, backdropBlob: backdropBlob || null,
    file,
    embed: [0, 1, 2, 3].map(i => EMBEDS[i](type, id, s, e)),
    savedAt: Date.now()
  });

  // hand the file to the phone's download manager
  const name = `CineJoy - ${title.replace(/[\\/:*?"<>|]/g, '')} (${year(d.release_date || d.first_air_date) || 'x'}) [${quality}].mp4`;
  const a = document.createElement('a');
  a.href = file;
  a.download = name;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1500);

  if (prog) prog.firstElementChild.style.width = '100%';
  setTimeout(() => { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; }, 400);
  toast('Downloaded to your phone');
  const b = $('#btnDl');
  if (b) { b.classList.add('on'); b.innerHTML = b.innerHTML.replace('Download', 'Downloaded'); }
  if (!$('#myDl')) return;
  renderMyDownloads();
}

function dlCard(i) {
  const src = i.posterBlob ? URL.createObjectURL(i.posterBlob) : (i.poster || PH);
  return `<article class="dl-card" data-k="${esc(i.key)}">
    <img src="${src}" alt="${esc(i.title)}" onerror="this.src='${PH}'">
    <span class="q">${esc(i.quality)}</span>
    <div class="bar">
      <button class="p" data-play="${esc(i.key)}" aria-label="Play"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></button>
      <button data-del="${esc(i.key)}" aria-label="Remove"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button>
    </div>
    <div class="dl-info"><b>${esc(i.title)}</b><span>${esc(i.year)} · ${esc(i.quality)}</span></div>
  </article>`;
}

function bindDlCards(root) {
  $$('[data-play]', root).forEach(b => b.onclick = async ev => {
    ev.preventDefault();
    const it = await dlHas(b.dataset.play);
    if (!it) return;
    openPlayer(it.type, it.id, it.title, it, it);
  });
  $$('[data-del]', root).forEach(b => b.onclick = async ev => {
    ev.preventDefault();
    await dlDel(b.dataset.del);
    toast('Removed');
    if ($('#grid')) renderDownloads(); else renderMyDownloads();
  });
}

async function renderDownloads() {
  const items = (await dlAll()).sort((a, b) => b.savedAt - a.savedAt);
  const gb = items.reduce((n, i) => n + ({ '340p': 360, '460p': 700, '1080p': 2100 }[i.quality] || 400), 0) / 1024;

  V().innerHTML = `<div class="page-head"><h1>Downloads</h1><p>${items.length ? items.length + ' title' + (items.length > 1 ? 's' : '') + ' downloaded to this device' : 'Your downloaded movies'}</p></div>
  ${items.length ? `<div class="storage"><span>On this device</span><b>${gb.toFixed(1)} GB</b></div>` : ''}
  <div class="grid" id="grid"></div>`;

  const grid = $('#grid');
  if (!items.length) {
    V().insertAdjacentHTML('beforeend', `<div class="empty">
      <svg viewBox="0 0 64 64"><g fill="none" stroke="#43861e" stroke-width="2"><ellipse cx="32" cy="40" rx="19" ry="15"/><ellipse cx="32" cy="22" rx="13" ry="12"/><circle cx="27" cy="20" r="3"/><circle cx="37" cy="20" r="3"/><path d="M11 30l-5 4M53 30l5 4"/></g></svg>
      <h3>Nothing downloaded yet</h3><p>Open any title and tap Download.<br>It saves to your phone and plays offline.</p></div>`);
    return;
  }
  grid.innerHTML = items.map(dlCard).join('');
  bindDlCards(grid);
}

/* ============ global card actions ============ */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const { act, t, id } = b.dataset;
  if (act === 'play') {
    let d = null;
    try { d = await api(`/${t}/${id}`); } catch { d = { id: Number(id) }; }
    openPlayer(t, id, d.title || d.name || 'Playback', d, null);
  }
  if (act === 'dl') {
    const rec = await dlHas(`${t}:${id}`);
    if (rec) return toast('Already downloaded');
    let d = null;
    try { d = await api(`/${t}/${id}`); } catch { return toast('Connect once to download this title'); }
    askQuality(t, id, d.title || d.name || 'Title', d, null);
  }
});

/* ============ service worker ============ */
async function bootSW() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  try { await navigator.serviceWorker.register('sw.js', { scope: './' }); } catch { }
}
window.addEventListener('online', () => toast('Back online'));
window.addEventListener('error', () => { });
window.addEventListener('unhandledrejection', e => e.preventDefault());