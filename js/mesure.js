/* Mesure des visites avec GoatCounter, sans cookie ni script extérieur : chaque visite envoie l'adresse de la page et le site d'où l'on vient, rien d'autre.
   Commun au site, à « Ma semaine de repas » et aux ateliers, qui comptent aussi leurs étapes avec mesure('nom', 'titre lisible').
   COMPTEUR est la seule valeur à renseigner : le nom choisi sur goatcounter.com (« exemple » pour exemple.goatcounter.com). Vide, rien n'est envoyé. */
(() => {
  'use strict';
  const COMPTEUR = 'repas';
  /* visites non comptées dans ce navigateur, sur demande (bouton de la page Confidentialité) ; même clé que GoatCounter */
  const CLE = 'skipgc';
  const refus = () => { try { return localStorage.getItem(CLE) === 't'; } catch (e) { return false; } };
  const local = /^(localhost|127\.|10\.|192\.168\.|\[::1\]|$)/.test(location.hostname);
  function envoyer(donnees) {
    if (!COMPTEUR || local || navigator.webdriver || window !== window.top || refus()) return;
    const url = `https://${COMPTEUR}.goatcounter.com/count?` + new URLSearchParams({ ...donnees, rnd: Math.random().toString(36).slice(2, 7) });
    try { if (navigator.sendBeacon?.(url)) return; } catch (e) { /* image ci-dessous */ }
    new Image().src = url;
  }
  window.mesure = (nom, titre = nom) => envoyer({ p: nom, t: titre, e: 'true' });

  /* D'où l'on vient, sans ce qui suit le « ? » : l'adresse de l'atelier de site contient le nom et le métier du visiteur */
  const venant = () => document.referrer.replace(/[?#].*$/, '');

  /* la visite, une fois la page vraiment affichée (pas dans un onglet ouvert en arrière-plan) */
  const visite = () => {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', visite);
    envoyer({ p: location.pathname.replace(/index\.html$/, ''), t: document.title, r: venant() });
  };
  document.addEventListener('visibilitychange', visite);
  visite();

  const b = document.querySelector('[data-mesure]');
  if (!b) return;
  const dire = () => { b.textContent = refus() ? b.dataset.oui : b.dataset.non; };
  b.addEventListener('click', () => {
    try { if (refus()) localStorage.removeItem(CLE); else localStorage.setItem(CLE, 't'); } catch (e) { /* stockage bloqué */ }
    dire();
  });
  dire(); b.hidden = false;
})();
