/* UNE VIE — Récompenses publicitaires : argent virtuel et retours en arrière */
(function(){
  "use strict";
  if(window.__UV_REWARDED_REWARDS_2027)return;
  window.__UV_REWARDED_REWARDS_2027=true;
  var MONEY_REWARD=5000, DAILY_LIMIT=5, REWIND_REWARD=2;
  function localDay(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function dailyState(){
    G.rewardAdsDaily=G.rewardAdsDaily&&typeof G.rewardAdsDaily==="object"?G.rewardAdsDaily:{day:localDay(),count:0};
    if(G.rewardAdsDaily.day!==localDay())G.rewardAdsDaily={day:localDay(),count:0};
    return G.rewardAdsDaily;
  }
  function dailyAvailable(){
    var d=dailyState();
    if(d.count>=DAILY_LIMIT){toast(T("Limite quotidienne atteinte. Revenez demain."));return false;}
    return true;
  }
  function rewardAd(kind){
    if(!P||(P.dead&&kind==="money")){toast(T("Cette récompense n'est pas disponible maintenant."));return;}
    if(!adsOn()){toast(T("Les publicités récompensées sont disponibles dans l'application Android.")+(adsWhy?" ("+adsWhy+")":""));return;}
    if(!dailyAvailable())return;
    adsShow(ADS.rewarded).then(function(r){
      if(!r||!r.completed){toast(T("Publicité non terminée ou indisponible. Aucune récompense accordée."));return;}
      var d=dailyState();d.count++;
      if(kind==="money"){
        if(!P||P.dead){saveAll();toast(T("Publicité terminée, mais la récompense en argent attendra une prochaine partie."));return;}
        P.money=Math.max(0,Number(P.money)||0)+MONEY_REWARD;
        saveAll();toast("+"+money(MONEY_REWARD)+" · "+T("Argent virtuel ajouté !"));
      }else{
        G.rewindCredits=Math.max(0,Number(G.rewindCredits)||0)+REWIND_REWARD;
        saveAll();toast(T("Deux retours en arrière débloqués !"));
        if(P&&P.dead)showDeath();else render();
      }
    });
  }
  function rewardPanel(){
    var d=dailyState(),credits=Math.max(0,Number(G.rewindCredits)||0);
    return '<section class="card uv-reward-hub"><div class="uv-reward-top"><span>🎁</span><div><h3>'+T("Récompenses vidéo")+'</h3><small>'+T("Regardez une publicité complète pour recevoir votre récompense.")+'</small></div></div>'+
      '<button class="btn" data-a="uvreward:money">▶️ '+T("Regarder une pub")+'<small>+'+money(MONEY_REWARD)+' · '+T("argent virtuel")+'</small></button>'+
      '<button class="btn sec" data-a="uvreward:rewind">⏪ '+T("Débloquer deux retours")+'<small>'+T("Une publicité complète")+' · '+T("Jetons disponibles")+': '+credits+'</small></button>'+
      '<div class="uv-reward-foot">'+T("Publicités restantes aujourd'hui")+': '+Math.max(0,DAILY_LIMIT-d.count)+'/'+DAILY_LIMIT+'</div></section>';
  }
  var oldRender=render;
  render=function(){
    var out=oldRender.apply(this,arguments);
    if(P&&!P.dead&&TAB==="vie"){
      var main=$("main");
      if(main&&!main.querySelector(".uv-reward-hub"))main.insertAdjacentHTML("afterbegin",rewardPanel());
    }
    return out;
  };
  var oldAction=onAction;
  onAction=function(action){
    if(action==="uvreward:money"){rewardAd("money");return;}
    if(action==="uvreward:rewind"){rewardAd("rewind");return;}
    return oldAction.apply(this,arguments);
  };
  function deathKey(){
    return P&&P.dead?[String(P.name||""),String(P.dead.year||P.year||""),String(P.dead.age||P.age||""),String(P.dead.cause||"")].join("|"):"";
  }
  function prepareDeath(){
    if(!P||!P.dead)return;
    var key=deathKey();
    if(G.rewindDeathKey!==key){G.rewindDeathKey=key;G.rewindFreeUsed=false;saveAll(true);}
  }
  var oldShowDeath=showDeath;
  showDeath=function(){
    prepareDeath();
    var out=oldShowDeath.apply(this,arguments);
    if(P&&P.dead&&TM.length){
      var credits=Math.max(0,Number(G.rewindCredits)||0);
      $("modal").insertAdjacentHTML("beforeend",'<div class="card uv-rewind-reward"><b>⏪ '+T("Retours supplémentaires")+'</b><p>'+T("Un retour est offert pour chaque décès. Regardez une publicité complète pour obtenir deux retours supplémentaires.")+'</p><small>'+T("Jetons disponibles")+': '+credits+'</small><button class="btn sec" data-m="rewardRewind">▶️ '+T("Regarder une pub pour deux retours")+'</button></div>');
      if(modalHandlers)modalHandlers.rewardRewind=function(){rewardAd("rewind");};
    }
    return out;
  };
  var oldRewind=rewind;
  rewind=function(){
    if(!TM.length){toast(T("Aucun retour en arrière disponible."));return;}
    prepareDeath();
    if(!G.rewindFreeUsed){G.rewindFreeUsed=true;G.rewindDeathKey="";saveAll(true);return oldRewind.apply(this,arguments);}
    if(Number(G.rewindCredits)>0){G.rewindCredits--;G.rewindDeathKey="";saveAll(true);return oldRewind.apply(this,arguments);}
    toast(T("Votre retour gratuit a été utilisé. Regardez une publicité pour débloquer deux retours supplémentaires."));
  };
})();
