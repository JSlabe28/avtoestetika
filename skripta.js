// Temni način je privzet, izbira obiskovalca se shrani.
const koren = document.documentElement;
const gumbTeme = document.querySelector('.tema');
const uporabiTemo = (svetla) => {
  if (svetla) koren.dataset.tema = 'svetla';
  else delete koren.dataset.tema;
  gumbTeme.setAttribute('aria-label', svetla ? 'Vklopi temni način' : 'Vklopi svetli način');
  document.querySelector('meta[name="theme-color"]').content = svetla ? '#ffffff' : '#0b1424';
};
uporabiTemo(koren.dataset.tema === 'svetla');
gumbTeme.hidden = false;
gumbTeme.addEventListener('click', () => {
  const svetla = koren.dataset.tema !== 'svetla';
  uporabiTemo(svetla);
  try { localStorage.setItem('tema', svetla ? 'svetla' : 'temna'); } catch { /* shramba ni na voljo */ }
});

// Drsniki prej/potem: ročaj v levo odkrije "prej", v desno "potem".
const miren = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('.drsnik').forEach((drsnik) => {
  const vnos = drsnik.querySelector('input');
  const gumbPrej = drsnik.querySelector('.oznaka-prej');
  const gumbPotem = drsnik.querySelector('.oznaka-potem');
  let polozaj = +vnos.value;
  let animacija = 0;

  const nastavi = (odstotek) => {
    polozaj = Math.min(100, Math.max(0, odstotek));
    drsnik.style.setProperty('--p', `${polozaj}%`);
    gumbPrej.setAttribute('aria-pressed', polozaj < 1);
    gumbPotem.setAttribute('aria-pressed', polozaj > 99);
    vnos.value = polozaj;
    vnos.setAttribute('aria-valuetext', `${Math.round(polozaj)} % po obdelavi`);
  };
  const ustavi = () => { cancelAnimationFrame(animacija); animacija = 0; };
  const premakni = (cilj, trajanje, zamik = 0) => {
    ustavi();
    if (miren) { nastavi(cilj); return; }
    const od = polozaj;
    let zacetek;
    const korak = (t) => {
      zacetek ??= t;
      const x = Math.min(1, Math.max(0, (t - zacetek - zamik) / trajanje));
      nastavi(od + (cilj - od) * (1 - (1 - x) ** 3));
      animacija = x < 1 ? requestAnimationFrame(korak) : 0;
    };
    animacija = requestAnimationFrame(korak);
  };

  // Na dotik se ročaj premakne šele ob vodoravnem potegu ali kratkem dotiku,
  // da ga navpično pomikanje strani ne prestavi.
  let zacetniX = null;
  let vlece = false;
  const izKazalca = (e) => {
    const r = drsnik.getBoundingClientRect();
    nastavi(((e.clientX - r.left) / r.width) * 100);
  };
  drsnik.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button')) return;
    ustavi();
    zacetniX = e.clientX;
    vlece = e.pointerType === 'mouse';
    drsnik.setPointerCapture(e.pointerId);
    if (vlece) izKazalca(e);
  });
  drsnik.addEventListener('pointermove', (e) => {
    if (zacetniX === null) return;
    if (Math.abs(e.clientX - zacetniX) > 6) vlece = true;
    if (vlece) izKazalca(e);
  });
  drsnik.addEventListener('pointerup', (e) => {
    if (zacetniX !== null) izKazalca(e);
    zacetniX = null;
  });
  drsnik.addEventListener('pointercancel', () => { zacetniX = null; });

  vnos.addEventListener('input', () => { ustavi(); nastavi(+vnos.value); });
  gumbPrej.addEventListener('click', () => premakni(0, 450));
  gumbPotem.addEventListener('click', () => premakni(100, 450));

  // Na vstopni strani se žaromet enkrat "očisti", ko sta sliki naloženi.
  if (drsnik.hasAttribute('data-uvod') && !miren) {
    const cilj = polozaj;
    nastavi(6);
    Promise.allSettled([...drsnik.querySelectorAll('img')].map((s) => s.decode())).then(() => {
      if (polozaj === 6 && !animacija && zacetniX === null) premakni(cilj, 1500, 350);
    });
  } else {
    nastavi(polozaj);
  }
});

// Spodnja vrstica na telefonu: skrita, dokler je na zaslonu že drug poziv.
const hitro = document.querySelector('.hitro');
const vidniPozivi = new Set();
const opazovalec = new IntersectionObserver((vnosi) => {
  vnosi.forEach((v) => vidniPozivi[v.isIntersecting ? 'add' : 'delete'](v.target));
  hitro.toggleAttribute('data-skrito', vidniPozivi.size > 0);
});
document.querySelectorAll('[data-brez-hitrega]').forEach((el) => opazovalec.observe(el));

// Izbira paketa v ceniku izpolni obrazec.
document.querySelectorAll('[data-storitev]').forEach((gumb) => {
  gumb.addEventListener('click', () => {
    const izbira = document.getElementById('storitev');
    izbira.value = gumb.dataset.storitev;
    preveri(izbira);
  });
});

// Oddaja povpraševanja brez zapuščanja strani.
const obrazec = document.getElementById('obrazec');
const sporocila = {
  ime: 'Vpišite ime in priimek.',
  stik: 'Vpišite telefonsko številko ali e-pošto, da vas lahko pokličem ali vam pišem.',
  avto: 'Vpišite znamko, model in letnik vozila.',
  storitev: 'Izberite storitev.',
};
const jeStik = (v) => /\S+@\S+\.\S+/.test(v) || v.replace(/\D/g, '').length >= 8;
const preveri = (polje) => {
  const v = polje.value.trim();
  let napaka = v ? '' : sporocila[polje.id];
  if (v && polje.id === 'stik' && !jeStik(v)) napaka = 'Preverite številko ali e-pošto, videti je nepopolna.';
  document.getElementById(`${polje.id}-napaka`).textContent = napaka;
  if (napaka) polje.setAttribute('aria-invalid', 'true');
  else polje.removeAttribute('aria-invalid');
  return !napaka;
};
const polja = obrazec ? Object.keys(sporocila).map((id) => document.getElementById(id)) : [];
// Med klikom na oddajo ne vrivamo napak, sicer se gumb premakne izpod kazalca.
let oddaja = false;
obrazec?.querySelector('[type="submit"]').addEventListener('pointerdown', () => { oddaja = true; });
['pointerup', 'pointercancel'].forEach((d) => addEventListener(d, () => { oddaja = false; }));
polja.forEach((polje) => {
  polje.addEventListener('blur', () => { if (!oddaja && polje.value.trim()) preveri(polje); });
  polje.addEventListener('input', () => { if (polje.hasAttribute('aria-invalid')) preveri(polje); });
});
if (obrazec) obrazec.noValidate = true;

obrazec?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const napacna = polja.filter((polje) => !preveri(polje));
  if (napacna.length) { napacna[0].focus(); return; }
  const gumb = obrazec.querySelector('[type="submit"]');
  const stanje = obrazec.querySelector('.stanje');
  const sporoci = (vrsta, besedilo) => { stanje.dataset.vrsta = vrsta; stanje.textContent = besedilo; };
  gumb.disabled = true;
  sporoci('', 'Pošiljam povpraševanje …');
  try {
    const odgovor = await fetch(obrazec.action, {
      method: 'POST', body: new FormData(obrazec), headers: { Accept: 'application/json' },
    });
    const podatki = await odgovor.json();
    if (!odgovor.ok || !podatki.success) throw new Error(podatki.message);
    obrazec.reset();
    sporoci('uspeh', 'Povpraševanje je poslano. V najkrajšem času vam potrdim termin.');
  } catch {
    sporoci('napaka', 'Povpraševanje ni bilo poslano. Poskusite znova ali pokličite 041 272 756.');
  } finally {
    gumb.disabled = false;
  }
});

// Galerija: filter in povečan pogled.
const filtri = document.querySelectorAll('[data-filter]');
filtri.forEach((gumb) => {
  gumb.addEventListener('click', () => {
    filtri.forEach((f) => f.setAttribute('aria-pressed', f === gumb));
    document.querySelectorAll('[data-vrsta-dela]').forEach((el) => {
      el.hidden = gumb.dataset.filter !== 'vse' && el.dataset.vrstaDela !== gumb.dataset.filter;
    });
  });
});

const pogled = document.getElementById('pogled');
if (pogled) {
  const slika = pogled.querySelector('img');
  const napis = pogled.querySelector('p');
  let vidne = [];
  let i = 0;
  const prikazi = (n) => {
    i = (n + vidne.length) % vidne.length;
    const izvor = vidne[i].querySelector('img');
    const brezAvif = izvor.currentSrc.endsWith('.webp');
    slika.src = brezAvif ? vidne[i].dataset.velika.replace('.avif', '.webp') : vidne[i].dataset.velika;
    slika.alt = izvor.alt;
    napis.textContent = izvor.alt;
  };
  document.querySelectorAll('[data-velika]').forEach((gumb) => {
    gumb.addEventListener('click', () => {
      vidne = [...document.querySelectorAll('[data-velika]')].filter((g) => !g.hidden);
      prikazi(vidne.indexOf(gumb));
      pogled.showModal();
    });
  });
  pogled.querySelector('.nazaj').addEventListener('click', () => prikazi(i - 1));
  pogled.querySelector('.naprej').addEventListener('click', () => prikazi(i + 1));
  pogled.querySelector('.zapri').addEventListener('click', () => pogled.close());
  pogled.addEventListener('click', (e) => { if (e.target === pogled || e.target === slika) pogled.close(); });
  pogled.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') prikazi(i - 1);
    if (e.key === 'ArrowRight') prikazi(i + 1);
  });
}
