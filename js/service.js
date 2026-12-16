// Pages de service : le bouton « Revoir l'exemple » relance l'illustration.
// Sans JavaScript, l'animation se joue une fois et le bouton reste caché.
{
const demo = document.querySelector('.svc-demo'), replay = document.querySelector('.svc-replay');
if (demo && replay && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  replay.hidden = false;
  replay.onclick = () => { demo.classList.remove('svc-play'); void demo.offsetWidth; demo.classList.add('svc-play'); };
}
}
