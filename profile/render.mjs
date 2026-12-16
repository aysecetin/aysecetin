// Draws every profile card (light + dark) into profile/cards/ and writes README.md.
import fs from 'node:fs';
import * as si from 'simple-icons';
import cfg from './config.json' with { type: 'json' };

const AVATAR = JSON.parse(fs.readFileSync('profile/avatar-grid.json', 'utf8'));
const DATA_FILE = 'profile/data/github.json';
const real = fs.existsSync(DATA_FILE) ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) : null;

// ---------- palette ----------
const THEMES = {
  dark: { bg: '#140A0B', bd: '#2E1A1C', tx: '#FBF3EC', tx2: '#A98F8B', sq: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'] },
  light: { bg: '#FBF3EC', bd: '#EAD3CC', tx: '#1E0B0C', tx2: '#7A5E5A', sq: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'] },
};
const FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- deterministic randomness (stable diffs) ----------
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash7 = (s) => {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
};

// ---------- 5x7 pixel font ----------
const GLYPHS = {
  A: '01110 10001 10001 11111 10001 10001 10001', C: '01111 10000 10000 10000 10000 10000 01111',
  E: '11111 10000 10000 11110 10000 10000 11111', I: '11111 00100 00100 00100 00100 00100 11111',
  N: '10001 11001 10101 10101 10011 10001 10001', S: '01111 10000 10000 01110 00001 00001 11110',
  T: '11111 00100 00100 00100 00100 00100 00100', Y: '10001 10001 01010 00100 00100 00100 00100',
  B: '11110 10001 10001 11110 10001 10001 11110', D: '11110 10001 10001 10001 10001 10001 11110',
  G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000', R: '11110 10001 10001 11110 10100 10010 10001',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 01010 01010 00100',
  Z: '11111 00001 00010 00100 01000 10000 11111',
};

// ---------- svg helpers ----------
const CSS = `<style>
@keyframes pop{0%,4%{opacity:0;transform:scale(.2)}9%,88%{opacity:1;transform:scale(1)}94%,100%{opacity:0;transform:scale(.2)}}
.p{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite both}
@media (prefers-reduced-motion:reduce){.p{animation:none}}
text{font-family:${FONT}}
</style>`;
const card = (w, h, c, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${CSS}<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${c.bg}" stroke="${c.bd}"/>${body}</svg>`;
const sq = (x, y, s, fill, delay) =>
  `<rect class="p" style="animation-delay:${delay.toFixed(2)}s" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s}" height="${s}" rx="2" fill="${fill}"/>`;
const sample = (c) => (real ? '' : `<text x="24" y="28" font-size="12" fill="${c.tx2}">Sample data</text>`);

// ---------- data (real or sample) ----------
function dataset() {
  if (real) return real;
  const days = [];
  const start = new Date(Date.UTC(2025, 11, 1));
  for (let i = 0; i < 371; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    days.push({ date: d.toISOString().slice(0, 10), contributionCount: rnd() < 0.5 ? 0 : Math.floor(rnd() * 9) });
  }
  return { commits: 480, prs: 64, issues: 21, stars: 17, repos: 32, total: days.reduce((a, d) => a + d.contributionCount, 0), days, langs: { TypeScript: 55, Python: 20, JavaScript: 12, CSS: 8, Other: 5 } };
}
const D = dataset();

function streaks(days) {
  let best = { len: 0, start: 0 }, run = 0, startIdx = 0;
  days.forEach((d, i) => {
    if (d.contributionCount > 0) { if (run === 0) startIdx = i; run++; if (run > best.len) best = { len: run, start: startIdx }; }
    else run = 0;
  });
  let cur = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) cur++;
    else if (i === days.length - 1) continue; // today may not have contributions yet
    else break;
  }
  return { best, cur };
}

// ---------- cards ----------
function header(c, mode) {
  let o = '';
  const n = AVATAR.length, cell = 340 / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = Math.min(4, Math.round(AVATAR[j][i] * 4 / 7));
    o += sq(40 + i * cell, 40 + j * cell, +(cell * 0.85).toFixed(2), c.sq[mode === 'dark' ? k : 4 - k], (i + j) * 0.012);
  }
  const word = cfg.headerName.toUpperCase();
  const cols = word.length * 6 - 1, x0 = 450, pitch = Math.min(17, 800 / cols), s = +(pitch * 0.8).toFixed(1), y0 = 70;
  let col = 0;
  for (const ch of word) {
    (GLYPHS[ch] || GLYPHS.O).split(' ').forEach((row, ry) => [...row].forEach((b, rx) => {
      const lit = b === '1';
      o += sq(x0 + (col * 6 + rx) * pitch, y0 + ry * pitch * 1.45, s, lit ? c.sq[3] : c.sq[rnd() < 0.18 ? 1 : 0], (col * 6 + rx) * 0.03 + 0.6);
    }));
    col++;
  }
  o += `<text x="450" y="330" font-size="34" font-weight="700" fill="${c.tx}">${esc(cfg.role)}</text>`;
  o += `<text x="450" y="372" font-size="20" fill="${c.tx2}">${esc(cfg.tagline)} · ${esc(cfg.location)}</text>`;
  return card(1280, 420, c, `${cfg.headerName}, ${cfg.role}`, o);
}

function about(c) {
  const rows = cfg.about;
  let o = `<text x="30" y="36" font-size="16" fill="${c.tx2}">$ git log --graph</text>`;
  rows.forEach((l, i) => {
    const y = 76 + i * 56;
    const msg = (l.head ? '(HEAD -> main) ' : '') + l.msg;
    o += `<g class="p" style="animation-delay:${(i * 0.5).toFixed(1)}s"><circle cx="50" cy="${y}" r="9" fill="${c.sq[3]}"/><text x="80" y="${y + 6}" font-size="19" fill="${c.sq[3]}">${hash7(l.msg)}</text><text x="190" y="${y + 6}" font-size="19" fill="${c.tx}">${esc(msg)}</text><text x="1240" y="${y + 6}" font-size="15" fill="${c.tx2}" text-anchor="end">${esc(l.date)}</text></g>`;
    if (i < rows.length - 1) o += `<rect class="p" style="animation-delay:${(i * 0.5 + 0.2).toFixed(1)}s" x="48" y="${y + 12}" width="4" height="32" fill="${c.sq[2]}"/>`;
  });
  return card(1280, 76 + rows.length * 56 - 10, c, 'About, as a git log', o);
}

function iconFor(slug, color) {
  const key = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1);
  const icon = si[key];
  return icon ? `<path transform="translate(0,0)" d="${icon.path}" fill="${color}"/>` : null;
}
function stack(c) {
  const T = cfg.stack, rows = Math.ceil(T.length / 8);
  let o = '';
  T.forEach(([name, slug], i) => {
    const x = 30 + (i % 8) * 152, y = 30 + Math.floor(i / 8) * 120;
    const logo = iconFor(slug, c.sq[3]) ?? `<rect x="2" y="2" width="20" height="20" rx="4" fill="${c.sq[3]}"/>`;
    o += `<g class="p" style="animation-delay:${(i * 0.15).toFixed(2)}s"><rect x="${x}" y="${y}" width="140" height="104" rx="10" fill="${c.sq[0]}" stroke="${c.bd}"/><g transform="translate(${x + 46},${y + 14}) scale(1.9)">${logo}</g><text x="${x + 70}" y="${y + 88}" font-size="14" fill="${c.tx}" text-anchor="middle">${esc(name)}</text></g>`;
  });
  return card(1280, 30 + rows * 120, c, 'Tech stack', o);
}

function stats(c) {
  const S = [['commits', D.commits], ['PRs', D.prs], ['issues', D.issues], ['stars', D.stars], ['repos', D.repos]];
  let o = sample(c);
  S.forEach(([name, v], i) => {
    const blocks = Math.max(1, Math.min(9, Math.round(Math.log10(v + 1) * 3.6)));
    const x = 40 + i * 115;
    for (let k = 0; k < blocks; k++) o += `<rect class="p" style="animation-delay:${(i * 0.2 + k * 0.1).toFixed(2)}s" x="${x}" y="${252 - (k + 1) * 17}" width="40" height="14" rx="3" fill="${c.sq[3]}"/>`;
    o += `<text x="${x + 20}" y="${252 - blocks * 17 - 8}" font-size="16" fill="${c.tx}" text-anchor="middle">${v}</text><text x="${x + 20}" y="276" font-size="13" fill="${c.tx2}" text-anchor="middle">${name}</text>`;
  });
  return card(630, 300, c, 'GitHub stats', o);
}

function languages(c) {
  const entries = Object.entries(D.langs).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((a, e) => a + e[1], 0) || 1;
  let top = entries.slice(0, 4);
  const other = entries.slice(4).reduce((a, e) => a + e[1], 0);
  if (other > 0) top.push(['Other', other]);
  // largest-remainder so the grid is exactly 100 squares
  const raw = top.map(([n, v]) => [n, (v / total) * 100]);
  const pct = raw.map(([n, r]) => [n, Math.floor(r), r - Math.floor(r)]);
  let left = 100 - pct.reduce((a, p) => a + p[1], 0);
  [...pct].sort((a, b) => b[2] - a[2]).forEach((p) => { if (left-- > 0) p[1]++; });
  const shade = [3, 2, 1, 4, 0];
  let o = sample(c), n = 0;
  pct.forEach(([, p], k) => { for (let i = 0; i < p; i++) { o += sq(40 + (n % 10) * 24, 46 + Math.floor(n / 10) * 24, 20, c.sq[shade[k]], n * 0.04); n++; } });
  pct.forEach(([name, p], k) => { o += `<rect x="330" y="${70 + k * 36}" width="16" height="16" rx="3" fill="${c.sq[shade[k]]}"/><text x="356" y="${83 + k * 36}" font-size="16" fill="${c.tx}">${esc(name)} ${p}%</text>`; });
  return card(630, 300, c, 'Language breakdown', o);
}

function streak(c) {
  const days = D.days;
  const { best, cur } = streaks(days);
  const weeks = Math.ceil(days.length / 7);
  const max = Math.max(1, ...days.map((d) => d.contributionCount));
  let o = sample(c);
  days.forEach((d, i) => {
    const w = Math.floor(i / 7), dow = i % 7;
    const inBest = i >= best.start && i < best.start + best.len;
    const lvl = d.contributionCount === 0 ? 0 : Math.max(1, Math.ceil((d.contributionCount / max) * 4));
    o += sq(30 + w * 17, 56 + dow * 17, 13, inBest ? c.sq[4] : c.sq[Math.min(lvl, 3)], inBest ? 0.8 + (i - best.start) * 0.15 : i * 0.004);
  });
  const x = 30 + weeks * 17 + 40;
  const fmt = (i) => days[i]?.date ?? '';
  o += `<text x="${x}" y="90" font-size="34" fill="${c.tx}">${D.total}</text><text x="${x}" y="114" font-size="14" fill="${c.tx2}">contributions, last year</text>`;
  o += `<text x="${x}" y="164" font-size="34" fill="${c.sq[3]}">${cur} ${cur === 1 ? 'day' : 'days'}</text><text x="${x}" y="188" font-size="14" fill="${c.tx2}">current streak</text>`;
  o += `<text x="${x}" y="238" font-size="34" fill="${c.sq[3]}">${best.len} ${best.len === 1 ? 'day' : 'days'}</text><text x="${x}" y="262" font-size="14" fill="${c.tx2}">longest streak ${esc(fmt(best.start))}</text>`;
  return card(1280, 290, c, 'Contribution graph and streaks', o);
}

function project(c, p) {
  let o = `<text x="28" y="50" font-size="22" font-weight="700" fill="${c.tx}">${esc(p.name)}</text>`;
  const words = p.desc.split(' '); let line = '', y = 86;
  for (const w of words) { if ((line + ' ' + w).length > 52) { o += `<text x="28" y="${y}" font-size="15" fill="${c.tx2}">${esc(line.trim())}</text>`; line = w; y += 22; } else line += ' ' + w; }
  o += `<text x="28" y="${y}" font-size="15" fill="${c.tx2}">${esc(line.trim())}</text>`;
  o += `<circle cx="36" cy="136" r="7" fill="${c.sq[3]}"/><text x="52" y="141" font-size="15" fill="${c.tx}">${esc(p.lang)}</text>`;
  o += `<text x="${52 + p.lang.length * 9 + 24}" y="141" font-size="13" fill="${c.tx2}">${esc(p.tags.join(' · '))}</text>`;
  return card(630, 170, c, `${p.name}: ${p.desc}`, o);
}
function projectsHeading(c) {
  return card(1280, 70, c, 'Projects', `<text x="28" y="44" font-size="22" fill="${c.tx}">$ ls projects/</text>`);
}
function link(c, l) {
  const logo = (l.icon && iconFor(l.icon, c.sq[3])) || `<rect x="2" y="2" width="20" height="20" rx="4" fill="${c.sq[3]}"/>`;
  return card(300, 90, c, l.label, `<g transform="translate(26,24) scale(1.6)">${logo}</g><text x="80" y="53" font-size="20" fill="${c.tx}">${esc(l.label)}</text>`);
}
function footer(c) {
  let o = `<text x="30" y="50" font-size="22" fill="${c.tx}">$ git push origin main</text>`;
  for (let i = 0; i < 40; i++) o += sq(30 + i * 30, 70, 24, c.sq[3], i * 0.08);
  o += `<text x="30" y="132" font-size="18" fill="${c.sq[3]}">Everything up-to-date</text>`;
  return card(1280, 150, c, 'git push, everything up-to-date', o);
}

// ---------- write cards ----------
fs.mkdirSync('profile/cards', { recursive: true });
const names = ['header', 'about', 'stack', 'stats', 'languages', 'streak', 'projects', 'footer', ...cfg.projects.map((_, i) => `project-${i}`), ...cfg.links.map((_, i) => `link-${i}`)];
for (const f of fs.readdirSync('profile/cards')) if (f.endsWith('.svg')) fs.unlinkSync(`profile/cards/${f}`);
for (const [mode, c] of Object.entries(THEMES)) {
  seed = 7;
  const out = { header: header(c, mode), about: about(c), stack: stack(c), stats: stats(c), languages: languages(c), streak: streak(c), projects: projectsHeading(c), footer: footer(c) };
  cfg.projects.forEach((p, i) => (out[`project-${i}`] = project(c, p)));
  cfg.links.forEach((l, i) => (out[`link-${i}`] = link(c, l)));
  for (const n of names) fs.writeFileSync(`profile/cards/${n}-${mode}.svg`, out[n]);
}

// ---------- README ----------
const pic = (name, alt, width) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg"><img src="profile/cards/${name}-dark.svg" alt="${esc(alt)}" width="${width}"></picture>`;
const wrap = (url, inner) => `<a href="${esc(url)}">${inner}</a>`;
const md = [];
md.push(`<div align="center">`, pic('header', `${cfg.headerName}, ${cfg.role}`, '100%'), pic('about', 'About me, as a git log', '100%'), pic('stack', 'Tech stack', '100%'),
  pic('stats', 'GitHub stats', '49%') + pic('languages', 'Language breakdown', '49%'), pic('streak', 'Contribution graph and streaks', '100%'), pic('projects', 'Projects', '100%'),
  cfg.projects.map((p, i) => wrap(p.url, pic(`project-${i}`, `${p.name}: ${p.desc}`, '49%'))).join('\n'),
  cfg.links.map((l, i) => wrap(l.url, pic(`link-${i}`, l.label, '23%'))).join('\n'),
  pic('footer', 'git push, everything up-to-date', '100%'), `</div>`);
fs.writeFileSync('README.md', md.join('\n\n') + '\n');
console.log(`Rendered ${names.length * 2} cards (${real ? 'real data' : 'sample data'}).`);
