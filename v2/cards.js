/* Card Studio: card styles, drawing cards, the quick builder and the deep Design studio.
   Quick builder up front: 1) Style  2) Photo  3) What to show, with a live preview.
   "Design studio" holds the deep tools: templates, frames, effects (holo, foil, shine, glow),
   text effects, backgrounds and textures, photo crop and filters, stickers, layers and saved styles. */
(function () {
  // ---------------- libraries ----------------
  const FONTS = [
    ["Georgia", "Georgia, 'Times New Roman', serif"], ["Times New Roman", "'Times New Roman', Times, serif"], ["Palatino", "'Palatino Linotype', 'Book Antiqua', Palatino, serif"],
    ["Garamond", "Garamond, 'EB Garamond', Georgia, serif"], ["Baskerville", "Baskerville, 'Baskerville Old Face', Georgia, serif"], ["Didot", "Didot, 'Bodoni MT', 'Bodoni 72', 'Times New Roman', serif"],
    ["Copperplate", "Copperplate, 'Copperplate Gothic Light', 'Trajan Pro', Georgia, serif"], ["Trajan", "'Trajan Pro', Trajan, Copperplate, Georgia, serif"], ["Cinzel", "Cinzel, 'Trajan Pro', Copperplate, Georgia, serif"],
    ["Arial", "Arial, Helvetica, sans-serif"], ["Helvetica", "Helvetica, Arial, sans-serif"], ["Verdana", "Verdana, Geneva, sans-serif"], ["Tahoma", "Tahoma, Verdana, sans-serif"],
    ["Trebuchet", "'Trebuchet MS', Tahoma, sans-serif"], ["Gill Sans", "'Gill Sans', 'Gill Sans MT', Calibri, sans-serif"], ["Futura", "Futura, 'Century Gothic', 'Trebuchet MS', sans-serif"],
    ["Avenir", "Avenir, 'Avenir Next', 'Segoe UI', sans-serif"], ["Phone default", "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"], ["Rounded", "'Arial Rounded MT Bold', Nunito, 'Trebuchet MS', sans-serif"],
    ["Impact", "Impact, Haettenschweiler, 'Arial Black', sans-serif"], ["Arial Black", "'Arial Black', 'Arial Bold', Gadget, sans-serif"], ["Condensed", "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', sans-serif"],
    ["Courier", "'Courier New', Courier, monospace"], ["Typewriter", "'American Typewriter', 'Courier New', monospace"], ["Retro mono", "ui-monospace, Menlo, Consolas, monospace"],
    ["Comic", "'Comic Sans MS', 'Chalkboard SE', 'Comic Neue', cursive"], ["Marker", "'Marker Felt', 'Permanent Marker', 'Comic Sans MS', cursive"], ["Script", "'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive"],
    ["Handwriting", "'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive"], ["Zapfino", "Zapfino, 'Snell Roundhand', 'Brush Script MT', cursive"], ["Old English", "'Old English Text MT', 'Goudy Text MT', UnifrakturMaguntia, Georgia, serif"],
    ["Fancy", "Papyrus, Luminari, fantasy"], ["Stencil", "Stencil, 'Stencil Std', Impact, sans-serif"], ["Rockwell", "Rockwell, 'Rockwell Nova', 'Courier New', serif"]
  ];
  const fontStack = (name) => (FONTS.find(f => f[0] === name) || FONTS[0])[1];
  const TEMPLATES = [["classic", "Classic"], ["battle", "Battle frame"], ["fullart", "Full art"], ["trainer", "Trainer"], ["deco", "Art deco"], ["filigree", "Filigree"], ["polaroid", "Polaroid"], ["showcase", "Showcase"]];
  const BORDERS = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["ridge", "Raised"], ["groove", "Grooved"], ["inset", "Sunken"], ["thick", "Thick frame"], ["foil", "Foil band"], ["ticket", "Retro ticket"], ["none", "None"]];
  const ORNAMENTS = [["none", "None"], ["filigree", "Filigree swirls"], ["ornate", "Ornate scrolls"], ["deco", "Art deco"], ["bolts", "Battle bolts"], ["stars", "Stars"], ["gems", "Gems"], ["leaves", "Leaves"], ["crown", "Crowns"]];
  const CORNERS = [["rounded", "Rounded"], ["square", "Square"], ["cut", "Cut"], ["notched", "Notched"], ["scalloped", "Scalloped"]];
  const HOLO = [["none", "None"], ["rainbow", "Rainbow holo"], ["prism", "Prism lines"], ["galaxy", "Galaxy"], ["sparkle", "Sparkle"], ["cracked", "Cracked ice"], ["cosmos", "Cosmos swirl"]];
  const FOILS = [["none", "None"], ["gold", "Gold"], ["silver", "Silver"], ["rose", "Rose gold"], ["rainbow", "Rainbow"], ["emerald", "Emerald"], ["sapphire", "Sapphire"], ["obsidian", "Black chrome"]];
  const FOIL_GRAD = { gold: "linear-gradient(135deg,#7a5410,#f7dc8a 22%,#b8862b 40%,#fff3c4 52%,#a87420 70%,#f2cf6b 88%,#6b4a0e)", silver: "linear-gradient(135deg,#5a5f66,#f4f6f8 22%,#9aa3ad 40%,#ffffff 52%,#7d8590 70%,#e3e7ec 88%,#4c525a)", rose: "linear-gradient(135deg,#7a3e36,#ffd1c4 22%,#c27b6c 40%,#ffe9e2 52%,#a35d50 70%,#f4b8a8 88%,#6b2f28)", rainbow: "linear-gradient(135deg,#ff4d6d,#ffb347 18%,#fff35c 34%,#5cff9d 50%,#4dd2ff 66%,#8a5cff 82%,#ff4dd8)", emerald: "linear-gradient(135deg,#064d33,#7ff2c1 22%,#0f8a5c 40%,#d4fff0 52%,#0b6b47 70%,#5fe0a8 88%,#053d29)", sapphire: "linear-gradient(135deg,#0b1f6b,#9ec5ff 22%,#2347b8 40%,#e6f0ff 52%,#16338f 70%,#7fb0ff 88%,#081656)", obsidian: "linear-gradient(135deg,#050505,#5a5a66 22%,#141418 40%,#b7b7c4 52%,#0d0d10 70%,#4a4a55 88%,#000)" };
  const NAME_FILLS = [["solid", "Plain color"], ["gold", "Gold"], ["silver", "Silver"], ["rose", "Rose gold"], ["rainbow", "Rainbow"], ["fire", "Fire"], ["ice", "Ice"], ["galaxy", "Galaxy"]];
  const FILL_GRAD = { gold: "linear-gradient(180deg,#fff6c8,#f2c94c 45%,#a0700f 55%,#ffe08a)", silver: "linear-gradient(180deg,#ffffff,#c9d1da 45%,#6c7580 55%,#eef2f6)", rose: "linear-gradient(180deg,#fff0ea,#f2a28f 45%,#9c4f42 55%,#ffd3c6)", rainbow: "linear-gradient(90deg,#ff4d6d,#ffb347,#fff35c,#5cff9d,#4dd2ff,#8a5cff)", fire: "linear-gradient(180deg,#fff27a,#ff9a1f 45%,#e2261b 75%,#7a0c0c)", ice: "linear-gradient(180deg,#ffffff,#bdf0ff 40%,#4fb6e8 70%,#1b5f9e)", galaxy: "linear-gradient(90deg,#ff7af5,#7a5cff,#3dd9ff,#ff7af5)" };
  const TEXT_FX = [["none", "None"], ["shadow", "Soft shadow"], ["hard", "Hard shadow"], ["glow", "Glow"], ["neon", "Neon"], ["emboss", "Emboss"], ["deboss", "Engraved"], ["3d", "3D"], ["outline", "Outline only"]];
  const PATTERNS = [["stripes", "Stripes"], ["diagonal", "Diagonal"], ["dots", "Polka dots"], ["checks", "Checks"], ["diamonds", "Diamonds"], ["waves", "Waves"], ["grid", "Grid"], ["plaid", "Plaid"], ["chevron", "Chevron"], ["sunburst", "Sunburst"], ["hearts", "Scales"], ["triangles", "Triangles"]];
  const TEXTURES = [["none", "None"], ["paper", "Paper"], ["linen", "Linen"], ["leather", "Leather"], ["marble", "Marble"], ["carbon", "Carbon fiber"], ["wood", "Wood"], ["glitter", "Glitter"], ["brushed", "Brushed metal"], ["canvas", "Canvas"], ["velvet", "Velvet"]];
  const SCENES = [["forest", "Evergreen forest", "assets/scenes/forest.svg"], ["meadow", "Wildflower meadow", "assets/scenes/meadow.svg"], ["mountains", "Blue mountains", "assets/scenes/mountains.svg"],
    ["sunset", "Sunset hills", "assets/scenes/sunset.svg"], ["nightfair", "Night fair", "assets/scenes/night-fair.jpg"], ["twilight", "Twilight forest", "assets/welcome-bg.jpg"]];
  const SHAPES = [["rect", "Square corners"], ["rounded", "Rounded"], ["circle", "Circle"], ["oval", "Oval"], ["arch", "Arch"], ["hexagon", "Hexagon"], ["diamond", "Diamond"], ["shield", "Shield"]];
  const PHOTO_LOOKS = { natural: {}, vivid: { saturate: 150, contrast: 115 }, warm: { sepia: 25, saturate: 120, brightness: 104 }, cool: { hue: 190, saturate: 90, sepia: 10 }, vintage: { sepia: 55, contrast: 90, brightness: 105, saturate: 80 }, bw: { gray: 100, contrast: 115 }, dramatic: { contrast: 140, brightness: 92, saturate: 120 }, faded: { contrast: 80, brightness: 112, saturate: 70 }, golden: { sepia: 35, saturate: 140, brightness: 108, hue: 350 }, dreamy: { brightness: 110, saturate: 120, blur: 0.6, contrast: 90 } };
  const PHOTO_LOOK_NAMES = [["natural", "Natural"], ["vivid", "Vivid"], ["warm", "Warm"], ["cool", "Cool"], ["vintage", "Vintage"], ["bw", "Black & white"], ["dramatic", "Dramatic"], ["faded", "Faded"], ["golden", "Golden hour"], ["dreamy", "Dreamy"]];
  const STICKERS = { emoji: ["⭐", "🌟", "✨", "🏆", "🥇", "🥈", "🥉", "🏅", "🎖️", "👑", "💎", "💜", "❤️", "🔥", "⚡", "🌙", "☀️", "🌈", "🌸", "🌺", "🍀", "🌿", "🍂", "❄️", "🐾", "🎀", "🎉", "💫", "🪄", "🛡️", "⚜️", "🔱", "🐇", "🦜", "🐕", "🦎", "🥕", "🌾"],
    badge: ["Best in Show", "Grand Champion", "Champion", "Best of Breed", "1st Place", "Rare", "Ultra Rare", "Secret Rare", "First Edition", "Limited", "Pedigreed", "Proven", "Show Ready", "New Litter", "For Sale", "Not for Sale", "Homebred", "Junior", "Senior", "Legend"],
    ribbon: ["1st", "2nd", "3rd", "BOB", "BIS", "★"], seal: ["★", "BIS", "GC", "100%", "PED", "REG"] };
  const SHOW = [["breed", "Breed"], ["color", "Color"], ["sex", "Sex"], ["age", "Age"], ["weight", "Weight"], ["id", "ID / ear no."], ["reg", "Registration"], ["parents", "Parents"], ["genes", "Color genes"], ["edition", "Edition badge"], ["owner", "Owner"], ["number", "Card number"], ["notes", "Card line"]];
  const DEFAULT_SHOW = { breed: 1, color: 1, sex: 1, age: 1, weight: 1, id: 1, reg: 1, parents: 1, genes: 0, edition: 1, owner: 1, number: 1, notes: 1 };
  const LAYERS = [["bg", "Background"], ["photo", "Photo"], ["frame", "Frame"], ["text", "Text"], ["stickers", "Stickers"], ["fx", "Effects"]];
  const BANNERS = [["plate", "Classic plate"], ["ribbon", "Ribbon"], ["bar", "Full-width bar"], ["pill", "Rounded pill"], ["scroll", "Scroll"], ["gold", "Gold banner"], ["glass", "Glass"], ["outline", "Outlined"], ["none", "No banner (just the name)"]];
  const BANNER_POS = [["top", "Top"], ["middle", "Middle"], ["bottom", "Bottom"]];

  // ---------------- styles ----------------
  const base = { template: "classic", bg: { type: "gradient", c1: "#2a0f47", c2: "#0e0619", angle: 160, texture: "none", tex: 35 },
    colors: { frame: "#e6b84a", name: "#f7dc8a", text: "#f3e6ff", panel: "rgba(20,8,36,.78)", panelText: "#f3e6ff", badge: "#e6b84a", accent: "#b57cff" },
    font: { family: "Phone default", size: 100, align: "left", spacing: 0 }, nameFont: { family: "Georgia", size: 100, bold: true, italic: false, align: "left", spacing: 0, fill: "solid", fx: "shadow", stroke: 0, strokeColor: "#000000" },
    border: { style: "solid", width: 4, color: "#e6b84a", radius: 14, corners: "rounded", ornament: "none" }, inner: { style: "solid", width: 0, color: "#f7dc8a", inset: 3 },
    fx: { holo: "none", holoAmt: 55, foil: "none", shine: false, glow: false, glowColor: "#b57cff", glowSize: 14, shadow: true, tilt: true },
    pfx: { zoom: 100, x: 50, y: 50, rot: 0, brightness: 100, contrast: 100, saturate: 100, sepia: 0, gray: 0, hue: 0, blur: 0, shape: "rounded", look: "natural" },
    stickers: [], layers: ["bg", "photo", "frame", "text", "stickers", "fx"], hidden: [], banner: { style: "plate", pos: "bottom" } };
  function deep(a, b) { const o = JSON.parse(JSON.stringify(a || {})); if (!b) return o; Object.keys(b).forEach(k => { if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])) o[k] = deep(o[k], b[k]); else if (b[k] !== undefined && b[k] !== null && b[k] !== "") o[k] = JSON.parse(JSON.stringify(b[k])); }); return o; }
  const ST = (label, over, extra) => Object.assign({ label }, extra || {}, { d: deep(base, over) });
  const STYLES = {
    vault: ST("Vault", { border: { style: "foil", width: 5, ornament: "ornate" }, fx: { foil: "gold" }, nameFont: { fill: "gold", italic: true } }, { note: "Purple & gold" }),
    royal: { label: "Royal (White Law)", rabbitOnly: true, d: deep(base, {}) },
    holo: ST("Holo Legend", { template: "battle", bg: { type: "gradient", c1: "#1b1040", c2: "#06030f", angle: 135, texture: "glitter", tex: 30 }, colors: { frame: "#cfd8ff", name: "#ffffff", accent: "#7af0ff", badge: "#ffd84a" }, border: { style: "foil", width: 6, ornament: "stars", corners: "rounded" }, fx: { holo: "rainbow", holoAmt: 65, foil: "silver", shine: true, glow: true, glowColor: "#7af0ff" }, nameFont: { fill: "silver", fx: "glow" } }),
    goldfoil: ST("Gold Foil", { template: "classic", bg: { type: "gradient", c1: "#3a2604", c2: "#120a00", texture: "brushed", tex: 25 }, colors: { frame: "#f2c94c", name: "#fff1b8", text: "#fff3d0", panel: "rgba(30,18,0,.8)", accent: "#ffd35c" }, border: { style: "foil", width: 7, ornament: "crown" }, inner: { width: 2, color: "#f2c94c", inset: 3.5 }, fx: { foil: "gold", shine: true }, nameFont: { fill: "gold", fx: "emboss", family: "Cinzel" } }),
    battle: ST("Battle", { template: "battle", bg: { type: "gradient", c1: "#ffde59", c2: "#e8a317", angle: 180, texture: "paper", tex: 30 }, colors: { frame: "#f6d743", name: "#1b1203", text: "#1b1203", panel: "rgba(255,248,214,.92)", panelText: "#2b1d05", badge: "#c0392b", accent: "#e74c3c" }, border: { style: "thick", width: 9, color: "#f6d743", radius: 18, ornament: "bolts" }, inner: { width: 3, color: "#a67c00", inset: 2.6 }, nameFont: { family: "Arial Black", italic: false, fill: "solid", fx: "none" }, fx: { holo: "none" } }),
    fullart: ST("Full Art", { template: "fullart", colors: { name: "#ffffff", text: "#ffffff", panel: "rgba(0,0,0,.45)", panelText: "#ffffff" }, border: { style: "solid", width: 3, color: "#ffffff", ornament: "none" }, fx: { holo: "prism", holoAmt: 40, shine: true }, nameFont: { fx: "3d", family: "Futura", stroke: 1, strokeColor: "#2a0f47" } }),
    galaxy: ST("Galaxy", { template: "showcase", bg: { type: "radial", c1: "#5a1e9c", c2: "#05010d" }, colors: { frame: "#c9a7ff", name: "#ffffff", accent: "#ff7af5" }, border: { style: "double", width: 6, color: "#c9a7ff", ornament: "stars" }, fx: { holo: "galaxy", holoAmt: 70, glow: true, glowColor: "#ff7af5" }, nameFont: { fill: "galaxy", fx: "glow", family: "Avenir" } }),
    ice: ST("Cracked Ice", { template: "classic", bg: { type: "gradient", c1: "#d9f4ff", c2: "#5aa9d6", texture: "none" }, colors: { frame: "#e9fbff", name: "#08324a", text: "#08324a", panel: "rgba(255,255,255,.78)", panelText: "#08324a", accent: "#2a9fd6", badge: "#2a9fd6" }, border: { style: "foil", width: 5, ornament: "gems" }, fx: { holo: "cracked", holoAmt: 70, foil: "silver", shine: true }, nameFont: { fill: "ice", fx: "hard", family: "Futura" } }),
    deco: ST("Art Deco", { template: "deco", bg: { type: "pattern", pattern: "sunburst", c1: "#0f1a14", c2: "#1d3328" }, colors: { frame: "#d4af37", name: "#f2e2a2", text: "#efe2b8", panel: "rgba(10,18,14,.85)", panelText: "#efe2b8", accent: "#d4af37", badge: "#d4af37" }, border: { style: "double", width: 6, ornament: "deco", corners: "cut" }, inner: { width: 2, color: "#d4af37", inset: 3 }, fx: { foil: "gold" }, nameFont: { family: "Copperplate", italic: false, spacing: 3, caps: true, align: "center", fill: "gold" }, font: { align: "center", family: "Futura" } }),
    filigree: ST("Filigree", { template: "filigree", bg: { type: "gradient", c1: "#f7efe1", c2: "#d9c5a0", texture: "paper", tex: 45 }, colors: { frame: "#7a5a2a", name: "#3d2508", text: "#3d2508", panel: "rgba(255,250,240,.75)", panelText: "#3d2508", accent: "#9b6b2b", badge: "#7a5a2a" }, border: { style: "double", width: 5, ornament: "filigree" }, nameFont: { family: "Script", size: 120, bold: false, align: "center", fx: "none" }, font: { family: "Garamond", align: "center" }, pfx: { shape: "oval", look: "vintage", sepia: 55, contrast: 90, brightness: 105, saturate: 80 } }),
    polaroid: ST("Polaroid", { template: "polaroid", bg: { type: "solid", c1: "#fbfaf6", texture: "paper", tex: 30 }, colors: { frame: "#d8d2c4", name: "#222222", text: "#333333", panel: "transparent", panelText: "#333333", accent: "#888", badge: "#c0392b" }, border: { style: "solid", width: 1, color: "#d8d2c4", radius: 4, corners: "square" }, nameFont: { family: "Marker", bold: false, align: "center", fx: "none" }, font: { family: "Handwriting", align: "center" }, pfx: { shape: "rect" }, fx: { shadow: true } }),
    clean: ST("Clean", { bg: { type: "solid", c1: "#fbf7ef" }, colors: { frame: "#3b2a1a", name: "#2b1a0e", text: "#3b2a1a", panel: "#efe6d6", panelText: "#3b2a1a", badge: "#7a4f1d", accent: "#b07a2a" }, font: { family: "Helvetica" }, nameFont: { fx: "none" }, border: { style: "solid", width: 2, color: "#3b2a1a" } }),
    nightfair: ST("Night Fair", { bg: { type: "scene", scene: "nightfair" }, colors: { frame: "#9fc3ff", name: "#ffffff", text: "#e6f0ff", panel: "rgba(14,21,36,.82)", panelText: "#e6f0ff", badge: "#ffcf6e", accent: "#6aa8ff" }, border: { style: "solid", width: 3, color: "#9fc3ff" }, fx: { glow: true, glowColor: "#6aa8ff" } }),
    ticket: ST("Retro Ticket", { bg: { type: "pattern", pattern: "diagonal", c1: "#f6b13b", c2: "#c9e86a" }, colors: { frame: "#7a2e0c", name: "#4a1d06", text: "#4a1d06", panel: "#fff3cf", panelText: "#4a1d06", badge: "#c0461b", accent: "#e8743b" }, font: { family: "Retro mono", size: 95 }, nameFont: { fx: "none" }, border: { style: "ticket", width: 4, color: "#7a2e0c", radius: 10, corners: "scalloped" } })
  };
  // ChatGPT's 15 presets, kept as styles
  const P = (label, c1, c2, frame, name, panel, ptext, accent, extra) => ST(label, deep({ bg: { type: "gradient", c1, c2, angle: 150 }, colors: { frame, name, text: ptext, panel, panelText: ptext, badge: frame, accent }, border: { style: "solid", width: 3, color: frame }, nameFont: { fx: "none" } }, extra || {}), { preset: true });
  Object.assign(STYLES, {
    orchard: P("Orchard Green", "#2f5d3a", "#16301d", "#b9e08a", "#f2ffe0", "rgba(16,40,22,.8)", "#e8f6da", "#8fd16a"),
    violet: P("Blackberry Velvet", "#4b1d6b", "#1b0a2a", "#d6a8ff", "#f6eaff", "rgba(30,10,46,.8)", "#efe0ff", "#b57cff", { bg: { texture: "velvet", tex: 40 } }),
    clay: P("Copperfield", "#8a4b2a", "#3a1c0e", "#f0a868", "#fff0e2", "rgba(58,28,14,.8)", "#ffe9d8", "#e3884a"),
    moon: P("Moonstone Silver", "#9aa7b8", "#3c4656", "#e8eef7", "#ffffff", "rgba(40,48,60,.78)", "#eef3fa", "#c9d6e8", { fx: { foil: "silver" }, border: { style: "foil" } }),
    leather: P("Embossed Pedigree", "#6b4423", "#2e1b0d", "#d9b27a", "#fbe9cc", "rgba(46,27,13,.82)", "#f5e3c8", "#c4925a", { bg: { texture: "leather", tex: 55 }, nameFont: { family: "Baskerville", italic: true, fx: "emboss" } }),
    goldreg: P("Gold Registration", "#b8892c", "#4a3410", "#ffe59a", "#fff8dc", "rgba(60,40,10,.8)", "#fff2c8", "#ffd35c", { border: { style: "double", width: 6 } }),
    crown: P("Crown Foil", "#3a1460", "#120621", "#f5c542", "#ffe58a", "rgba(20,6,34,.8)", "#fff0c8", "#f5c542", { border: { style: "foil", width: 5, ornament: "crown" }, fx: { foil: "gold" } }),
    grove: P("Citrus Grove", "#f39a2b", "#b7dc5a", "#6b3a0a", "#4a2604", "#fff4d6", "#4a2604", "#f07c1c", { bg: { type: "pattern", pattern: "diagonal", c1: "#f6a23b", c2: "#c4e45e" }, border: { style: "ticket", width: 4, corners: "scalloped" } }),
    surf: P("Lagoon Wave", "#1aa6a6", "#0b4a5c", "#8ff0ea", "#e9fffd", "rgba(6,50,60,.75)", "#e0fffb", "#4fd8d0", { bg: { type: "pattern", pattern: "waves", c1: "#0f7f8c", c2: "#22b8b8" } }),
    rally: P("Cobalt Rally", "#1e4fd8", "#0c1f5c", "#ff8a1f", "#ffffff", "rgba(10,25,80,.82)", "#eaf0ff", "#ff8a1f", { bg: { type: "pattern", pattern: "chevron", c1: "#1e4fd8", c2: "#2a62f0" }, nameFont: { family: "Impact" }, border: { corners: "cut" } }),
    berry: P("Berry Picnic", "#e8456b", "#ffd3dc", "#b3123f", "#5a0a1f", "#fff0f3", "#5a0a1f", "#e8456b", { bg: { type: "pattern", pattern: "checks", c1: "#ffe1e8", c2: "#ffb3c4" } }),
    mesa: P("Desert Postcard", "#f2b58a", "#b85a2e", "#7a2e12", "#4a1a08", "#fff1e4", "#4a1a08", "#d9703a", { border: { style: "dotted", width: 5, radius: 8 } }),
    jade: P("Jade & Copper", "#0f6b4f", "#06281e", "#e39a5a", "#eafff6", "rgba(4,36,26,.8)", "#e2fff3", "#e39a5a", { bg: { type: "pattern", pattern: "diamonds", c1: "#0d5e45", c2: "#13805f" } }),
    prism: P("Sunburst Foil", "#f5b301", "#e0452b", "#2ad4e0", "#fffbe6", "rgba(60,20,0,.7)", "#fff6dc", "#2ad4e0", { bg: { type: "pattern", pattern: "sunburst", c1: "#f5b301", c2: "#e0452b" }, border: { style: "foil", width: 5 }, fx: { foil: "rainbow", holo: "prism", holoAmt: 35 } }),
    polar: P("Glacier Prism", "#bfe6ff", "#6ad1c2", "#2a6f8a", "#0d3242", "rgba(255,255,255,.8)", "#0d3242", "#2a9fb0", { fx: { holo: "prism", holoAmt: 30 } })
  });
  const QUICK = ["vault", "holo", "goldfoil", "battle", "fullart", "galaxy", "ice", "deco", "filigree", "polaroid", "royal", "clean", "nightfair", "ticket"];
  const PRESETS = ["orchard", "violet", "clay", "moon", "leather", "goldreg", "crown", "grove", "surf", "rally", "berry", "mesa", "jade", "prism", "polar"];
  // older saved designs used these names
  const ALIAS = { ice_old: "moon", gold: "goldreg" };
  function effective(design) { design = design || {}; let k = design.style || "vault"; if (ALIAS[k] && !STYLES[k]) k = ALIAS[k]; const s = STYLES[k] || STYLES.vault; const out = deep(s.rabbitOnly ? STYLES.vault.d : s.d, design.adv); if (design.adv && Array.isArray(design.adv.stickers)) out.stickers = JSON.parse(JSON.stringify(design.adv.stickers)); if (design.adv && Array.isArray(design.adv.layers)) out.layers = design.adv.layers.slice(); if (design.adv && Array.isArray(design.adv.hidden)) out.hidden = design.adv.hidden.slice(); return out; }

  // ---------------- drawing ----------------
  const q = (s) => String(s).replace(/"/g, "'");
  function patternCSS(p, c1, c2) {
    switch (p) {
      case "stripes": return "repeating-linear-gradient(90deg," + c1 + " 0 7%," + c2 + " 7% 14%)";
      case "diagonal": return "repeating-linear-gradient(45deg," + c1 + " 0 5%," + c2 + " 5% 10%)";
      case "dots": return "radial-gradient(" + c2 + " 22%, transparent 24%) 0 0/9% 6.4%, " + c1;
      case "checks": return "conic-gradient(" + c1 + " 25%," + c2 + " 0 50%," + c1 + " 0 75%," + c2 + " 0) 0 0/14% 10%";
      case "diamonds": return "conic-gradient(from 45deg," + c2 + " 25%, " + c1 + " 0 50%, " + c2 + " 0 75%, " + c1 + " 0) 0 0/14% 10%";
      case "waves": return "radial-gradient(circle at 50% 100%, transparent 38%," + c2 + " 40%," + c2 + " 52%, transparent 54%) 0 0/20% 7%, " + c1;
      case "grid": return "linear-gradient(" + c2 + " 1.5px, transparent 1.5px) 0 0/11% 7.8%, linear-gradient(90deg," + c2 + " 1.5px, transparent 1.5px) 0 0/11% 7.8%, " + c1;
      case "plaid": return "repeating-linear-gradient(0deg, " + c2 + "99 0 4%, transparent 4% 12%), repeating-linear-gradient(90deg, " + c2 + "99 0 4%, transparent 4% 12%), " + c1;
      case "chevron": return "linear-gradient(135deg," + c2 + " 25%, transparent 25%) -5% 0/10% 7%, linear-gradient(225deg," + c2 + " 25%, transparent 25%) -5% 0/10% 7%, linear-gradient(315deg," + c2 + " 25%, transparent 25%) 0 0/10% 7%, linear-gradient(45deg," + c2 + " 25%, transparent 25%) 0 0/10% 7%, " + c1;
      case "sunburst": return "repeating-conic-gradient(from 0deg at 50% 38%, " + c1 + " 0 6deg, " + c2 + " 6deg 12deg)";
      case "hearts": return "radial-gradient(circle at 50% 0, transparent 46%, " + c2 + " 48% 55%, transparent 57%) 0 0/12% 6%, " + c1;
      case "triangles": return "linear-gradient(60deg," + c2 + " 25%, transparent 25.5%, transparent 75%, " + c2 + " 75%) 0 0/12% 14%, linear-gradient(120deg," + c2 + " 25%, transparent 25.5%, transparent 75%, " + c2 + " 75%) 0 0/12% 14%, " + c1;
    }
    return c1;
  }
  function bgCSS(bg) {
    bg = bg || {}; const c1 = bg.c1 || "#2a0f47", c2 = bg.c2 || "#0e0619";
    switch (bg.type) {
      case "solid": return c1;
      case "gradient": return "linear-gradient(" + (bg.angle == null ? 160 : bg.angle) + "deg," + c1 + "," + (bg.c3 ? bg.c3 + "," : "") + c2 + ")";
      case "radial": return "radial-gradient(circle at " + (bg.cx == null ? 50 : bg.cx) + "% " + (bg.cy == null ? 35 : bg.cy) + "%," + c1 + "," + c2 + " 75%)";
      case "pattern": return patternCSS(bg.pattern, c1, c2);
      case "photo": return bg.photo ? "center/cover no-repeat url(" + q(bg.photo) + "), " + c1 : c1;
      case "scene": { const s = SCENES.find(x => x[0] === bg.scene) || SCENES[0]; return "center/cover no-repeat url(" + s[2] + "), " + c1; }
    }
    return c1;
  }
  function textureCSS(t) {
    switch (t) {
      case "paper": return "radial-gradient(rgba(0,0,0,.18) 1px, transparent 1.4px) 0 0/5px 5px, radial-gradient(rgba(255,255,255,.25) 1px, transparent 1.4px) 2px 3px/7px 7px";
      case "linen": return "repeating-linear-gradient(0deg, rgba(255,255,255,.12) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 1px, transparent 1px 3px)";
      case "leather": return "radial-gradient(circle at 20% 30%, rgba(0,0,0,.35) 0 2px, transparent 3px) 0 0/9px 9px, radial-gradient(circle at 70% 60%, rgba(255,255,255,.12) 0 1.5px, transparent 2.5px) 0 0/7px 7px";
      case "marble": return "linear-gradient(115deg, transparent 40%, rgba(255,255,255,.35) 42%, transparent 46%), linear-gradient(35deg, transparent 55%, rgba(255,255,255,.25) 56%, transparent 59%), linear-gradient(160deg, transparent 20%, rgba(0,0,0,.18) 22%, transparent 26%), linear-gradient(75deg, transparent 70%, rgba(255,255,255,.2) 71%, transparent 74%)";
      case "carbon": return "linear-gradient(27deg, #151515 5px, transparent 5px) 0 5px/10px 10px, linear-gradient(207deg, #151515 5px, transparent 5px) 10px 0/10px 10px, linear-gradient(27deg, #222 5px, transparent 5px) 0 10px/10px 10px, linear-gradient(207deg, #222 5px, transparent 5px) 10px 5px/10px 10px";
      case "wood": return "repeating-linear-gradient(92deg, rgba(60,30,5,.35) 0 2px, rgba(120,70,20,.15) 2px 9px, rgba(60,30,5,.25) 9px 11px, transparent 11px 19px)";
      case "glitter": return "radial-gradient(#fff 0.8px, transparent 1.2px) 0 0/9px 11px, radial-gradient(#ffe68a 0.8px, transparent 1.2px) 4px 6px/13px 9px, radial-gradient(#c7a6ff 0.8px, transparent 1.2px) 7px 2px/11px 14px";
      case "brushed": return "repeating-linear-gradient(90deg, rgba(255,255,255,.08) 0 1px, rgba(0,0,0,.08) 1px 2px, transparent 2px 4px)";
      case "canvas": return "repeating-linear-gradient(45deg, rgba(255,255,255,.1) 0 2px, transparent 2px 4px), repeating-linear-gradient(-45deg, rgba(0,0,0,.1) 0 2px, transparent 2px 4px)";
      case "velvet": return "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.25), transparent 50%), radial-gradient(ellipse at 70% 90%, rgba(0,0,0,.35), transparent 55%)";
    }
    return "none";
  }
  const ORN = {
    filigree: '<path d="M4 46 C4 22 22 4 46 4 M10 46 C10 26 26 10 46 10" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14 30 c6 -10 18 -6 14 2 c-3 6 -12 2 -8 -3 M30 14 c-10 6 -6 18 2 14 c6 -3 2 -12 -3 -8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
    ornate: '<path d="M3 40 L3 3 L40 3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 30 C8 16 16 8 30 8 M16 24 c0 -5 3 -8 8 -8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 3 l9 4 l-5 5 z" fill="currentColor"/><circle cx="22" cy="22" r="3" fill="currentColor"/>',
    deco: '<path d="M3 44 V3 H44" fill="none" stroke="currentColor" stroke-width="3"/><path d="M9 44 V9 H44 M15 30 V15 H30" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 3 L20 20" stroke="currentColor" stroke-width="2"/><path d="M20 20 l6 -2 l-2 6 z" fill="currentColor"/>',
    bolts: '<path d="M4 4 L26 4 L16 14 L28 14 L8 36 L14 20 L4 20 Z" fill="currentColor" opacity=".9"/>',
    stars: '<path d="M14 2 l3.5 8 l8.5 .8 l-6.5 5.6 l2 8.4 l-7.5 -4.5 l-7.5 4.5 l2 -8.4 l-6.5 -5.6 l8.5 -.8 z" fill="currentColor"/><circle cx="34" cy="8" r="2" fill="currentColor"/><circle cx="8" cy="34" r="2" fill="currentColor"/>',
    gems: '<path d="M16 3 l10 9 l-10 13 l-10 -13 z" fill="currentColor"/><path d="M16 3 l-4 9 l4 13 l4 -13 z" fill="rgba(255,255,255,.45)"/><circle cx="36" cy="6" r="2.4" fill="currentColor"/><circle cx="6" cy="36" r="2.4" fill="currentColor"/>',
    leaves: '<path d="M4 40 C10 24 24 10 40 4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 28 c-6 -2 -8 -8 -6 -12 c5 1 8 6 6 12 z M24 16 c-2 -6 1 -11 6 -12 c1 5 -2 10 -6 12 z M30 10 c4 -4 10 -4 12 -1 c-3 4 -9 4 -12 1 z" fill="currentColor"/>',
    crown: '<path d="M4 22 L4 8 L11 15 L17 4 L23 15 L30 8 L30 22 Z" fill="currentColor"/><rect x="4" y="24" width="26" height="4" fill="currentColor"/>'
  };
  function ornHTML(kind) { if (!ORN[kind]) return ""; const s = '<svg viewBox="0 0 48 48">' + ORN[kind] + '</svg>'; return '<i class="orn tl">' + s + '</i><i class="orn tr">' + s + '</i><i class="orn bl">' + s + '</i><i class="orn br">' + s + '</i>'; }
  function clipFor(corners) {
    if (corners === "cut") return "polygon(6% 0,94% 0,100% 4.3%,100% 95.7%,94% 100%,6% 100%,0 95.7%,0 4.3%)";
    if (corners === "notched") return "polygon(5% 0,95% 0,95% 3.6%,100% 3.6%,100% 96.4%,95% 96.4%,95% 100%,5% 100%,5% 96.4%,0 96.4%,0 3.6%,5% 3.6%)";
    return "";
  }
  function photoFilter(p) { p = p || {}; return "brightness(" + (p.brightness == null ? 100 : p.brightness) + "%) contrast(" + (p.contrast == null ? 100 : p.contrast) + "%) saturate(" + (p.saturate == null ? 100 : p.saturate) + "%) sepia(" + (p.sepia || 0) + "%) grayscale(" + (p.gray || 0) + "%) hue-rotate(" + (p.hue || 0) + "deg) blur(" + (p.blur || 0) + "px)"; }
  function vars(e) {
    const c = e.colors, b = e.border, nf = e.nameFont, f = e.font, fx = e.fx;
    const bw = b.style === "none" ? 0 : (b.width == null ? 3 : b.width);
    const bs = ({ foil: "solid", ticket: "dashed", thick: "solid" })[b.style] || b.style || "solid";
    const foil = FOIL_GRAD[fx.foil] || "";
    const list = ["--bg:" + q(bgCSS(e.bg)), "--tex:" + q(textureCSS(e.bg.texture)), "--texo:" + ((e.bg.tex == null ? 35 : e.bg.tex) / 100), "--frame:" + c.frame, "--name:" + c.name, "--text:" + c.text, "--panel:" + c.panel, "--ptext:" + c.panelText, "--badge:" + c.badge, "--accent:" + c.accent,
      "--bw:" + (bw / 3.4) + "cqw", "--bs:" + bs, "--bc:" + (b.color || c.frame), "--r:" + ((b.corners === "square" ? 0 : (b.radius == null ? 14 : b.radius)) / 3.4) + "cqw",
      "--iw:" + ((e.inner.width || 0) / 3.4) + "cqw", "--is:" + (e.inner.style || "solid"), "--ic:" + (e.inner.color || c.frame), "--ii:" + (e.inner.inset == null ? 3 : e.inner.inset) + "%",
      "--ff:" + q(fontStack(f.family)), "--fs:" + ((f.size || 100) / 100), "--fw:" + (f.bold ? 700 : 400), "--fi:" + (f.italic ? "italic" : "normal"), "--fd:" + (f.underline ? "underline" : "none"), "--fa:" + (f.align || "left"), "--ft:" + (f.caps ? "uppercase" : "none"), "--fl:" + ((f.spacing || 0) / 10) + "em",
      "--nf:" + q(fontStack(nf.family)), "--ns:" + ((nf.size || 100) / 100), "--nw:" + (nf.bold ? 700 : 400), "--ni:" + (nf.italic ? "italic" : "normal"), "--nd:" + (nf.underline ? "underline" : "none"), "--na:" + (nf.align || "left"), "--nt:" + (nf.caps ? "uppercase" : "none"), "--nl:" + ((nf.spacing || 0) / 10) + "em",
      "--nstroke:" + ((nf.stroke || 0) * 0.12) + "cqw", "--nsc:" + (nf.strokeColor || "#000"), "--holo:" + ((fx.holoAmt == null ? 55 : fx.holoAmt) / 100), "--glow:" + (fx.glowColor || "#b57cff"), "--glows:" + ((fx.glowSize || 14) / 4) + "px"];
    if (foil) list.push("--foil:" + q(foil));
    if (nf.fill && nf.fill !== "solid") list.push("--nfill:" + q(FILL_GRAD[nf.fill] || FILL_GRAD.gold));
    return list.join(";");
  }
  function sticker(s, i) {
    const st = "left:" + s.x + "%;top:" + s.y + "%;--ss:" + (s.size || 12) + ";transform:translate(-50%,-50%) rotate(" + (s.rot || 0) + "deg);" + (s.color ? "--sc:" + s.color + ";" : "") + (s.color2 ? "--sc2:" + s.color2 + ";" : "");
    return '<div class="stk stk-' + esc(s.kind || "emoji") + '" data-stk="' + i + '" style="' + esc(st) + '"><span>' + esc(s.t) + '</span></div>';
  }
  function shellClasses(e, m) {
    const fxCls = ["holo-" + (e.fx.holo || "none"), e.fx.shine ? "shine" : "", e.fx.foil && e.fx.foil !== "none" ? "foil" : ""].join(" ");
    return 'vc tpl-' + esc(e.template || "classic") + ' cn-' + esc(e.border.corners || "rounded") + ' bd-' + esc(e.border.style || "solid") + ' nfx-' + esc(e.nameFont.fx || "none") + (e.nameFont.fill && e.nameFont.fill !== "solid" ? " nfill" : "") + ' ' + fxCls;
  }
  function layerBits(e) {
    const order = (e.layers && e.layers.length ? e.layers : base.layers).filter(x => LAYERS.some(l => l[0] === x));
    LAYERS.forEach(l => { if (!order.includes(l[0])) order.push(l[0]); });
    return { z: (k) => (order.indexOf(k) + 1) * 10, hid: new Set(e.hidden || []) };
  }
  function wrapStyleOf(e) { return (e.fx.glow ? "--wglow:drop-shadow(0 0 var(--glows) var(--glow)) drop-shadow(0 0 calc(var(--glows) * .5) var(--glow));" : "") + (e.fx.shadow ? "--wshadow:drop-shadow(0 1.2cqw 1.6cqw rgba(0,0,0,.55));" : ""); }
  // Front: the animal's photo and design, plus the name on its banner. All details live on the back.
  function cardFromModel(m, opts) {
    opts = opts || {};
    if (opts.back) return cardBackFromModel(m, opts);
    const design = m.design || { style: "vault" };
    const e = effective(design);
    const { z, hid } = layerBits(e);
    const p = e.pfx;
    const img = m.photo ? '<img src="' + esc(m.photo) + '" alt="" draggable="false" style="' + esc("object-position:" + p.x + "% " + p.y + "%;transform:scale(" + ((p.zoom || 100) / 100) + ") rotate(" + (p.rot || 0) + "deg);filter:" + photoFilter(p)) + '">' : '<div class="vc-nophoto">' + esc(m.icon || "📷") + '</div>';
    const clip = clipFor(e.border.corners);
    const bn = e.banner || base.banner;
    const bStyle = BANNERS.some(x => x[0] === bn.style) ? bn.style : "plate";
    const bPos = ["top", "middle", "bottom"].includes(bn.pos) ? bn.pos : "bottom";
    const banner = hid.has("text") ? "" : '<div class="nb nb-' + bStyle + ' np-' + bPos + '"><div class="nb-in"><span class="vc-name" data-t="' + esc(m.name) + '">' + esc(m.name) + '</span></div></div>';
    const html =
      '<div class="vcw front' + (opts.mini ? " mini" : "") + (e.fx.tilt && !opts.noTilt ? " tilt" : "") + '" style="' + esc(vars(e) + ";" + wrapStyleOf(e)) + '">' +
      '<div class="' + shellClasses(e, m) + ' frontart"' + (clip ? ' style="clip-path:' + clip + '"' : "") + '>' +
      (hid.has("bg") ? "" : '<div class="L L-bg" style="z-index:' + z("bg") + '"><i class="tex"></i></div>') +
      (hid.has("photo") ? "" : '<div class="L L-photo" style="z-index:' + z("photo") + '"><div class="ph sh-' + esc(p.shape || "rounded") + '">' + img + (m.status === "sold" ? '<span class="vc-sold">SOLD</span>' : "") + '</div></div>') +
      (hid.has("frame") ? "" : '<div class="L L-frame" style="z-index:' + z("frame") + '"><div class="fr-out"></div><div class="fr-in"></div>' + ornHTML(e.border.ornament) + '</div>') +
      (hid.has("text") ? "" : '<div class="L L-text L-name" style="z-index:' + z("text") + '">' + banner + '</div>') +
      (hid.has("stickers") ? "" : '<div class="L L-stk" style="z-index:' + z("stickers") + '">' + (e.stickers || []).map(sticker).join("") + '</div>') +
      (hid.has("fx") ? "" : '<div class="L L-fx" style="z-index:' + z("fx") + '"><i class="holo"></i><i class="sheen"></i></div>') +
      '</div></div>';
    return html;
  }
  // Back: all the details, in the same theme as the front (background, frame, colors, fonts, effects).
  function cardBackFromModel(m, opts) {
    opts = opts || {};
    const design = m.design || { style: "vault" };
    const show = Object.assign({}, DEFAULT_SHOW, design.show || {});
    const e = effective(design);
    const { z, hid } = layerBits(e);
    const clip = clipFor(e.border.corners);
    const sp = speciesById(m.species || "rabbit");
    const row = (on, label, v) => on && v ? '<div class="bk-row"><span>' + esc(label) + '</span><b>' + esc(v) + '</b></div>' : "";
    let rows = row(show.breed, "Breed", m.breed) + row(show.color, "Color", m.color) + row(show.sex, "Sex", m.sex) + row(show.age, "Born", m.born) + row(show.age, "Age", m.age) + row(show.weight, "Weight", m.weight) + row(show.id, m.idLabel || "ID", m.id);
    (m.extras || []).forEach(x => { rows += row(true, x[0], x[1]); });
    rows += row(show.reg, "Registration", m.reg) + row(true, "Show result", m.showResult) + row(show.parents, "Parents", m.parents) + row(show.genes, "Color genes", m.genes);
    const anc = Array.isArray(m.ancestors) && m.ancestors.length > 2 ? '<div class="bk-anc"><span>Pedigree</span> ' + m.ancestors.slice(0, 14).map(esc).join(" · ") + '</div>' : "";
    const bn = e.banner || base.banner;
    const bStyle = BANNERS.some(x => x[0] === bn.style) ? bn.style : "plate";
    const number = show.number && m.no ? '<span class="vc-no">No. ' + esc(String(m.no).padStart(3, "0")) + '</span>' : "";
    return '<div class="vcw back' + (opts.mini ? " mini" : "") + '" style="' + esc(vars(e) + ";" + wrapStyleOf(e)) + '">' +
      '<div class="' + shellClasses(e, m) + ' backart"' + (clip ? ' style="clip-path:' + clip + '"' : "") + '>' +
      (hid.has("bg") ? "" : '<div class="L L-bg" style="z-index:' + z("bg") + '"><i class="tex"></i></div>') +
      '<div class="L L-bg bk-photo" style="z-index:' + (z("bg") + 1) + '">' + (m.photo ? '<img src="' + esc(m.photo) + '" alt="">' : "") + '</div>' +
      (hid.has("frame") ? "" : '<div class="L L-frame" style="z-index:' + z("frame") + '"><div class="fr-out"></div><div class="fr-in"></div>' + ornHTML(e.border.ornament) + '</div>') +
      '<div class="L L-text bk" style="z-index:' + z("text") + '">' +
        '<div class="bk-top">' + (show.edition ? '<span class="vc-ed ed-' + esc(m.editionKey || "base") + '">' + esc(m.edition) + '</span>' : '<span></span>') + '<span class="vc-sp">' + esc(m.icon || sp.icon || "") + " " + esc(m.speciesLabel || sp.one || "") + '</span></div>' +
        '<div class="nb nb-' + bStyle + ' bk-name"><div class="nb-in"><span class="vc-name">' + esc(m.name) + (show.sex && m.sym ? '<span class="vc-sym">' + m.sym + '</span>' : "") + '</span></div></div>' +
        '<div class="bk-panel">' + (rows || '<div class="bk-row"><span>No details recorded yet</span></div>') + anc + '</div>' +
        (show.notes && m.notes ? '<div class="bk-line">' + esc(m.notes) + '</div>' : "") +
        '<div class="bk-foot"><span>' + (show.owner && m.owner ? esc(m.owner) : "") + '</span>' + number + '</div>' +
      '</div>' +
      (hid.has("fx") ? "" : '<div class="L L-fx" style="z-index:' + z("fx") + '"><i class="holo"></i><i class="sheen"></i></div>') +
      '</div></div>';
  }
  function vaultCardBack(r, opts) {
    opts = opts || {};
    const m = cardModel(r, opts.owner); m.design = opts.design || r.design || { style: "vault" }; m.photo = photoFor(r, m.design);
    return cardBackFromModel(m, opts);
  }

  // ---------------- data for a card ----------------
  function pedName(r, path) {
    if (!r) return "";
    let cur = r;
    for (let i = 0; i < path.length; i++) {
      const k = path[i] === "F" ? "sire" : "dam";
      const nx = cur && cur[k] && typeof byId === "function" ? byId(cur[k]) : null;
      if (!nx) {
        if (r.pedNames && r.pedNames[path]) return r.pedNames[path];
        if (i === 0) return (path[0] === "F" ? r.sireName : r.damName) || "";
        if (cur && cur !== r && cur.pedNames && cur.pedNames[path.slice(i)]) return cur.pedNames[path.slice(i)];
        if (cur && cur !== r && i === path.length - 1) return (path[i] === "F" ? cur.sireName : cur.damName) || "";
        return "";
      }
      cur = nx;
    }
    return cur ? cur.name : "";
  }
  const PED_PATHS = ["F", "M", "FF", "FM", "MF", "MM", "FFF", "FFM", "FMF", "FMM", "MFF", "MFM", "MMF", "MMM"];
  const PED_LABELS = { F: "Sire (dad)", M: "Dam (mom)", FF: "Sire's sire", FM: "Sire's dam", MF: "Dam's sire", MM: "Dam's dam", FFF: "Sire's sire's sire", FFM: "Sire's sire's dam", FMF: "Sire's dam's sire", FMM: "Sire's dam's dam", MFF: "Dam's sire's sire", MFM: "Dam's sire's dam", MMF: "Dam's dam's sire", MMM: "Dam's dam's dam" };
  function pedCount(r) { return PED_PATHS.filter(p => pedName(r, p)).length; }
  function edition(r) {
    if (r.showResult) return { key: "show", name: "Show Edition", why: "Show result recorded by the owner: " + r.showResult };
    if (r.registration) return { key: "reg", name: "Registered", why: "Registration no. recorded by the owner: " + r.registration };
    if (pedCount(r) === 14) return { key: "ped", name: "Pedigree Edition", why: "All 14 ancestors in 3 generations are recorded. This is not a registration." };
    return { key: "base", name: "Classic", why: "No full pedigree, registration or show result recorded yet." };
  }
  function idOf(r) { const sp = speciesOf(r); if (r.ear) return { label: sp.id === "rabbit" ? "Ear no." : "ID", v: r.ear }; for (const x of sp.extra) if (["band", "microchip"].includes(x.k) && r[x.k]) return { label: x.label, v: r[x.k] }; return null; }
  function photoFor(r, design) { const d = design || r.design || {}; if (d.photo != null && d.photo !== "main" && r.media && r.media[d.photo]) return r.media[d.photo]; return r.photo || null; }
  function cardNo(r) { if (typeof state === "undefined" || !state.rabbits) return 0; const i = state.rabbits.indexOf(r); return i >= 0 ? i + 1 : 0; }
  function cardModel(r, ownerName) {
    const sp = speciesOf(r), ed = edition(r), id = idOf(r);
    const genes = sp.genetics && r.genes && typeof LOCUS_KEYS !== "undefined" && LOCUS_KEYS.some(L => normPair(L, r.genes[L])) ? geneCode(r) : "";
    const sire = pedName(r, "F"), dam = pedName(r, "M");
    return { name: r.name || "Unnamed", sym: sexSymbol(r), species: sp.id, speciesLabel: r.breed ? "" : sp.one, icon: sp.icon, breed: r.breed || "", color: String(r.color || "").replace(/ \(.*\)/, ""), sex: sexLabel(r),
      age: r.birth && typeof ageStr === "function" ? ageStr(r.birth) : "", weight: r.weight ? (typeof weightStr === "function" ? weightStr(r.weight) : r.weight + " lb") : "",
      idLabel: id ? id.label : "", id: id ? id.v : "", reg: r.registration || "", parents: (sire || dam) ? (sire || "?") + " × " + (dam || "?") : "", genes, edition: ed.name, editionKey: ed.key,
      extras: speciesOf(r).extra.filter(x => r.extra && r.extra[x.k] && !(id && id.v === r.extra[x.k])).map(x => [x.label, r.extra[x.k]]), born: r.birth ? (typeof V !== "undefined" && V.date ? V.date(r.birth) : r.birth) : "", showResult: r.showResult || "",
      owner: r.rabbitry || ownerName || (typeof state !== "undefined" && state.owner) || "", notes: (r.cardNote || "").slice(0, 90), photo: photoFor(r), design: r.design || { style: "vault" }, status: r.status, no: r.cardNo || cardNo(r) };
  }
  function royalFront(r, opts, design) {
    opts = opts || {};
    const m = cardModel(r); design = design || m.design || {};
    const bn = Object.assign({ style: "gold", pos: "bottom" }, (design.adv && design.adv.banner) || {});
    const ph = photoFor(r, design);
    return '<div class="royalwrap frontart' + (opts.mini ? " mini" : "") + '"><div class="royalfront"><div class="rf-crown">♛</div><div class="rf-ph">' + (ph ? '<img src="' + ph + '" alt="">' : "<span>🐰</span>") + '</div>' +
      '<div class="nb nb-' + esc(bn.style === "plate" ? "gold" : bn.style) + '"><div class="nb-in"><span class="vc-name">' + esc(m.name || "") + '</span></div></div></div></div>';
  }
  function vaultCard(r, opts) {
    opts = opts || {};
    const design = opts.design || r.design || { style: "vault" };
    if (design.style === "royal" && speciesOf(r).id === "rabbit" && typeof cardHTML === "function") {
      if (opts.back) { const mb = cardModel(r, opts.owner); mb.design = design; mb.photo = photoFor(r, design); return cardBackFromModel(mb, opts); }
      if (design.royalFront === false) return '<div class="royalwrap' + (opts.mini ? " mini" : "") + '">' + cardHTML(r, { mini: !!opts.mini }) + '</div>';
      return royalFront(r, opts, design);
    }
    const m = cardModel(r, opts.owner); m.design = design; m.photo = photoFor(r, design);
    return cardFromModel(m, opts);
  }
  async function cardSnapshot(r, ownerName) {
    const m = cardModel(r, ownerName);
    const sh = r.share || {};
    if (!sh.ancestors) m.parents = "";
    if (sh.hideReg) m.reg = "";
    if (sh.hideId) m.id = "";
    const design = JSON.parse(JSON.stringify(r.design || { style: "vault" }));
    if (design.style === "royal") design.style = "vault";
    if (design.adv && design.adv.bg && design.adv.bg.type === "photo" && design.adv.bg.photo) design.adv.bg.photo = await RDB.shrinkImage(design.adv.bg.photo, 480, 0.6);
    m.design = design;
    const ph = photoFor(r, r.design);
    m.photo = ph && String(ph).startsWith("data:") ? await RDB.shrinkImage(ph, 640, 0.72) : null;
    m.sexRaw = r.sex; m.openToPairing = !!sh.pairing; m.localId = r.id;
    if (sh.pairing && speciesOf(r).genetics && r.genes) m.geneData = r.genes;
    if (sh.ancestors) m.ancestors = PED_PATHS.map(p => pedName(r, p)).filter(Boolean);
    return m;
  }

  // tilt + holo follow the finger
  function bindTilt() {
    const reset = (w) => { w.style.removeProperty("--rx"); w.style.removeProperty("--ry"); w.style.removeProperty("--mx"); w.style.removeProperty("--my"); w.classList.remove("tilting"); };
    document.addEventListener("pointermove", (ev) => {
      const w = ev.target.closest && ev.target.closest(".vcw.tilt"); if (!w || document.body.classList.contains("fxoff") || w.classList.contains("dragging")) return;
      const b = w.getBoundingClientRect(); const x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height;
      w.classList.add("tilting"); w.style.setProperty("--ry", ((x - 0.5) * 18).toFixed(2) + "deg"); w.style.setProperty("--rx", ((0.5 - y) * 18).toFixed(2) + "deg"); w.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); w.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    }, { passive: true });
    document.addEventListener("pointerout", (ev) => { const w = ev.target.closest && ev.target.closest(".vcw.tilt"); if (w && !w.contains(ev.relatedTarget)) reset(w); }, { passive: true });
  }
  bindTilt();

  // ================= the builder =================
  let draft = null, draftFor = null, studio = false, tab = "templates", textTarget = "nameFont", selStk = -1;
  function startDraft(r) { draftFor = r.id; draft = JSON.parse(JSON.stringify(r.design || { style: "vault" })); if (draft.style === "ice" && !draft.adv) draft.style = "ice"; if (!draft.show) draft.show = Object.assign({}, DEFAULT_SHOW, speciesOf(r).genetics ? { genes: 1 } : {}); if (!draft.adv) draft.adv = {}; selStk = -1; }
  function getEff() { return effective(draft); }
  function setAdv(path, val) { const ks = path.split("."); let o = draft.adv = draft.adv || {}; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]] = (o[ks[i]] && typeof o[ks[i]] === "object") ? o[ks[i]] : {}; o[ks[ks.length - 1]] = val; }
  function getPath(e, path) { return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), e); }
  function ensureArrays() { const e = getEff(); if (!Array.isArray(draft.adv.stickers)) draft.adv.stickers = e.stickers || []; if (!Array.isArray(draft.adv.layers)) draft.adv.layers = e.layers.slice(); if (!Array.isArray(draft.adv.hidden)) draft.adv.hidden = (e.hidden || []).slice(); }
  const opt = (list, sel) => list.map(x => { const [v, l] = Array.isArray(x) ? x : [x, x]; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? " selected" : "") + '>' + esc(l) + '</option>'; }).join("");
  const toHex = (c) => { if (!c) return "#000000"; if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return "#" + c.slice(1).split("").map(x => x + x).join(""); const m = String(c).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (m) return "#" + [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, "0")).join(""); return "#000000"; };
  const color = (path, label, e) => '<label class="cpick"><input type="color" data-adv="' + path + '" value="' + esc(toHex(getPath(e, path))) + '"><span>' + esc(label) + '</span></label>';
  const range = (path, label, min, max, step, e, unit) => { const v = getPath(e, path); return '<label class="rng"><span>' + esc(label) + ' <em data-out="' + path + '">' + (v == null ? "" : v) + (unit || "") + '</em></span><input type="range" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" data-adv="' + path + '" data-unit="' + (unit || "") + '" value="' + (v == null ? min : v) + '"></label>'; };
  const select = (path, label, list, e) => '<label class="sel"><span>' + esc(label) + '</span><select class="t" data-adv="' + path + '">' + opt(list, getPath(e, path)) + '</select></label>';
  const segs = (path, list, e, wrap) => '<div class="seg' + (wrap ? " wrap" : "") + '">' + list.map(([k, l]) => '<button class="segb' + (String(getPath(e, path)) === String(k) ? " on" : "") + '" data-set="' + path + '" data-val="' + esc(k) + '">' + esc(l) + '</button>').join("") + '</div>';
  const tog = (path, label, e) => '<button class="tb' + (getPath(e, path) ? " on" : "") + '" data-tog="' + path + '">' + label + '</button>';
  const swatchTile = (k) => { const s = STYLES[k]; const m = { name: "Aa", icon: "", speciesLabel: "", design: { style: k, show: { edition: 0, owner: 0, number: 0, notes: 0 } }, photo: null }; return k === "royal" ? '<div class="sw-royal">♛</div>' : '<div class="sw-mini">' + cardFromModel(m, { mini: true, noTilt: true }) + '</div>'; };

  function renderBuilder() {
    const r = byId(route.id); if (!r) { go("deck"); return; }
    if (draftFor !== r.id || !draft) startDraft(r);
    const sp = speciesOf(r), isRabbit = sp.id === "rabbit", e = getEff();
    const tiles = (list) => list.filter(k => isRabbit || !STYLES[k].rabbitOnly).map(k => '<button class="stile' + (draft.style === k ? " on" : "") + '" data-style="' + k + '">' + swatchTile(k) + '<span>' + esc(STYLES[k].label) + '</span></button>').join("");
    const photoTiles = '<button class="ptile' + (draft.photo == null || draft.photo === "main" ? " on" : "") + '" data-photo="main">' + (r.photo ? '<img src="' + esc(r.photo) + '">' : '<div class="vc-nophoto">' + sp.icon + '</div>') + '<span>Main photo</span></button>' +
      (r.media || []).map((m, i) => '<button class="ptile' + (draft.photo === i ? " on" : "") + '" data-photo="' + i + '"><img src="' + esc(m) + '"></button>').join("") +
      '<label class="ptile add">＋<span>Add photo</span><input type="file" accept="image/*" id="bPhotoAdd" hidden></label>';
    const showChips = SHOW.filter(([k]) => k !== "genes" || sp.genetics).map(([k, l]) => '<label class="chip"><input type="checkbox" data-show="' + k + '" ' + (draft.show[k] ? "checked" : "") + '> ' + esc(l) + '</label>').join("");
    view().innerHTML = '<button class="back-link" data-go="animal" data-id="' + r.id + '">‹ Back to ' + esc(r.name) + '</button>' +
      '<div class="studio-head"><h2>Card Studio</h2><div class="sub">Build ' + esc(r.name) + '’s collectible card. It fills itself from the profile.</div></div>' +
      '<div class="bprev-wrap' + (studio ? ' studio-on' : '') + '"><div class="bprev" id="bPrev">' + vaultCard(r, { design: draft }) + '</div>' + (studio && draft.style !== "royal" ? '<div class="bhint">Tip: drag the photo to move it, and drag stickers to place them.</div>' : "") + '</div>' +
      '<div class="bstep"><h3>1. Style</h3><div class="stiles">' + tiles(QUICK) + '</div>' +
      '<details class="presets"' + (PRESETS.includes(draft.style) ? " open" : "") + '><summary>More styles (15 classic looks)</summary><div class="stiles">' + tiles(PRESETS) + '</div></details>' +
      ((state.styles || []).length ? '<details class="presets"><summary>My saved styles (' + state.styles.length + ')</summary><div class="stiles">' + state.styles.map((s, i) => '<button class="stile" data-applystyle="' + i + '"><div class="sw-mini">' + cardFromModel({ name: "Aa", design: Object.assign({}, s.design, { show: { edition: 0, owner: 0, number: 0, notes: 0 } }) }, { mini: true, noTilt: true }) + '</div><span>' + esc(s.name) + '</span></button>').join("") + '</div></details>' : "") + '</div>' +
      '<div class="bstep"><h3>2. Photo</h3><div class="ptiles">' + photoTiles + '</div></div>' +
      '<div class="bstep"><h3>3. What to show on the back</h3><div class="chips">' + showChips + '</div><label class="f">Card line (optional, shows on the card)</label><input class="t" id="bLine" maxlength="90" value="' + esc(r.cardNote || "") + '" placeholder="e.g. Calm, big-boned, loves carrots"></div>' +
      (draft.style === "royal" ? '<div class="info">Royal is Brennon’s ornate White Law card. Its boxes are edited by tapping them on the card. The Design studio works on all the other styles.</div>' :
        '<button class="btn studio-btn block" id="bStudio">' + (studio ? "▾ Close the Design studio" : "✦ Open the Design studio — frames, holo & foil, text effects, stickers, layers") + '</button>' + (studio ? studioHTML(e, r) : "")) +
      '<div class="row sticky-actions"><button class="btn" id="bSave">💾 Save card</button><button class="btn alt" id="bReset">↺ Start over</button><button class="btn alt" data-go="animal" data-id="' + r.id + '">Cancel</button></div>';
    bindBuilder(r);
  }
  function studioHTML(e, r) {
    const T = [["templates", "▦ Templates"], ["frame", "▭ Frame"], ["fx", "✦ Effects"], ["text", "Aa Text"], ["bg", "🖼 Background"], ["photo", "📷 Photo"], ["stickers", "★ Stickers"], ["layers", "☰ Layers"], ["saved", "⭐ Save style"]];
    let b = "";
    if (tab === "templates") {
      b = '<p class="info">A template sets where the photo, name and details sit. Your colors and effects stay.</p><div class="seg wrap big">' + TEMPLATES.map(([k, l]) => '<button class="segb' + (e.template === k ? " on" : "") + '" data-set="template" data-val="' + k + '">' + esc(l) + '</button>').join("") + '</div>';
    } else if (tab === "frame") {
      b = '<h4>Outer border</h4>' + segs("border.style", BORDERS, e, true) + range("border.width", "Thickness", 0, 16, 1, e) + color("border.color", "Border color", e) +
        '<h4>Corners</h4>' + segs("border.corners", CORNERS, e, true) + (e.border.corners === "rounded" || e.border.corners === "scalloped" ? range("border.radius", "Roundness", 0, 40, 1, e) : "") +
        '<h4>Inner border</h4>' + segs("inner.style", [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["groove", "Grooved"]], e, true) + range("inner.width", "Thickness (0 = off)", 0, 10, 1, e) + range("inner.inset", "Distance from edge", 1, 8, 0.5, e, "%") + color("inner.color", "Inner color", e) +
        '<h4>Corner ornaments</h4>' + segs("border.ornament", ORNAMENTS, e, true);
    } else if (tab === "fx") {
      b = '<h4>Holographic</h4>' + segs("fx.holo", HOLO, e, true) + (e.fx.holo !== "none" ? range("fx.holoAmt", "Strength", 10, 100, 5, e, "%") : "") +
        '<h4>Foil</h4><p class="info">Foil makes the frame look like shiny metal.</p>' + segs("fx.foil", FOILS, e, true) +
        '<h4>Shine, glow, shadow</h4><div class="toolbar wrap">' + tog("fx.shine", "✨ Moving shine", e) + tog("fx.glow", "💡 Glow", e) + tog("fx.shadow", "▣ Drop shadow", e) + tog("fx.tilt", "🃏 3D tilt", e) + '</div>' +
        (e.fx.glow ? color("fx.glowColor", "Glow color", e) + range("fx.glowSize", "Glow size", 4, 40, 1, e) : "") +
        '<p class="info">Touch or move over the card to see the 3D tilt and holo move.</p>';
    } else if (tab === "text") {
      const k = textTarget, f = e[k] || {};
      const bn = e.banner || base.banner;
      const bannerUI = '<h4>Name banner</h4><div class="bnstyles">' + BANNERS.map(([bk, bl]) => '<button class="bnopt' + ((bn.style || "plate") === bk ? " on" : "") + '" data-set="banner.style" data-val="' + bk + '"><span class="bnbnb nb-' + bk + '"><span class="nb-in"><i>' + esc((r.name || "Name").slice(0, 12)) + '</i></span></span><small>' + esc(bl) + '</small></button>').join("") + '</div>' +
        '<h4>Name position</h4><div class="seg big">' + BANNER_POS.map(([pk, pl]) => '<button class="segb' + ((bn.pos || "bottom") === pk ? " on" : "") + '" data-set="banner.pos" data-val="' + pk + '">' + ({ top: "⬆ ", middle: "⬍ ", bottom: "⬇ " })[pk] + pl + '</button>').join("") + '</div>';
      b = '<div class="seg"><button class="segb' + (k === "nameFont" ? " on" : "") + '" data-tt="nameFont">Name</button><button class="segb' + (k === "font" ? " on" : "") + '" data-tt="font">All other text</button></div>' +
        '<div class="toolbar"><select class="t fontsel" data-adv="' + k + '.family">' + FONTS.map(x => '<option value="' + esc(x[0]) + '"' + (x[0] === (f.family || "Georgia") ? " selected" : "") + ' style="font-family:' + esc(x[1]) + '">' + esc(x[0]) + '</option>').join("") + '</select></div>' +
        '<div class="toolbar wrap">' + tog(k + ".bold", "<b>B</b>", e) + tog(k + ".italic", "<i>I</i>", e) + tog(k + ".underline", "<u>U</u>", e) + tog(k + ".caps", "AA", e) + '<span class="tbsep"></span>' +
        ["left", "center", "right"].map(a => '<button class="tb' + ((f.align || "left") === a ? " on" : "") + '" data-set="' + k + '.align" data-val="' + a + '">' + ({ left: "⟸", center: "☰", right: "⟹" })[a] + '</button>').join("") + '</div>' +
        range(k + ".size", "Size", 60, 170, 5, e, "%") + range(k + ".spacing", "Letter spacing", 0, 10, 1, e) +
        (k === "nameFont" ? bannerUI : "") +
        (k === "nameFont" ? '<h4>Letter fill</h4>' + segs("nameFont.fill", NAME_FILLS, e, true) + color("colors.name", "Name color", e) + '<h4>Text effect</h4>' + segs("nameFont.fx", TEXT_FX, e, true) + '<h4>Outline</h4>' + range("nameFont.stroke", "Outline thickness", 0, 8, 1, e) + color("nameFont.strokeColor", "Outline color", e)
          : '<h4>Colors</h4><div class="cgrid">' + color("colors.text", "Text", e) + color("colors.panelText", "Panel text", e) + color("colors.badge", "Badge", e) + color("colors.accent", "Accent", e) + '</div>');
    } else if (tab === "bg") {
      const bg = e.bg;
      b = segs("bg.type", [["solid", "Solid"], ["gradient", "Gradient"], ["radial", "Round glow"], ["pattern", "Pattern"], ["photo", "My photo"], ["scene", "Scene"]], e, true);
      if (["solid", "gradient", "radial", "pattern"].includes(bg.type)) b += '<div class="cgrid">' + color("bg.c1", "Color 1", e) + (bg.type !== "solid" ? color("bg.c2", "Color 2", e) : "") + (bg.type === "gradient" ? color("bg.c3", "Middle color", e) : "") + '</div>';
      if (bg.type === "gradient") b += range("bg.angle", "Direction", 0, 360, 15, e, "°") + (bg.c3 ? '<button class="btn alt small" data-set="bg.c3" data-val="">Remove middle color</button>' : "");
      if (bg.type === "radial") b += range("bg.cx", "Glow left–right", 0, 100, 5, e, "%") + range("bg.cy", "Glow up–down", 0, 100, 5, e, "%");
      if (bg.type === "pattern") b += segs("bg.pattern", PATTERNS, e, true);
      if (bg.type === "photo") b += '<label class="btn alt small">📷 Choose a background photo<input type="file" accept="image/*" id="bBgPhoto" hidden></label>' + (bg.photo ? ' <span class="info">Background photo set.</span>' : "");
      if (bg.type === "scene") b += '<div class="scenes">' + SCENES.map(([k, l, u]) => '<button class="scene' + (bg.scene === k ? " on" : "") + '" data-set="bg.scene" data-val="' + k + '" style="background-image:url(' + u + ')"><span>' + esc(l) + '</span></button>').join("") + '</div>';
      b += '<h4>Texture on top</h4>' + segs("bg.texture", TEXTURES, e, true) + (bg.texture && bg.texture !== "none" ? range("bg.tex", "Texture strength", 5, 100, 5, e, "%") : "") +
        '<h4>Panels</h4>' + color("colors.panel", "Panel color", e) + '<div class="seg wrap"><button class="segb" data-set="colors.panel" data-val="transparent">Clear</button><button class="segb" data-set="colors.panel" data-val="rgba(0,0,0,.55)">Dark see-through</button><button class="segb" data-set="colors.panel" data-val="rgba(255,255,255,.75)">Light see-through</button></div>';
    } else if (tab === "photo") {
      const p = e.pfx;
      b = '<h4>Crop</h4>' + range("pfx.zoom", "Zoom", 100, 300, 5, e, "%") + range("pfx.x", "Move left–right", 0, 100, 1, e, "%") + range("pfx.y", "Move up–down", 0, 100, 1, e, "%") + range("pfx.rot", "Turn", -30, 30, 1, e, "°") +
        '<h4>Photo shape</h4>' + segs("pfx.shape", SHAPES, e, true) +
        '<h4>One-tap looks</h4><div class="seg wrap">' + PHOTO_LOOK_NAMES.map(([k, l]) => '<button class="segb' + ((p.look || "natural") === k ? " on" : "") + '" data-look="' + k + '">' + esc(l) + '</button>').join("") + '</div>' +
        '<h4>Adjust</h4>' + range("pfx.brightness", "Brightness", 50, 160, 1, e, "%") + range("pfx.contrast", "Contrast", 50, 170, 1, e, "%") + range("pfx.saturate", "Color", 0, 220, 1, e, "%") + range("pfx.sepia", "Warm / sepia", 0, 100, 1, e, "%") + range("pfx.gray", "Black & white", 0, 100, 1, e, "%") + range("pfx.hue", "Tint", 0, 360, 5, e, "°") + range("pfx.blur", "Soften", 0, 4, 0.2, e, "px");
    } else if (tab === "stickers") {
      const list = e.stickers || [];
      b = '<p class="info">Tap one to add it. Drag it on the card to place it.</p><h4>Stickers</h4><div class="stkpick">' + STICKERS.emoji.map(s => '<button data-addstk="emoji" data-t="' + esc(s) + '">' + s + '</button>').join("") + '</div>' +
        '<h4>Badges</h4><div class="stkpick txt">' + STICKERS.badge.map(s => '<button data-addstk="badge" data-t="' + esc(s) + '">' + esc(s) + '</button>').join("") + '</div>' +
        '<h4>Ribbons & seals</h4><div class="stkpick txt">' + STICKERS.ribbon.map(s => '<button data-addstk="ribbon" data-t="' + esc(s) + '">🎗 ' + esc(s) + '</button>').join("") + STICKERS.seal.map(s => '<button data-addstk="seal" data-t="' + esc(s) + '">◉ ' + esc(s) + '</button>').join("") + '</div>' +
        '<div class="row"><input class="t" id="bStkText" maxlength="24" placeholder="Your own badge text" style="flex:1"><button class="btn small" id="bStkAddText">Add badge</button></div>' +
        (list.length ? '<h4>On this card</h4>' + list.map((s, i) => '<div class="stkrow' + (selStk === i ? " on" : "") + '"><button class="stksel" data-selstk="' + i + '">' + esc(s.t) + '</button>' +
          (selStk === i ? '<div class="stkedit">' + range("stickers." + i + ".size", "Size", 4, 40, 1, e) + range("stickers." + i + ".rot", "Turn", -180, 180, 5, e, "°") + range("stickers." + i + ".x", "Left–right", 0, 100, 1, e, "%") + range("stickers." + i + ".y", "Up–down", 0, 100, 1, e, "%") + (s.kind !== "emoji" ? color("stickers." + i + ".color", "Color", e) : "") + '<div class="row"><button class="btn alt small" data-stkfront="' + i + '">Bring to front</button><button class="btn alt small" data-delstk="' + i + '">Remove</button></div></div>' : "") + '</div>').join("") : "");
    } else if (tab === "layers") {
      const order = (e.layers || base.layers).slice().reverse(), hid = new Set(e.hidden || []);
      b = '<p class="info">Top of the list is in front. Use the arrows to change the order, and the eye to hide a layer.</p>' + order.map((k, i) => { const l = LAYERS.find(x => x[0] === k); return '<div class="layer"><b>' + esc(l ? l[1] : k) + '</b><button class="tb" data-lyr="up" data-k="' + k + '"' + (i === 0 ? " disabled" : "") + '>▲</button><button class="tb" data-lyr="down" data-k="' + k + '"' + (i === order.length - 1 ? " disabled" : "") + '>▼</button><button class="tb' + (hid.has(k) ? "" : " on") + '" data-lyr="eye" data-k="' + k + '">' + (hid.has(k) ? "🙈" : "👁") + '</button></div>'; }).join("");
    } else if (tab === "saved") {
      b = '<div class="row"><input class="t" id="bStyleName" maxlength="40" placeholder="Name this style" style="flex:1"><button class="btn small" id="bStyleSave">Save style</button></div>' +
        ((state.styles || []).length ? state.styles.map((s, i) => '<div class="savedstyle"><div class="sw-mini">' + cardFromModel({ name: "Aa", design: Object.assign({}, s.design, { show: { edition: 0, owner: 0, number: 0, notes: 0 } }) }, { mini: true, noTilt: true }) + '</div><b>' + esc(s.name) + '</b><button class="btn small" data-applystyle="' + i + '">Use</button><button class="btn alt small" data-delstyle="' + i + '">Delete</button></div>').join("") : '<div class="info">Make a card look the way you like, then save the style to use it on other cards.</div>');
    }
    return '<div class="wordpanel"><div class="ptabs">' + T.map(([k, l]) => '<button class="ptab' + (tab === k ? " on" : "") + '" data-ptab="' + k + '">' + l + '</button>').join("") + '</div><div class="pbody">' + b + '</div>' +
      '<div class="row"><button class="btn alt small" id="bResetTab">↺ Reset this tab</button><button class="btn alt small" id="bUndo"' + (hist.length ? "" : " disabled") + '>↶ Undo</button></div></div>';
  }
  const hist = [];
  function snap() { hist.push(JSON.stringify(draft)); if (hist.length > 40) hist.shift(); }
  function refresh(r) { const p = document.getElementById("bPrev"); if (p) { p.innerHTML = vaultCard(r, { design: draft }); bindPreviewDrag(r); } }
  function bindPreviewDrag(r) {
    if (!studio) return;
    const card = document.querySelector("#bPrev .vc"); if (!card) return;
    const wrap = card.parentElement;
    const startDrag = (ev, onMove) => { ev.preventDefault(); snap(); wrap.classList.add("dragging"); const b = card.getBoundingClientRect(); const mv = (e2) => onMove(e2, b); const up = () => { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); wrap.classList.remove("dragging"); renderBuilder(); }; document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); };
    card.querySelectorAll(".stk").forEach(el => el.addEventListener("pointerdown", (ev) => { ensureArrays(); const i = +el.dataset.stk; selStk = i; tab = "stickers"; startDrag(ev, (e2, b) => { const s = draft.adv.stickers[i]; s.x = Math.max(0, Math.min(100, Math.round((e2.clientX - b.left) / b.width * 100))); s.y = Math.max(0, Math.min(100, Math.round((e2.clientY - b.top) / b.height * 100))); el.style.left = s.x + "%"; el.style.top = s.y + "%"; }); }));
    const ph = card.querySelector(".L-photo img");
    if (ph) ph.addEventListener("pointerdown", (ev) => { if (ev.target.closest(".stk")) return; const e = getEff(); const sx = ev.clientX, sy = ev.clientY, x0 = e.pfx.x, y0 = e.pfx.y; startDrag(ev, (e2, b) => { const nx = Math.max(0, Math.min(100, x0 - (e2.clientX - sx) / b.width * 140)); const ny = Math.max(0, Math.min(100, y0 - (e2.clientY - sy) / b.height * 140)); setAdv("pfx.x", Math.round(nx)); setAdv("pfx.y", Math.round(ny)); ph.style.objectPosition = Math.round(nx) + "% " + Math.round(ny) + "%"; }); });
  }
  function bindBuilder(r) {
    const v = view();
    v.querySelectorAll("[data-style]").forEach(b => b.onclick = () => { snap(); draft.style = b.dataset.style; const keepSt = draft.adv && draft.adv.stickers; draft.adv = keepSt ? { stickers: keepSt } : {}; renderBuilder(); });
    v.querySelectorAll("[data-photo]").forEach(b => b.onclick = () => { draft.photo = b.dataset.photo === "main" ? "main" : Number(b.dataset.photo); renderBuilder(); });
    const add = document.getElementById("bPhotoAdd"); if (add) add.onchange = async (ev) => { const f = ev.target.files[0]; if (!f) return; try { const d = await RDB.shrinkImage(f, 1100, 0.82); if (!r.photo) { r.photo = d; draft.photo = "main"; } else { r.media = r.media || []; r.media.push(d); draft.photo = r.media.length - 1; } save(); renderBuilder(); } catch (x) { toast(x.message); } };
    v.querySelectorAll("[data-show]").forEach(c => c.onchange = () => { draft.show[c.dataset.show] = c.checked ? 1 : 0; refresh(r); });
    const line = document.getElementById("bLine"); if (line) line.oninput = () => { r.cardNote = line.value; refresh(r); };
    const sb = document.getElementById("bStudio"); if (sb) sb.onclick = () => { studio = !studio; renderBuilder(); if (studio) setTimeout(() => { const w = document.querySelector(".wordpanel"); if (w) w.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); };
    v.querySelectorAll("[data-ptab]").forEach(b => b.onclick = () => { tab = b.dataset.ptab; renderBuilder(); });
    v.querySelectorAll("[data-tt]").forEach(b => b.onclick = () => { textTarget = b.dataset.tt; renderBuilder(); });
    v.querySelectorAll("[data-adv]").forEach(el => {
      const isSel = el.tagName === "SELECT", isColor = el.type === "color";
      el.addEventListener("focus", () => snap(), { once: true });
      el.addEventListener(isSel ? "change" : "input", () => {
        let val = el.value; if (el.type === "range") val = Number(val);
        const path = el.dataset.adv;
        if (path.startsWith("stickers.")) { ensureArrays(); const [, i, k] = path.split("."); draft.adv.stickers[+i][k] = val; }
        else setAdv(path, val);
        if (path.startsWith("pfx.") && path !== "pfx.zoom" && path !== "pfx.x" && path !== "pfx.y" && path !== "pfx.rot" && path !== "pfx.shape") setAdv("pfx.look", "custom");
        const out = v.querySelector('[data-out="' + path + '"]'); if (out) out.textContent = val + (el.dataset.unit || "");
        if (isSel) { renderBuilder(); return; }
        refresh(r);
        if (isColor) {}
      });
    });
    v.querySelectorAll("[data-tog]").forEach(b => b.onclick = () => { snap(); const e = getEff(); setAdv(b.dataset.tog, !getPath(e, b.dataset.tog)); renderBuilder(); });
    v.querySelectorAll("[data-set]").forEach(b => b.onclick = () => { snap(); const path = b.dataset.set, val = b.dataset.val; const e = getEff();
      if (path === "bg.type") setAdv("bg", Object.assign({}, e.bg, { type: val }, val === "pattern" && !e.bg.pattern ? { pattern: "stripes" } : {}, val === "scene" && !e.bg.scene ? { scene: "forest" } : {}));
      else if (path === "border.style" && val === "thick" && (e.border.width || 0) < 8) { setAdv("border.style", val); setAdv("border.width", 10); }
      else if (path === "bg.c3" && val === "") { if (draft.adv.bg) delete draft.adv.bg.c3; const s = STYLES[draft.style]; if (s && s.d.bg.c3) setAdv("bg.c3", ""); }
      else setAdv(path, val);
      renderBuilder(); });
    v.querySelectorAll("[data-look]").forEach(b => b.onclick = () => { snap(); const L = PHOTO_LOOKS[b.dataset.look] || {}; const cur = getEff().pfx; setAdv("pfx", Object.assign({}, cur, { brightness: 100, contrast: 100, saturate: 100, sepia: 0, gray: 0, hue: 0, blur: 0 }, L, { look: b.dataset.look })); renderBuilder(); });
    v.querySelectorAll("[data-addstk]").forEach(b => b.onclick = () => { snap(); ensureArrays(); const kind = b.dataset.addstk; draft.adv.stickers.push({ t: b.dataset.t, kind, x: 78, y: 16 + (draft.adv.stickers.length % 5) * 9, size: kind === "emoji" ? 12 : kind === "seal" ? 15 : 8, rot: kind === "badge" ? -8 : 0, color: kind === "emoji" ? "" : kind === "seal" ? "#e6b84a" : "#c0392b" }); selStk = draft.adv.stickers.length - 1; renderBuilder(); });
    const at = document.getElementById("bStkAddText"); if (at) at.onclick = () => { const t = document.getElementById("bStkText").value.trim(); if (!t) return; snap(); ensureArrays(); draft.adv.stickers.push({ t: t.slice(0, 24), kind: "badge", x: 50, y: 50, size: 8, rot: -6, color: "#c0392b" }); selStk = draft.adv.stickers.length - 1; renderBuilder(); };
    v.querySelectorAll("[data-selstk]").forEach(b => b.onclick = () => { selStk = selStk === +b.dataset.selstk ? -1 : +b.dataset.selstk; renderBuilder(); });
    v.querySelectorAll("[data-delstk]").forEach(b => b.onclick = () => { snap(); ensureArrays(); draft.adv.stickers.splice(+b.dataset.delstk, 1); selStk = -1; renderBuilder(); });
    v.querySelectorAll("[data-stkfront]").forEach(b => b.onclick = () => { snap(); ensureArrays(); const s = draft.adv.stickers.splice(+b.dataset.stkfront, 1)[0]; draft.adv.stickers.push(s); selStk = draft.adv.stickers.length - 1; renderBuilder(); });
    v.querySelectorAll("[data-lyr]").forEach(b => b.onclick = () => { snap(); ensureArrays(); const k = b.dataset.k, L = draft.adv.layers, i = L.indexOf(k);
      if (b.dataset.lyr === "up" && i < L.length - 1) { L.splice(i, 1); L.splice(i + 1, 0, k); }
      if (b.dataset.lyr === "down" && i > 0) { L.splice(i, 1); L.splice(i - 1, 0, k); }
      if (b.dataset.lyr === "eye") { const h = draft.adv.hidden; const j = h.indexOf(k); if (j >= 0) h.splice(j, 1); else h.push(k); }
      renderBuilder(); });
    const bgp = document.getElementById("bBgPhoto"); if (bgp) bgp.onchange = async (ev) => { const f = ev.target.files[0]; if (!f) return; snap(); try { setAdv("bg.photo", await RDB.shrinkImage(f, 800, 0.72)); setAdv("bg.type", "photo"); renderBuilder(); } catch (x) { toast(x.message); } };
    const ss = document.getElementById("bStyleSave"); if (ss) ss.onclick = () => { const n = document.getElementById("bStyleName").value.trim() || ("My style " + ((state.styles || []).length + 1)); state.styles = state.styles || []; state.styles.push({ name: n.slice(0, 40), design: { style: draft.style, adv: JSON.parse(JSON.stringify(draft.adv || {})) } }); save(); toast("Style saved"); renderBuilder(); };
    v.querySelectorAll("[data-applystyle]").forEach(b => b.onclick = () => { snap(); const s = state.styles[+b.dataset.applystyle]; draft.style = s.design.style; draft.adv = JSON.parse(JSON.stringify(s.design.adv || {})); renderBuilder(); });
    v.querySelectorAll("[data-delstyle]").forEach(b => b.onclick = () => { if (!confirm("Delete this saved style?")) return; state.styles.splice(+b.dataset.delstyle, 1); save(); renderBuilder(); });
    const rt = document.getElementById("bResetTab"); if (rt) rt.onclick = () => { snap(); const map = { templates: ["template"], frame: ["border", "inner"], fx: ["fx"], text: ["font", "nameFont", "colors", "banner"], bg: ["bg"], photo: ["pfx"], stickers: ["stickers"], layers: ["layers", "hidden"], saved: [] }; (map[tab] || []).forEach(k => delete draft.adv[k]); renderBuilder(); };
    const ud = document.getElementById("bUndo"); if (ud) ud.onclick = () => { if (!hist.length) return; draft = JSON.parse(hist.pop()); renderBuilder(); };
    document.getElementById("bReset").onclick = () => { if (!confirm("Start this card over from the Vault style?")) return; snap(); startDraft(Object.assign({}, r, { design: null })); renderBuilder(); };
    document.getElementById("bSave").onclick = () => { r.design = JSON.parse(JSON.stringify(draft)); save(); draft = null; draftFor = null; hist.length = 0; toast("Card saved"); go("animal", r.id, "card"); };
    bindPreviewDrag(r);
  }

  Object.assign(window, { vaultCardBack, cardBackFromModel, CARD_BANNERS: BANNERS, CARD_STYLES: STYLES, CARD_FONTS: FONTS, vaultCard, cardFromModel, cardSnapshot, cardModel, renderBuilder, pedName, pedCount, edition, PED_PATHS, PED_LABELS, effectiveDesign: effective, DEFAULT_SHOW });
})();
