/* UNE VIE — banniere publicitaire Web (AdSense)
 * Les identifiants restent vides tant que le site n'est pas approuve par AdSense.
 * Ne pas remplacer par de faux identifiants : les annonces ne seront pas monetisees.
 */
(function () {
  "use strict";
  var ADSENSE_CLIENT = ""; // Format : ca-pub-XXXXXXXXXXXXXXXX
  var ADSENSE_SLOT = "";   // Identifiant numerique du bloc responsive
  function start() {
    if (!ADSENSE_CLIENT || !ADSENSE_SLOT || !/^ca-pub-\\d+$/.test(ADSENSE_CLIENT) || !/^\\d+$/.test(ADSENSE_SLOT)) return;
    if (document.querySelector("[data-uv-web-ad]")) return;
    var app = document.getElementById("app");
    var tabs = document.getElementById("tabs");
    if (!app || !tabs) return;
    var wrap = document.createElement("div");
    wrap.setAttribute("data-uv-web-ad", "1");
    wrap.style.cssText = "width:100%;max-width:640px;margin:0 auto;padding:4px 12px;max-height:120px;overflow:hidden;text-align:center";
    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.cssText = "display:block";
    ins.setAttribute("data-ad-client", ADSENSE_CLIENT);
    ins.setAttribute("data-ad-slot", ADSENSE_SLOT);
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    ins.setAttribute("data-npa", "1");
    wrap.appendChild(ins);
    app.insertBefore(wrap, tabs);
    if (!window.__uvAdsenseLoaded) {
      var script = document.createElement("script");
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(ADSENSE_CLIENT);
      document.head.appendChild(script);
      window.__uvAdsenseLoaded = true;
    }
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
