/* UNE VIE — Tableau de trajectoire V94
 * Couche de présentation indépendante : ne modifie jamais la sauvegarde ni les règles du jeu.
 */
(function () {
  "use strict";
  var queued = false, observer = null, langObserver = null;
  var WORDS = {
    fr:{kicker:"LE FIL DE VOTRE HISTOIRE",title:"Votre trajectoire",desc:"Une vie se construit par petites décisions. Voici votre équilibre du moment.",balance:"Indice d'équilibre",tip:"Votre prochain pas",rest:"Accordez de l'attention à votre santé et à votre énergie.",joy:"Prévoyez une activité qui vous fait du bien.",explore:"Explorez les possibilités de cette année et faites évoluer votre histoire.",actions:"Actions",career:"Études & carrière",relations:"Relations",assets:"Patrimoine",stage:"Votre chapitre",health:"Santé",happy:"Bonheur",fitness:"Forme",stress:"Stress",missing:"Donnée indisponible"},
    en:{kicker:"THE THREAD OF YOUR STORY",title:"Your life journey",desc:"A life is built through small decisions. Here is your current balance.",balance:"Life balance",tip:"Your next step",rest:"Give your health and energy some attention.",joy:"Make room for an activity that lifts your mood.",explore:"Explore this year's possibilities and move your story forward.",actions:"Actions",career:"Education & career",relations:"Relationships",assets:"Assets",stage:"Your chapter",health:"Health",happy:"Happiness",fitness:"Fitness",stress:"Stress",missing:"Data unavailable"},
    es:{kicker:"EL HILO DE TU HISTORIA",title:"Tu camino de vida",desc:"Una vida se construye con pequeñas decisiones. Este es tu equilibrio actual.",balance:"Equilibrio vital",tip:"Tu próximo paso",rest:"Presta atención a tu salud y energía.",joy:"Reserva tiempo para una actividad que te haga bien.",explore:"Explora las posibilidades de este año y haz avanzar tu historia.",actions:"Acciones",career:"Estudios y carrera",relations:"Relaciones",assets:"Patrimonio",stage:"Tu capítulo",health:"Salud",happy:"Felicidad",fitness:"Forma física",stress:"Estrés",missing:"Dato no disponible"},
    pt:{kicker:"O FIO DA SUA HISTÓRIA",title:"Sua jornada de vida",desc:"Uma vida é construída com pequenas decisões. Este é seu equilíbrio atual.",balance:"Equilíbrio de vida",tip:"Seu próximo passo",rest:"Dê atenção à sua saúde e energia.",joy:"Reserve um tempo para uma atividade que lhe faça bem.",explore:"Explore as possibilidades deste ano e faça sua história avançar.",actions:"Ações",career:"Estudos e carreira",relations:"Relacionamentos",assets:"Patrimônio",stage:"Seu capítulo",health:"Saúde",happy:"Felicidade",fitness:"Forma física",stress:"Estresse",missing:"Dado indisponível"}
  };
  function lang(){var l=(document.documentElement.lang||"fr").toLowerCase().slice(0,2);return WORDS[l]?l:"fr";}
  function readStat(re){
    var rows=document.querySelectorAll("#stats .st");
    for(var i=0;i<rows.length;i++){
      var name=(rows[i].querySelector(".row span")||{}).textContent||"";
      if(re.test(name)){var raw=(rows[i].querySelector(".row b")||{}).textContent||"",n=parseInt(raw,10);return isFinite(n)?Math.max(0,Math.min(100,n)):null;}
    }
    return null;
  }
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function meter(label,value,icon,invert){
    if(value===null)return "";
    var shown=invert?100-value:value;
    return '<div class="uv-j-meter"><div class="uv-j-meter-top"><span>'+icon+' '+label+'</span><b>'+value+'%</b></div><div class="uv-j-track" role="meter" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+value+'"><i style="width:'+shown+'%"></i></div></div>';
  }
  function build(){
    var main=document.getElementById("main");if(!main)return;
    var scene=main.querySelector(".scene-frame");if(!scene)return;
    var old=main.querySelector(".uv-journey");if(old)old.remove();
    var w=WORDS[lang()];
    var h=readStat(/Santé|Health|Salud|Saúde/i), b=readStat(/Bonheur|Happiness|Felicidad/i), f=readStat(/Forme|Fitness|Forma/i), s=readStat(/Stress|Estrés|Estresse/i);
    var available=[h,b,f,s].map(function(v,i){return v===null?null:(i===3?100-v:v);}).filter(function(v){return v!==null;});
    var balance=available.length?Math.round(available.reduce(function(a,v){return a+v;},0)/available.length):null;
    var tip=(h!==null&&h<48)||(s!==null&&s>70)?w.rest:(b!==null&&b<48)?w.joy:w.explore;
    var sub=document.querySelector("#hdr .sub"),chapter=sub?sub.textContent:"";
    var card=document.createElement("section");card.className="uv-journey card";card.setAttribute("aria-label",w.title);
    card.innerHTML='<div class="uv-journey-head"><div><div class="uv-journey-kicker">'+w.kicker+'</div><h3>🌱 '+w.title+'</h3><p>'+w.desc+'</p></div>'+
      (balance===null?'<div class="uv-journey-score">—</div>':'<div class="uv-journey-score"><b>'+balance+'</b><span>/100</span></div>')+'</div>'+
      '<div class="uv-journey-balance"><div><span>'+w.balance+'</span><b>'+(balance===null?'—':balance+'%')+'</b></div><div class="uv-journey-track"><i style="width:'+(balance===null?0:balance)+'%"></i></div></div>'+
      '<div class="uv-j-meters">'+meter(w.health,h,"💚",false)+meter(w.happy,b,"😊",false)+meter(w.fitness,f,"🏃",false)+meter(w.stress,s,"🧠",true)+'</div>'+
      '<div class="uv-journey-tip"><small>✦ '+w.tip+'</small><p>'+tip+'</p></div>'+
      (chapter?'<div class="uv-journey-stage"><small>'+w.stage+'</small><b>'+esc(chapter)+'</b></div>':'')+
      '<div class="uv-journey-links"><button class="btn sec" style="color:#18352b;background:#f4e7df;border:1px solid #c5a99a;font-weight:750;text-shadow:none" data-a="tab:actions">⚡ '+w.actions+'</button><button class="btn sec" style="color:#18352b;background:#f4e7df;border:1px solid #c5a99a;font-weight:750;text-shadow:none" data-a="tab:carriere">🎓 '+w.career+'</button><button class="btn sec" style="color:#18352b;background:#f4e7df;border:1px solid #c5a99a;font-weight:750;text-shadow:none" data-a="tab:rel">🤝 '+w.relations+'</button><button class="btn sec" style="color:#18352b;background:#f4e7df;border:1px solid #c5a99a;font-weight:750;text-shadow:none" data-a="tab:patri">🏡 '+w.assets+'</button></div>';
    scene.insertAdjacentElement("afterend",card);
  }
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;build();});}
  function start(){
    var main=document.getElementById("main");if(!main){setTimeout(start,120);return;}
    if(observer)observer.disconnect();
    observer=new MutationObserver(function(mutations){
      var refresh=!main.querySelector(".uv-journey");
      for(var i=0;i<mutations.length&&!refresh;i++){
        var target=mutations[i].target;
        if(target&&target.nodeType!==1)target=target.parentElement;
        if(target&&target.closest&&(target.closest("#stats")||target.closest("#hdr .sub")))refresh=true;
      }
      if(refresh)schedule();
    });
    observer.observe(main,{childList:true,subtree:true,characterData:true});
    if(langObserver)langObserver.disconnect();
    langObserver=new MutationObserver(schedule);
    langObserver.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
    schedule();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
