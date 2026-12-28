// Scripts de la page d'accueil de vysium.ai, sortis d'index.html (PF-L0) : la politique de contenu (vercel.json)
// n'admet que les scripts du site (script-src 'self').

// Menu du téléphone et barre fixe du bas
(function(){
  var body = document.body;
  var burger = document.querySelector('.nav-burger');
  var overlay = document.getElementById('mobileMenu');
  var bar = document.getElementById('mCtaBar');

  function openMenu(){ body.classList.add('m-open'); if(burger){burger.setAttribute('aria-expanded','true');} }
  function closeMenu(){ body.classList.remove('m-open'); if(burger){burger.setAttribute('aria-expanded','false');} }

  if(burger){
    burger.addEventListener('click', function(){
      if(body.classList.contains('m-open')){ closeMenu(); } else { openMenu(); }
    });
  }
  if(overlay){
    // close when a menu link is tapped (let the anchor jump happen first)
    overlay.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ setTimeout(closeMenu, 60); });
    });
  }
  // Logo stays tappable above the overlay — close the menu before jumping to top
  var brand = document.querySelector('.brand');
  if(brand){ brand.addEventListener('click', function(){ closeMenu(); }); }

  // Esc closes the menu
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ closeMenu(); } });

  // Sticky bottom CTA: reveal after the hero, hide near the final CTA so it never doubles up
  var acces = document.getElementById('acces');
  function syncBar(){
    if(!bar) return;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var pastHero = y > 420;
    var atFinal = false;
    if(acces){
      var r = acces.getBoundingClientRect();
      atFinal = r.top < window.innerHeight * 0.85; // final CTA in view → hide bar
    }
    if(pastHero && !atFinal){ bar.classList.add('show'); } else { bar.classList.remove('show'); }
  }
  window.addEventListener('scroll', syncBar, {passive:true});
  window.addEventListener('resize', syncBar);
  syncBar();
})();

// Liste d'attente
(function(){
  var SUPABASE_URL = 'https://yawmescwysecyrvyjyjy.supabase.co';
  var SUPABASE_CLE_PUBLIQUE = 'sb_publishable_fDocFC7waAkEdTGc8_WMiQ_7lDrFMVp';

  // Envoi direct à l'API de la base, sans bibliothèque : une seule requête POST, sans cookie
  // (credentials : omit), sans rien lire ni écrire dans le stockage du navigateur.
  function sendWaitlist(email){
    return fetch(SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/waitlist', {
      method: 'POST',
      credentials: 'omit',
      headers: {
        'apikey': SUPABASE_CLE_PUBLIQUE,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ email: email })
    }).then(function(r){
      if(r.ok) return { error: null };
      return r.json().catch(function(){ return {}; }).then(function(b){
        b = b || {};
        return { error: { status: r.status, code: b.code, message: b.message, details: b.details } };
      });
    });
  }

  // Message zone injected right after the input+button row (no markup change needed)
  function messageEl(wrap){
    var el = wrap.nextElementSibling;
    if(el && el.hasAttribute && el.hasAttribute('data-waitlist-msg')) return el;
    el = document.createElement('div');
    el.setAttribute('data-waitlist-msg','');
    el.style.cssText = 'width:100%;flex-basis:100%;margin-top:12px;font-size:13.5px;line-height:1.5;text-align:inherit;position:relative;z-index:1';
    wrap.parentNode.insertBefore(el, wrap.nextSibling);
    return el;
  }
  function showMessage(wrap, text, color){
    var el = messageEl(wrap);
    el.textContent = text;
    el.style.color = color;
  }

  // Masque les phrases statiques redondantes une fois l'inscription confirmée
  function hideStaticNotes(wrap){
    var notes = wrap.parentNode.querySelectorAll('[data-waitlist-note]');
    for(var i=0;i<notes.length;i++){ notes[i].style.display='none'; }
  }

  function isDuplicate(error){
    if(!error) return false;
    if(error.status === 409 || error.code === '23505') return true;
    var m = (error.message || '') + ' ' + (error.details || '');
    return /duplicate key|already exists/i.test(m);
  }

  window.handleWaitlist = function(btn){
    var wrap = btn.parentElement;
    var input = wrap.querySelector('input[type="email"]');
    if(!input || !input.value || !input.value.includes('@')){
      if(input){
        input.style.borderColor='#e05545';
        input.focus();
        setTimeout(function(){ input.style.borderColor='rgba(212,175,55,.30)'; }, 2000);
      }
      return;
    }

    var email = input.value.trim().toLowerCase();
    var label = btn.textContent;

    // Lock the form while the request is in flight (anti double-clic)
    btn.disabled = true;
    btn.style.pointerEvents='none';
    btn.style.opacity='.7';
    btn.textContent='Envoi…';
    input.disabled = true;
    input.style.opacity='.5';
    showMessage(wrap, '', 'transparent');

    function unlock(){
      btn.disabled = false;
      btn.style.pointerEvents='';
      btn.style.opacity='';
      btn.textContent = label;
      input.disabled = false;
      input.style.opacity='';
    }

    sendWaitlist(email).then(function(res){
      // Adresse nouvelle ou déjà inscrite : même réponse (P-15, fin de l'énumération des inscrits).
      // Limite : le code d'erreur de Supabase (doublon, 23505) reste visible dans les outils du navigateur.
      if(res.error && !isDuplicate(res.error)){
        unlock();
        showMessage(wrap, 'Une erreur est survenue. Merci de réessayer dans un instant.', '#e05545');
        return;
      }
      btn.textContent='Inscrit ✓';
      hideStaticNotes(wrap);
      showMessage(wrap, 'Inscription confirmée. Vous serez prévenu à l’ouverture.', '#7fc98a');
    }).catch(function(){
      unlock();
      showMessage(wrap, 'Erreur réseau. Vérifiez votre connexion et réessayez.', '#e05545');
    });
  };
})();

// Gestionnaires d'événements, autrefois écrits dans le HTML (onfocus, onblur, onclick, onmouseover, onmouseout) :
// même code, posé ici pour que la politique de contenu (vercel.json) puisse interdire tout script en ligne.
(function(){
  var champs = document.querySelectorAll('.wl-form input[type="email"]');
  for(var i=0;i<champs.length;i++){
    champs[i].addEventListener('focus', function(){ this.style.borderColor='rgba(212,175,55,.55)'; });
    champs[i].addEventListener('blur', function(){ this.style.borderColor='rgba(212,175,55,.30)'; });
  }
  var boutons = document.querySelectorAll('.wl-form button');
  for(var j=0;j<boutons.length;j++){
    boutons[j].addEventListener('click', function(){ window.handleWaitlist(this); });
  }
  var cartes = document.querySelectorAll('[data-survol="carte"]');
  for(var k=0;k<cartes.length;k++){
    cartes[k].addEventListener('mouseover', function(){ this.style.transform='translateY(-3px)';this.style.borderColor='rgba(212,175,55,.42)'; });
    cartes[k].addEventListener('mouseout', function(){ this.style.transform='';this.style.borderColor='rgba(212,175,55,.22)'; });
  }
  var lignes = document.querySelectorAll('[data-survol="ligne"]');
  for(var n=0;n<lignes.length;n++){
    lignes[n].addEventListener('mouseover', function(){ this.style.borderColor='rgba(212,175,55,.28)';this.style.background='rgba(212,175,55,.05)'; });
    lignes[n].addEventListener('mouseout', function(){ this.style.borderColor='rgba(255,255,255,.08)';this.style.background='rgba(255,255,255,.02)'; });
  }
})();
