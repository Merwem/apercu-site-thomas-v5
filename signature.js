/* La signature du site : étapes peintes au défilement, engagements, menu, numéro de téléphone, enseigne.
   Tout le contenu se lit sans ce fichier. */
(() => {
  const html = document.documentElement, anime = html.classList.contains('anime');
  const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];

  // ----- menus : celui du téléphone et « Prestations » sur ordinateur.
  // La classe « deplie » porte l'état voulu, le style s'en sert pour animer. Un nouvel appui en route repart dans l'autre sens.
  // « open » n'est retiré qu'à la fin de la fermeture, sinon le menu disparaîtrait d'un coup.
  const menus = $$('header details').map(d => {
    const s = $('summary', d), panneau = s.nextElementSibling, plein = d.classList.contains('tiroir');
    let fin = 0, garde = null;
    const deplie = () => d.classList.contains('deplie');
    const fermer = (net, rendre) => {
      if (garde) { const g = garde; garde = null; g.destroy(); }
      if (!d.open) return;
      const avant = deplie(); d.classList.remove('deplie'); if (plein) html.classList.remove('menu-ouvert');
      if (rendre && avant) s.focus({ preventScroll: true });
      if (net) { clearTimeout(fin); fin = 0; d.open = false; } else if (!fin) fin = setTimeout(() => { fin = 0; if (!deplie()) d.open = false; }, plein ? 430 : 230);
    };
    const ouvrir = () => {
      if (deplie()) return;
      clearTimeout(fin); fin = 0; menus.forEach(m => { if (m.d !== d) m.fermer(); });
      if (plein) { d.style.setProperty('--haut', $('.tete').getBoundingClientRect().bottom + 'px'); html.classList.add('menu-ouvert'); }
      d.open = true; panneau.getBoundingClientRect(); // l'état replié est calculé avant de déplier, sinon rien ne s'anime
      d.classList.add('deplie');
      // bouton Retour d'Android : il ferme le menu au lieu de quitter la page
      if (plein && 'CloseWatcher' in window) try { garde = new CloseWatcher(); garde.onclose = () => { garde = null; fermer(false, true); }; } catch { garde = null; }
    };
    $$('li', d).forEach((l, i) => l.style.setProperty('--i', i));
    const dejaOuvert = d.open; // ouvert avant l'arrivée de ce script, sur un réseau lent
    d.classList.add('pret');
    if (dejaOuvert) setTimeout(ouvrir);
    if (plein) addEventListener('resize', () => { if (deplie()) d.style.setProperty('--haut', $('.tete').getBoundingClientRect().bottom + 'px'); });
    s.addEventListener('click', e => { e.preventDefault(); deplie() ? fermer() : ouvrir(); });
    d.addEventListener('toggle', () => { if (d.open && !deplie() && !fin) ouvrir(); }); // ouvert par le navigateur (recherche dans la page)
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape' && deplie()) { e.preventDefault(); fermer(false, true); }
      if (e.key !== 'Tab' || !plein || !deplie()) return;
      const l = [s, ...$$('a', panneau)], k = l.indexOf(document.activeElement), v = e.shiftKey ? k - 1 : k + 1;
      if (v < 0 || v >= l.length) { e.preventDefault(); l[(v + l.length) % l.length].focus(); }
    });
    if (!plein) d.addEventListener('focusout', e => { if (e.relatedTarget && !d.contains(e.relatedTarget)) fermer(); });
    document.addEventListener('click', e => { if (!d.contains(e.target)) fermer(); });
    panneau.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const u = new URL(a.href), ici = p => p.replace(/\/$/, '/index.html');
      // déjà sur cette page : on referme et on remonte, sans la recharger
      if (u.origin === location.origin && ici(u.pathname) === ici(location.pathname) && u.search === location.search) { e.preventDefault(); fermer(false, true); scrollTo({ top: 0, behavior: anime ? 'smooth' : 'instant' }); }
      else if (a.target === '_blank' || !/^(http|file)/.test(u.protocol)) fermer();
    });
    // rien à faire défiler dans le menu : le doigt ne doit pas bouger la page dessous
    if (plein) panneau.addEventListener('touchmove', e => { if (e.touches.length === 1 && panneau.scrollHeight <= panneau.clientHeight) e.preventDefault(); }, { passive: false });
    return { d, fermer };
  });
  const net = () => menus.forEach(m => m.fermer(true));
  addEventListener('pagehide', net); addEventListener('pageshow', e => { if (e.persisted) net(); }); addEventListener('popstate', net);
  matchMedia('(min-width:68.01em)').addEventListener('change', net);

  // ----- numéro de téléphone : deux par deux pendant la saisie, et une coche quand il est complet
  $$('form [type=tel]').forEach(c => {
    const bloc = c.closest('.champ'); c.insertAdjacentHTML('afterend', '<svg class="coche" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>');
    const voir = () => bloc.classList.toggle('complet-tel', /^(0|\+33|0033)[1-9]\d{8}$/.test(c.value.replace(/[\s.\-()]/g, '')));
    c.addEventListener('input', e => {
      const n = c.value.replace(/[\s.]/g, '');
      // seulement quand on écrit à la fin : corriger un chiffre au milieu ne déplace pas le curseur
      if (!(e.inputType || '').startsWith('delete') && c.selectionStart === c.value.length && /^0\d{1,9}$/.test(n)) c.value = n.replace(/(\d{2})(?=\d)/g, '$1 ');
      voir();
    });
    c.addEventListener('change', voir); if (c.form) c.form.addEventListener('reset', () => bloc.classList.remove('complet-tel')); voir();
  });

  if (!anime || !('IntersectionObserver' in window)) return;

  // ----- engagements : celui qui passe au milieu de l'écran s'allume
  const mots = $$('.valeurs li');
  if (mots.length) { const o = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('vif', e.isIntersecting)), { rootMargin: '-32% 0px -38% 0px' }); mots.forEach(m => o.observe(m)); }

  // ----- photo de Thomas : masquée au départ, elle n'est donc pas visible pour l'observateur ; on surveille son cadre
  const cadre = $('.recit-thomas');
  if (cadre) { const o = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { $('img', cadre).classList.add('vu'); o.disconnect(); } }, { rootMargin: '0px 0px -22% 0px' }); o.observe(cadre); }

  // ----- enseigne
  const ens = $('.enseigne');
  if (ens) { const o = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { ens.classList.add('vu'); o.disconnect(); } }, { threshold: .25 }); o.observe(ens); }

  // ----- étapes : le rouleau suit le défilement et laisse sa bande peinte
  const liste = $('.etapes');
  if (liste) {
    const bande = $('.bande i', liste), rouleau = $('.petit-rouleau', liste), pas = $$('li', liste);
    let H = 0, haut = 0, hauts = [], prevu = false, actif = false, p = -1;
    const mesurer = () => { H = liste.offsetHeight; haut = liste.getBoundingClientRect().top + scrollY; hauts = pas.map(l => l.offsetTop + 30); p = -1; suivre(); };
    const suivre = () => {
      prevu = false; const n = Math.min(1, Math.max(0, (scrollY + innerHeight * .62 - haut) / H)); if (n === p) return; p = n;
      bande.style.transform = `scaleY(${n})`; rouleau.style.transform = `translate3d(0,${n * H}px,0)`;
      pas.forEach((l, i) => l.classList.toggle('peinte', n * H > hauts[i]));
    };
    addEventListener('scroll', () => { if (actif && !prevu) { prevu = true; requestAnimationFrame(suivre); } }, { passive: true });
    new IntersectionObserver(l => { actif = l.at(-1).isIntersecting; if (actif) mesurer(); else suivre(); }, { rootMargin: '40% 0px' }).observe(liste);
    new ResizeObserver(mesurer).observe(document.body); mesurer();
  }
})();
