(function(){
  "use strict";
  var sahne = document.querySelector("[data-maket]");
  var anahtar = document.getElementById("kat-anahtari");
  var mat = document.querySelector(".kesim-mati");
  var yigin = document.querySelector(".kat-yigini");
  var sakinHareket = matchMedia("(prefers-reduced-motion: reduce)");

  // kesit anahtari: katlar yuvadan cikar ya da yuvaya doner
  function kesitiCevir(acik){
    sahne.dataset.kesit = acik ? "acik" : "kapali";
    anahtar.setAttribute("aria-pressed", String(acik));
    anahtar.querySelector(".anahtar-yazi").textContent = acik ? "Sıradaki perde: katlar yuvada" : "Sıradaki perde: katlar dışarıda";
  }

  if (sahne && anahtar) {
    anahtar.hidden = false;
    if (sakinHareket.matches) kesitiCevir(true);
    else {
      kesitiCevir(false);
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ setTimeout(function(){ kesitiCevir(true); }, 450); }); });
    }
    anahtar.addEventListener("click", function(){ kesitiCevir(sahne.dataset.kesit !== "acik"); });

    // perde: sekme gizlenince ya da sahne gorunmezken tabla salinimi durur
    function perdeyiAyarla(){ sahne.toggleAttribute("data-perde", document.hidden); }
    document.addEventListener("visibilitychange", perdeyiAyarla);
    perdeyiAyarla();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function(gozlemler){
        gozlemler.forEach(function(g){ g.target.toggleAttribute("data-uzakta", !g.isIntersecting); });
      }).observe(sahne);
    }
  }

  // tabla egimi: imlec izi ayri bir kural tablosuna yazilir, ogelere stil yazilmaz
  var egimYazisi = null, donusYazisi = null;
  try {
    var egimTablosu = new CSSStyleSheet();
    egimTablosu.replaceSync(".maket-egim{}.tabla{}");
    document.adoptedStyleSheets = document.adoptedStyleSheets.concat(egimTablosu);
    egimYazisi = egimTablosu.cssRules[0].style;
    donusYazisi = egimTablosu.cssRules[1].style;
  } catch(e){ egimYazisi = null; }

  var imlecIzi = null, kareSirasi = 0;
  function tablayiEg(){
    kareSirasi = 0;
    if (!imlecIzi) return;
    egimYazisi.setProperty("--yatis", imlecIzi.yatis.toFixed(2) + "deg");
    donusYazisi.setProperty("--donus", imlecIzi.donus.toFixed(2) + "deg");
  }
  if (mat && egimYazisi) {
    mat.addEventListener("pointermove", function(iz){
      if (sakinHareket.matches || iz.pointerType === "touch") return;
      var kutu = mat.getBoundingClientRect();
      imlecIzi = {
        donus: ((iz.clientX - kutu.left) / kutu.width - .5) * 16,
        yatis: ((iz.clientY - kutu.top) / kutu.height - .5) * -9
      };
      if (!kareSirasi) kareSirasi = requestAnimationFrame(tablayiEg);
    });
    mat.addEventListener("pointerleave", function(){
      imlecIzi = {donus: 0, yatis: 0};
      if (!kareSirasi) kareSirasi = requestAnimationFrame(tablayiEg);
    });
  }

  // kat yigini: dilimler gorununce yuvasina oturur
  if (yigin && "IntersectionObserver" in window && !sakinHareket.matches) {
    yigin.dataset.serim = "bekliyor";
    var dilimGozcusu = new IntersectionObserver(function(gozlemler){
      gozlemler.forEach(function(g){
        if (!g.isIntersecting) return;
        g.target.classList.add("dilim-yerinde");
        dilimGozcusu.unobserve(g.target);
      });
    }, {rootMargin: "0px 0px -6% 0px"});
    Array.prototype.slice.call(yigin.querySelectorAll(".dilim")).forEach(function(d){ dilimGozcusu.observe(d); });
  }
})();
