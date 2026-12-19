/* La signature du site : étapes peintes au défilement, engagements, menu, numéro de téléphone, enseigne.
   Tout le contenu se lit sans ce fichier. */
(() => {
  const html = document.documentElement, anime = html.classList.contains('anime');
  const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];

  // ----- menu du téléphone
  const tiroir = $('.tiroir');
  if (tiroir) {
    const s = $('summary', tiroir); $$('li', tiroir).forEach((l, i) => l.style.setProperty('--i', i));
    tiroir.addEventListener('toggle', () => { s.textContent = tiroir.open ? 'Fermer' : 'Menu'; });
    addEventListener('pagehide', () => { tiroir.open = false; });
    matchMedia('(min-width:68.01em)').addEventListener('change', () => { tiroir.open = false; });
  }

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
