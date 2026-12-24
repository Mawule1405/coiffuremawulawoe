/* Coiffure Mawulawoè */
(function () {
  'use strict';

  // Changer le numéro ici ET dans index.html (liens « tel: » et « wa.me »)
  var NUMERO = '22872027516';
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu sur téléphone ---------- */
  var menuBouton = document.querySelector('.menu-bouton');
  var menu = document.getElementById('menu');

  function ouvrirMenu(ouvert) {
    menu.classList.toggle('ouvert', ouvert);
    menuBouton.setAttribute('aria-expanded', String(ouvert));
    menuBouton.textContent = ouvert ? 'Fermer' : 'Menu';
  }
  menuBouton.addEventListener('click', function () {
    ouvrirMenu(!menu.classList.contains('ouvert'));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) ouvrirMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('ouvert')) {
      ouvrirMenu(false);
      menuBouton.focus();
    }
  });

  /* ---------- Rideau de tresses ---------- */
  var rideau = document.querySelector('.rideau');
  var photo = document.querySelector('.accueil-photo');
  // Position finale (en %) et longueur de chaque tresse : elles encadrent la photo
  var FINALES = [
    [-1, 92], [4, 74], [9, 52], [14, 33], [19, 17],
    [77, 14], [82, 27], [87, 45], [92, 66], [97, 86]
  ];
  var tresses = FINALES.map(function (f, i) {
    var t = document.createElement('span');
    t.className = 'tresse';
    t.style.setProperty('--l', 'clamp(1.1rem, 2.4vw, 2.1rem)');
    t.style.setProperty('--depart', (i * 10 + 2.5) + '%');
    t.style.setProperty('--arrivee', f[0] + '%');
    t.style.setProperty('--h', f[1] + '%');
    rideau.appendChild(t);
    return { el: t, x: f[0] / 100 };
  });

  if (calme) {
    rideau.classList.add('ouvert', 'pose');
  } else {
    setTimeout(function () { rideau.classList.add('ouvert'); }, 450);
    setTimeout(function () { rideau.classList.add('pose'); }, 2100);

    // Les tresses s'écartent du doigt ou de la souris
    var attente = false;
    photo.addEventListener('pointermove', function (e) {
      if (attente) return;
      attente = true;
      requestAnimationFrame(function () {
        attente = false;
        var r = photo.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        tresses.forEach(function (t) {
          var ecart = t.x + 0.02 - px;
          var force = Math.max(0, 1 - Math.abs(ecart) / 0.28);
          t.el.style.setProperty('--vent', (ecart < 0 ? 1 : -1) * force * 7 + 'deg');
        });
      });
    });
    photo.addEventListener('pointerleave', function () {
      tresses.forEach(function (t) { t.el.style.setProperty('--vent', '0deg'); });
    });
  }

  /* ---------- Vidéo ---------- */
  var video = document.querySelector('.video video');
  var videoBouton = document.querySelector('.video-bouton');
  videoBouton.addEventListener('click', function () {
    if (video.paused) {
      video.play().catch(function () { videoBouton.textContent = 'Vidéo indisponible'; });
    } else {
      video.pause();
    }
  });
  video.addEventListener('play', function () { videoBouton.textContent = 'Mettre en pause'; });
  video.addEventListener('pause', function () { videoBouton.textContent = 'Lire la vidéo'; });

  /* ---------- Rendez-vous : le message s'écrit tout seul ---------- */
  var form = document.querySelector('.formulaire');
  var texte = form.elements.text;
  var jour = form.elements.jour;
  var phrases = {
    'Tresses fines': 'des tresses fines',
    'Nattes collées': 'des nattes collées',
    'Queue de cheval': 'une queue de cheval',
    'Tissage': 'un tissage',
    'Perruque': 'une perruque',
    'Un modèle en photo': 'une coiffure dont je vous envoie la photo'
  };
  var retouche = false; // vrai dès que la cliente modifie elle-même le message

  var auj = new Date();
  jour.min = [auj.getFullYear(), ('0' + (auj.getMonth() + 1)).slice(-2), ('0' + auj.getDate()).slice(-2)].join('-');

  function dateFr(v) {
    var p = v.split('-');
    return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function ecrire() {
    if (retouche) return;
    var prenom = form.elements.prenom.value.trim();
    var moment = form.elements.moment.value;
    var m = 'Bonjour Coiffure Mawulawoè' + (prenom ? ', je m’appelle ' + prenom : '') + '.\n';
    m += 'Je voudrais ' + phrases[form.elements.coiffure.value];
    if (jour.value) m += ', le ' + dateFr(jour.value);
    if (moment) m += (jour.value ? ' ' : ', ') + moment;
    m += '.\nEst-ce possible, et à quel prix ?';
    texte.value = m;
  }

  form.addEventListener('input', function (e) {
    if (e.target === texte) { retouche = texte.value.trim() !== ''; return; }
    ecrire();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!texte.value.trim()) { retouche = false; ecrire(); }
    var url = 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(texte.value);
    var w = window.open(url, '_blank');
    if (w) w.opener = null; else window.location.href = url;
  });

  document.querySelectorAll('[data-choix]').forEach(function (a) {
    a.addEventListener('click', function () {
      form.elements.coiffure.value = a.getAttribute('data-choix');
      retouche = false;
      ecrire();
    });
  });
  ecrire();

  /* ---------- Barre d'appel : visible hors de l'accueil et du formulaire ---------- */
  var barre = document.querySelector('.barre');
  if ('IntersectionObserver' in window) {
    var vus = new Set();
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (x) { x.isIntersecting ? vus.add(x.target) : vus.delete(x.target); });
      barre.classList.toggle('visible', vus.size === 0);
    });
    obs.observe(document.querySelector('.actions'));
    obs.observe(form);
  } else {
    barre.classList.add('visible');
  }

  document.querySelector('[data-annee]').textContent = auj.getFullYear();
})();
