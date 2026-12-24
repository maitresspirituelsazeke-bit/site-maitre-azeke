/* Charge les textes modifiables depuis content/site.json.
   Si le fichier est introuvable ou invalide, le texte déjà présent dans
   index.html reste affiché : le site ne casse jamais. */
(function () {
  "use strict";

  var DEFAUT = {
    tel: "2290155956902",
    telAffiche: "+229 01 55 95 69 02",
    email: "maitresspirituelsazeke@gmail.com",
    message: "Bonjour Maître Azéké"
  };

  window.SITE_CONTACT = { tel: DEFAUT.tel, email: DEFAUT.email, message: DEFAUT.message };

  function formaterTel(chiffres) {
    if (chiffres.indexOf("229") === 0) {
      var reste = chiffres.slice(3).match(/.{1,2}/g) || [];
      return "+229 " + reste.join(" ");
    }
    return "+" + chiffres;
  }
  function telValide(t) { return typeof t === "string" && /^[0-9]{8,15}$/.test(t); }
  function emailValide(e) { return typeof e === "string" && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(e); }
  function imageValide(p) {
    return typeof p === "string" && p.indexOf("..") === -1 &&
      /^\/?images\/[^\/\\"'<>?#:\s]+$/.test(p);
  }

  function qs(sel, racine) { return (racine || document).querySelector(sel); }
  function qsa(sel, racine) { return Array.prototype.slice.call((racine || document).querySelectorAll(sel)); }

  function texte(el, valeur) {
    if (el && typeof valeur === "string" && valeur.trim() !== "") { el.textContent = valeur; }
  }

  function remplirListe(conteneur, items, remplir) {
    if (!conteneur || !Array.isArray(items) || items.length === 0) { return; }
    var modele = conteneur.firstElementChild;
    if (!modele) { return; }
    var base = modele.cloneNode(true);
    while (conteneur.firstChild) { conteneur.removeChild(conteneur.firstChild); }
    items.forEach(function (item, i) {
      var noeud = base.cloneNode(true);
      remplir(noeud, item || {}, i);
      conteneur.appendChild(noeud);
    });
  }

  function remplacerTexte(racine, ancien, nouveau) {
    if (!racine || ancien === nouveau) { return; }
    var parcours = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null);
    var noeuds = [];
    while (parcours.nextNode()) { noeuds.push(parcours.currentNode); }
    noeuds.forEach(function (n) {
      if (n.nodeValue.indexOf(ancien) !== -1) { n.nodeValue = n.nodeValue.split(ancien).join(nouveau); }
    });
  }

  function accueil(d) {
    if (!d) { return; }
    texte(qs(".hero-label"), d.label);
    texte(qs(".hero h2"), d.titre);
    texte(qs(".hero-texte"), d.texte);
  }

  function etapes(liste) {
    remplirListe(qs(".etapes .grille"), liste, function (n, e, i) {
      texte(qs(".icone", n), String(i + 1));
      texte(qs("h3", n), e.titre);
      texte(qs("p", n), e.texte);
    });
  }

  function services(liste) {
    remplirListe(qs("#services .grille"), liste, function (n, s) {
      var img = qs("img", n);
      if (img && imageValide(s.image)) { img.setAttribute("src", s.image); }
      if (img && typeof s.titre === "string") { img.setAttribute("alt", s.titre); }
      texte(qs("h3", n), s.titre);
      texte(qs("p", n), s.texte);
    });
  }

  function apropos(d) {
    if (!d) { return; }
    texte(qs(".apropos-intro"), d.intro);
    var paragraphes = qsa(".apropos-content > p");
    texte(paragraphes[0], d.paragraphe1);
    texte(paragraphes[1], d.paragraphe2);
    texte(qs(".apropos-mission p"), d.mission);
    texte(qs(".image-caption"), d.legende);
    var img = qs(".apropos-image img");
    if (img && imageValide(d.photo)) { img.setAttribute("src", d.photo); }
    remplirListe(qs(".valeurs-grille"), d.valeurs, function (n, v) {
      texte(qs("h4", n), v.titre);
      texte(qs("p", n), v.texte);
    });
  }

  function contact(d) {
    if (!d) { return; }
    texte(qs(".contact-entete p"), d.intro);
    texte(qs("div.contact-carte small"), d.localisation);

    var tel = telValide(d.telephone) ? d.telephone : DEFAUT.tel;
    var email = emailValide(d.email) ? d.email : DEFAUT.email;
    var message = (typeof d.message_whatsapp === "string" && d.message_whatsapp.trim() !== "")
      ? d.message_whatsapp.trim() : DEFAUT.message;
    var telAffiche = formaterTel(tel);

    window.SITE_CONTACT = { tel: tel, email: email, message: message };

    qsa('a[href^="https://wa.me/"]').forEach(function (a) {
      a.setAttribute("href", "https://wa.me/" + tel + "?text=" + encodeURIComponent(message));
    });
    qsa('a[href^="tel:"]').forEach(function (a) { a.setAttribute("href", "tel:+" + tel); });
    qsa('a[href^="mailto:"]').forEach(function (a) {
      var reste = a.getAttribute("href").split("?")[1];
      a.setAttribute("href", "mailto:" + email + (reste ? "?" + reste : ""));
    });

    ["main"].forEach(function (s) {
      var zone = qs(s);
      remplacerTexte(zone, DEFAUT.telAffiche, telAffiche);
      remplacerTexte(zone, DEFAUT.email, email);
    });
  }

  function appliquer(site) {
    if (!site || typeof site !== "object") { return; }
    accueil(site.accueil);
    etapes(site.etapes);
    services(site.services);
    apropos(site.apropos);
    contact(site.contact);
  }

  if (typeof window.fetch === "function") {
    fetch("content/site.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(appliquer)
      .catch(function () { /* on garde le texte de index.html */ });
  }
})();
