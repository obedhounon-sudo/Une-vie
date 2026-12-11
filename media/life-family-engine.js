/* UNE VIE — V94 : moteur de relations familiales.
   Injecté dans la portée du moteur principal par les workflows. */
(function () {
  "use strict";
  function familyPeople() {
    var a = [];
    ["mother", "father"].forEach(function (key) { var p = P && P[key]; if (p && p.alive) a.push(p); });
    (P && P.sibs || []).forEach(function (p) { if (p) a.push(p); });
    (P && P.kids || []).forEach(function (p) { if (p) a.push(p); });
    return a;
  }
  function familyAverage() {
    var a = familyPeople().filter(function (p) { return typeof p.bond === "number"; });
    return a.length ? Math.round(a.reduce(function (n,p) { return n+p.bond; },0)/a.length) : null;
  }
  function shiftBonds(list, amount) {
    (list || []).forEach(function (p) { if (p && typeof p.bond === "number") p.bond = clamp(p.bond + amount, 0, 100); });
  }
  FN.familyDay = function () {
    shiftBonds(familyPeople(), 7);
    if (P.partner) P.partner.love = clamp((P.partner.love || 0) + 4, 0, 100);
    P.bonheur = clamp(P.bonheur + 3, 0, 100); P.stress = clamp(P.stress - 3, 0, 100);
    log(T("Vous avez partagé un moment de qualité avec vos proches."));
  };
  FN.familyCall = function () {
    shiftBonds(["mother","father"].map(function(k){return P[k];}).filter(function(p){return p&&p.alive;}),9);
    P.bonheur = clamp(P.bonheur + 2, 0, 100); P.stress = clamp(P.stress - 2, 0, 100);
    log(T("Un appel sincère vous rapproche de votre famille."));
  };
  FN.mentorKid = function () {
    var k = (P.kids || []).filter(function(x){return x.age>=6&&x.age<=24;}).sort(function(a,b){return (a.bond||0)-(b.bond||0);})[0];
    if(!k)return;
    k.bond=clamp((k.bond||0)+12,0,100); k.support=(k.support||0)+1;
    P.bonheur=clamp(P.bonheur+2,0,100);
    log(TF("Vous accompagnez {0} dans ses projets et prenez le temps de l'écouter.",k.name));
  };
  FN.siblingTime = function () {
    shiftBonds(P.sibs,10); P.bonheur=clamp(P.bonheur+3,0,100);
    log(T("Vous prenez des nouvelles de votre fratrie et ravivez vos liens."));
  };
  FN.supportParent = function () {
    var p=["mother","father"].map(function(k){return P[k];}).filter(function(x){return x&&x.alive;}).sort(function(a,b){return (a.bond||0)-(b.bond||0);})[0];
    if(!p)return;
    p.bond=clamp((p.bond||0)+12,0,100); P.stress=clamp(P.stress-2,0,100);
    log(TF("Vous consacrez du temps à {0}. Votre présence compte.",p.name));
  };
  A({id:"familyday94",cat:"social",ico:"🍲",n:"Organiser un moment en famille",d:"Renforcer les liens avec vos proches",c:80,age:[8,120],
    ok:function(q){return !!(q.partner||q.kids.length||(q.sibs && q.sibs.length)||(q.mother&&q.mother.alive)||(q.father&&q.father.alive));},
    o:[o(1,"Un repas, des discussions et de bons souvenirs : vous vous retrouvez.",{fn:"familyDay"})]});
  A({id:"familycall94",cat:"social",ico:"📞",n:"Appeler ses parents",d:"Entretenir le lien malgré la distance",age:[8,120],
    ok:function(q){return !!((q.mother&&q.mother.alive)||(q.father&&q.father.alive));},
    o:[o(1,"Vous prenez le temps d'écouter vos parents et de partager vos nouvelles.",{fn:"familyCall"})]});
  A({id:"familymentor94",cat:"social",ico:"🧭",n:"Accompagner un enfant",d:"L'aider à préparer son avenir",age:[20,120],
    ok:function(q){return q.kids.some(function(k){return k.age>=6&&k.age<=24;});},
    o:[o(1,"Vous échangez sur ses idées, ses difficultés et ses projets sans décider à sa place.",{fn:"mentorKid"})]});
  A({id:"familysib94",cat:"social",ico:"🤝",n:"Retrouver sa fratrie",d:"Prendre des nouvelles de ses frères et sœurs",age:[10,120],
    ok:function(q){return q.sibs&&q.sibs.length>0;},
    o:[o(1,"Vous partagez des nouvelles et décidez de rester davantage en contact.",{fn:"siblingTime"})]});
  E({id:"uv94_reunion",w:13,cd:4,tag:"social",ico:"🏡",t:"Une réunion de famille",age:[12,110],
    when:function(q){return q.kids.length>0||(q.sibs&&q.sibs.length>0);},
    x:"Une occasion réunit plusieurs membres de votre famille. Chacun a ses nouvelles, ses projets et ses souvenirs.",
    ch:[
      {l:"Organiser une rencontre régulière",o:[o(1,"Un rendez-vous est fixé. Les liens se renforcent au fil des rencontres.",{fn:"familyDay",bonheur:2})]},
      {l:"Laisser chacun venir à son rythme",o:[o(1,"Vous respectez les disponibilités de chacun et gardez le contact.",{bonheur:1,stress:-2})]}
    ]});
  E({id:"uv94_childfuture",w:12,cd:5,tag:"famille",ico:"🎓",t:"Un choix important pour votre enfant",age:[25,110],
    when:function(q){return q.kids.some(function(k){return k.age>=15&&k.age<=22;});},
    x:"Votre enfant réfléchit à la suite de son parcours. Il ou elle aimerait connaître votre avis, sans qu'on choisisse à sa place.",
    ch:[
      {l:"Écouter et construire un plan ensemble",o:[o(1,"Votre soutien lui donne confiance pour avancer à son rythme.",{fn:"mentorKid",bonheur:2})]},
      {l:"Lui laisser prendre sa décision",o:[o(1,"Vous lui faites confiance et restez disponible en cas de besoin.",{bonheur:1,stress:-1})]}
    ]});
  E({id:"uv94_parenttime",w:10,cd:5,tag:"famille",ico:"💐",t:"Prendre des nouvelles de ses parents",age:[20,110],
    when:function(q){return !!((q.mother&&q.mother.alive&&q.mother.age>=58)||(q.father&&q.father.alive&&q.father.age>=58));},
    x:"Vous réalisez que le temps passe et qu'un moment partagé avec vos parents peut compter beaucoup.",
    ch:[
      {l:"Leur consacrer du temps",o:[o(1,"Une visite simple devient un souvenir précieux.",{fn:"supportParent",bonheur:2})]},
      {l:"Prévoir un rendez-vous bientôt",o:[o(1,"Vous convenez d'une date et gardez le contact.",{bondp:3,stress:-1})]}
    ]});
  var previousTabRel94 = tabRel;
  tabRel = function () {
    var html=previousTabRel94(),avg=familyAverage(),count=familyPeople().length;
    var label=avg===null?T("Les liens familiaux se construisent au fil du temps."):avg>=75?T("Des liens solides : continuez à partager du temps ensemble."):avg>=45?T("Vos liens évoluent. Quelques attentions peuvent les renforcer."):T("Certains liens méritent du temps et une conversation sincère.");
    html+='<div class="card uv-family-summary"><h3>🌳 '+T("Équilibre familial")+'</h3><p>'+label+'</p>'+
      (avg===null?'<small class="muted">'+T("Votre entourage apparaîtra ici au fil de votre histoire.")+'</small>':
      '<div class="row"><span>'+T("Indice des liens")+'</span><b>'+avg+'/100</b></div>'+bar(avg))+
      '<small class="muted">'+count+' '+T("proche(s) pris en compte")+'</small></div>';
    return html;
  };
})();
