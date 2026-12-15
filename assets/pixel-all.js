/* Cloud Workshop: turn every emoji, raster image, small SVG icon and canvas into pixel art at runtime. */
(function(){
"use strict";
var EMOJI_RE = /([\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF](?:\uFE0F|[\u{1F3FB}-\u{1F3FF}]|\u200D[\u{1F000}-\u{1FAFF}\u2600-\u27BF](?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?)*)/gu;
var SKIP_TAGS = {SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1};
var emoCache = {};
function pixelEmoji(text){
  if (emoCache[text]) return emoCache[text];
  try{
    var S = 12, c = document.createElement("canvas"); c.width = S; c.height = S;
    var x = c.getContext("2d", {willReadFrequently:true});
    x.font = '10px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(text, S/2, S/2 + 0.5);
    var d = x.getImageData(0,0,S,S).data, sum = 0;
    for (var i=3;i<d.length;i+=4) sum += d[i];
    if (sum < 200) { emoCache[text] = null; return null; }
    var B = document.createElement("canvas"); B.width = S*4; B.height = S*4;
    var bx = B.getContext("2d"); bx.imageSmoothingEnabled = false;
    bx.drawImage(c,0,0,B.width,B.height);
    var url = B.toDataURL("image/png");
    emoCache[text] = url; return url;
  }catch(e){ emoCache[text] = null; return null; }
}
function replaceEmojiInText(node){
  var text = node.nodeValue;
  if (!text) return;
  EMOJI_RE.lastIndex = 0;
  if (!EMOJI_RE.test(text)) return;
  EMOJI_RE.lastIndex = 0;
  var frag = document.createDocumentFragment(), last = 0, m, any = false;
  while ((m = EMOJI_RE.exec(text)) !== null){
    var url = pixelEmoji(m[0]);
    if (!url) continue;
    if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
    var img = document.createElement("img");
    img.className = "cw-px-emo"; img.alt = m[0]; img.src = url; img.setAttribute("aria-hidden","true");
    img.dataset.cwpx = "emo";
    frag.appendChild(img); any = true;
    last = m.index + m[0].length;
    if (m[0].length === 0) EMOJI_RE.lastIndex++;
  }
  if (!any) return;
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  if (node.parentNode) node.parentNode.replaceChild(frag, node);
}
function walkEmoji(root){
  if (!root) return;
  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: function(n){
      if (!n.nodeValue || !n.parentNode) return NodeFilter.FILTER_REJECT;
      var p = n.parentNode;
      if (SKIP_TAGS[p.nodeName]) return NodeFilter.FILTER_REJECT;
      if (p.closest && p.closest("script,style,textarea,[data-cw-noemoji]")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function(n){ try{ replaceEmojiInText(n); }catch(e){} });
}
function pixelateImg(img){
  if (img.dataset.cwpx || img.classList.contains("cw-px-emo") || img.classList.contains("cw-px-icon")) return;
  var src = img.getAttribute("src") || "";
  if (!src || src.indexOf(".svg") > -1 || src.indexOf("data:image/svg") === 0 || /\.gif(\?|$)/i.test(src)) { img.dataset.cwpx = "skip"; return; }
  if (!img.complete || !img.naturalWidth) { img.addEventListener("load", function(){ pixelateImg(img); }, {once:true}); return; }
  img.dataset.cwpx = "1";
  try{
    var w = img.naturalWidth, h = img.naturalHeight;
    if (w < 48 || h < 48) return;
    var factor = w >= 400 ? 4 : 3;
    var sw = Math.max(12, Math.round(w/factor)), sh = Math.max(12, Math.round(h/factor));
    var c = document.createElement("canvas"); c.width = sw; c.height = sh;
    var x = c.getContext("2d");
    x.imageSmoothingEnabled = true;
    x.drawImage(img, 0, 0, sw, sh);
    img.src = c.toDataURL("image/png");
    img.classList.add("cw-px-frame");
  }catch(e){}
}
function rasterIcon(svg){
  if (svg.dataset.cwpx) return;
  try{
    if (svg.querySelector("text")) { svg.dataset.cwpx = "skip"; return; }
    if (svg.hasAttribute("onclick") || (svg.closest && svg.closest("[draggable='true']"))) { svg.dataset.cwpx = "skip"; return; }
    var r = svg.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.width > 64 || r.height > 64) return;
    var xml = new XMLSerializer().serializeToString(svg);
    if (xml.indexOf("<svg") !== 0) return;
    var blob = new Blob([xml], {type:"image/svg+xml;charset=utf-8"});
    var url = URL.createObjectURL(blob);
    var im = new Image();
    im.onload = function(){
      try{
        var small = Math.max(10, Math.min(18, Math.round(Math.max(r.width, r.height)/3)));
        var c = document.createElement("canvas"); c.width = small; c.height = small;
        var x = c.getContext("2d", {willReadFrequently:true});
        var iw = im.naturalWidth || r.width, ih = im.naturalHeight || r.height;
        var sc = Math.min(small/iw, small/ih) || 1;
        var dw = Math.max(1, iw*sc), dh = Math.max(1, ih*sc);
        x.drawImage(im, (small-dw)/2, (small-dh)/2, dw, dh);
        var d = x.getImageData(0,0,small,small).data, sum = 0;
        for (var i=3;i<d.length;i+=4) sum += d[i];
        URL.revokeObjectURL(url);
        if (sum < 100) { svg.dataset.cwpx = "skip"; return; }
        var out = document.createElement("img");
        out.className = (svg.getAttribute("class")||"") + " cw-px-icon";
        out.alt = ""; out.setAttribute("aria-hidden","true"); out.dataset.cwpx = "icon";
        out.style.height = r.height + "px"; out.style.width = r.width + "px";
        out.src = c.toDataURL("image/png");
        svg.dataset.cwpx = "done";
        if (svg.parentNode) svg.parentNode.replaceChild(out, svg);
      }catch(e){}
    };
    im.onerror = function(){ URL.revokeObjectURL(url); svg.dataset.cwpx = "skip"; };
    im.src = url;
  }catch(e){}
}
function processAll(root){
  root = root || document;
  try{ walkEmoji(root === document ? document.body : root); }catch(e){}
  try{ if (root.querySelectorAll) root.querySelectorAll("img").forEach(pixelateImg); }catch(e){}
  try{ if (root.querySelectorAll) root.querySelectorAll("svg").forEach(rasterIcon); }catch(e){}
  try{ if (root.querySelectorAll) root.querySelectorAll("canvas").forEach(function(cv){ if (cv.width >= 80 && cv.height >= 80) cv.classList.add("cw-px-frame"); }); }catch(e){}
}
var pending = false;
function schedule(){
  if (pending) return; pending = true;
  requestAnimationFrame(function(){ pending = false; try{ processAll(document); }catch(e){} });
}
function init(){
  processAll(document);
  try{
    var mo = new MutationObserver(function(muts){
      for (var i=0;i<muts.length;i++){
        if (muts[i].type === "childList" && muts[i].addedNodes.length){ schedule(); break; }
        if (muts[i].type === "attributes" && muts[i].attributeName === "src"){ schedule(); break; }
      }
    });
    mo.observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:["src"]});
  }catch(e){}
  [600, 1800, 4000].forEach(function(ms){ setTimeout(schedule, ms); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
window.CWPixel = { refresh: schedule };
})();
