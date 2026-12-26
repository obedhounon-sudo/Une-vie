/* UNE VIE — GRAND EXPANSION 2027 : chronologie, événements et progression */
(function () {
  "use strict";
  if (window.__UV_GRAND_EXPANSION_2027) return;
  window.__UV_GRAND_EXPANSION_2027 = true;
  function addEvent(ev) { if (typeof E === "function" && !EVENTS.some(function(x){return x.id===ev.id;})) E(ev); }
  function addAction(a) { if (typeof A === "function" && !ACTIONS.some(function(x){return x.id===a.id;})) A(a); }
  function addAchievement(a) { if (typeof ACH !== "undefined" && Array.isArray(ACH) && !ACH.some(function(x){return x.id===a.id;})) ACH.push(a); }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function n(v) { v=Number(v); return isFinite(v)?v:0; }
  function flags() {
    if (!P) return null;
    P.flags = P.flags && typeof P.flags === "object" ? P.flags : {};
    P.flags.uvChronicle = arr(P.flags.uvChronicle);
    return P.flags;
  }
  function snapshot() {
    var f=flags(); if(!f||P.dead) return;
    var year=n(P.year); if(!year) return;
    if(typeof f.uvChronicleLastYear!=="number"){f.uvChronicleLastYear=year;try{saveAll();}catch(e){}return;}
    if(year<=f.uvChronicleLastYear)return;
    f.uvChronicle.push({year:f.uvChronicleLastYear,age:n(P.age),health:Math.round(n(P.sante)),happiness:Math.round(n(P.bonheur)),friends:arr(P.friends).length,family:arr(P.kids).length+(P.partner?1:0)});
    if(f.uvChronicle.length>12)f.uvChronicle.splice(0,f.uvChronicle.length-12);
    f.uvChronicleLastYear=year;
    try{saveAll();}catch(e){}
  }
  function panel() {
    var f=flags();if(!f)return "";
    var rows=f.uvChronicle.slice().reverse().map(function(x){
      return '<div class="uvx-year"><div><b>'+esc(String(x.year))+'</b><small>'+T("Âge")+' '+esc(String(x.age))+'</small></div><div>❤️ '+esc(String(x.health))+'　😊 '+esc(String(x.happiness))+'　👪 '+esc(String(x.family))+'</div></div>';
    }).join("");
    return '<section class="uvx-chronicle"><div class="uv-guidance-label">'+T("ARCHIVES DE VOTRE VIE")+'</div><h3>📖 '+T("Votre chronologie")+'</h3><p>'+T("Les grandes étapes de votre parcours sont conservées dans cette sauvegarde.")+'</p>'+(rows||'<small class="muted">'+T("Votre première année complète apparaîtra ici après le prochain anniversaire de votre année de jeu.")+'</small>')+'</section>';
  }
  [
    {id:"uvx_first_presentation",w:8,cd:5,tag:"ecole",ico:"🎤",t:"Présenter son premier grand projet",age:[9,22],when:function(q){return !!q.school;},x:"Un projet important doit être présenté devant la classe. Vous avez préparé le contenu et le moment de le partager approche.",ch:[
      {l:"Répéter avec un proche",o:[o(1,"Les répétitions vous aident à prendre confiance.",{study:7,stress:-2,skill:{social:3}})]},
      {l:"Préparer un support visuel",o:[o(1,"Votre support rend la présentation plus claire.",{study:5,skill:{art:3,info:3}})]},
      {l:"Présenter avec vos notes",o:[o(1,"Vous apprenez à vous adapter et gagnez de l'expérience.",{study:4,esprit:2,skill:{social:2}})]}]},
    {id:"uvx_first_interview",w:8,cd:6,tag:"travail",ico:"🧑‍💼",t:"Un entretien important",age:[18,65],when:function(q){return !q.job&&!q.school&&!q.retired;},x:"Une organisation vous propose un entretien pour un poste correspondant à vos compétences.",ch:[
      {l:"Préparer des exemples concrets",o:[o(1,"Vos exemples rendent votre parcours plus clair.",{esprit:3,stress:-2,skill:{social:3}})]},
      {l:"Demander conseil",o:[o(1,"Un conseil utile vous aide à comprendre les attentes.",{esprit:2,skill:{social:3,info:2}})]},
      {l:"Présenter honnêtement vos points forts",o:[o(1,"Vous identifiez les compétences à développer.",{bonheur:2,esprit:2,skill:{social:2}})]}]},
    {id:"uvx_neighborhood_project",w:8,cd:5,tag:"social",ico:"🏘️",t:"Un projet pour le quartier",age:[12,110],x:"Des habitants souhaitent améliorer un espace commun et recherchent des idées.",ch:[
      {l:"Proposer une idée réalisable",o:[o(1,"Votre proposition aide le groupe à avancer.",{bonheur:3,skill:{social:3,bricolage:2}})]},
      {l:"Aider à organiser les volontaires",o:[o(1,"Une meilleure organisation facilite la participation.",{esprit:2,skill:{social:4}})]},
      {l:"Partager l'information",o:[o(1,"De nouvelles personnes découvrent le projet.",{bonheur:2,skill:{social:3}})]}]},
    {id:"uvx_family_memory",w:7,cd:7,tag:"famille",ico:"🖼️",t:"Un souvenir de famille retrouvé",age:[8,110],when:function(q){return !!q.partner||(q.kids||[]).length>0||!!q.mother||!!q.father;},x:"Vous retrouvez une photo ou un objet lié à un moment familial.",ch:[
      {l:"Écouter son histoire",o:[o(1,"Vous découvrez un récit qui enrichit votre histoire familiale.",{bonheur:3,esprit:2,bondp:2})]},
      {l:"Le conserver dans un album",o:[o(1,"Vous prenez soin de ce souvenir.",{bonheur:3,skill:{art:2}})]},
      {l:"Le partager avec un proche",o:[o(1,"La conversation fait naître de nouveaux souvenirs.",{bonheur:4,skill:{social:2}})]}]},
    {id:"uvx_career_feedback",w:8,cd:6,tag:"travail",ico:"📈",t:"Un retour sur votre travail",age:[18,70],when:function(q){return !!q.job;},x:"Une personne de confiance vous fait un retour sur votre travail.",ch:[
      {l:"Construire un plan d'amélioration",o:[o(1,"Vous transformez les remarques en étapes concrètes.",{esprit:3,skill:{info:3}})]},
      {l:"Demander des exemples précis",o:[o(1,"Les exemples clarifient les attentes.",{skill:{social:3,info:2}})]},
      {l:"Valoriser vos progrès",o:[o(1,"Vous prenez conscience du chemin parcouru.",{bonheur:3,stress:-2})]}]},
    {id:"uvx_retirement_project",w:7,cd:8,tag:"retraite",ico:"🌿",t:"Un nouveau projet de retraite",age:[58,110],when:function(q){return !!q.retired;},x:"Vous avez davantage de liberté pour organiser vos journées.",ch:[
      {l:"Transmettre une compétence",o:[o(1,"Votre expérience devient une ressource pour d'autres.",{bonheur:4,skill:{social:4}})]},
      {l:"Reprendre un ancien loisir",o:[o(1,"Vous retrouvez le plaisir d'apprendre.",{bonheur:4,stress:-2,skill:{art:2}})]},
      {l:"Participer à la vie locale",o:[o(1,"Vous trouvez une nouvelle routine.",{bonheur:3,skill:{social:3}})]}]}
  ].forEach(addEvent);
  [
    {id:"uvx_skill_workshop",cat:"esprit",ico:"🧩",n:"Suivre un atelier pratique",d:"Apprendre une compétence avec un petit groupe",age:[10,110],o:[o(1,"Vous apprenez une méthode réutilisable dans vos projets.",{esprit:2,skill:{info:3,social:2}})]},
    {id:"uvx_family_album",cat:"social",ico:"📚",n:"Rassembler les souvenirs familiaux",d:"Créer une trace des moments partagés",age:[12,110],ok:function(q){return !!q.partner||(q.kids||[]).length>0||(q.sibs||[]).length>0;},o:[o(1,"Vous rassemblez des souvenirs avec vos proches.",{bonheur:3,skill:{art:3,social:2},bondp:2})]},
    {id:"uvx_mentor",cat:"social",ico:"🧭",n:"Accompagner une personne débutante",d:"Partager une méthode et encourager l'autonomie",age:[18,110],o:[o(1,"Votre accompagnement aide une autre personne à progresser.",{bonheur:3,skill:{social:4}})]},
    {id:"uvx_community",cat:"social",ico:"🌱",n:"Participer à une action de quartier",d:"Contribuer à un espace commun",age:[12,110],o:[o(1,"Votre participation renforce l'esprit collectif.",{bonheur:3,stress:-1,skill:{social:3,bricolage:2}})]},
    {id:"uvx_personal_project",cat:"loisirs",ico:"🛠️",n:"Faire avancer un projet personnel",d:"Découper une idée en petites étapes",age:[12,110],o:[o(1,"Vous franchissez une étape concrète.",{bonheur:2,esprit:2,skill:{art:2,info:2}})]}
  ].forEach(addAction);
  [
    {id:"uvx_chronicle_3",n:"Trois chapitres",d:"Conserver trois années complètes dans sa chronologie",t:function(){return !!(P.flags&&P.flags.uvChronicle&&P.flags.uvChronicle.length>=3);}},
    {id:"uvx_community_master",n:"Acteur de sa communauté",d:"Développer sa compétence relationnelle jusqu'à 60",t:function(){return !!(P.skills&&P.skills.social>=60);}},
    {id:"uvx_balanced",n:"Un parcours équilibré",d:"Atteindre 80 en bonheur et 70 en santé",t:function(){return P.bonheur>=80&&P.sante>=70;}}
  ].forEach(addAchievement);
  var oldRender=render;
  render=function(){try{snapshot();}catch(e){}return oldRender.apply(this,arguments);};
  var oldMoi=tabMoi;
  tabMoi=function(){return panel()+oldMoi.apply(this,arguments);};
  window.addEventListener("pagehide",function(){try{snapshot();saveAll(true);}catch(e){}});
})();
