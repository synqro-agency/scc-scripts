(() => {
  if ((window.scc ??= {}).bandeau) return;
  window.scc.bandeau = true;

  const demarrer = (piste) => {
    if (piste.dataset.pret) return;
    piste.dataset.pret = '1';

    const vitesse = Number.parseFloat(piste.getAttribute('sl-banner-speed')) || 10;
    const versDroite = piste.getAttribute('sl-banner-direction') === 'right';
    const cadre = piste.parentElement;
    const cellules = [...piste.children, ...(piste.sccReste ?? [])];
    if (!cellules.length) return;

    const largeur = piste.children[0].getBoundingClientRect().width;
    if (!largeur) return;

    const total = cellules.length;
    const modulo = (n) => ((n % total) + total) % total;
    let premier = 0;
    let animation = null;
    let visible = false;
    let fige = false;

    const reveiller = (cellule) => {
      const logo = cellule.querySelector('img');
      if (logo) logo.loading = 'eager';
      return cellule;
    };

    const besoin = () => Math.ceil(cadre.clientWidth / largeur) + 1;

    const poser = () => {
      const voulu = besoin();
      const vues = Array.from({ length: voulu }, (_, i) => {
        const cellule = cellules[modulo(premier + i)];
        return i < total ? cellule : cellule.cloneNode(true);
      });
      for (const cellule of [...piste.children]) if (!vues.includes(cellule)) cellule.remove();
      vues.forEach((cellule, i) => {
        if (piste.children[i] !== cellule) piste.insertBefore(reveiller(cellule), piste.children[i] ?? null);
        else reveiller(cellule);
      });
    };

    const pas = () => {
      const large = piste.children[0].getBoundingClientRect().width || largeur;
      const etapes = versDroite
        ? [`translateX(${-large}px)`, 'translateX(0)']
        : ['translateX(0)', `translateX(${-large}px)`];
      animation = piste.animate({ transform: etapes }, { duration: (large / vitesse) * 1000, fill: 'both' });
      if (!visible || fige) animation.pause();
      animation.onfinish = () => {
        premier = modulo(premier + (versDroite ? -1 : 1));
        poser();
        animation.cancel();
        pas();
      };
    };

    const reprendre = () => {
      if (!animation) return;
      if (visible && !fige) animation.play();
      else animation.pause();
    };

    if (versDroite) premier = modulo(-1);

    new IntersectionObserver(([entree]) => {
      visible = entree.isIntersecting;
      if (visible && !animation) {
        poser();
        pas();
      }
      reprendre();
    }).observe(cadre);

    const figer = (etat) => () => {
      fige = etat;
      reprendre();
    };
    piste.addEventListener('focusin', figer(true));
    piste.addEventListener('focusout', figer(false));
    if (piste.getAttribute('sl-banner-hover') === 'true') {
      piste.addEventListener('mouseenter', figer(true));
      piste.addEventListener('mouseleave', figer(false));
    }

    addEventListener('resize', () => {
      if (animation) poser();
    });
  };

  const init = () => document.querySelectorAll('[sl-banner-list]').forEach(demarrer);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
