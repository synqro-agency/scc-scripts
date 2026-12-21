(() => {
  if ((window.scc ??= {}).contact) return;
  window.scc.contact = true;

  const form = document.querySelector('.contact-card');
  if (!form) return;

  const placeholders = {
    'contact-nom': 'Nom…',
    'contact-prenom': 'Prénom…',
    'contact-email': 'Email…',
    'contact-message': 'Votre message…',
  };

  const placeholdersParDefaut = new Set(['', 'Example Text']);

  for (const [id, texte] of Object.entries(placeholders)) {
    const champ = form.querySelector(`#${id}`);
    if (champ && placeholdersParDefaut.has(champ.getAttribute('placeholder') ?? '')) {
      champ.setAttribute('placeholder', texte);
    }
  }

  const objet = form.querySelector('#contact-objet');
  if (!objet) return;

  const preselectionner = () => {
    if (new URLSearchParams(location.search).get('objet') !== 'location') return;
    const option = [...objet.options].find(({ text }) => /location|emplacement/i.test(text));
    if (option) objet.value = option.value;
  };

  const optionsParDefaut = new Set(['Select one...', 'First choice', 'Second choice', 'Third choice']);
  if ([...objet.options].some(({ text }) => !optionsParDefaut.has(text.trim()))) {
    preselectionner();
    return;
  }

  const objets = [
    'Question générale',
    'Objet perdu ou trouvé',
    'Enseignes et commerces',
    'Événements et animations',
    'Location d\'emplacement',
    'Autre',
  ];

  objet.replaceChildren(new Option('Sélectionner un objet', ''));
  for (const valeur of objets) objet.append(new Option(valeur, valeur));
  preselectionner();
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
