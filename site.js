// Film de l'accueil : à l'arrêt quand la personne a demandé moins d'animations.
{
  const v = document.querySelector('#partie');
  if (v && matchMedia('(prefers-reduced-motion: reduce)').matches) { v.autoplay = false; v.pause(); v.controls = true; }
}

// Avant / après : deux vidéos calées au même instant, et le vrai montage dessous.
{
  const zone = document.querySelector('.lecteur');
  if (zone) {
    const C = ['#4BB8FA', '#FF5E8A', '#3DDC97', '#FFD93D', '#A67BFF', '#FF9A3D', '#5FE3E0', '#FF8FE0'], D = 15;
    // nom, début, durée, ligne, couleur
    const sons = [['Whoosh', .83, .6, 0, 5], ['Boing', 1.27, .9, 1, 0], ['Grillons', 1.75, 2.6, 0, 4], ['Pas', 3.85, 1.3, 1, 2], ['Ça monte', 5.3, .8, 0, 7], ['BOUM', 5.97, 1.6, 1, 2], ['Ça tombe', 6.17, .79, 0, 6], ['Ding', 6.7, 1.4, 2, 3], ['Bravo', 8.6, 2.6, 0, 7], ['Cœur', 10.01, 2, 1, 2], ['Porte', 11.15, 1.5, 0, 3], ['Whoosh', 13.4, .6, 1, 5], ['Trombone', 13.95, 1.05, 0, 6]];
    const extra = [['Zoom', 5.97, .5, 3, 4], ['Dessin', 6.65, 1.85, 3, 1], ['Zoom', 9.99, 1.02, 3, 4], ['Vieux film', 13.93, 1.07, 3, 5]];
    const piste = document.querySelector('.piste'), tete = piste.querySelector('.tete'), regle = piste.querySelector('input'), blocs = piste.querySelector('.blocs');
    const vids = { og: zone.querySelector('#og'), slop: zone.querySelector('#slop') }, bouton = zone.querySelector('.jouer'), choix = [...document.querySelectorAll('.choix button')];
    let quoi = 'slop';
    const v = () => vids[quoi];
    const dessiner = () => {
      blocs.replaceChildren(...(quoi === 'slop' ? [...sons, ...extra] : [['Son de la vidéo', 0, D, 0, 2]]).map(([n, a, d, l, c]) => {
        const e = document.createElement('div'); e.className = 'bloc'; e.textContent = n; e.title = n;
        e.style.cssText = `left:${a / D * 100}%;width:${d / D * 100}%;top:${7 + l * 39}px;background:${C[c]}`; return e;
      }));
    };
    const icone = () => {
      const joue = !v().paused; zone.classList.toggle('en-lecture', joue); bouton.setAttribute('aria-label', joue ? 'Pause' : 'Lecture');
      bouton.firstElementChild.innerHTML = joue ? '<path d="M7 5h6v22H7zM19 5h6v22h-6z"/>' : '<path d="M7 4v24l20-12z"/>';
    };
    const suivre = () => { const t = v().currentTime; tete.style.left = t / D * 100 + '%'; regle.value = t; regle.setAttribute('aria-valuetext', Math.round(t) + ' secondes sur 15'); if (!v().paused) requestAnimationFrame(suivre); };
    const montrer = n => {
      if (n === quoi) return; const avant = v(), t = avant.currentTime, joue = !avant.paused; avant.pause(); quoi = n;
      v().currentTime = t >= D - .1 ? 0 : t; v().hidden = false; avant.hidden = true; if (joue) v().play();
      for (const b of choix) b.setAttribute('aria-pressed', b.dataset.v === n); dessiner(); icone(); suivre();
    };
    for (const x of Object.values(vids)) { x.volume = .8; x.addEventListener('play', () => { icone(); suivre(); }); x.addEventListener('pause', icone); x.addEventListener('seeked', suivre); x.addEventListener('click', () => bouton.click()); }
    bouton.addEventListener('click', () => { if (v().paused) v().play(); else v().pause(); });
    regle.addEventListener('input', () => { v().currentTime = Math.min(+regle.value, D - .05); });
    for (const b of choix) b.addEventListener('click', () => montrer(b.dataset.v));
    dessiner(); icone();
  }
}

// Onglets de l'éditeur.
{
  const onglets = [...document.querySelectorAll('[role=tab]')], vue = document.querySelector('#vue');
  const ouvrir = o => { for (const x of onglets) { const oui = x === o; x.setAttribute('aria-selected', oui); x.tabIndex = oui ? 0 : -1; } vue.src = `media/${o.dataset.vue}.webp`; vue.alt = o.dataset.alt; vue.parentElement.setAttribute('aria-labelledby', o.id); };
  onglets.forEach((o, i) => {
    o.addEventListener('click', () => ouvrir(o));
    o.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = onglets[(i + d + onglets.length) % onglets.length]; ouvrir(n); n.focus(); });
  });
}
