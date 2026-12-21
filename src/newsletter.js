(() => {
  if ((window.scc ??= {}).newsletter) return;
  window.scc.newsletter = true;

  const champ = document.querySelector('.newsletter-input');
  if (champ && !champ.getAttribute('placeholder')) {
    champ.setAttribute('placeholder', 'Votre adresse email');
  }
})();

(() => {
  if ((window.scc ??= {}).formulaires) return;
  window.scc.formulaires = true;

  const ANTIROBOT = 'https://challenges.cloudflare.com/turnstile/';
  const GESTES = ['focusin', 'pointerover', 'touchstart'];
  const tete = document.head;
  const ajouter = tete.appendChild.bind(tete);
  let retenu = null;
  let demande = false;

  const liberer = ({ target }) => {
    if (!target.closest?.('.w-form')) return;
    demande = true;
    for (const geste of GESTES) document.removeEventListener(geste, liberer, true);
    delete tete.appendChild;
    if (retenu) ajouter(retenu);
  };

  tete.appendChild = (noeud) => {
    if (!demande && noeud.src?.startsWith(ANTIROBOT)) {
      retenu = noeud;
      return noeud;
    }
    return ajouter(noeud);
  };

  for (const geste of GESTES) document.addEventListener(geste, liberer, { capture: true, passive: true });

  for (const formulaire of document.querySelectorAll('form[data-turnstile-sitekey]')) {
    const place = document.createElement('div');
    formulaire.append(place);
    new MutationObserver((_, veille) => {
      if (formulaire.lastElementChild === place) return;
      veille.disconnect();
      place.remove();
    }).observe(formulaire, { childList: true });
  }
})();
