(() => {
const E = {"slug": "app", "lang": "hu", "logo": null, "logoName": "", "round": false, "students": false};
const SEEN = 'gl2_hello', KEY = `gl2_gift_${E.slug}`, HAVE = `gl2_have_${E.slug}`;
const TX = {
  hu: {
    lead: 'Gyakorlóapp dobosoknak',
    points: [
      ['Játssz a saját dalaidra', 'Válassz egy zenefájlt a telefonodról: az app megkeresi benne az ütemet és a dal részeit.'],
      ['Lassítsd le, ismételd', 'A nehéz rész lassabban is ugyanolyan hangmagasságon szól, és annyiszor jön vissza, ahányszor kell.'],
      ['Minden a telefonodon marad', 'Nincs fiók, nincs reklám. Az első indításkor pár percig kell internet, utána nélküle is megy.'],
    ],
    start: 'Kezdjük', add: 'Saját dal', tip: 'Itt adhatod hozzá a saját dalaidat',
    install: 'Telepítés', installHint: 'Telepítés után ikont kap a kezdőképernyőn, és teljes képernyőn nyílik meg.',
    installing: 'Telepítés… Az ikon hamarosan megjelenik a kezdőképernyőn.', have: 'Telepítve. Mostantól a kezdőképernyőről nyisd meg.',
    menu: 'Ikon a kezdőképernyőre: a böngésző menüjében (⋮) válaszd a „Hozzáadás a kezdőképernyőhöz” vagy a „Telepítés” pontot. Ha nem találod, nyisd meg az oldalt Chrome-ban.',
    ios: 'Ikon a kezdőképernyőre: a Safariban koppints a Megosztás gombra, majd a „Főképernyőhöz adás” pontra.',
    inside: 'Ezt az oldalt egy másik app nyitotta meg, innen nem telepíthető. A menüjében (⋮) válaszd a „Megnyitás böngészőben” pontot.',
    about: 'Erről az appról', again: 'Bemutató újra',
    keep: 'A dalok és a javítások csak ezen az eszközön vannak meg. Ha törlöd a böngésző adatait vagy telefont cserélsz, a dalokat újra hozzá kell adni.',
    guide: 'Útmutató', guideLong: 'Használati útmutató', shut: 'Bezárás',
    pass: 'Jelszó', enter: 'Belépés', wrong: 'Nem ez a jelszó', once: 'Ezen az eszközön csak egyszer kell beírni.',
  },
  en: {
    lead: 'Practice app for drummers',
    points: [
      ['Play to your own songs', 'Pick a music file from your phone: the app finds the beat and the parts of the song.'],
      ['Slow it down, loop it', 'The hard part keeps its pitch when slower, and comes round as often as you need.'],
      ['Everything stays on your phone', 'No account, no ads. The first start needs internet for a few minutes, after that it works without.'],
    ],
    start: "Let's go", add: 'My own song', tip: 'Add your own songs here',
    install: 'Install', installHint: 'Once installed it has a home screen icon and opens full screen.',
    installing: 'Installing… The icon will soon be on your home screen.', have: 'Installed. From now on, open it from the home screen.',
    menu: 'Home screen icon: in the browser menu (⋮) choose "Add to Home screen" or "Install". If you cannot find it, open this page in Chrome.',
    ios: 'Home screen icon: in Safari tap Share, then "Add to Home Screen".',
    inside: 'Another app opened this page, and it cannot be installed from here. In its menu (⋮) choose "Open in browser".',
    about: 'About this app', again: 'Show the introduction again',
    keep: 'Songs and corrections are only on this device. If you clear the browser data or change phones, the songs have to be added again.',
    guide: 'Guide', guideLong: 'User guide (in Hungarian)', shut: 'Close',
    pass: 'Password', enter: 'Enter', wrong: 'That is not the password', once: 'You only need it once on this device.',
  },
};
const $id = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const button = (cls, text, run) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = run; return b; };
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage refused: asked again next time */ } };
const tx = () => { let l; try { l = JSON.parse(get('gl2_prefs') || '{}').lang; } catch { /* unreadable */ } return TX[l] || TX[E.lang] || TX.hu; };
const standalone = () => ['fullscreen', 'standalone'].some((m) => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
const ua = navigator.userAgent;
const inside = /; wv\)|FBAN|FBAV|FB_IAB|Instagram|Messenger/.test(ua);
const ios = /iPhone|iPad/.test(ua);

let offer = null, state = get(HAVE) ? 'have' : '';
const refresh = () => document.querySelectorAll('.hi-install').forEach((b) => b.replaceWith(installBox(b.dataset.add)));
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; state = ''; put(HAVE, null); refresh(); });
addEventListener('appinstalled', () => { offer = null; state = 'have'; put(HAVE, '1'); refresh(); });
async function install() {
  const o = offer; offer = null;
  if (!o) return;
  document.querySelectorAll('.hi-get').forEach((b) => (b.disabled = true));
  let said = '';
  try { const answer = await o.prompt(); said = (answer || (await o.userChoice))?.outcome; } catch { /* the browser refused: the menu is left */ }
  if (said === 'accepted' && state !== 'have') state = 'installing';
  refresh();
}
/** Installing, and on the first screen also the way to a song of one's own. */
function installBox(add) {
  const t = tx(), box = el('div', 'hi-install'), row = el('div', 'row two');
  if (add) { box.dataset.add = '1'; row.append(button('btn hi-add', t.add, () => { close(); $id('file').click(); })); }
  if (offer && !standalone()) row.append(button('btn hi-get', t.install, install));
  if (row.childElementCount) box.append(row);
  if (!standalone()) box.append(el('p', 'note', state ? t[state] : offer ? t.installHint : inside ? t.inside : ios ? t.ios : t.menu));
  return box;
}

let logoUrl = null;
/** The logo on its white plate; a round logo is a badge of its own. */
const plate = (cls = '') => { const p = el('div', `hi-plate ${E.round ? 'hi-round' : ''} ${cls}`), i = el('img'); i.src = logoUrl; i.alt = E.logoName || ''; p.append(i); return p; };

/** The guide opens over the app, so the song and the place in it stay. By itself it is utmutato.html. */
function guide() {
  const t = tx(), box = el('dialog', 'sheet hi-guide'), head = el('header'), page = el('iframe');
  head.append(el('h2', '', t.guide), button('btn', t.shut, () => box.close()));
  page.src = 'utmutato.html'; page.title = t.guide;
  page.onload = () => page.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.close(); });
  box.append(head, page); box.onclose = () => box.remove(); box.setAttribute('aria-label', t.guide);
  document.body.append(box); box.showModal();
}

let back = null;
/** An overlay with the brand on it; the app behind cannot be reached meanwhile. */
function cover() {
  $id('hello')?.remove();
  const t = tx(), box = el('div'), card = el('div', 'hi-card'), text = el('div', 'hi-text'), brand = el('div', 'hi-brand');
  box.id = 'hello'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Groove Lab'); box.tabIndex = -1;
  if (logoUrl) brand.append(plate());
  else { const i = el('img', 'hi-icon'); i.src = 'icon-192.png'; i.alt = ''; brand.append(i); }
  brand.append(el('p', 'hi-name', 'Groove Lab'), el('p', 'hi-lead', t.lead));
  if (E.from) brand.append(el('p', 'hi-from', E.from));
  card.append(brand, text); box.append(card);
  $id('app').inert = true; document.body.append(box);
  return { box, text, t };
}
function uncover() { $id('hello')?.remove(); $id('app').inert = false; }

function hello(first) {
  const { box, text, t } = cover();
  const list = el('ul', 'hi-points');
  for (const [a, b] of t.points) { const li = el('li'); li.append(el('b', '', a), el('span', '', b)); list.append(li); }
  text.append(list, button('btn primary wide hi-go', t.start, () => { close(); if (first) tip(); }), installBox('1'), button('hi-link', t.guideLong, guide));
  back = first ? null : $id('bSettings');
  box.focus({ preventScroll: true });
}
function close() { put(SEEN, '1'); uncover(); back?.focus(); }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('#hello .hi-go')) close(); });

/** Once, after the first screen: where one's own songs come in. */
function tip() {
  const at = $id('bSongs').getBoundingClientRect();
  if (!at.width) return;
  const p = el('p', 'hi-tip', tx().tip);
  p.style.top = `${at.bottom + 8}px`; p.style.left = `${at.left}px`;
  document.body.append(p);
  const end = () => { p.remove(); removeEventListener('pointerdown', end, true); removeEventListener('resize', end); };
  addEventListener('pointerdown', end, true); addEventListener('resize', end);
  setTimeout(end, 9000);
}

/** Later starts: the logo for a moment, while the last song opens behind it. A tap ends it. */
function splash() {
  const box = el('div', 'hi-short');
  box.id = 'hello'; box.append(plate());
  const end = () => { box.id = ''; box.classList.add('hi-out'); setTimeout(() => box.remove(), 250); };
  box.onpointerdown = end;
  $id('hello')?.remove(); document.body.append(box);
  setTimeout(end, 1100);
}

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function unlock(raw) {
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  logoUrl = URL.createObjectURL(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(E.lock.iv) }, key, bytes(E.lock.ct))], { type: E.lock.type }));
}
async function derive(text) {
  // Capitals, spaces and accents typed in another way do not matter: phones change them by themselves.
  const plain = text.normalize('NFC').toLowerCase().replace(/\s+/g, '');
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(plain), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(E.lock.salt), iterations: E.lock.iter }, base, 256));
}
function gate() {
  const { text, t } = cover(), form = el('form', 'hi-lock'), input = el('input', 'text'), bad = el('p', 'hi-bad'), go = el('button', 'btn primary wide hi-enter', t.enter);
  // Shown as typed: it is a long word on a small keyboard.
  Object.assign(input, { type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 64, placeholder: t.pass, enterKeyHint: 'go' });
  for (const [k, v] of [['aria-label', t.pass], ['autocapitalize', 'none'], ['autocorrect', 'off']]) input.setAttribute(k, v);
  bad.setAttribute('role', 'alert'); go.type = 'submit'; form.noValidate = true;
  form.append(input, bad, go, el('p', 'note', inside ? t.inside : t.once)); text.append(form);
  input.oninput = () => (bad.textContent = '');
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (go.disabled || !input.value.trim()) return;
    go.disabled = true; bad.textContent = '';
    try { const raw = await derive(input.value); await unlock(raw); put(KEY, btoa(String.fromCharCode(...raw))); begin(); }
    catch { bad.textContent = t.wrong; go.disabled = false; input.select(); }
  };
}

window.GROOVE_EDITION = {
  lang: E.lang,
  commands: false,
  students: !!E.students,
  help: () => [button('btn wide', tx().guideLong, guide)],
  settings(leave) {
    const t = tx(), out = [el('h3', '', t.about)];
    if (logoUrl) out.push(plate('hi-small'));
    out.push(installBox(), el('p', 'note', t.keep), button('btn', t.again, () => { leave(); dispatchEvent(new Event('xmas-lock')); hello(false); }));
    return out;
  },
};
function begin() {
  // On a wide screen the logo also has a place at the top.
  if (logoUrl) $id('bSections').before(plate('hi-top'));
  if (!$id('bGuide')) { const b = button('iconbtn hi-help', '?', guide); b.id = 'bGuide'; b.setAttribute('aria-label', tx().guideLong); $id('bSettings').before(b); }
  if (get(SEEN) !== '1') return hello(true);
  uncover();
  if (logoUrl) splash();
}
if (E.lock) {
  // Something lies over the app from the first moment on.
  const box = el('div'); box.id = 'hello'; document.body.append(box); $id('app').inert = true;
  const kept = get(KEY);
  (kept ? unlock(bytes(kept)) : Promise.reject()).then(begin, () => { put(KEY, null); gate(); });
} else { logoUrl = E.logo; begin(); }

})();
