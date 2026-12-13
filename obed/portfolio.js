(function(){
  "use strict";
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav=document.querySelector(".navlinks");
  if(nav){
    nav.addEventListener("click",function(e){
      var a=e.target.closest("a[href^='#']");
      if(!a)return;
      var target=document.querySelector(a.getAttribute("href"));
      if(target&&target.focus){target.setAttribute("tabindex","-1");target.focus({preventScroll:true});}
    });
  }
  var sections=["projets","competences","apropos","contact-title"].map(function(id){return document.getElementById(id)}).filter(Boolean);
  if("IntersectionObserver" in window&&nav&&!reduce){
    var links=Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']"));
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(!entry.isIntersecting)return;
        links.forEach(function(link){
          var active=link.getAttribute("href")==="#"+entry.target.id;
          if(active)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
        });
      });
    },{rootMargin:"-18% 0px -68% 0px"});
    sections.forEach(function(section){observer.observe(section)});
  }
  var cards=document.querySelectorAll("#grid .card");
  cards.forEach(function(card,index){card.style.setProperty("--card-order",index)});
})();

/* Search projects while preserving the category filters */
(function(){
  "use strict";
  var input=document.getElementById("project-search");
  var grid=document.getElementById("grid");
  var status=document.getElementById("filter-status");
  var filterBar=document.querySelector(".f");
  if(!input||!grid||!filterBar)return;
  var labels={fr:"Rechercher un projet...",en:"Search projects..."};
  function applySearch(){
    var query=input.value.trim().toLocaleLowerCase();
    var active=filterBar.querySelector('button[aria-pressed="true"]');
    var category=active?active.dataset.f:"all";
    var visible=0;
    grid.querySelectorAll(".card").forEach(function(card){
      var categoryMatch=category==="all"||card.dataset.c===category;
      var textMatch=!query||card.textContent.toLocaleLowerCase().indexOf(query)!==-1;
      var show=categoryMatch&&textMatch;
      card.hidden=!show;
      if(show)visible++;
    });
    if(status){
      var lang=document.documentElement.lang==="en"?"en":"fr";
      status.textContent=lang==="en"?visible+" project(s) found":visible+" projet(s) trouvé(s)";
    }
  }
  input.addEventListener("input",applySearch);
  filterBar.addEventListener("click",function(){window.requestAnimationFrame(applySearch)});
  document.querySelector(".lang")?.addEventListener("click",function(){
    window.requestAnimationFrame(function(){
      var lang=document.documentElement.lang==="en"?"en":"fr";
      input.placeholder=labels[lang];
      input.setAttribute("aria-label",lang==="en"?"Search projects":"Rechercher un projet");
      applySearch();
    });
  });
  input.placeholder=labels[document.documentElement.lang==="en"?"en":"fr"];
  applySearch();
})();
