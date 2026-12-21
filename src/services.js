(() => {
  if ((window.scc ??= {}).services) return;
  window.scc.services = true;

  const brancher = (item) => {
    const tete = item.querySelector('.service-head');
    const corps = item.querySelector('.service-body');
    if (!tete || !corps) return;

    item.classList.remove('is-open');
    tete.setAttribute('role', 'button');
    tete.setAttribute('tabindex', '0');
    tete.setAttribute('aria-expanded', 'false');

    const interieur = corps.querySelector('.service-body-inner');
    const reserve = document.createDocumentFragment();
    if (interieur) reserve.append(...interieur.childNodes);

    const basculer = () => {
      const suivant = !item.classList.contains('is-open');
      if (suivant && interieur && reserve.childNodes.length) {
        interieur.append(reserve);
        corps.getBoundingClientRect();
      }
      item.classList.toggle('is-open', suivant);
      tete.setAttribute('aria-expanded', String(suivant));
    };

    tete.addEventListener('click', basculer);
    tete.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      basculer();
    });
  };

  const init = () => document.querySelectorAll('.service-item').forEach(brancher);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
