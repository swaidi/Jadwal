/* Appearance: color sets, single-color changes, font style and text size.
   Stored in ui.look = { palette, colors:{light:{}, dark:{}}, font, scale }.
   Colors are kept per look (light / dark) so a night background never lands on the day look. */

export const COLOR_KEYS = ["main", "taken", "bg", "text"];

// Each set gives the four colors for the light and the dark look. "default" keeps the built-in colors.
export const PALETTES = {
  default: null,
  calm:     { light:{main:"#2f6fb5", taken:"#3b7ea6", bg:"#eef2f6", text:"#1d2733"}, dark:{main:"#8ab4ef", taken:"#7cc0d8", bg:"#10161d", text:"#e4ebf2"} },
  sand:     { light:{main:"#8a5a2b", taken:"#6d7f3c", bg:"#f3ece0", text:"#2b241c"}, dark:{main:"#e0b583", taken:"#b9cc7a", bg:"#1a1612", text:"#efe6d8"} },
  olive:    { light:{main:"#56692a", taken:"#3f7f6a", bg:"#f1f1e6", text:"#24271c"}, dark:{main:"#b8cc7c", taken:"#86cdb6", bg:"#14160f", text:"#e9ebdc"} },
  lavender: { light:{main:"#6a55b0", taken:"#4f8a8b", bg:"#f2eff8", text:"#24203a"}, dark:{main:"#b7a6f0", taken:"#86cfcf", bg:"#16131f", text:"#ebe6f6"} },
  gray:     { light:{main:"#3f4d63", taken:"#57738a", bg:"#efefef", text:"#1f1f1f"}, dark:{main:"#b0bccb", taken:"#9fb8cb", bg:"#141414", text:"#e8e8e8"} }
};
export const PALETTE_IDS = Object.keys(PALETTES);
// The app's own colors (same as style.css), used for previews and contrast checks.
export const BUILTIN = { light:{main:"#2a62b8", taken:"#1d7a3e", bg:"#efebe3", text:"#1f2a2e"}, dark:{main:"#7fa9ec", taken:"#6fd393", bg:"#0f1719", text:"#e6eef0"} };
export const shownColors = (look,dark)=>Object.assign({}, BUILTIN[dark?"dark":"light"], effectiveColors(look,dark));

// Ready colors offered when changing a single color (a custom color can be picked too).
export const SWATCHES = ["#2a62b8","#2f6fb5","#3b7ea6","#0f7f7a","#4f8a8b","#56692a","#6d7f3c","#8a5a2b","#b85a12","#a3302a","#b03a6a","#6a55b0","#3f4d63","#1f1f1f",
  "#7fa9ec","#7cc0d8","#86cfcf","#b9cc7a","#e0b583","#f0a060","#ee8fb6","#b7a6f0","#b0bccb","#e8e8e8",
  "#ffffff","#f7f4ee","#efebe3","#eef2f6","#f2eff8","#efefef","#10161d","#172225","#16131f","#141414","#000000"];

// Font styles: a Latin font with a matching Arabic font, all built into the app.
export const FONTS = {
  default: '"Atkinson Hyperlegible","IBM Plex Sans Arabic"',
  rounded: '"Nunito","Baloo Bhaijaan 2"',
  classic: '"Lora","Amiri"',
  simple:  '"Inter","Tajawal"'
};
export const FONT_IDS = Object.keys(FONTS);
export const SCALE_MIN = 0.85, SCALE_MAX = 1.5, SCALE_STEP = 0.05;

export const ANIM_IDS = ["slow","normal","off"];
export function defaultLook(){ return { palette:"default", colors:{light:{}, dark:{}}, font:"default", scale:1, anim:"slow" }; }
export function normalizeLook(l){
  const d=defaultLook(); if(!l||typeof l!=="object") return d;
  const ok=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);
  const clean=o=>{ const r={}; COLOR_KEYS.forEach(k=>{ if(o&&ok(o[k])) r[k]=o[k].toLowerCase(); }); return r; };
  return {
    palette: PALETTE_IDS.includes(l.palette)?l.palette:d.palette,
    colors: { light:clean(l.colors&&l.colors.light), dark:clean(l.colors&&l.colors.dark) },
    font: FONT_IDS.includes(l.font)?l.font:d.font,
    scale: Math.min(SCALE_MAX, Math.max(SCALE_MIN, Number(l.scale)||1)),
    anim: ANIM_IDS.includes(l.anim)?l.anim:d.anim
  };
}

// Which look is showing now: a fixed theme, or the phone's setting for "auto".
export function isDarkNow(theme){
  if(theme==="dark") return true;
  if(theme==="light") return false;
  return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

// The colors in effect for a look: the set's colors, then any single changes on top.
// A key missing from the result means "built-in color".
export function effectiveColors(look, dark){
  const mode=dark?"dark":"light"; const p=PALETTES[look.palette];
  return Object.assign({}, p?p[mode]:{}, look.colors[mode]||{});
}

const VARS = ["--blue","--focus","--blue-soft","--ok","--ok-soft","--bg","--fg","--surface","--line","--muted","--font-body"];
export function applyLook(look, theme){
  const root=document.documentElement.style;
  VARS.forEach(v=>root.removeProperty(v));
  const dark=isDarkNow(theme), c=effectiveColors(look,dark);
  const mix=(a,b,p)=>`color-mix(in srgb, ${a} ${p}%, ${b})`;
  if(c.main){ root.setProperty("--blue",c.main); root.setProperty("--focus",c.main); root.setProperty("--blue-soft",mix(c.main, c.bg||"var(--bg)", dark?22:14)); }
  if(c.taken){ root.setProperty("--ok",c.taken); root.setProperty("--ok-soft",mix(c.taken, c.bg||"var(--bg)", dark?22:16)); }
  if(c.bg){
    root.setProperty("--bg",c.bg);
    root.setProperty("--surface",dark?mix(c.bg,"#ffffff",93):mix(c.bg,"#ffffff",45));
  }
  if(c.text) root.setProperty("--fg",c.text);
  if(c.bg||c.text){
    const fg=c.text||"var(--fg)", bg=c.bg||"var(--bg)";
    root.setProperty("--line",mix(fg,bg,dark?20:16));
    root.setProperty("--muted",mix(fg,bg,dark?70:66));
  }
  if(look.font!=="default") root.setProperty("--font-body",FONTS[look.font]+',system-ui,-apple-system,"Segoe UI",sans-serif');
  root.setProperty("--fs",String(look.scale||1));
  document.documentElement.setAttribute("data-anim",look.anim||"slow");
}

// Contrast ratio between two #rrggbb colors (1 to 21); used to warn about hard-to-read choices.
export function contrast(a,b){
  const lum=h=>{ const n=parseInt(h.slice(1),16); return [n>>16&255,n>>8&255,n&255].map(v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0); };
  const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
