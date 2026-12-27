/* Scroll handle for long pages.
   Hidden until the page scrolls or a finger touches its strip (near the side, slightly inside
   the edge so Android's back swipe is not triggered). Drag it to move through the page;
   it fades about 2 seconds after the last use. Right side in English, left side in Arabic. */

const HIDE_MS = 2000;
const ZONE_IN = 8, ZONE_OUT = 48;   // touch strip: 8–48 px from the screen edge
const THUMB_H = 56;

export function initScrollHandle(){
  if(document.getElementById("scrollhandle")) return;
  const track = document.createElement("div"); track.id = "scrollhandle"; track.setAttribute("aria-hidden","true");
  const thumb = document.createElement("div"); thumb.className = "sh-thumb";
  thumb.innerHTML = '<svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4-4 4 4M3 14l4 4 4-4"/></svg>';
  track.appendChild(thumb); document.body.appendChild(track);

  let timer = 0, dragging = false, startY = 0, startScroll = 0;
  const rtl = ()=>document.documentElement.dir === "rtl";
  const room = ()=>document.documentElement.scrollHeight - window.innerHeight;
  const long = ()=>room() > window.innerHeight * 0.6;      // only pages that are worth it
  const trackTop = ()=>parseFloat(getComputedStyle(track).top) || 0;
  const trackH = ()=>track.clientHeight - THUMB_H;

  function place(){
    const r = room(); const y = r > 0 ? (window.scrollY / r) * trackH() : 0;
    thumb.style.transform = `translateY(${Math.max(0, Math.min(trackH(), y))}px)`;
  }
  function show(){
    if(!long()) return;
    place(); track.classList.add("on");
    clearTimeout(timer); if(!dragging) timer = setTimeout(hide, HIDE_MS);
  }
  function hide(){ if(!dragging) track.classList.remove("on"); }
  function inZone(x){
    const fromEdge = rtl() ? x : window.innerWidth - x;
    return fromEdge >= ZONE_IN && fromEdge <= ZONE_OUT;
  }
  function onThumb(y){
    const r = thumb.getBoundingClientRect();
    return y >= r.top - 24 && y <= r.bottom + 24;
  }

  window.addEventListener("scroll", ()=>{ if(track.classList.contains("on") || dragging) place(); if(!dragging) show(); }, {passive:true});
  window.addEventListener("resize", place, {passive:true});

  // A touch in the strip shows the handle; a touch on the visible thumb starts a drag.
  document.addEventListener("touchstart", e=>{
    const tch = e.touches[0]; if(!tch || e.touches.length > 1) return;
    if(!inZone(tch.clientX) || !long()) return;
    const wasOn = track.classList.contains("on");
    show();
    if(wasOn && onThumb(tch.clientY) || !wasOn && Math.abs(tch.clientY - (trackTop() + THUMB_H/2 + (window.scrollY/room())*trackH())) < 60){
      dragging = true; startY = tch.clientY; startScroll = window.scrollY; track.classList.add("drag"); clearTimeout(timer);
    }
  }, {passive:true});
  document.addEventListener("touchmove", e=>{
    if(!dragging) return;
    e.preventDefault();
    const dy = e.touches[0].clientY - startY;
    window.scrollTo(0, startScroll + dy * (room() / Math.max(1, trackH())));
    place();
  }, {passive:false});
  const end = ()=>{ if(!dragging) return; dragging = false; track.classList.remove("drag"); clearTimeout(timer); timer = setTimeout(hide, HIDE_MS); };
  document.addEventListener("touchend", end, {passive:true});
  document.addEventListener("touchcancel", end, {passive:true});
}
