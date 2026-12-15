/* Cloud Workshop premium enhancer: hero content, glow tracking, header shadow, progress animation.
   Pure presentation layer - never touches app state, storage or navigation. */
(function(){
"use strict";
document.documentElement.classList.add("cw-premium");

function enhanceHero(){
  var w=document.querySelector(".welcome");
  if(!w||w.dataset.cwHero)return;
  var h1=w.querySelector("h1");
  if(!h1)return;
  w.dataset.cwHero="1";
  var main=document.createElement("div");main.className="cw-hero-main";
  h1.parentNode.insertBefore(main,h1);main.appendChild(h1);
  var sub=document.createElement("p");sub.className="cw-hero-sub";
  sub.textContent="Projeler, oyunlar ve 3B dünyalarla adım adım öğren. Kaldığın yerden devam et.";
  main.appendChild(sub);
  var cards=[].slice.call(document.querySelectorAll(".course-card"));
  var mods=cards.length;
  if(!mods){document.querySelectorAll(".cat-n").forEach(function(n){var m=String(n.textContent).match(/\d+/);if(m)mods+=+m[0];});}
  var done=0,total=0;
  document.querySelectorAll(".cc-progress b").forEach(function(b){var m=String(b.textContent).replace(",",".").match(/(\d+)\s*\/\s*(\d+)/);if(m){done+=+m[1];total+=+m[2];}});
  if(mods||total){
    var stats=document.createElement("div");stats.className="cw-hero-stats";
    var items=[];
    if(mods)items.push("<b>"+mods+"</b>&nbsp;modül");
    if(total)items.push("<b>"+done+"</b>&nbsp;ders tamamlandı");
    if(total&&total-done>0)items.push("<b>"+(total-done)+"</b>&nbsp;ders seni bekliyor");
    if(total&&total-done===0)items.push("Hepsi bitti, aferin!");
    items.forEach(function(t){var s=document.createElement("span");s.className="cw-stat";s.innerHTML=t;stats.appendChild(s);});
    main.appendChild(stats);
  }
}

function animateMeters(){
  document.querySelectorAll(".meter i,.hw-bar i").forEach(function(i){
    if(i.dataset.cwAnim)return;i.dataset.cwAnim="1";
    var target=i.style.width;if(!target||target==="0%")return;
    i.style.transition="none";i.style.width="0%";
    requestAnimationFrame(function(){requestAnimationFrame(function(){i.style.transition="";i.style.width=target;});});
  });
}


function bindTitles(){
  document.querySelectorAll(".cc-body h2").forEach(function(h){
    if(!h.clientWidth) return;
    var orig = h.dataset.cwText || h.textContent.replace(/\u00A0/g," ").trim();
    if(!orig) return;
    var wKey = String(Math.round(h.clientWidth));
    if(h.dataset.cwText===orig && h.dataset.cwW===wKey && h.textContent===orig) return;
    h.dataset.cwText = orig;
    h.dataset.cwW = wKey;
    h.textContent = orig;
    h.style.setProperty("white-space","nowrap","important");
    h.style.removeProperty("font-size");
    var guard = 0;
    while(h.scrollWidth > h.clientWidth + 1 && guard < 22){
      var fs = parseFloat(getComputedStyle(h).fontSize) || 16;
      if(fs <= 8.6) break;
      h.style.setProperty("font-size", Math.max(8.5, fs * 0.9).toFixed(1) + "px", "important");
      guard++;
    }
    if(h.scrollWidth > h.clientWidth + 1){
      h.style.setProperty("white-space","normal","important");
      h.style.setProperty("overflow","visible","important");
    }
  });
}

function enhance(){
  try{enhanceHero();animateMeters();bindTitles();}catch(e){}
}

var scheduled=false;
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;enhance();});}

function watch(){
  var app=document.getElementById("app");
  if(app)new MutationObserver(schedule).observe(app,{childList:true});
  var user=document.getElementById("user");
  if(user)new MutationObserver(schedule).observe(user,{childList:true,subtree:true});
}

var header=document.querySelector("header.top");
function onScroll(){if(header)header.classList.toggle("cw-scrolled",window.scrollY>8);}
window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",schedule,{passive:true});

document.addEventListener("pointermove",function(e){
  if(!window.matchMedia("(pointer:fine)").matches)return;
  var w=e.target.closest?e.target.closest(".welcome"):null;
  if(!w)return;
  var r=w.getBoundingClientRect();
  w.style.setProperty("--mx",(((e.clientX-r.left)/r.width)*100).toFixed(1)+"%");
  w.style.setProperty("--my",(((e.clientY-r.top)/r.height)*100).toFixed(1)+"%");
},{passive:true});

if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",function(){watch();enhance();onScroll();});}
else{watch();enhance();onScroll();}
})();