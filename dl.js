/* CineJoy downloader v3 — mirrors: vidfast / vidsrc.mov / 2embed. Drop-in, app.js untouched. */
(() => {
  'use strict';
  if (window.__cjDl) return;
  window.__cjDl = true;

  /* ---------- styles ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .qrow button.pick{border-color:#95ff50;background:#95ff5018}
  .cf{display:flex;flex-direction:column;gap:10px}
  .cf .row{display:flex;align-items:center;gap:10px;padding:13px 15px;border-radius:14px;background:#ffffff0d;border:1px solid #ffffff17}
  .cf .row b{font-size:14px}
  .cf .row small{color:#8b8f9e;font-size:11.5px;margin-left:auto}
  .cf .btns{display:flex;gap:9px;margin-top:4px}
  .cf .btns button{flex:1;height:46px;border-radius:13px;font-weight:800;font-size:14px}
  .cf .go{background:#95ff50;color:#08170a}
  .cf .no{background:#ffffff12;color:#fff}
  .pct{font-size:38px;font-weight:900;letter-spacing:-1.5px;color:#95ff50;line-height:1}
  .pmeta{font-size:12px;color:#8b8f9e;margin-top:6px}
  .bigbar{height:10px;border-radius:99px;background:#ffffff1a;overflow:hidden;margin-top:12px}
  .bigbar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#5fb82c,#95ff50,#c9ffab);transition:width .18s linear}
  .cf .stop{margin-top:4px;height:40px;border-radius:12px;background:#ffffff10;color:#ffb9a0;font-weight:700;font-size:13px}
  .dl-card .prog{position:absolute;left:0;right:0;top:0;height:4px;background:#0009;z-index:4}
  .dl-card .prog i{display:block;height:100%;background:#95ff50;width:0;transition:width .2s linear}
  .dl-card .st{position:absolute;inset:0;display:grid;place-content:center;gap:4px;text-align:center;background:#050505cc;font-size:11px;font-weight:800;color:#95ff50;z-index:3}
  .dl-card .st span{font-size:17px}
  .player video{position:absolute;inset:0;width:100%;height:100%;background:#000;object-fit:contain}`;
  document.head.appendChild(st);

  /* ---------- sources (no braflix) ---------- */
  const HOSTS = ['https://dl.vidfast.pro', 'https://dl.vidsrc.mov', 'https://dl.2embed.cc'];
  const PROXIES = [
    u => 'https://corsproxy.io/?url=' + encodeURIComponent(u),
    u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u)
  ];
  const EST = { '340p': 360e6, '460p': 700e6, '1080p': 2100e6 };
  const mapQ = q => (q === '1080p' ? '1080p' : q === '460p' ? '480p' : '360p');
  const origOpen = window.openPlayer;
  const origCard = window.dlCard;
  const origBind = window.bindDlCards;

  const fileUrl = (type, id, s, e, q, host) => type === 'movie'
    ? `${host}/download/movie/${id}?quality=${mapQ(q)}`
    : `${host}/download/tv/${id}/${s || 1}/${e || 1}?quality=${mapQ(q)}`;

  function candidates(type, id, s, e, q) {
    const direct = HOSTS.map(h => fileUrl(type, id, s, e, q, h));
    const proxied = direct.flatMap(u => PROXIES.map(p => p(u)));
    return [...direct, ...proxied];
  }

  /* ---------- stream with real progress ---------- */
  async function grab(url, q, onPct, signal) {
    const r = await fetch(url, { signal, headers: { accept: 'video/*,application/octet-stream,*/*' } });
    const ct = (r.headers.get('content-type') || '').toLowerCase();
    if (!r.ok) throw new Error('http ' + r.status);
    if (ct.includes('text/html')) throw new Error('html');
    if (!r.body) throw new Error('nobody');

    const total = Number(r.headers.get('content-length') || 0) || EST[q] || 700e6;
    const reader = r.body.getReader();
    const chunks = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      got += value.length;
      onPct(Math.min(99, (got / total) * 100), got, total);
    }
    const blob = new Blob(chunks, { type: ct.includes('video') ? ct : 'video/mp4' });
    if (blob.size < 200000) throw new Error('tiny');
    onPct(100, blob.size, blob.size);
    return blob;
  }

  /* ---------- quality sheet ---------- */
  window.askQuality = function (type, id, title, d, rec) {
    const sh = document.getElementById('sheet');
    sh.hidden = false;
    sh.innerHTML = `<div class="panel" id="panel">
      <h3>Download “${esc(title)}”</h3>
      <p>Choose a quality, then confirm.</p>
      <div class="qrow">
        ${CFG.qualities.map(q => `<button type="button" class="${q.hd ? 'hd' : ''}" data-q="${q.q}">
          <span>${q.q}${q.hd ? ' · HD' : ''}</span><small>${q.note} · ${q.size}</small></button>`).join('')}
      </div></div>`;
    sh.onclick = e => { if (e.target === sh) sh.hidden = true; };
    [...sh.querySelectorAll('[data-q]')].forEach(b => {
      b.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        [...sh.querySelectorAll('[data-q]')].forEach(x => x.classList.remove('pick'));
        b.classList.add('pick');
        confirmStep(type, id, title, d, b.dataset.q);
      });
    });
  };

  function confirmStep(type, id, title, d, quality) {
    const sh = document.getElementById('sheet');
    const q = CFG.qualities.find(x => x.q === quality);
    sh.innerHTML = `<div class="panel">
      <h3>Confirm download</h3>
      <p>It saves to your Downloads and to your phone storage.</p>
      <div class="cf">
        <div class="row"><b>${esc(q.q)}${q.hd ? ' · HD' : ''}</b><small>${q.size}</small></div>
        <div class="btns">
          <button class="no" id="no">Cancel</button>
          <button class="go" id="go">Start download</button>
        </div>
      </div></div>`;
    document.getElementById('no').onclick = () => { sh.hidden = true; sh.innerHTML = ''; };
    document.getElementById('go').onclick = () => start(type, id, title, d, quality);
  }

  /* ---------- the download ---------- */
  async function start(type, id, title, d, quality) {
    const sh = document.getElementById('sheet');
    const key = `${type}:${id}`;
    const already = await dlHas(key);
    if (already && already.status === 'done') { toast('Already downloaded'); sh.hidden = true; return; }

    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch { }

    const s = document.getElementById('selS')?.value || 1;
    const e = document.getElementById('selE')?.value || 1;

    sh.innerHTML = `<div class="panel">
      <h3>Downloading</h3>
      <p>${esc(title)} · ${esc(quality)}</p>
      <div class="cf">
        <div class="pct" id="pct">0%</div>
        <div class="bigbar"><i id="bar"></i></div>
        <div class="pmeta" id="pm">Connecting…</div>
        <button class="stop" id="stop">Cancel</button>
      </div></div>`;

    const pctEl = document.getElementById('pct');
    const barEl = document.getElementById('bar');
    const pmEl = document.getElementById('pm');
    const ctl = new AbortController();
    let cancelled = false;
    document.getElementById('stop').onclick = () => { cancelled = true; ctl.abort(); };

    const base = {
      key, type, id, quality, title,
      overview: d.overview || '', year: year(d.release_date || d.first_air_date),
      rating: d.vote_average || 0,
      poster: d.poster_path ? IMG(d.poster_path, 'w500') : null,
      backdrop: d.backdrop_path ? IMG(d.backdrop_path, 'w780') : null,
      status: 'downloading', progress: 0, savedAt: Date.now()
    };
    await dlPut(base).catch(() => { });
    paintCard(key, 0, 'downloading');

    let blob = null;
    for (const url of candidates(type, id, s, e, quality)) {
      if (cancelled) break;
      try {
        blob = await grab(url, quality, (p, got, total) => {
          const pct = Math.floor(p);
          pctEl.textContent = pct + '%';
          barEl.style.width = pct + '%';
          pmEl.textContent = `${(got / 1048576).toFixed(1)} MB of ${(total / 1048576).toFixed(0)} MB`;
          paintCard(key, pct, 'downloading');
        }, ctl.signal);
        break;
      } catch { if (cancelled) break; }
    }

    if (cancelled) {
      await dlDel(key).catch(() => { });
      paintCard(key, 0, 'gone');
      sh.hidden = true; sh.innerHTML = '';
      toast('Download cancelled');
      return;
    }

    if (!blob) {
      const url = fileUrl(type, id, s, e, quality, HOSTS[0]);
      const a = document.createElement('a');
      a.href = url; a.download = fileName(title, base.year, quality); a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      await dlPut({ ...base, status: 'done', progress: 100, file: url }).catch(() => { });
      paintCard(key, 100, 'done');
      sh.hidden = true; sh.innerHTML = '';
      toast('Download started in your browser');
      refresh();
      return;
    }

    const name = fileName(title, base.year, quality);
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();

    let kept = true;
    await dlPut({ ...base, status: 'done', progress: 100, blob }).catch(() => { kept = false; });
    paintCard(key, 100, 'done');
    setTimeout(() => URL.revokeObjectURL(objUrl), 90000);

    pctEl.textContent = '100%';
    barEl.style.width = '100%';
    pmEl.textContent = 'Downloaded to your phone';
    setTimeout(() => { sh.hidden = true; sh.innerHTML = ''; }, 700);
    toast(kept ? 'Downloaded to your phone' : 'Downloaded — saved in Files');
    refresh();

    const btn = document.getElementById('btnDl');
    if (btn) { btn.classList.add('on'); btn.innerHTML = btn.innerHTML.replace('Download', 'Downloaded'); }
  }

  const fileName = (t, y, q) => `CineJoy - ${String(t).replace(/[\\/:*?"<>|]/g, '')} (${y || 'x'}) [${q}].mp4`;

  function refresh() {
    if (document.getElementById('grid') && location.hash.includes('downloads')) renderDownloads();
    if (document.getElementById('myDl')) renderMyDownloads();
  }

  function paintCard(key, pct, state) {
    const el = document.querySelector(`.dl-card[data-k="${CSS.escape(key)}"]`);
    if (!el) return;
    const bar = el.querySelector('.prog i');
    if (bar) bar.style.width = pct + '%';
    const ov = el.querySelector('.st');
    if (!ov) return;
    if (state === 'downloading') { ov.style.display = 'grid'; ov.innerHTML = `<span>${Math.floor(pct)}%</span>downloading`; }
    else ov.style.display = 'none';
  }

  /* ---------- cards with progress ---------- */
  window.dlCard = function (i) {
    if (!origCard) return '';
    let html = origCard(i);
    if (i.status === 'downloading') {
      html = html.replace('<img', `<div class="prog"><i style="width:${i.progress || 0}%"></i></div><div class="st"><span>${Math.floor(i.progress || 0)}%</span>downloading</div><img`);
    }
    return html;
  };

  window.bindDlCards = function (root) {
    if (origBind) origBind(root);
    [...root.querySelectorAll('[data-del]')].forEach(b => {
      b.addEventListener('click', () => setTimeout(() => refresh(), 60));
    });
  };

  /* ---------- play the local file when we have one ---------- */
  window.openPlayer = async function (type, id, title, d, rec) {
    let r = rec && rec.blob ? rec : null;
    if (!r) { try { r = await dlHas(`${type}:${id}`); } catch { } }
    if (!r || !r.blob) return origOpen ? origOpen.apply(window, arguments) : null;

    if (window.blink) blink();
    const p = document.getElementById('player');
    const url = URL.createObjectURL(r.blob);
    p.hidden = false;
    document.body.classList.add('lock');
    p.innerHTML = `
      <div class="pbar">
        <button id="lb" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <span class="ttl">${esc(title)} · ${esc(r.quality || '')}</span>
      </div>
      <div class="frame"><video id="v" controls autoplay playsinline src="${url}"></video></div>`;
    document.getElementById('lb').onclick = () => {
      const v = document.getElementById('v'); v.pause();
      p.hidden = true; p.innerHTML = '';
      document.body.classList.remove('lock');
      URL.revokeObjectURL(url);
    };
    history.pushState({ player: 1 }, '');
  };

  /* ---------- app self-update ---------- */
  (function updates() {
    if (!('serviceWorker' in navigator)) return;
    let banner = null;
    const show = () => {
      if (banner) return;
      banner = document.createElement('button');
      banner.textContent = 'New version ready — tap to update';
      banner.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:150px;z-index:500;padding:12px 18px;border-radius:999px;background:#95ff50;color:#08170a;font-weight:800;font-size:13px;box-shadow:0 10px 30px #000a';
      banner.onclick = async () => {
        banner.textContent = 'Updating…';
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        else location.reload();
      };
      document.body.appendChild(banner);
    };
    navigator.serviceWorker.ready.then(reg => {
      if (reg.waiting) show();
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => { if (nw.state === 'installed') show(); });
      });
      const check = () => reg.update().catch(() => { });
      setInterval(check, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      window.addEventListener('online', check);
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!document.getElementById('player')?.hidden) return;
      location.reload();
    });
  })();
})();
