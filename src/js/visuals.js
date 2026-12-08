(function (root) {
  'use strict';

  const HEX_RE = /^#[0-9a-fA-F]{6}$/;
  let svgUid = 0;

  function nextGradId(prefix) {
    svgUid += 1;
    return prefix + '-' + svgUid;
  }

  function safeHex(val, fallback) {
    return typeof val === 'string' && HEX_RE.test(val) ? val : fallback;
  }

  function safeSize(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) && n >= 40 && n <= 400 ? Math.round(n) : fallback;
  }

  const PET_PALETTES = {
    kitty:   { body: '#fff5f8', accent: '#ff5ca8', ear: '#ff9ec7', egg: '#ff9ec7' },
    puppy:   { body: '#ffe4b5', accent: '#f59e0b', ear: '#c97a2b', egg: '#ffd27d' },
    bunny:   { body: '#f5f0ff', accent: '#8b5cf6', ear: '#e9d5ff', egg: '#d8b4fe' },
    unicorn: { body: '#ffffff', accent: '#3b82f6', ear: '#ff7ac6', egg: '#93c5fd' },
    fox:     { body: '#ff9b42', accent: '#ea580c', ear: '#fff1e6', egg: '#fdba74' },
    dragon:  { body: '#6ee7b7', accent: '#059669', ear: '#fcd34d', egg: '#6ee7b7' }
  };

  function petFaceMarkup(petId, cx, cy, scale) {
    const p = PET_PALETTES[petId] || PET_PALETTES.kitty;
    const extra =
      petId === 'unicorn'
        ? '<polygon points="0,-34 -6,-16 6,-16" fill="#facc15" stroke="#f59e0b" stroke-width="1.5"/>'
        : petId === 'bunny'
        ? '<ellipse cx="-11" cy="-28" rx="6" ry="15" fill="' + p.body + '" stroke="' + p.accent + '" stroke-width="2"/>' +
          '<ellipse cx="11" cy="-28" rx="6" ry="15" fill="' + p.body + '" stroke="' + p.accent + '" stroke-width="2"/>' +
          '<ellipse cx="-11" cy="-28" rx="3" ry="10" fill="' + p.ear + '"/>' +
          '<ellipse cx="11" cy="-28" rx="3" ry="10" fill="' + p.ear + '"/>'
        : petId === 'puppy'
        ? '<ellipse cx="-22" cy="-2" rx="7" ry="14" transform="rotate(14 -22 -2)" fill="' + p.ear + '"/>' +
          '<ellipse cx="22" cy="-2" rx="7" ry="14" transform="rotate(-14 22 -2)" fill="' + p.ear + '"/>'
        : petId === 'dragon'
        ? '<polygon points="-18,-18 -26,-30 -8,-22" fill="' + p.ear + '"/>' +
          '<polygon points="18,-18 26,-30 8,-22" fill="' + p.ear + '"/>'
        : '<polygon points="-18,-14 -22,-30 -6,-20" fill="' + p.body + '" stroke="' + p.accent + '" stroke-width="2"/>' +
          '<polygon points="18,-14 22,-30 6,-20" fill="' + p.body + '" stroke="' + p.accent + '" stroke-width="2"/>' +
          '<polygon points="-15,-16 -18,-25 -9,-19" fill="' + p.ear + '"/>' +
          '<polygon points="15,-16 18,-25 9,-19" fill="' + p.ear + '"/>';

    return (
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + scale + ')">' +
        extra +
        '<circle cx="0" cy="0" r="22" fill="' + p.body + '" stroke="' + p.accent + '" stroke-width="2.5"/>' +
        '<circle cx="-8" cy="-3" r="3.4" fill="#231942"/>' +
        '<circle cx="8" cy="-3" r="3.4" fill="#231942"/>' +
        '<circle cx="-9" cy="-4.3" r="1.2" fill="#ffffff"/>' +
        '<circle cx="7" cy="-4.3" r="1.2" fill="#ffffff"/>' +
        '<ellipse cx="-13" cy="4" rx="3.5" ry="2" fill="#ff8fab" opacity="0.7"/>' +
        '<ellipse cx="13" cy="4" rx="3.5" ry="2" fill="#ff8fab" opacity="0.7"/>' +
        '<polygon points="0,1 -3,4 3,4" fill="' + p.accent + '"/>' +
        '<path d="M-4,7 Q0,11 4,7" fill="none" stroke="#231942" stroke-width="2" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function accessoryMarkup(accessoryId) {
    switch (accessoryId) {
      case 'crown':
        return (
          '<g>' +
            '<polygon points="56,36 62,16 74,27 80,12 86,27 98,16 104,36" fill="#facc15" stroke="#d97706" stroke-width="2.5" stroke-linejoin="round"/>' +
            '<circle cx="80" cy="27" r="3.2" fill="#ff5ca8"/>' +
            '<circle cx="66" cy="29" r="2.4" fill="#38bdf8"/>' +
            '<circle cx="94" cy="29" r="2.4" fill="#38bdf8"/>' +
          '</g>'
        );
      case 'glasses':
        return (
          '<g>' +
            '<rect x="55" y="64" width="21" height="14" rx="6" fill="#231942" stroke="#38bdf8" stroke-width="2.5"/>' +
            '<rect x="84" y="64" width="21" height="14" rx="6" fill="#231942" stroke="#38bdf8" stroke-width="2.5"/>' +
            '<line x1="76" y1="70" x2="84" y2="70" stroke="#38bdf8" stroke-width="2.5"/>' +
            '<line x1="60" y1="68" x2="67" y2="68" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>' +
            '<line x1="89" y1="68" x2="96" y2="68" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>' +
          '</g>'
        );
      case 'headphones':
        return (
          '<g>' +
            '<path d="M44,70 C44,32 116,32 116,70" fill="none" stroke="#ff5ca8" stroke-width="6" stroke-linecap="round"/>' +
            '<rect x="37" y="62" width="13" height="24" rx="6" fill="#7c5cff" stroke="#ffffff" stroke-width="2"/>' +
            '<rect x="110" y="62" width="13" height="24" rx="6" fill="#7c5cff" stroke="#ffffff" stroke-width="2"/>' +
          '</g>'
        );
      case 'wings':
        return (
          '<g>' +
            '<path d="M48,112 C12,84 10,124 38,134 C22,138 30,152 50,140 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>' +
            '<path d="M112,112 C148,84 150,124 122,134 C138,138 130,152 110,140 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>' +
          '</g>'
        );
      case 'wizard':
        return (
          '<g>' +
            '<ellipse cx="80" cy="39" rx="38" ry="9" fill="#6d28d9" stroke="#facc15" stroke-width="2"/>' +
            '<polygon points="56,37 80,4 104,37" fill="#7c3aed" stroke="#facc15" stroke-width="2" stroke-linejoin="round"/>' +
            '<polygon points="80,17 82,22 87,22 83,25 84,30 80,27 76,30 77,25 73,22 78,22" fill="#facc15"/>' +
          '</g>'
        );
      case 'wand':
        return (
          '<g>' +
            '<line x1="118" y1="138" x2="142" y2="96" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' +
            '<polygon points="143,82 146,90 155,90 148,95 150,104 143,99 136,104 138,95 131,90 140,90" fill="#facc15" stroke="#ff5ca8" stroke-width="1.8"/>' +
            '<circle cx="132" cy="80" r="2.5" fill="#38bdf8"/>' +
            '<circle cx="152" cy="78" r="2" fill="#ff5ca8"/>' +
          '</g>'
        );
      default:
        return '';
    }
  }

  function renderAvatarSvg(opts) {
    const o = opts || {};
    const hair = safeHex(o.hairColor, '#ff5ca8');
    const outfit = safeHex(o.outfitColor, '#18b8a8');
    const acc = typeof o.accessoryId === 'string' && ['crown', 'glasses', 'headphones', 'wings', 'wizard', 'wand'].includes(o.accessoryId)
      ? o.accessoryId
      : null;
    const pet = typeof o.petId === 'string' && Object.prototype.hasOwnProperty.call(PET_PALETTES, o.petId)
      ? o.petId
      : null;
    const size = safeSize(o.size, 140);
    const backWings = acc === 'wings' ? accessoryMarkup('wings') : '';
    const frontAcc = acc && acc !== 'wings' ? accessoryMarkup(acc) : '';
    const petBadge = pet ? petFaceMarkup(pet, 132, 132, 0.78) : '';
    const bgId = nextGradId('swBg');

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="' + size + '" height="' + size + '" role="img" aria-label="Star World Avatar">' +
        '<defs>' +
          '<linearGradient id="' + bgId + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fef3c7"/>' +
            '<stop offset="50%" stop-color="#fce7f3"/>' +
            '<stop offset="100%" stop-color="#dbeafe"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<circle cx="80" cy="80" r="76" fill="url(#' + bgId + ')" stroke="#ffffff" stroke-width="4"/>' +
        '<circle cx="28" cy="36" r="4" fill="#facc15" opacity="0.85"/>' +
        '<circle cx="132" cy="34" r="5" fill="#ff5ca8" opacity="0.7"/>' +
        '<circle cx="24" cy="110" r="3.5" fill="#38bdf8" opacity="0.8"/>' +
        backWings +
        // Cute PK XD Hair Buns & Back Hair
        '<circle cx="48" cy="46" r="16" fill="' + hair + '"/>' +
        '<circle cx="112" cy="46" r="16" fill="' + hair + '"/>' +
        '<ellipse cx="80" cy="72" rx="37" ry="38" fill="' + hair + '"/>' +
        // Outfit Hoodie / Star Shirt
        '<path d="M44,148 C44,114 58,104 80,104 C102,104 116,114 116,148 Z" fill="' + outfit + '" stroke="#ffffff" stroke-width="3"/>' +
        '<polygon points="80,116 83,123 91,123 85,128 87,135 80,131 73,135 75,128 69,123 77,123" fill="#facc15"/>' +
        // Neck & Face
        '<rect x="73" y="96" width="14" height="12" rx="6" fill="#ffd9c0"/>' +
        '<circle cx="80" cy="73" r="30" fill="#ffe1cc"/>' +
        // Bangs
        '<path d="M50,67 C54,44 106,44 110,67 C99,55 88,54 80,62 C72,54 61,55 50,67 Z" fill="' + hair + '"/>' +
        // Sparkly Eyes
        '<circle cx="67" cy="72" r="5.2" fill="#231942"/>' +
        '<circle cx="93" cy="72" r="5.2" fill="#231942"/>' +
        '<circle cx="65.5" cy="70.2" r="2" fill="#ffffff"/>' +
        '<circle cx="91.5" cy="70.2" r="2" fill="#ffffff"/>' +
        // Rosy Cheeks & Big Smile
        '<ellipse cx="59" cy="80" rx="5.5" ry="3" fill="#ff8fab" opacity="0.65"/>' +
        '<ellipse cx="101" cy="80" rx="5.5" ry="3" fill="#ff8fab" opacity="0.65"/>' +
        '<path d="M71,84 Q80,93 89,84" fill="none" stroke="#231942" stroke-width="2.8" stroke-linecap="round"/>' +
        frontAcc +
        petBadge +
      '</svg>'
    );
  }

  function wordArtMotif(artKind, color) {
    switch (artKind) {
      case 'avatar':
        return '<circle cx="60" cy="40" r="16" fill="#ffe1cc"/><path d="M44,36 C46,20 74,20 76,36 Z" fill="' + color + '"/><path d="M40,80 C40,60 80,60 80,80 Z" fill="' + color + '"/><circle cx="54" cy="40" r="2.5" fill="#231942"/><circle cx="66" cy="40" r="2.5" fill="#231942"/><path d="M55,47 Q60,52 65,47" fill="none" stroke="#231942" stroke-width="2" stroke-linecap="round"/>';
      case 'island':
        return '<rect x="10" y="64" width="100" height="24" rx="10" fill="#38bdf8"/><ellipse cx="60" cy="66" rx="34" ry="12" fill="#fde047"/><rect x="57" y="34" width="6" height="30" rx="3" fill="#b45309"/><path d="M60,36 C46,26 36,34 34,42 C46,38 54,40 60,36 Z" fill="#10b981"/><path d="M60,36 C74,26 84,34 86,42 C74,38 66,40 60,36 Z" fill="#10b981"/><circle cx="92" cy="24" r="9" fill="#facc15"/>';
      case 'house':
        return '<polygon points="26,50 60,20 94,50" fill="#ff5ca8" stroke="#ffffff" stroke-width="2"/><rect x="34" y="48" width="52" height="36" rx="6" fill="#fff1f2" stroke="#ff5ca8" stroke-width="2.5"/><rect x="53" y="60" width="14" height="24" rx="4" fill="#7c5cff"/><rect x="39" y="56" width="10" height="10" rx="2" fill="#38bdf8"/><rect x="71" y="56" width="10" height="10" rx="2" fill="#38bdf8"/>';
      case 'coins':
        return '<circle cx="46" cy="54" r="18" fill="#facc15" stroke="#d97706" stroke-width="3"/><circle cx="72" cy="46" r="20" fill="#fde047" stroke="#d97706" stroke-width="3"/><polygon points="72,34 75,41 83,41 77,46 79,54 72,49 65,54 67,46 61,41 69,41" fill="#f59e0b"/>';
      case 'wings':
        return '<path d="M58,52 C26,18 16,50 38,64 C24,68 34,80 56,66 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/><path d="M62,52 C94,18 104,50 82,64 C96,68 86,80 64,66 Z" fill="#fce7f3" stroke="#ff5ca8" stroke-width="3"/><circle cx="60" cy="54" r="7" fill="#facc15"/>';
      case 'race':
        return '<rect x="28" y="24" width="6" height="58" rx="3" fill="#475569"/><rect x="34" y="26" width="52" height="32" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="2"/><rect x="34" y="26" width="13" height="16" fill="#1e293b"/><rect x="60" y="26" width="13" height="16" fill="#1e293b"/><rect x="47" y="42" width="13" height="16" fill="#1e293b"/><rect x="73" y="42" width="13" height="16" fill="#1e293b"/>';
      case 'dream':
        return '<ellipse cx="62" cy="44" rx="28" ry="18" fill="#ffffff" stroke="#8b5cf6" stroke-width="3"/><circle cx="38" cy="68" r="6" fill="#ffffff" stroke="#8b5cf6" stroke-width="2.5"/><circle cx="28" cy="78" r="4" fill="#ffffff" stroke="#8b5cf6" stroke-width="2"/><polygon points="62,31 65,39 74,39 67,44 69,52 62,47 55,52 57,44 50,39 59,39" fill="#facc15"/>';
      case 'kind':
        return '<path d="M60,76 C34,58 26,38 40,28 C50,21 58,28 60,34 C62,28 70,21 80,28 C94,38 86,58 60,76 Z" fill="#ff5ca8" stroke="#ffffff" stroke-width="3"/><circle cx="48" cy="38" r="4" fill="#ffffff" opacity="0.6"/>';
      case 'brave':
        return '<polygon points="60,18 90,30 84,64 60,82 36,64 30,30" fill="#f97316" stroke="#ffffff" stroke-width="3"/><polygon points="60,31 64,43 76,43 66,50 70,62 60,55 50,62 54,50 44,43 56,43" fill="#fef08a"/>';
      case 'funny':
        return '<circle cx="60" cy="50" r="28" fill="#fde047" stroke="#eab308" stroke-width="3"/><path d="M46,43 Q51,37 56,43" fill="none" stroke="#231942" stroke-width="3" stroke-linecap="round"/><path d="M64,43 Q69,37 74,43" fill="none" stroke="#231942" stroke-width="3" stroke-linecap="round"/><path d="M45,54 Q60,72 75,54 Z" fill="#ff5ca8" stroke="#231942" stroke-width="2.5"/>';
      case 'artist':
        return '<ellipse cx="58" cy="54" rx="30" ry="23" fill="#fde68a" stroke="#d97706" stroke-width="2.5"/><circle cx="44" cy="46" r="5" fill="#ff5ca8"/><circle cx="58" cy="40" r="5" fill="#38bdf8"/><circle cx="72" cy="46" r="5" fill="#10b981"/><circle cx="72" cy="60" r="5" fill="#8b5cf6"/><circle cx="44" cy="60" r="6" fill="#ffffff"/>';
      case 'music':
        return '<rect x="46" y="26" width="6" height="36" fill="#06b6d4"/><rect x="74" y="20" width="6" height="36" fill="#7c5cff"/><polygon points="46,26 80,20 80,29 46,35" fill="#ff5ca8"/><ellipse cx="42" cy="64" rx="10" ry="7" fill="#06b6d4"/><ellipse cx="70" cy="58" rx="10" ry="7" fill="#7c5cff"/>';
      case 'kitten':
        return petFaceMarkup('kitty', 60, 54, 1.15);
      case 'puppy':
        return petFaceMarkup('puppy', 60, 54, 1.15);
      case 'rabbit':
        return petFaceMarkup('bunny', 60, 58, 1.05);
      case 'pizza':
        return '<polygon points="60,18 92,76 28,76" fill="#fde047" stroke="#f59e0b" stroke-width="3" stroke-linejoin="round"/><path d="M26,76 Q60,86 94,76" fill="none" stroke="#d97706" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="48" r="5.5" fill="#ef4444"/><circle cx="68" cy="60" r="5.5" fill="#ef4444"/><circle cx="48" cy="64" r="5" fill="#ef4444"/>';
      case 'apple':
        return '<path d="M60,32 C42,26 30,44 36,64 C40,76 52,80 60,74 C68,80 80,76 84,64 C90,44 78,26 60,32 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="2.5"/><path d="M60,32 L63,20" stroke="#78350f" stroke-width="4" stroke-linecap="round"/><ellipse cx="70" cy="24" rx="8" ry="4.5" transform="rotate(-20 70 24)" fill="#22c55e"/>';
      case 'banana':
        return '<path d="M32,68 C46,78 78,66 86,32 C88,26 82,24 78,29 C68,52 46,60 34,58 C28,58 26,64 32,68 Z" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>';
      case 'dance':
        return '<circle cx="60" cy="26" r="10" fill="#ff5ca8"/><path d="M60,36 L50,62 L70,62 Z" fill="#7c5cff"/><line x1="60" y1="42" x2="36" y2="30" stroke="#ff5ca8" stroke-width="5" stroke-linecap="round"/><line x1="60" y1="42" x2="84" y2="50" stroke="#ff5ca8" stroke-width="5" stroke-linecap="round"/><line x1="54" y1="62" x2="44" y2="80" stroke="#7c5cff" stroke-width="5" stroke-linecap="round"/><line x1="66" y1="62" x2="78" y2="78" stroke="#7c5cff" stroke-width="5" stroke-linecap="round"/>';
      case 'draw':
        return '<g transform="rotate(-30 60 50)"><rect x="34" y="42" width="46" height="16" rx="3" fill="#facc15" stroke="#d97706" stroke-width="2"/><polygon points="80,42 94,50 80,58" fill="#fed7aa"/><polygon points="89,47 94,50 89,53" fill="#231942"/><rect x="26" y="42" width="10" height="16" rx="3" fill="#ff5ca8"/></g>';
      case 'smile':
        return '<circle cx="60" cy="50" r="28" fill="#fde047" stroke="#f59e0b" stroke-width="3"/><circle cx="50" cy="44" r="3.8" fill="#231942"/><circle cx="70" cy="44" r="3.8" fill="#231942"/><ellipse cx="43" cy="52" rx="4.5" ry="2.5" fill="#ff8fab"/><ellipse cx="77" cy="52" rx="4.5" ry="2.5" fill="#ff8fab"/><path d="M46,56 Q60,68 74,56" fill="none" stroke="#231942" stroke-width="3.2" stroke-linecap="round"/>';
      case 'jump':
        return '<circle cx="60" cy="28" r="9" fill="#10b981"/><line x1="60" y1="38" x2="60" y2="58" stroke="#10b981" stroke-width="6" stroke-linecap="round"/><line x1="60" y1="42" x2="40" y2="30" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><line x1="60" y1="42" x2="80" y2="30" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><line x1="60" y1="58" x2="44" y2="70" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><line x1="60" y1="58" x2="76" y2="70" stroke="#10b981" stroke-width="5" stroke-linecap="round"/><path d="M38,80 Q60,72 82,80" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="4 4"/>';
      case 'read':
        return '<path d="M24,34 Q42,26 60,36 L60,76 Q42,66 24,74 Z" fill="#ffffff" stroke="#3b82f6" stroke-width="3"/><path d="M96,34 Q78,26 60,36 L60,76 Q78,66 96,74 Z" fill="#eff6ff" stroke="#3b82f6" stroke-width="3"/><line x1="32" y1="46" x2="52" y2="48" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/><line x1="68" y1="48" x2="88" y2="46" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>';
      case 'swim':
        return '<rect x="14" y="54" width="92" height="28" rx="10" fill="#38bdf8"/><circle cx="48" cy="44" r="10" fill="#ffe1cc" stroke="#06b6d4" stroke-width="2"/><path d="M22,64 Q36,56 50,64 T78,64 T102,64" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/><path d="M22,74 Q36,66 50,74 T78,74 T102,74" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>';
      default:
        return '<polygon points="60,22 68,42 90,42 72,56 79,76 60,64 41,76 48,56 30,42 52,42" fill="' + color + '"/>';
    }
  }

  function renderWordArtSvg(word) {
    const w = word || {};
    const color = safeHex(w.accentColor, '#7c5cff');
    const kind = typeof w.artKind === 'string' ? w.artKind : 'star';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96" aria-hidden="true">' +
        '<rect x="2" y="2" width="116" height="92" rx="18" fill="' + color + '" fill-opacity="0.13" stroke="' + color + '" stroke-opacity="0.35" stroke-width="2"/>' +
        '<circle cx="20" cy="18" r="4" fill="' + color + '" opacity="0.35"/>' +
        '<circle cx="102" cy="16" r="3" fill="#facc15" opacity="0.8"/>' +
        wordArtMotif(kind, color) +
      '</svg>'
    );
  }

  function renderStorySceneSvg(sceneKind) {
    if (sceneKind === 'crazyrun') {
      const gid = nextGradId('crSky');
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 130" aria-hidden="true">' +
          '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient></defs>' +
          '<rect width="420" height="130" rx="20" fill="url(#' + gid + ')"/>' +
          '<path d="M0,115 Q120,68 240,95 T420,76 L420,130 L0,130 Z" fill="#ff5ca8"/>' +
          '<path d="M0,122 Q120,78 240,104 T420,86 L420,130 L0,130 Z" fill="#facc15"/>' +
          '<rect x="118" y="64" width="32" height="20" rx="5" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>' +
          '<rect x="172" y="50" width="32" height="20" rx="5" fill="#7c5cff" stroke="#ffffff" stroke-width="2.5"/>' +
          '<rect x="228" y="66" width="32" height="20" rx="5" fill="#10b981" stroke="#ffffff" stroke-width="2.5"/>' +
          '<circle cx="348" cy="40" r="18" fill="#facc15" stroke="#d97706" stroke-width="3"/>' +
          '<circle cx="64" cy="34" r="14" fill="#ffffff" opacity="0.85"/><circle cx="82" cy="36" r="11" fill="#ffffff" opacity="0.85"/>' +
        '</svg>'
      );
    }
    if (sceneKind === 'petpod') {
      const gid = nextGradId('ppSky');
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 130" aria-hidden="true">' +
          '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#ddd6fe"/></linearGradient></defs>' +
          '<rect width="420" height="130" rx="20" fill="url(#' + gid + ')"/>' +
          '<ellipse cx="210" cy="108" rx="90" ry="14" fill="#a78bfa" opacity="0.35"/>' +
          '<ellipse cx="210" cy="68" rx="36" ry="44" fill="#c084fc" stroke="#ffffff" stroke-width="4"/>' +
          '<path d="M188,62 L202,72 L214,58 L228,70" fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<polygon points="120,34 124,44 134,44 126,50 129,60 120,54 111,60 114,50 106,44 116,44" fill="#facc15"/>' +
          '<polygon points="304,36 308,46 318,46 310,52 313,62 304,56 295,62 298,52 290,46 300,46" fill="#ff5ca8"/>' +
        '</svg>'
      );
    }
    if (sceneKind === 'dreamhouse') {
      const gid = nextGradId('dhSky');
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 130" aria-hidden="true">' +
          '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#fed7aa"/></linearGradient></defs>' +
          '<rect width="420" height="130" rx="20" fill="url(#' + gid + ')"/>' +
          '<rect x="0" y="98" width="420" height="32" rx="10" fill="#86efac"/>' +
          '<polygon points="135,58 210,16 285,58" fill="#ff5ca8" stroke="#ffffff" stroke-width="3"/>' +
          '<rect x="150" y="56" width="120" height="56" rx="8" fill="#ffffff" stroke="#ff5ca8" stroke-width="3"/>' +
          '<rect x="196" y="76" width="28" height="36" rx="6" fill="#7c5cff"/>' +
          '<circle cx="88" cy="48" r="14" fill="#38bdf8"/><line x1="88" y1="62" x2="88" y2="98" stroke="#64748b" stroke-width="2"/>' +
          '<circle cx="332" cy="44" r="14" fill="#a855f7"/><line x1="332" y1="58" x2="332" y2="98" stroke="#64748b" stroke-width="2"/>' +
        '</svg>'
      );
    }
    // Default: aboutme
    const gid = nextGradId('amSky');
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 130" aria-hidden="true">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#99f6e4"/><stop offset="100%" stop-color="#fbcfe8"/></linearGradient></defs>' +
        '<rect width="420" height="130" rx="20" fill="url(#' + gid + ')"/>' +
        '<circle cx="74" cy="66" r="32" fill="#ffffff" opacity="0.75"/>' +
        '<polygon points="74,44 80,58 95,58 83,67 88,82 74,73 60,82 65,67 53,58 68,58" fill="#facc15"/>' +
        '<circle cx="210" cy="64" r="42" fill="#ffffff" opacity="0.88" stroke="#ff5ca8" stroke-width="3"/>' +
        '<path d="M210,82 C192,70 186,54 196,46 C203,41 208,46 210,50 C212,46 217,41 224,46 C234,54 228,70 210,82 Z" fill="#ff5ca8"/>' +
        '<circle cx="344" cy="66" r="32" fill="#ffffff" opacity="0.75"/>' +
        '<polygon points="344,44 350,58 365,58 353,67 358,82 344,73 330,82 335,67 323,58 338,58" fill="#7c5cff"/>' +
      '</svg>'
    );
  }

  function renderPetEggSvg(petId, crackStage) {
    const id = Object.prototype.hasOwnProperty.call(PET_PALETTES, petId) ? petId : 'kitty';
    const p = PET_PALETTES[id];
    const stage = Math.max(0, Math.min(3, Number(crackStage) || 0));

    if (stage === 3) {
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">' +
          '<circle cx="60" cy="60" r="54" fill="' + p.egg + '" fill-opacity="0.22" stroke="' + p.accent + '" stroke-width="3"/>' +
          '<circle cx="22" cy="26" r="4" fill="#facc15"/>' +
          '<circle cx="98" cy="28" r="5" fill="#ff5ca8"/>' +
          petFaceMarkup(id, 60, 64, 1.35) +
        '</svg>'
      );
    }

    const crackLines =
      stage === 1
        ? '<path d="M44,58 L56,66 L66,56" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
        : stage === 2
        ? '<path d="M32,56 L48,68 L60,52 L74,68 L88,56" fill="none" stroke="#fef08a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="60" cy="36" r="5" fill="#fef08a"/>'
        : '';

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">' +
        '<ellipse cx="60" cy="102" rx="30" ry="8" fill="#94a3b8" opacity="0.25"/>' +
        '<path d="M60,14 C36,14 24,48 26,74 C28,94 42,102 60,102 C78,102 92,94 94,74 C96,48 84,14 60,14 Z" fill="' + p.egg + '" stroke="' + p.accent + '" stroke-width="3.5"/>' +
        '<circle cx="44" cy="44" r="7" fill="#ffffff" opacity="0.5"/>' +
        '<circle cx="76" cy="76" r="8" fill="#ffffff" opacity="0.4"/>' +
        '<circle cx="72" cy="40" r="4.5" fill="' + p.accent + '" opacity="0.45"/>' +
        crackLines +
      '</svg>'
    );
  }

  function renderPkxdCharacterSvg(charId, size) {
    const s = safeSize(size, 76);
    const gid = nextGradId('pkChar');

    if (charId === 'botxd') {
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' +
          '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#67e8f9"/></linearGradient></defs>' +
          '<circle cx="60" cy="60" r="56" fill="url(#' + gid + ')" stroke="#ffffff" stroke-width="3"/>' +
          '<line x1="60" y1="16" x2="60" y2="30" stroke="#7c5cff" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="60" cy="14" r="6" fill="#facc15" stroke="#ffffff" stroke-width="2"/>' +
          '<rect x="26" y="28" width="68" height="46" rx="18" fill="#7c5cff" stroke="#ffffff" stroke-width="3"/>' +
          '<rect x="34" y="38" width="52" height="26" rx="11" fill="#1e1b4b"/>' +
          '<circle cx="48" cy="51" r="6" fill="#38bdf8"/><circle cx="72" cy="51" r="6" fill="#38bdf8"/>' +
          '<circle cx="46" cy="49" r="2.2" fill="#ffffff"/><circle cx="70" cy="49" r="2.2" fill="#ffffff"/>' +
          '<path d="M53,58 Q60,63 67,58" fill="none" stroke="#ff5ca8" stroke-width="2.6" stroke-linecap="round"/>' +
          '<rect x="38" y="76" width="44" height="28" rx="12" fill="#18b8a8" stroke="#ffffff" stroke-width="3"/>' +
          '<polygon points="60,82 62,88 68,88 63,92 65,98 60,94 55,98 57,92 52,88 58,88" fill="#facc15"/>' +
          '<circle cx="22" cy="82" r="8" fill="#ff5ca8" stroke="#ffffff" stroke-width="2.5"/>' +
          '<circle cx="98" cy="70" r="8" fill="#ff5ca8" stroke="#ffffff" stroke-width="2.5"/>' +
        '</svg>'
      );
    }

    if (charId === 'nova') {
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' +
          '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#fef08a"/></linearGradient></defs>' +
          '<circle cx="60" cy="60" r="56" fill="url(#' + gid + ')" stroke="#ffffff" stroke-width="3"/>' +
          '<circle cx="34" cy="36" r="13" fill="#ff5ca8"/><circle cx="86" cy="36" r="13" fill="#7c5cff"/>' +
          '<path d="M32,108 C32,82 44,74 60,74 C76,74 88,82 88,108 Z" fill="#7c5cff" stroke="#ffffff" stroke-width="3"/>' +
          '<circle cx="60" cy="54" r="24" fill="#ffe1cc"/>' +
          '<path d="M36,50 C40,30 80,30 84,50 C74,40 66,40 60,46 C54,40 46,40 36,50 Z" fill="#ff5ca8"/>' +
          '<rect x="40" y="48" width="17" height="12" rx="5" fill="#1e1b4b" stroke="#facc15" stroke-width="2.2"/>' +
          '<rect x="63" y="48" width="17" height="12" rx="5" fill="#1e1b4b" stroke="#facc15" stroke-width="2.2"/>' +
          '<line x1="57" y1="54" x2="63" y2="54" stroke="#facc15" stroke-width="2.2"/>' +
          '<path d="M52,66 Q60,73 68,66" fill="none" stroke="#231942" stroke-width="2.6" stroke-linecap="round"/>' +
          '<polygon points="60,82 63,89 70,89 64,93 66,100 60,96 54,100 56,93 50,89 57,89" fill="#facc15"/>' +
        '</svg>'
      );
    }

    if (charId === 'builder') {
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' +
          '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient></defs>' +
          '<circle cx="60" cy="60" r="56" fill="url(#' + gid + ')" stroke="#ffffff" stroke-width="3"/>' +
          '<path d="M32,108 C32,82 44,76 60,76 C76,76 88,82 88,108 Z" fill="#f59e0b" stroke="#ffffff" stroke-width="3"/>' +
          '<circle cx="60" cy="56" r="23" fill="#ffe1cc"/>' +
          '<path d="M35,48 C38,26 82,26 85,48 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>' +
          '<rect x="33" y="44" width="54" height="8" rx="4" fill="#ff5ca8"/>' +
          '<circle cx="51" cy="57" r="3.6" fill="#231942"/><circle cx="69" cy="57" r="3.6" fill="#231942"/>' +
          '<circle cx="50" cy="56" r="1.3" fill="#ffffff"/><circle cx="68" cy="56" r="1.3" fill="#ffffff"/>' +
          '<ellipse cx="44" cy="63" rx="4" ry="2.2" fill="#ff8fab" opacity="0.7"/>' +
          '<ellipse cx="76" cy="63" rx="4" ry="2.2" fill="#ff8fab" opacity="0.7"/>' +
          '<path d="M53,66 Q60,72 67,66" fill="none" stroke="#231942" stroke-width="2.5" stroke-linecap="round"/>' +
          '<circle cx="94" cy="84" r="9" fill="#ff5ca8" stroke="#ffffff" stroke-width="2"/>' +
        '</svg>'
      );
    }

    // Default: starpet (magical winged unicorn-kitty!)
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#fbcfe8"/></linearGradient></defs>' +
        '<circle cx="60" cy="60" r="56" fill="url(#' + gid + ')" stroke="#ffffff" stroke-width="3"/>' +
        '<path d="M38,66 C14,48 12,74 34,82 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>' +
        '<path d="M82,66 C106,48 108,74 86,82 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>' +
        petFaceMarkup('unicorn', 60, 66, 1.25) +
      '</svg>'
    );
  }

  function flowerCluster(cx, cy, petalColor, centerColor, scale) {
    return (
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + scale + ')">' +
        '<circle cx="0" cy="-10" r="7" fill="' + petalColor + '"/>' +
        '<circle cx="10" cy="-3" r="7" fill="' + petalColor + '"/>' +
        '<circle cx="6" cy="8" r="7" fill="' + petalColor + '"/>' +
        '<circle cx="-6" cy="8" r="7" fill="' + petalColor + '"/>' +
        '<circle cx="-10" cy="-3" r="7" fill="' + petalColor + '"/>' +
        '<circle cx="0" cy="0" r="6" fill="' + centerColor + '"/>' +
      '</g>'
    );
  }

  function renderFlowerBackdropSvg() {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        // Soft fluffy clouds
        '<g fill="#ffffff" opacity="0.72">' +
          '<circle cx="110" cy="48" r="24"/><circle cx="136" cy="44" r="30"/><circle cx="164" cy="52" r="22"/>' +
          '<circle cx="960" cy="46" r="24"/><circle cx="990" cy="40" r="32"/><circle cx="1020" cy="50" r="22"/>' +
        '</g>' +
        // Blooming pastel flowers
        flowerCluster(62, 128, '#ff8fab', '#facc15', 1.15) +
        flowerCluster(185, 146, '#c084fc', '#fef08a', 0.9) +
        flowerCluster(340, 42, '#fde047', '#ff5ca8', 0.78) +
        flowerCluster(540, 148, '#6ee7b7', '#f59e0b', 0.85) +
        flowerCluster(760, 38, '#f9a8d4', '#facc15', 0.8) +
        flowerCluster(910, 144, '#93c5fd', '#ff5ca8', 0.95) +
        flowerCluster(1126, 122, '#ff7ac6', '#fde047', 1.2) +
        // Cute little butterfly
        '<g transform="translate(650,52) rotate(-10)">' +
          '<ellipse cx="-10" cy="-4" rx="10" ry="7" fill="#ff5ca8" opacity="0.85"/>' +
          '<ellipse cx="10" cy="-4" rx="10" ry="7" fill="#ff5ca8" opacity="0.85"/>' +
          '<ellipse cx="-8" cy="6" rx="7" ry="5" fill="#7c5cff" opacity="0.85"/>' +
          '<ellipse cx="8" cy="6" rx="7" ry="5" fill="#7c5cff" opacity="0.85"/>' +
          '<rect x="-2" y="-8" width="4" height="18" rx="2" fill="#231942"/>' +
        '</g>' +
        // Twinkling stars
        '<polygon points="270,94 273,101 281,101 275,105 277,112 270,108 263,112 265,105 259,101 267,101" fill="#facc15" opacity="0.85"/>' +
        '<polygon points="845,88 848,95 856,95 850,99 852,106 845,102 838,106 840,99 834,95 842,95" fill="#38bdf8" opacity="0.8"/>' +
        '<polygon points="1068,54 1071,61 1079,61 1073,65 1075,72 1068,68 1061,72 1063,65 1057,61 1065,61" fill="#facc15" opacity="0.9"/>' +
      '</svg>'
    );
  }

  const exported = {
    renderAvatarSvg,
    renderWordArtSvg,
    renderStorySceneSvg,
    renderPetEggSvg,
    renderPkxdCharacterSvg,
    renderFlowerBackdropSvg
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.StarWorld = root.StarWorld || {};
    root.StarWorld.Visuals = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
