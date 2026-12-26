/* UV_NEW_ERA_2027_ENGINE
   Retire les événements saisonniers de Noël du pool actif sans toucher aux IDs
   ni aux sauvegardes. Les remplacements restent jouables toute l'année. */
(function () {
  "use strict";
  if (window.__UV_NEW_ERA_2027_ENGINE) return;
  window.__UV_NEW_ERA_2027_ENGINE = true;
  function event(id) {
    for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i] && EVENTS[i].id === id) return EVENTS[i];
    return null;
  }
  function patch(id, fields) {
    var ev = event(id);
    if (!ev) return;
    Object.keys(fields).forEach(function (key) { ev[key] = fields[key]; });
  }
  patch("fa_deuil_parent", {
    x: "Un anniversaire, une réunion de famille, un objet retrouvé : l'absence de votre parent vous revient en pleine figure. Le manque s'invite quand on ne l'attend pas."
  });
  patch("fa_noel_famille", {
    ico: "🏡",
    t: "Une réunion de famille",
    x: "Une grande réunion familiale se prépare. Il faut choisir entre kilomètres, repas interminables, cadeaux et tablées nombreuses.",
    ch: (function (ev) {
      if (!ev || !ev.ch) return [];
      ev.ch[2].l = "Passer une soirée tranquille à deux";
      return ev.ch;
    })(event("fa_noel_famille"))
  });
  patch("pp_chorale", {
    x: "Une chorale de quartier cherche des voix. Répétitions le mardi soir, avec un concert ouvert au public. L'ambiance est, paraît-il, plus joyeuse que sérieuse."
  });
  patch("so_ami_distance", {
    ch: (function (ev) {
      if (!ev || !ev.ch) return [];
      ev.ch[2].o[0].t = "Vous échangez quelques messages, puis le silence s'installe. Dommage.";
      return ev.ch;
    })(event("so_ami_distance"))
  });
  patch("tn_album_photo", {
    ch: (function (ev) {
      if (!ev || !ev.ch) return [];
      ev.ch[1].o[0].t = "Vous en faites un album, que vous offrez lors d'une réunion familiale. Il est lu avec respect.";
      return ev.ch;
    })(event("tn_album_photo"))
  });
  patch("vi_noel_console", {
    ico: "🎮",
    t: "Une console en cadeau",
    x: "Votre anniversaire approche et votre liste ne contient qu'une ligne : une console de jeux. {m} et {pe} hésitent, le prix est élevé et les jeux coûtent cher.",
    ch: [
      { l: "Insister avec des arguments", o: [o(50, "Votre dossier tient la route : la console est offerte pour votre anniversaire, avec un quota d'heures.", { bonheur: 7, skill: { info: 2 } }), o(50, "On vous offre un jeu de société à la place. Vous faites bonne figure.", { bonheur: 1, esprit: 1, bondp: 2 })] },
      { l: "Proposer d'économiser avec votre argent de poche", o: [o(1, "Les parents sont impressionnés : ils complètent la somme. La console est là, et vous y tenez.", { bonheur: 6, esprit: 2, argent: -20, bondp: 3 })] },
      { l: "Changer d'avis et demander un vélo", o: [o(1, "Un vélo flambant neuf : vous partez l'essayer dès votre anniversaire.", { bonheur: 5, forme: 4, skill: { sport: 2 } })] }
    ]
  });
  patch("jn_pere_noel_vrai", {
    ico: "🎁",
    t: "Une surprise préparée en famille",
    x: "Un camarade vous raconte qu'une surprise se prépare chez lui. Vous vous demandez si votre famille prépare parfois des attentions sans vous le dire.",
    ch: [
      { l: "Demander à {m} si quelque chose se prépare", o: [o(1, "{m} sourit et vous parle d'une petite surprise familiale. Vous vous sentez entouré(e).", { esprit: 3, bondp: 2, bonheur: 2 })] },
      { l: "Garder le secret et attendre", o: [o(1, "Vous laissez la surprise venir. Cette complicité vous amuse.", { bonheur: 3, esprit: 2, skill: { social: 2 } })] },
      { l: "En parler avec votre camarade", o: [o(1, "Vous échangez vos idées et découvrez que chaque famille a ses petites traditions.", { bonheur: 2, skill: { social: 2 } })] }
    ]
  });
  patch("jn_ballon_voisin", {
    ch: (function (ev) {
      if (!ev || !ev.ch) return [];
      ev.ch[2].o[0].t = "Un deuil minuscule, mais réel. Vous en discutez en famille et recevez un autre ballon pour votre anniversaire.";
      return ev.ch;
    })(event("jn_ballon_voisin"))
  });
  patch("jn_chorale_noel", {
    ico: "🎭",
    t: "Le spectacle de l'école",
    x: "L'école organise un spectacle. Votre voix est un peu fausse, mais la maîtresse vous place au premier rang, juste sous le regard des parents."
  });
  patch("lk_noel_chez_qui", {
    ico: "🏡",
    t: "Une réunion familiale à organiser",
    x: "Chaque famille attend votre venue pour une réunion commune, et vous ne pouvez pas être aux deux endroits. Les appels se multiplient, les voix se font un peu tendues."
  });
  patch("mt2_repas_politique", {
    t: "Le repas familial qui s'échauffe",
    x: "Au dessert d'un repas familial, un petit-fils critique votre génération : retraites, climat, logement. Vous sentez la moutarde vous monter au nez, tout le monde s'est tu."
  });
  /* Présentation d'accueil de l'édition 2027. Le rendu original reste intact. */
  var uvRenderStart2027 = renderStart;
  renderStart = function () {
    uvRenderStart2027();
    var main = $("main");
    if (!main || main.querySelector(".uv-new-era-card")) return;
    var card = document.createElement("section");
    card.className = "card uv-new-era-card";
    card.innerHTML = '<div class="uv-era-kicker">UNE VIE · 2027</div><h3>' + T("Une nouvelle année, une nouvelle histoire") + '</h3><p>' + T("Un nouveau départ, de nouveaux choix et des possibilités à construire année après année.") + '</p>';
    main.insertBefore(card, main.firstChild);
  };
})();
