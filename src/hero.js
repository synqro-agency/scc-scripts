(() => {
  if ((window.scc ??= {}).hero) return;
  window.scc.hero = true;

  const init = () => {
    const slider = document.querySelector('.hero-slider');
    if (!slider) return;

    const image = slider.querySelector('.w-dyn-item .hero-image');
    if (image) {
      image.setAttribute('loading', 'eager');
      image.setAttribute('fetchpriority', 'high');
    }
    if (slider.children.length < 2) return;

    const enAttente = new Map();
    [...slider.children].forEach((slide, rang) => {
      const visuel = slide.querySelector('.hero-image');
      if (!rang || !visuel) return;
      const contenu = slide.querySelector('.hero-content');
      const reserve = document.createDocumentFragment();
      if (contenu) reserve.append(...contenu.childNodes);
      enAttente.set(rang, {
        visuel,
        contenu,
        reserve,
        src: visuel.getAttribute('src'),
        srcset: visuel.getAttribute('srcset'),
      });
      visuel.removeAttribute('srcset');
      visuel.removeAttribute('src');
    });
    const total = slider.children.length;
    const charger = (rang) => {
      const lot = enAttente.get(rang);
      if (!lot) return;
      enAttente.delete(rang);
      lot.contenu?.append(lot.reserve);
      lot.visuel.setAttribute('loading', 'eager');
      if (lot.srcset) lot.visuel.setAttribute('srcset', lot.srcset);
      lot.visuel.setAttribute('src', lot.src);
    };

    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const jq = window.jQuery(slider);
    let courant = 0;
    let visible = true;
    let minuterie = 0;
    const preparerSuivant = () => {
      clearTimeout(minuterie);
      if (visible) minuterie = setTimeout(() => charger((courant + 1) % total), 3500);
    };

    jq.on('beforeChange', (_, __, ___, suivant) => {
      charger(suivant);
      courant = suivant;
      preparerSuivant();
    });
    jq.on('init', () => {
      const puces = slider.querySelector('.slick-dots');
      const anticiper = ({ target }) => {
        const puce = target.closest('li');
        if (puce) charger([...puces.children].indexOf(puce));
      };
      puces?.addEventListener('pointerover', anticiper);
      puces?.addEventListener('focusin', anticiper);
      slider.addEventListener('touchstart', () => {
        charger((courant + 1) % total);
        charger((courant - 1 + total) % total);
      }, { passive: true });
    });

    jq.slick({
      fade: true,
      cssEase: 'ease',
      dots: true,
      arrows: false,
      infinite: true,
      slidesToShow: 1,
      slidesToScroll: 1,
      speed: reduit ? 0 : 600,
      autoplay: !reduit,
      autoplaySpeed: 6000,
      pauseOnHover: false,
      pauseOnFocus: true,
    });
    preparerSuivant();

    new IntersectionObserver(([entree]) => {
      if (entree.isIntersecting === visible) return;
      visible = entree.isIntersecting;
      if (!reduit) jq.slick(visible ? 'slickPlay' : 'slickPause');
      preparerSuivant();
    }).observe(slider);
  };

  const attendre = (essais) => {
    if (window.jQuery?.fn?.slick) return init();
    if (essais > 0) setTimeout(() => attendre(essais - 1), 50);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => attendre(40), { once: true });
  } else {
    attendre(40);
  }
})();
