/* UNE VIE — Life Journey layer
 * Adds an original, adaptive life dashboard without changing save data or core simulation rules.
 * All navigation reuses the game's existing tab actions.
 */
(function () {
  "use strict";
  var queued = false;
  var WORDS = {
    fr: {
      kicker:"LE FIL DE VOTRE HISTOIRE", title:"Votre trajectoire",
      desc:"Une vie se construit par petites décisions. Voici votre point d'équilibre du moment.",
      balance:"Indice d'équilibre", next:"Votre prochain pas",
      rest:"Prenez un temps pour vous : votre santé et votre énergie méritent de l'attention.",
      joy:"Retrouvez une activité qui vous fait du bien et allège votre quotidien.",
      explore:"Faites évoluer votre histoire : découvrez les actions disponibles cette année.",
      actions:"Actions", career:"Études & carrière", relations:"Relations", assets:"Patrimoine",
      tip:"Conseil évolutif", stage:"Votre chapitre actuel"
    },
    en: {
      kicker:"THE THREAD OF YOUR STORY", title:"Your life journey",
      desc:"A life is built through small decisions. Here is your current balance.",
      balance:"Well-being index", next:"Your next step",
      rest:"Take a moment for yourself: your health and energy deserve attention.",
      joy:"Make room for an activity that lifts your mood and brightens your day.",
      explore:"Move your story forward: explore the actions available this year.",
      actions:"Actions", career:"Education & career", relations:"Relationships", assets:"Assets",
      tip:"Adaptive tip", stage:"Your current chapter"
    },
    es: {
      kicker:"EL HILO DE TU HISTORIA", title:"Tu camino de vida",
      desc:"Una vida se construye con pequeñas decisiones. Este es tu equilibrio actual.",
      balance:"Índice de bienestar", next:"Tu próximo paso",
      rest:"Dedica tiempo a cuidarte: tu salud y tu energía merecen atención.",
      joy:"Busca una actividad que te haga sentir bien y mejore tu día.",
      explore:"Haz avanzar tu historia: descubre las acciones disponibles este año.",
      actions:"Acciones", career:"Estudios y carrera", relations:"Relaciones", assets:"Patrimonio",
      tip:"Consejo dinámico", stage:"Tu capítulo actual"
    },
    pt: {
      kicker:"O FIO DA SUA HISTÓRIA", title:"Sua jornada de vida",
      desc:"Uma vida é construída com pequenas decisões. Este é seu equilíbrio atual.",
      balance:"Índice de bem-estar", next:"Seu próximo passo",
      rest:"Reserve um tempo para cuidar de si: sua saúde e energia merecem atenção.",
      joy:"Encontre uma atividade que faça bem e deixe seu dia mais leve.",
      explore:"Faça sua história avançar: descubra as ações disponíveis neste ano.",
      actions:"Ações", career:"Estudos e carreira", relations:"Relacionamentos", assets:"Patrimônio",
      tip:"Dica dinâmica", stage:"Seu capítulo atual"
    }
  };
  function lang() {
    var l = (document.documentElement.lang || "fr").toLowerCase().slice(0,2);
    return WORDS[l] ? l : "fr";
  }
  function stat(label) {
    var rows = document.querySelectorAll("#stats .st");
    for (var i=0;i<rows.length;i++) {
      var name = (rows[i].querySelector(".row span") || {}).textContent || "";
      if (label.test(name)) {
        var n = parseInt((rows[i].querySelector(".row b") || {}).textContent,10);
        return isFinite(n) ? n : 50;
      }
    }
    return 50;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});
  }
  function build() {
    var main = document.getElementById("main");
    if (!main) return;
    var scene = main.querySelector(".scene-frame");
    if (!scene || main.querySelector(".uv-journey")) return;
    var w = WORDS[lang()];
    var health = stat(/Santé|Health|Salud|Saúde/i);
    var happy = stat(/Bonheur|Happiness|Felicidad|Felicidade/i);
    var fitness = stat(/Forme|Fitness|Forma/i);
    var stress = stat(/Stress|Estrés/i);
    var balance = Math.max(0,Math.min(100,Math.round((health+happy+fitness+(100-stress))/4)));
    var tip = health < 48 || stress > 70 ? w.rest : happy < 48 ? w.joy : w.explore;
    var sub = document.querySelector("#hdr .sub");
    var chapter = sub ? sub.textContent : "";
    var card = document.createElement("section");
    card.className = "uv-journey card";
    card.setAttribute("aria-label",w.title);
    card.innerHTML =
      '<div class="uv-journey-head"><div><div class="uv-journey-kicker">'+w.kicker+'</div><h3>🌱 '+w.title+'</h3><p>'+w.desc+'</p></div>'+
      '<div class="uv-journey-score"><b>'+balance+'</b><span>/100</span></div></div>'+
      '<div class="uv-journey-balance"><div><span>'+w.balance+'</span><b>'+balance+'%</b></div><div class="uv-journey-track"><i style="width:'+balance+'%"></i></div></div>'+
      '<div class="uv-journey-tip"><small>✦ '+w.tip+'</small><p>'+tip+'</p></div>'+
      '<div class="uv-journey-stage"><small>'+w.stage+'</small><b>'+escapeHtml(chapter)+'</b></div>'+
      '<div class="uv-journey-links">'+
      '<button class="btn sec" data-a="tab:actions">⚡ '+w.actions+'</button>'+
      '<button class="btn sec" data-a="tab:carriere">🎓 '+w.career+'</button>'+
      '<button class="btn sec" data-a="tab:rel">🤝 '+w.relations+'</button>'+
      '<button class="btn sec" data-a="tab:patri">🏡 '+w.assets+'</button></div>';
    scene.insertAdjacentElement("afterend",card);
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){queued=false;build();});
  }
  function start() {
    var main = document.getElementById("main");
    if (!main || !window.MutationObserver) { setTimeout(start,120); return; }
    new MutationObserver(schedule).observe(main,{childList:true,subtree:true});
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",start);
  else start();
})();
