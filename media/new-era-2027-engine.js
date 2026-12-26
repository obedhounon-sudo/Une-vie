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

  /* Dernier nettoyage des formulations saisonnières dans les choix narratifs. */
  function uvChoiceText(id, choiceIndex, outcomeIndex, value) {
    var ev = event(id);
    if (ev && ev.ch && ev.ch[choiceIndex] && ev.ch[choiceIndex].o && ev.ch[choiceIndex].o[outcomeIndex]) {
      ev.ch[choiceIndex].o[outcomeIndex].t = value;
    }
  }
  uvChoiceText("vi_noel_console", 0, 0, "Votre dossier tient la route : la console est offerte pour votre anniversaire, avec un quota d'heures.");
  uvChoiceText("vi_noel_console", 2, 0, "Un vélo flambant neuf : vous partez l'essayer dès votre anniversaire.");
  uvChoiceText("jn_pere_noel_vrai", 0, 0, "{m} sourit avec tendresse et vous parle d'une surprise préparée en famille. Vous vous sentez grandi(e) et en confiance.");
  uvChoiceText("jn_pere_noel_vrai", 1, 0, "Vous gardez le secret et partagez un clin d'œil complice avec les plus jeunes. Un moment amusant.");
  uvChoiceText("jn_pere_noel_vrai", 2, 0, "Vous expliquez calmement votre point de vue. Votre camarade comprend que chaque famille a ses traditions.");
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

  /* Refondation des six espaces de jeu : en-têtes contextuels et indicateurs utiles. */
  function uvMetric2027(label, value, hint) {
    return '<div class="uv-metric"><span>' + T(label) + '</span><strong>' + esc(String(value)) + '</strong>' + (hint ? '<small>' + T(hint) + '</small>' : '') + '</div>';
  }
  function uvScreen2027(key, fn) {
    return function () {
      var body = fn();
      if (!P || !body) return body;
      var cfg = {
        vie: {
          icon: "🌅", title: "Votre vie", desc: "Chaque année compte. Suivez votre parcours et préparez votre prochain choix.",
          metrics: function () { return uvMetric2027("Âge", P.age + " " + T("ans")) + uvMetric2027("Santé", P.sante + "/100") + uvMetric2027("Bonheur", P.bonheur + "/100"); }
        },
        actions: {
          icon: "⚡", title: "Vos possibilités", desc: "Choisissez comment investir vos actions, votre temps et votre énergie.",
          metrics: function () { return uvMetric2027("Actions restantes", P.acts + "/3") + uvMetric2027("Argent disponible", money(P.money)) + uvMetric2027("Année", P.year); }
        },
        carriere: {
          icon: "🎓", title: "Études & carrière", desc: "Construisez votre parcours, développez vos compétences et faites évoluer votre métier.",
          metrics: function () { return uvMetric2027("Formation", EDU[P.edu] ? T(EDU[P.edu].n) : "—") + uvMetric2027("Situation", P.job ? jobTitle() : P.retired ? T("Retraité(e)") : P.school ? T("En études") : T("Sans emploi")) + uvMetric2027("Revenu annuel", money(P.job ? netOf(grossNow()) : P.pension || 0)); }
        },
        rel: {
          icon: "💞", title: "Votre entourage", desc: "Entretenez les liens, construisez une famille et gardez vos proches dans votre histoire.",
          metrics: function () { return uvMetric2027("Partenaire", P.partner ? P.partner.name : T("Célibataire")) + uvMetric2027("Enfants", (P.kids || []).length) + uvMetric2027("Amis", (P.friends || []).length); }
        },
        patri: {
          icon: "🏦", title: "Votre patrimoine", desc: "Gardez une vue claire sur vos ressources, vos revenus, vos biens et vos engagements.",
          metrics: function () { return uvMetric2027("Patrimoine net", money(wealth())) + uvMetric2027("Revenus annuels", money(incomeNow())) + uvMetric2027("Dettes", money(P.debt || 0)); }
        },
        moi: {
          icon: "🧬", title: "Votre identité", desc: "Retrouvez votre personnalité, vos compétences, vos accomplissements et les traces de votre parcours.",
          metrics: function () { var n = Object.keys(G.ach || {}).filter(function (k) { return !!G.ach[k]; }).length; return uvMetric2027("Génération", P.gen) + uvMetric2027("Succès débloqués", n) + uvMetric2027("Héritage disponible", Math.max(0, (G.legacy || 0) - (G.spent || 0)) + " ⭐"); }
        }
      }[key];
      if (!cfg) return body;
      var metrics = "";
      try { metrics = cfg.metrics(); } catch (e) { metrics = ""; }
      var head = '<section class="uv-screen-head uv-screen-' + key + '"><div class="uv-screen-kicker">UNE VIE <span>·</span> NEW ERA 2027</div><div class="uv-screen-title-row"><span class="uv-screen-icon">' + cfg.icon + '</span><div><h2>' + T(cfg.title) + '</h2><p>' + T(cfg.desc) + '</p></div></div><div class="uv-metrics">' + metrics + '</div></section>';
      return '<div class="uv-screen uv-screen-' + key + '">' + head + '<div class="uv-screen-body">' + body + '</div></div>';
    };
  }
  tabVie = uvScreen2027("vie", tabVie);
  tabActions = uvScreen2027("actions", tabActions);
  tabCarriere = uvScreen2027("carriere", tabCarriere);
  tabRel = uvScreen2027("rel", tabRel);
  tabPatri = uvScreen2027("patri", tabPatri);
  tabMoi = uvScreen2027("moi", tabMoi);


  /* Nouvelles activités de progression — elles utilisent le moteur d'effets existant. */
  [
    {id:"uv27_code",cat:"esprit",ico:"💻",n:"Découvrir la programmation",d:"Logique, informatique et créativité",age:[10,110],o:[o(1,"Vous réalisez un petit programme et comprenez mieux le monde numérique.",{esprit:2,skill:{info:9}})]},
    {id:"uv27_music",cat:"loisirs",ico:"🎹",n:"Pratiquer la musique",d:"Développer son oreille et sa créativité",age:[8,110],o:[o(1,"Votre pratique devient plus régulière et vous prenez plaisir à progresser.",{bonheur:3,stress:-2,skill:{musique:9}})]},
    {id:"uv27_volunteer",cat:"social",ico:"🌍",n:"Participer à une action solidaire",d:"Aider une initiative locale",age:[12,110],o:[o(1,"Vous donnez un coup de main à une initiative de votre quartier. Cette expérience renforce votre sens du collectif.",{bonheur:3,stress:-1,skill:{social:8}})]},
    {id:"uv27_create",cat:"loisirs",ico:"🎨",n:"Réaliser un projet créatif",d:"Transformer une idée en réalisation",age:[10,110],o:[o(1,"Vous terminez une création personnelle et apprenez à aller au bout d'une idée.",{bonheur:3,skill:{art:9}})]},
    {id:"uv27_budget",cat:"travail",ico:"📊",n:"Organiser son budget",d:"Mieux comprendre ses dépenses",age:[18,110],o:[o(1,"Vous prenez le temps de classer vos dépenses et de définir des priorités réalistes.",{stress:-3,skill:{finance:8}})]},
    {id:"uv27_repair",cat:"esprit",ico:"🛠️",n:"Réparer ou fabriquer un objet",d:"Apprendre par la pratique",age:[12,110],o:[o(1,"Vous réparez un objet du quotidien et gagnez en autonomie.",{bonheur:2,skill:{bricolage:8}})]}
  ].forEach(function (activity) { A(activity); });

  /* Cartes de progression : conseils contextuels, sans modifier les règles du jeu. */
  var uvCareerBase2027 = tabCarriere;
  tabCarriere = function () {
    var body = uvCareerBase2027(), title = "", detail = "", icon = "🧭";
    if (P.retired) {
      title = "Une nouvelle étape"; detail = "Votre carrière active est terminée. Profitez de votre retraite et entretenez vos liens."; icon = "🌿";
    } else if (P.school) {
      title = "Votre priorité : réussir vos études";
      detail = "Continuez à investir du temps dans vos révisions pour terminer votre formation dans de bonnes conditions."; icon = "📚";
    } else if (P.job) {
      title = "Votre priorité : faire progresser votre carrière";
      detail = "Votre expérience, votre performance et vos compétences peuvent ouvrir de nouvelles possibilités."; icon = "📈";
    } else if (P.age < 16) {
      title = "Préparez votre avenir";
      detail = "Explorez vos centres d'intérêt et développez progressivement vos compétences."; icon = "🌱";
    } else if (P.age < 18) {
      title = "Préparez votre entrée dans la vie active";
      detail = "Poursuivez votre formation et préparez les choix qui s'ouvriront à votre majorité."; icon = "🎓";
    } else {
      title = "Construisez votre prochaine étape";
      detail = "Comparez les parcours de formation et les métiers accessibles à votre profil."; icon = "🧭";
    }
    var card = '<div class="uv-guidance-card"><div class="uv-guidance-icon">' + icon + '</div><div><div class="uv-guidance-label">' + T("CAP SUR LA SUITE") + '</div><h3>' + T(title) + '</h3><p>' + T(detail) + '</p></div></div>';
    return card + body;
  };
  var uvRelBase2027 = tabRel;

  var uvPatriBase2027 = tabPatri;
  tabPatri = function () {
    var body = uvPatriBase2027();
    var realEstate = 0;
    try { realEstate = homeValue() + propsNet(); } catch (e) {}
    var portfolio = 0;
    try { portfolio = portValue(); } catch (e) {}
    var cash = Math.max(0, P.money || 0), debt = Math.max(0, P.debt || 0);
    var panel = '<div class="uv-wealth-breakdown"><div class="uv-guidance-label">' + T("VUE D'ENSEMBLE") + '</div><div class="uv-wealth-total"><span>' + T("Patrimoine net") + '</span><strong>' + money(wealth()) + '</strong></div><div class="uv-wealth-bars">';
    var parts = [{label:"Liquidités",value:cash,icon:"💶"},{label:"Placements",value:portfolio,icon:"📊"},{label:"Immobilier",value:Math.max(0,realEstate),icon:"🏠"}];
    var max = Math.max(1,cash,portfolio,realEstate);
    parts.forEach(function (part) { panel += '<div class="uv-wealth-row"><span>' + part.icon + ' ' + T(part.label) + '</span><b>' + money(Math.round(part.value)) + '</b><i><em style="width:' + Math.max(0,Math.min(100,part.value/max*100)) + '%"></em></i></div>'; });
    panel += '<div class="uv-wealth-debt"><span>' + T("Dettes") + '</span><b>' + money(debt) + '</b></div></div></div>';
    return panel + body;
  };
  var uvMoiBase2027 = tabMoi;
  tabMoi = function () {
    var body = uvMoiBase2027();
    var skills = (SKILLS || []).map(function (skill) { return {name:T(skill.name),value:skillOf(skill.k),icon:skill.ico}; }).sort(function (a,b) { return b.value-a.value; }).slice(0,3);
    var panel = '<div class="uv-skill-spotlight"><div class="uv-guidance-label">' + T("VOS FORCES") + '</div><h3>' + T("Compétences en progression") + '</h3>';
    skills.forEach(function (skill,index) { panel += '<div class="uv-skill-line"><span class="uv-skill-rank">' + (index+1) + '</span><span class="uv-skill-name">' + skill.icon + ' ' + skill.name + '</span><b>' + Math.round(skill.value) + '/100</b><i><em style="width:' + Math.max(0,Math.min(100,skill.value)) + '%"></em></i></div>'; });
    panel += '</div>';
    return panel + body;
  };

  tabRel = function () {
    var body = uvRelBase2027(), bonds = [], sum = 0, count = 0;
    if (P.partner && typeof P.partner.love === "number") bonds.push({name:P.partner.name,value:P.partner.love});
    (P.friends || []).forEach(function (f) { if (typeof f.bond === "number") bonds.push({name:f.name,value:f.bond}); });
    bonds.forEach(function (b) { sum += b.value; count++; });
    var average = count ? Math.round(sum / count) : null;
    var status = P.partner ? (P.partner.married ? "Vous partagez une vie de couple mariée." : "Vous partagez actuellement une relation de couple.") : "Votre vie relationnelle peut évoluer au fil des rencontres.";
    var summary = '<div class="uv-relationship-summary"><div class="uv-rel-top"><span>💬</span><div><div class="uv-guidance-label">' + T("VOTRE CERCLE") + '</div><strong>' + T(P.partner ? "Une relation de couple" : "De nouvelles rencontres") + '</strong><p>' + T(status) + '</p></div></div><div class="uv-rel-stats"><div><strong>' + (P.friends || []).length + '</strong><small>' + T("Amis") + '</small></div><div><strong>' + (P.kids || []).length + '</strong><small>' + T("Enfants") + '</small></div><div><strong>' + (average === null ? "—" : average + "%") + '</strong><small>' + T("Lien moyen") + '</small></div></div></div>';
    return summary + body;
  };


  /* Filtrage instantané des actions par grande catégorie. */
  var uvActionFilter2027 = "all";
  var uvTabActionsBase2027 = tabActions;
  tabActions = function () {
    var body = uvTabActionsBase2027();
    if (!P || P.age < 6) return body;
    var cats = CATS.filter(function (c) { return ACTIONS.some(function (a) { return a.cat === c[0] && actionOk(a); }); });
    var ranges = [];
    cats.forEach(function (c) {
      var heading = '<div class="sec-t">' + c[1] + " " + T(c[2]) + "</div>";
      var pos = body.indexOf(heading);
      if (pos >= 0) ranges.push({cat:c, start:pos, heading:heading});
    });
    ranges.sort(function (a,b) { return a.start - b.start; });
    ranges.forEach(function (r, i) { r.end = i + 1 < ranges.length ? ranges[i + 1].start : body.length; });
    var rebuilt = "", cursor = 0;
    ranges.forEach(function (r) {
      var hidden = uvActionFilter2027 !== "all" && uvActionFilter2027 !== r.cat[0];
      var section = body.slice(r.start, r.end);
      rebuilt += body.slice(cursor, r.start) + '<section class="uv-action-group" data-uv-cat="' + r.cat[0] + '"' + (hidden ? ' hidden' : '') + '>' + section + '</section>';
      cursor = r.end;
    });
    body = rebuilt + body.slice(cursor);
    var filters = '<div class="uv-action-filter"><div class="uv-action-filter-label">' + T("Explorer par catégorie") + '</div><div class="uv-action-filter-row">';
    filters += '<button class="uv-filter-chip' + (uvActionFilter2027 === "all" ? " on" : "") + '" data-a="uvfilter:all">' + T("Toutes") + '</button>';
    cats.forEach(function (c) {
      filters += '<button class="uv-filter-chip' + (uvActionFilter2027 === c[0] ? " on" : "") + '" data-a="uvfilter:' + c[0] + '">' + c[1] + " " + T(c[2]) + '</button>';
    });
    filters += '</div></div>';
    return filters + body;
  };

  /* Filtres de l'espace Relations : les cartes et actions originales restent inchangées. */
  var uvRelFilter2027 = "all";
  var uvTabRelBase2027 = tabRel;
  tabRel = function () {
    var body = uvTabRelBase2027();
    if (!P) return body;
    var groups = [
      ["love", "💞 ", "Vie amoureuse"],
      ["family", "👪 ", "Famille"],
      ["children", "🧒 ", "Enfants"],
      ["friends", "🍻 ", "Amis"]
    ];
    var visible = [];
    groups.forEach(function (g) {
      var start = body.indexOf('<div class="card"><h3>' + g[1]);
      if (start < 0) return;
      var end = body.indexOf('<div class="card">', start + 20);
      if (end < 0) end = body.length;
      var card = body.slice(start, end);
      visible.push(g);
      body = body.slice(0, start) + '<section class="uv-rel-group" data-uv-rel="' + g[0] + '"' + (uvRelFilter2027 !== "all" && uvRelFilter2027 !== g[0] ? ' hidden' : '') + '>' + card + '</section>' + body.slice(end);
    });
    if (!visible.length) return body;
    var labels = {all:"Tout",love:"Vie amoureuse",family:"Famille",children:"Enfants",friends:"Amis"};
    var filters = '<div class="uv-rel-filter"><div class="uv-action-filter-label">' + T("Afficher") + '</div><div class="uv-action-filter-row">';
    filters += '<button class="uv-filter-chip' + (uvRelFilter2027 === "all" ? " on" : "") + '" data-a="uvrel:all">' + T("Tout") + '</button>';
    visible.forEach(function (g) {
      filters += '<button class="uv-filter-chip' + (uvRelFilter2027 === g[0] ? " on" : "") + '" data-a="uvrel:' + g[0] + '">' + T(labels[g[0]]) + '</button>';
    });
    filters += '</div></div>';
    return filters + body;
  };
  var uvOnActionBase2027 = onAction;
  onAction = function (action) {
    if (typeof action === "string" && action.indexOf("uvfilter:") === 0) {
      var next = action.slice(9);
      var valid = next === "all" || CATS.some(function (c) { return c[0] === next; });
      if (valid) { uvActionFilter2027 = next; render(); }
      return;
    }
    if (typeof action === "string" && action.indexOf("uvrel:") === 0) {
      var rel = action.slice(6);
      var allowed = ["all", "love", "family", "children", "friends"];
      if (allowed.indexOf(rel) >= 0) { uvRelFilter2027 = rel; render(); }
      return;
    }
    return uvOnActionBase2027(action);
  };


  /* New Era 2027 — phases 4 à 10 : événements, parcours, objectifs. */
  function uv27Event(ev){if(!EVENTS.some(function(x){return x.id===ev.id;}))E(ev);}
  function uv27Action(a){if(!ACTIONS.some(function(x){return x.id===a.id;}))A(a);}
  [
    {id:"uv27_class_project",w:9,age:[8,18],tag:"ecole",ico:"🔬",t:"Le projet collectif",x:"Votre classe prépare un projet commun. Chacun peut apporter une idée et contribuer à la présentation.",when:function(q){return !!q.school;},cd:4,ch:[
      {l:"Coordonner le groupe",o:[o(1,"Vous répartissez les tâches et le projet avance efficacement.",{study:8,esprit:2,skill:{social:4,info:2}})]},
      {l:"Faire les recherches",o:[o(1,"Vos recherches apportent des informations utiles au groupe.",{study:12,esprit:2,skill:{info:4}})]},
      {l:"Créer la présentation",o:[o(1,"Votre présentation rend le travail plus clair et vivant.",{study:6,bonheur:2,skill:{art:4}})]}
    ]},
    {id:"uv27_friend_talk",w:9,age:[10,110],tag:"social",ico:"💬",t:"Un malentendu entre amis",x:"Une discussion a été mal comprise avec {ami}. Vous pouvez prendre le temps de clarifier la situation.",when:function(q){return (q.friends||[]).length>0;},cd:3,ch:[
      {l:"En parler calmement",o:[o(1,"Vous vous expliquez et retrouvez une meilleure compréhension.",{bonheur:3,stress:-3,skill:{social:4}})]},
      {l:"Prendre un peu de recul",o:[o(1,"La tension diminue avec le temps. Vous pourrez en reparler plus tard.",{stress:-2})]},
      {l:"Demander un avis de confiance",o:[o(1,"Un conseil extérieur vous aide à trouver les bons mots.",{esprit:2,skill:{social:3}})]}
    ]},
    {id:"uv27_family_day",w:9,age:[4,110],tag:"famille",ico:"🏡",t:"Une journée en famille",x:"Vos proches proposent de se retrouver pour partager un repas et quelques activités.",cd:5,ch:[
      {l:"Aider à organiser",o:[o(1,"Vous participez à la préparation et partagez un bon moment.",{bonheur:4,stress:-2,bondp:3,skill:{social:2}})]},
      {l:"Écouter les souvenirs",o:[o(1,"Les histoires de famille rapprochent les générations.",{bonheur:4,esprit:1,bondp:2})]},
      {l:"Proposer un jeu collectif",o:[o(1,"Votre idée rassemble tout le monde dans une activité agréable.",{bonheur:4,skill:{social:3}})]}
    ]},
    {id:"uv27_mentor",w:8,age:[18,65],tag:"travail",ico:"🧭",t:"Un conseil professionnel",x:"Une personne expérimentée propose de partager quelques conseils pour vous aider à progresser.",when:function(q){return !!q.job;},cd:5,ch:[
      {l:"Accepter son accompagnement",o:[o(1,"Vous découvrez de nouvelles méthodes et gagnez en confiance.",{esprit:2,skill:{info:3,social:3}})]},
      {l:"Poser une question précise",o:[o(1,"Un conseil concret vous aide à résoudre une difficulté.",{stress:-2,skill:{info:4}})]},
      {l:"Continuer à votre rythme",o:[o(1,"Vous retenez quelques pistes utiles et gardez votre autonomie.",{esprit:2,skill:{social:1}})]}
    ]},
    {id:"uv27_budget_surprise",w:8,age:[18,110],tag:"finance",ico:"🧾",t:"Une dépense imprévue",x:"Un objet utile doit être remplacé. Vous devez réfléchir à la meilleure façon de gérer cette dépense.",cd:4,ch:[
      {l:"Comparer plusieurs solutions",o:[o(1,"Vous trouvez une option adaptée et évitez un achat précipité.",{stress:-2,skill:{finance:4}})]},
      {l:"Réorganiser le budget",o:[o(1,"Vous ajustez vos priorités et gardez une meilleure visibilité.",{stress:-1,skill:{finance:3}})]},
      {l:"Reporter si possible",o:[o(1,"Vous gagnez du temps pour préparer cette dépense.",{stress:1,skill:{finance:2}})]}
    ]},
    {id:"uv27_local_fair",w:8,age:[7,110],tag:"social",ico:"🎪",t:"La fête du quartier",x:"Des habitants organisent une journée communautaire et recherchent des volontaires.",cd:3,ch:[
      {l:"Aider les organisateurs",o:[o(1,"Votre aide facilite la journée et vous faites de nouvelles rencontres.",{bonheur:4,stress:-2,skill:{social:4}})]},
      {l:"Présenter une création",o:[o(1,"Vous partagez votre travail et recevez des retours encourageants.",{bonheur:3,skill:{art:4,social:2}})]},
      {l:"Découvrir les activités",o:[o(1,"Vous profitez de l'événement et découvrez les talents du quartier.",{bonheur:4,skill:{social:2}})]}
    ]},
    {id:"uv27_child_question",w:8,age:[22,100],tag:"famille",ico:"🧒",t:"Une question importante de votre enfant",x:"{enfant} vous demande conseil au sujet de ses projets et de son avenir.",when:function(q){return (q.kids||[]).length>0;},cd:4,ch:[
      {l:"Écouter attentivement",o:[o(1,"Vous prenez le temps de comprendre et votre enfant se sent écouté.",{bonheur:3,skill:{social:3}})]},
      {l:"Partager votre expérience",o:[o(1,"Vous partagez ce que la vie vous a appris sans décider à sa place.",{bonheur:3,esprit:2,skill:{social:2}})]},
      {l:"Chercher ensemble",o:[o(1,"Vous transformez cette question en occasion d'apprendre à deux.",{bonheur:4,skill:{info:2,social:2}})]}
    ]},
    {id:"uv27_retirement",w:7,age:[60,110],tag:"retraite",ico:"🌱",t:"Un projet à transmettre",x:"Une association locale cherche des personnes prêtes à partager leur expérience.",when:function(q){return !!q.retired;},cd:5,ch:[
      {l:"Accompagner des débutants",o:[o(1,"Vous transmettez vos connaissances et découvrez de nouvelles idées.",{bonheur:4,stress:-2,skill:{social:5}})]},
      {l:"Lancer un projet personnel",o:[o(1,"Vous donnez vie à une idée qui vous tenait à cœur.",{bonheur:4,skill:{art:3,bricolage:2}})]},
      {l:"Découvrir plusieurs activités",o:[o(1,"Vous explorez tranquillement de nouvelles possibilités.",{bonheur:3,stress:-3})]}
    ]}
  ].forEach(uv27Event);

  [
    {id:"uv27_family_time",cat:"social",ico:"👪",n:"Partager du temps en famille",d:"Renforcer les liens avec ses proches",age:[8,110],ok:function(q){return (q.kids||[]).length>0||!!q.partner||!!(q.mother&&q.mother.alive)||!!(q.father&&q.father.alive);},o:[o(1,"Vous prenez du temps pour vos proches et renforcez les liens familiaux.",{bonheur:4,stress:-2,bondp:3,love:3})]},
    {id:"uv27_friend_time",cat:"social",ico:"🫶",n:"Entretenir ses amitiés",d:"Prendre des nouvelles et rester présent",age:[10,110],ok:function(q){return (q.friends||[]).length>0;},o:[o(1,"Vous reprenez contact et partagez un moment agréable.",{bonheur:4,stress:-2,skill:{social:4}})]},
    {id:"uv27_couple_talk",cat:"social",ico:"💞",n:"Avoir une conversation importante",d:"Mieux se comprendre et s'écouter",age:[18,110],ok:function(q){return !!q.partner;},o:[o(1,"Vous échangez avec sincérité et renforcez la confiance.",{love:5,bonheur:3,skill:{social:3}})]},
    {id:"uv27_study_group",cat:"esprit",ico:"📚",n:"Réviser en petit groupe",d:"Apprendre et s'entraider",age:[10,30],ok:function(q){return !!q.school;},o:[o(1,"Vous partagez vos méthodes et comprenez mieux plusieurs notions.",{study:16,esprit:2,stress:-2,skill:{info:3,social:2}})]},
    {id:"uv27_training",cat:"travail",ico:"🧑‍💼",n:"Se former dans son métier",d:"Développer ses compétences professionnelles",age:[18,65],ok:function(q){return !!q.job;},o:[o(1,"Vous découvrez de nouvelles méthodes utiles à votre parcours.",{esprit:2,skill:{info:4,finance:2}})]},
    {id:"uv27_nature",cat:"loisirs",ico:"🌳",n:"Explorer un espace naturel",d:"Découvrir et prendre l'air",age:[6,110],o:[o(1,"Cette sortie vous change les idées et vous fait découvrir un nouvel endroit.",{bonheur:4,stress:-4,forme:2})]},
    {id:"uv27_memories",cat:"loisirs",ico:"📷",n:"Créer un carnet de souvenirs",d:"Photographier et raconter ses découvertes",age:[8,110],o:[o(1,"Vous rassemblez des images et des notes dans un carnet personnel.",{bonheur:3,skill:{art:5},esprit:1})]},
    {id:"uv27_home_care",cat:"esprit",ico:"🧰",n:"Entretenir son logement",d:"Prendre soin de son espace de vie",age:[18,110],c:90,o:[o(1,"Vous améliorez votre espace et développez votre autonomie.",{bonheur:2,stress:-2,skill:{bricolage:5}})]},
    {id:"uv27_budget_review",cat:"travail",ico:"🗂️",n:"Faire le point sur ses dépenses",d:"Préparer un budget plus clair",age:[18,110],o:[o(1,"Vous classez vos dépenses et définissez des priorités réalistes.",{stress:-3,skill:{finance:5}})]},
    {id:"uv27_share_skill",cat:"social",ico:"🌟",n:"Transmettre une compétence",d:"Partager une expérience utile",age:[18,110],ok:function(q){return q.age>=25;},o:[o(1,"Vous accompagnez une personne débutante avec patience.",{bonheur:3,skill:{social:5,info:2}})]}
  ].forEach(uv27Action);

  [
    {id:"uv27_community",n:"Esprit collectif",d:"Atteindre 40 en compétence sociale",t:function(){return (P.skills.social||0)>=40;}},
    {id:"uv27_creator",n:"Créateur inspiré",d:"Atteindre 40 en compétence artistique",t:function(){return (P.skills.art||0)>=40;}},
    {id:"uv27_saver",n:"Gestionnaire avisé",d:"Atteindre 50 en compétence financière",t:function(){return (P.skills.finance||0)>=50;}},
    {id:"uv27_balance",n:"Équilibre de vie",d:"Atteindre 75 en bonheur et santé avec un stress inférieur à 25",t:function(){return P.bonheur>=75&&P.sante>=75&&P.stress<25;}},
    {id:"uv27_explorer",n:"Grand explorateur",d:"Découvrir cinq destinations",t:function(){return (P.trips||0)>=5;}}
  ].forEach(function(a){if(!ACH.some(function(x){return x.id===a.id;}))ACH.push(a);});

  function uv27GoalRow(label,desc,value){
    value=Math.max(0,Math.min(100,Math.round(value||0)));
    return '<div class="uv-goal-row"><div class="uv-goal-copy"><strong>'+T(label)+'</strong><small>'+T(desc)+'</small></div><b>'+value+'%</b><i><em style="width:'+value+'%"></em></i></div>';
  }
  function uv27Goals(){
    var rows="";
    if(P.school) rows+=uv27GoalRow("Faire progresser ses études","Objectif : avancer dans sa formation",P.study);
    else if(P.job) rows+=uv27GoalRow("Faire progresser sa carrière","Objectif : développer son expérience",P.job.perf||0);
    else rows+=uv27GoalRow("Développer ses talents","Objectif : progresser dans ses compétences",Math.max(P.skills.social||0,P.skills.art||0,P.skills.info||0));
    rows+=uv27GoalRow("Entretenir son entourage","Objectif : cultiver des liens positifs",Math.min(100,((P.friends||[]).length+(P.kids||[]).length+(P.partner?1:0))*15));
    rows+=uv27GoalRow("Mieux gérer ses ressources","Objectif : développer ses connaissances financières",(P.skills.finance||0)*2);
    return '<section class="uv-goals-card"><div class="uv-guidance-label">'+T("VOTRE CAP")+'</div><h3>'+T("Objectifs de votre parcours")+'</h3><p>'+T("Des repères évolutifs pour donner une direction à votre prochaine année.")+'</p>'+rows+'</section>';
  }
  var uv27TabMoiBase=tabMoi;
  tabMoi=function(){return uv27Goals()+uv27TabMoiBase();};
  var uv27TabRelBase=tabRel;
  tabRel=function(){
    var out=uv27TabRelBase();
    var info='<section class="uv-family-legacy"><div class="uv-guidance-label">'+T("HISTOIRE FAMILIALE")+'</div><h3>'+T("Votre génération")+' '+esc(String(P.gen||1))+'</h3><p>'+T("Chaque génération poursuit une histoire commencée avant elle et transmet de nouveaux souvenirs.")+'</p><div class="uv-family-stats"><div><b>'+(P.sibs||[]).length+'</b><small>'+T("Frères et sœurs")+'</small></div><div><b>'+(P.kids||[]).length+'</b><small>'+T("Enfants")+'</small></div><div><b>'+(P.friends||[]).length+'</b><small>'+T("Amis proches")+'</small></div></div></section>';
    return info+out;
  };

  /* Événement réel du Nouvel An : une fois par année civile et par sauvegarde. */
  function uvNewYearEvent2027() {
    if (!P || P.dead) return;
    var now = new Date();
    if (now.getMonth() !== 0 || now.getDate() !== 1) return;
    P.flags = P.flags || {};
    var calendarYear = now.getFullYear();
    if (Number(P.flags.uvNewYearSeen || 0) === calendarYear) return;
    P.flags.uvNewYearSeen = calendarYear;
    saveAll();
    var finish = function (message) {
      saveAll();
      closeModal();
      render();
      toast("🎉 " + T(message));
    };
    var html = '<div class="uv-newyear-modal"><div class="uv-newyear-confetti">🎆 ✨ 🎇</div><div class="uv-newyear-kicker">UNE VIE · ' + calendarYear + '</div><div class="ico">🎊</div><h2>' + T("Bonne année !") + '</h2><div class="tx">' + T("Le calendrier vient de changer. Une nouvelle année commence : comment souhaitez-vous la célébrer ?") + '</div><div class="uv-newyear-note">' + T("Un moment spécial se présente dans votre histoire.") + '</div><button class="btn" data-m="uvny_family">👪 <span>' + T("Célébrer avec ses proches") + '<small>' + T("Bonheur +8 · Stress −3") + '</small></span></button><button class="btn sec" data-m="uvny_goals">🎯 <span>' + T("Prendre de bonnes résolutions") + '<small>' + T("Esprit +5 · Information +3") + '</small></span></button><button class="btn sec" data-m="uvny_share">🤝 <span>' + T("Partager un moment solidaire") + '<small>' + T("Bonheur +5 · Esprit +2") + '</small></span></button></div>';
    showModal(html, {
      uvny_family: function () {
        P.bonheur = clamp(P.bonheur + 8, 0, 100);
        P.stress = clamp(P.stress - 3, 0, 100);
        log(T("Vous célébrez le Nouvel An avec vos proches. Un beau souvenir commence l'année."));
        finish("Bonne année à vous !");
      },
      uvny_goals: function () {
        P.esprit = clamp(P.esprit + 5, 0, 100);
        P.skills = P.skills || {};
        P.skills.info = (P.skills.info || 0) + 3;
        log(T("Vous prenez le temps de réfléchir à vos objectifs pour la nouvelle année."));
        finish("Une nouvelle année pleine de projets !");
      },
      uvny_share: function () {
        P.bonheur = clamp(P.bonheur + 5, 0, 100);
        P.esprit = clamp(P.esprit + 2, 0, 100);
        log(T("Vous commencez l'année par un geste solidaire et un moment de partage."));
        finish("Votre année commence sur une belle note !");
      }
    });
  }
  var uvRenderBeforeNewYear = render;
  render = function () {
    uvRenderBeforeNewYear();
    uvNewYearEvent2027();
  };
  if (typeof setInterval === "function") {
    setInterval(uvNewYearEvent2027, 30000);
  }

})();
