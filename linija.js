// Ena črta iz logotipa, ki se riše med pomikanjem: žaromet, sedež, kolo, cenik in na koncu avto.
(() => {
  const main = document.getElementById('vsebina');
  const drsnik = main.querySelector('.vstop .drsnik');
  const naslov = main.querySelector('.vstop h1');
  const friz = main.querySelector('.friz');
  const paketi = main.querySelector('.paketi');
  const avto = main.querySelector('.avto-linija');
  const logotip = document.querySelector('.glava .znak');
  const brezGibanja = matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('ima-linijo');

  const NS = 'http://www.w3.org/2000/svg';
  const ustvari = (ime, lastnosti = {}, stars = null) => {
    const el = document.createElementNS(NS, ime);
    Object.entries(lastnosti).forEach(([k, v]) => el.setAttribute(k, v));
    stars?.append(el);
    return el;
  };
  const svg = ustvari('svg', { class: 'linija', 'aria-hidden': 'true' });
  const risba = ustvari('g', {}, svg);
  const zvezda = ustvari('g', { class: 'zvezda' }, svg);
  ustvari('path', { d: 'M0-52C3-12 10-5 44 0C10 5 3 12 0 44C-3 12-10 5-44 0C-10-5-3-12 0-52Z' }, zvezda);
  main.append(svg);

  // Obris žarometa v koordinatah fotografije 1680 × 1120.
  const ZAROMET = [[10, 915], [40, 835], [90, 750], [150, 665], [240, 560], [340, 450], [440, 360], [560, 285], [700, 225], [850, 185], [1000, 165], [1120, 158], [1230, 168], [1290, 200], [1320, 290], [1345, 400], [1350, 480], [1335, 555], [1290, 605], [1180, 655], [1000, 715], [800, 770], [600, 825], [400, 868], [200, 900], [60, 920], [10, 915]];

  const t = (n) => n.toFixed(1);
  const gladko = (p) => p.slice(1).reduce((d, b, i) => {
    const a = p[i], z = p[i - 1] ?? a, n = p[i + 2] ?? b;
    return `${d}C${t(a[0] + (b[0] - z[0]) / 6)} ${t(a[1] + (b[1] - z[1]) / 6)} ${t(b[0] - (n[0] - a[0]) / 6)} ${t(b[1] - (n[1] - a[1]) / 6)} ${t(b[0])} ${t(b[1])}`;
  }, `M${t(p[0][0])} ${t(p[0][1])}`);
  const zaobljeno = (p, r = 22) => {
    let d = `M${t(p[0][0])} ${t(p[0][1])}`;
    for (let i = 1; i < p.length - 1; i += 1) {
      const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
      const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
      const q = Math.min(r, la / 2, lc / 2);
      d += `L${t(b[0] + ((a[0] - b[0]) / la) * q)} ${t(b[1] + ((a[1] - b[1]) / la) * q)}Q${t(b[0])} ${t(b[1])} ${t(b[0] + ((c[0] - b[0]) / lc) * q)} ${t(b[1] + ((c[1] - b[1]) / lc) * q)}`;
    }
    return `${d}L${t(p.at(-1)[0])} ${t(p.at(-1)[1])}`;
  };
  // Pot v lokalnih koordinatah premakne in poveča: pari števil so točke.
  const postavi = (d, x, y, m) => {
    let i = 0;
    return d.replace(/-?\d+(\.\d+)?/g, (n) => ` ${t(+n * m + (i++ % 2 ? y : x))}`);
  };

  let odseki = [];
  let dolzina = 0;
  let konecZarometa = 0;
  let velikostZvezde = 1;
  let s = 0;
  let cilj = 0;
  let zanka = 0;
  let prej = 0;
  let uvod = null;

  const zgradi = () => {
    const delez = dolzina ? s / dolzina : 0;
    const m = main.getBoundingClientRect();
    const okvir = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - m.left, y: r.top - m.top, w: r.width, h: r.height }; };
    const w = m.width;
    svg.setAttribute('width', w);
    svg.setAttribute('height', m.height);
    risba.replaceChildren();
    odseki = [];
    dolzina = 0;
    let citanje = 0;

    // Vsak odsek ima svoj pas pomikanja, do katerega mora biti narisan.
    const dodaj = (d, doY, razred = '', veje = []) => {
      const poti = razred === 'nevidna' ? [] : ['sij', 'jedro'].map((v) => ustvari('path', { d, class: `${v} ${razred}` }, risba));
      const pot = poti[0] ?? ustvari('path', { d });
      const l = pot.getTotalLength();
      const odsek = { pot, poti, l, od: dolzina, y0: citanje, y1: Math.max(citanje, doY), veje: veje.map(([vd, a, b]) => {
        const vp = ['sij', 'jedro'].map((v) => ustvari('path', { d: vd, class: `${v} ${razred}` }, risba));
        return { poti: vp, l: vp[0].getTotalLength(), a, b };
      }) };
      odseki.push(odsek);
      dolzina += l;
      citanje = odsek.y1;
    };

    const dz = okvir(drsnik), lg = okvir(logotip), pk = okvir(paketi), fr = okvir(friz), av = okvir(avto);
    const rob = pk.x / 2 > 40 ? pk.x - 30 : pk.x / 2;
    const levo = rob, desno = w - rob;
    const vstopDno = okvir(main.querySelector('.vstop')).h;

    // 1. Iz logotipa do žarometa in okoli njega.
    const k = Math.max(dz.w / 1680, dz.h / 1120);
    const luc = ZAROMET.map(([x, y]) => [dz.x + (dz.w - 1680 * k) / 2 + x * k, dz.y + (dz.h - 1120 * k) / 2 + y * k]);
    const [kx, ky] = luc[0];
    const lx = lg.x + lg.w / 2;
    const obFotografiji = dz.x > 50;
    const gx = obFotografiji ? dz.x - 22 : levo;
    if (obFotografiji) {
      const y = Math.min(46, okvir(naslov).y - 22);
      dodaj(`${zaobljeno([[lx, 0], [lx, y], [gx, y], [gx, ky - 60]], 28)}C${t(gx)} ${t(ky - 18)} ${t(kx - 16)} ${t(ky)} ${t(kx)} ${t(ky)}`, 0, 'svetla');
    } else {
      dodaj(`M${t(lx)} 0C${t(lx)} ${t(ky * 0.45)} ${t(gx)} ${t(ky * 0.55)} ${t(kx)} ${t(ky)}`, 0, 'svetla');
    }
    dodaj(gladko(luc), ky, 'svetla');
    konecZarometa = dolzina;

    // 2. Do storitev: sedež in kolo na skupni talni črti.
    dodaj(`M${t(kx)} ${t(ky)}C${t(kx - 10)} ${t(ky + 4)} ${t(gx)} ${t(ky + 14)} ${t(gx)} ${t(ky + 44)}L${t(gx)} ${t(vstopDno)}`, vstopDno, 'svetla');
    const tla = fr.y + fr.h;
    const mera = fr.h / 160;
    const sx = fr.x + fr.w * 0.2, cx = fr.x + fr.w * 0.72, r = 62 * mera;
    dodaj(zaobljeno([[gx, vstopDno], [gx, tla], [sx, tla]]), tla - 60);
    const sedez = 'M0 0L36 0C46 0 48 -6 46 -20C36 -44 20 -78 12 -106C10 -115 13 -119 20 -120L24 -121L22 -129C14 -128 11 -132 10 -138L8 -150C7 -157 10 -160 16 -161L28 -163C34 -164 37 -161 38 -155L41 -142C42 -135 40 -132 34 -131L31 -131L33 -123L40 -124C48 -125 52 -121 54 -113C60 -90 66 -76 78 -60C98 -62 122 -72 142 -72C158 -72 160 -50 146 -44C136 -40 130 -34 130 -20L130 -10C130 -2 134 0 144 0L160 0';
    dodaj(postavi(sedez, sx, tla, mera), tla + 10, '', [
      [postavi('M46 -22C72 -28 108 -34 142 -43', sx, tla, mera), 0.7, 0.95],
      [postavi('M28 -106C36 -80 46 -60 60 -42', sx, tla, mera), 0.5, 0.75],
    ]);
    dodaj(`M${t(sx + 160 * mera)} ${t(tla)}L${t(cx)} ${t(tla)}`, tla + 30);
    const cy = tla - r;
    const krog = (q) => `M${t(cx)} ${t(cy + q)}A${t(q)} ${t(q)} 0 1 0 ${t(cx)} ${t(cy - q)}A${t(q)} ${t(q)} 0 1 0 ${t(cx)} ${t(cy + q)}`;
    const kraki = [0, 1, 2, 3, 4].map((i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5, tc = (o, q) => `${t(cx + Math.cos(a + o) * q)} ${t(cy + Math.sin(a + o) * q)}`;
      return [`M${tc(-0.5, r * 0.15)}L${tc(-0.17, r * 0.7)}M${tc(0.5, r * 0.15)}L${tc(0.17, r * 0.7)}`, 0.45 + i * 0.08, 0.68 + i * 0.08];
    });
    dodaj(krog(r), tla + 120, '', [[krog(r * 0.72), 0.15, 0.85], [krog(r * 0.13), 0.4, 0.6], ...kraki]);

    // 3. Cenik: črta med paketi.
    const meje = [...paketi.children].map((p) => okvir(p).y + 0.5);
    meje.push(pk.y + pk.h - 0.5);
    let x = desno;
    dodaj(zaobljeno([[cx, tla], [desno, tla], [desno, meje[0] - 30]]), meje[0] - 70);
    meje.forEach((y, i) => {
      const nx = x === desno ? levo : desno;
      const naprej = meje[i + 1] ? meje[i + 1] - 30 : y + 30;
      dodaj(zaobljeno([[x, y - 30], [x, y], [nx, y], [nx, y + 30]]), y + 70);
      if (meje[i + 1]) dodaj(`M${t(nx)} ${t(y + 30)}L${t(nx)} ${t(naprej)}`, meje[i + 1] - 70);
      x = nx;
    });

    // 4. Avto iz logotipa. Zvezda na koncu skoči na svoje mesto.
    const a = av.w / 716;
    const A = (d) => postavi(d, av.x, av.y, a);
    const cesta = av.y + 206 * a;
    const zadnja = meje.at(-1) + 30;
    dodaj(zaobljeno([[x, zadnja], [x, cesta], [av.x + 20 * a, cesta]]), cesta - 130);
    dodaj(A('M20 206C-6 206 -14 170 5 152C40 124 90 103 160 103C190 103 205 103 221 101C290 55 325 34 395 34C470 34 560 62 650 95C675 100 705 102 711 119'), cesta + 10, 'avto', [
      [A('M221 103C320 104 440 103 480 100C520 95 550 88 565 80'), 0.45, 0.85],
      [A('M68 196C64 124 168 124 170 198'), 0.15, 0.4],
      [A('M509 196C506 118 622 118 623 203'), 0.7, 0.95],
    ]);
    dodaj(A('M711 119C712 80 690 55 667 55'), cesta + 40, 'nevidna');
    velikostZvezde = a;
    s = delez * dolzina;
    doloci();
  };

  const doloci = () => {
    const y = scrollY + innerHeight * 0.7 - (main.getBoundingClientRect().top + scrollY);
    let c = dolzina;
    for (const o of odseki) {
      if (y < o.y1) { c = o.od + o.l * Math.max(0, (y - o.y0) / (o.y1 - o.y0 || 1)); break; }
    }
    cilj = Math.max(konecZarometa, c);
    if (brezGibanja.matches) { uvod = null; cilj = dolzina; s = dolzina; narisi(); } else zazeni();
  };

  const nastaviPoti = (poti, l, p) => poti.forEach((el) => {
    el.style.visibility = p > 0 ? 'visible' : 'hidden';
    el.style.strokeDasharray = p >= 1 ? 'none' : `${l} ${l + 10}`;
    el.style.strokeDashoffset = p >= 1 ? 0 : l * (1 - p);
  });
  const narisi = () => {
    let konica = null;
    odseki.forEach((o) => {
      const p = Math.min(1, Math.max(0, (s - o.od) / o.l));
      if (p > 0) konica = [o, p];
      if (p === o.p) return;
      o.p = p;
      nastaviPoti(o.poti, o.l, p);
      o.veje.forEach((v) => nastaviPoti(v.poti, v.l, Math.min(1, Math.max(0, (p - v.a) / (v.b - v.a)))));
    });
    const konec = s >= dolzina - 0.5;
    main.classList.toggle('narisano', konec);
    if (!konica) { zvezda.style.opacity = 0; return; }
    const [o, p] = konica;
    const tocka = o.pot.getPointAtLength(o.l * p);
    const zadnji = o === odseki.at(-1);
    const mera = zadnji ? 0.2 + (velikostZvezde - 0.2) * p : 0.2;
    zvezda.style.opacity = 1;
    zvezda.classList.toggle('svetla', s < (odseki[2]?.od ?? 0) + (odseki[2]?.l ?? 0));
    zvezda.setAttribute('transform', `translate(${t(tocka.x)} ${t(tocka.y)}) scale(${mera.toFixed(3)})`);
  };

  const korak = (cas) => {
    const dt = Math.min(50, cas - (prej || cas));
    prej = cas;
    if (uvod) {
      uvod.zacetek ??= cas;
      const x = Math.min(1, Math.max(0, (cas - uvod.zacetek - 250) / 2400));
      s = konecZarometa * (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);
      if (x === 1 || cilj > konecZarometa + innerHeight) uvod = null;
    } else {
      s += (cilj - s) * (1 - Math.exp(-dt / 130));
      if (Math.abs(cilj - s) < 0.5) s = cilj;
    }
    narisi();
    if (uvod || s !== cilj) zanka = requestAnimationFrame(korak);
    else { zanka = 0; prej = 0; }
  };
  const zazeni = () => { if (!zanka) zanka = requestAnimationFrame(korak); };

  if (!brezGibanja.matches) uvod = {};
  let cakaPostavitev = 0;
  const obnovi = () => {
    cancelAnimationFrame(cakaPostavitev);
    cakaPostavitev = requestAnimationFrame(zgradi);
  };
  zgradi();
  new ResizeObserver(obnovi).observe(main);
  document.fonts?.ready.then(obnovi);
  addEventListener('scroll', doloci, { passive: true });
  addEventListener('resize', obnovi);
  brezGibanja.addEventListener('change', obnovi);
})();
