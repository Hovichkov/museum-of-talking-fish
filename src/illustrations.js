// Атмосферные иллюстрации комнат. Всё нарисовано средствами SVG: узнаваемые
// предметы, разные композиции и палитра, без внешних изображений.

const VIGNETTE = (id) => `
  <radialGradient id="${id}" cx="50%" cy="42%" r="78%">
    <stop offset="0%" stop-color="#020a10" stop-opacity="0"/>
    <stop offset="68%" stop-color="#020a10" stop-opacity=".18"/>
    <stop offset="100%" stop-color="#01070c" stop-opacity=".72"/>
  </radialGradient>`;

export function robotAvatar(size = 46) {
  return `<svg class="robot-avatar" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="rb-body" cx="35%" cy="28%" r="80%">
        <stop offset="0%" stop-color="#b8c7bd"/>
        <stop offset="55%" stop-color="#667d7d"/>
        <stop offset="100%" stop-color="#1c3038"/>
      </radialGradient>
      <radialGradient id="rb-eye" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stop-color="#ffe8b8"/>
        <stop offset="55%" stop-color="#e0a64e"/>
        <stop offset="100%" stop-color="#7a4a17"/>
      </radialGradient>
    </defs>
    <path d="M32 5v7" stroke="#c49a5c" stroke-width="2" stroke-linecap="round"/>
    <circle cx="32" cy="4.5" r="2.4" fill="#e0b574"/>
    <circle cx="32" cy="34" r="26" fill="url(#rb-body)" stroke="#b88d54" stroke-width="1.6"/>
    <circle cx="32" cy="34" r="15.5" fill="#06141c" stroke="#c9a15f" stroke-width="2"/>
    <circle cx="32" cy="34" r="10" fill="url(#rb-eye)"/>
    <circle cx="32" cy="34" r="4.6" fill="#06141c"/>
    <circle cx="34.4" cy="31.4" r="1.8" fill="#fff1d2"/>
    <path d="M12 38c5 11 14 17 26 17" fill="none" stroke="#d9c7a4" stroke-opacity=".32" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;
}

export function coverArt() {
  return `<svg class="cover-svg" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#04101a"/>
        <stop offset="42%" stop-color="#0a2533"/>
        <stop offset="72%" stop-color="#123e48"/>
        <stop offset="100%" stop-color="#071a22"/>
      </linearGradient>
      <linearGradient id="cv-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0d3540"/>
        <stop offset="55%" stop-color="#08222d"/>
        <stop offset="100%" stop-color="#031018"/>
      </linearGradient>
      <radialGradient id="cv-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#7dd0bf" stop-opacity=".55"/>
        <stop offset="58%" stop-color="#2a807c" stop-opacity=".2"/>
        <stop offset="100%" stop-color="#0b2932" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="cv-tank" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2c9188"/>
        <stop offset="38%" stop-color="#156169"/>
        <stop offset="100%" stop-color="#082b36"/>
      </linearGradient>
      <linearGradient id="cv-warm" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffd995" stop-opacity=".5"/>
        <stop offset="100%" stop-color="#ffd995" stop-opacity="0"/>
      </linearGradient>
      ${VIGNETTE('cv-vignette')}
    </defs>

    <rect width="400" height="700" fill="url(#cv-sky)"/>
    <!-- далёкий берег и луна за облаками -->
    <circle cx="318" cy="108" r="32" fill="#d8e4d8" opacity=".16"/>
    <ellipse cx="314" cy="108" rx="50" ry="14" fill="#0a2432" opacity=".88"/>
    <path d="M0 372 C70 356 120 362 176 352 C232 342 300 348 400 330 L400 700 L0 700 Z" fill="url(#cv-sea)"/>
    <g fill="none" stroke="#8fc5be" stroke-opacity=".16" stroke-width="1.2">
      <path d="M0 405 C60 395 105 414 165 404 C235 392 300 412 400 396"/>
      <path d="M0 447 C72 433 128 457 196 444 C260 432 326 452 400 438"/>
      <path d="M0 499 C60 486 132 507 208 493 C280 480 338 500 400 486"/>
      <path d="M0 558 C84 545 150 566 224 552 C292 539 348 556 400 548"/>
    </g>

    <!-- дождь -->
    <g stroke="#a6d4ce" stroke-opacity=".22" stroke-width="1" stroke-linecap="round">
      <path d="M42 80l-8 26M74 42l-9 28M112 108l-7 22M158 64l-8 26M205 96l-8 24M246 44l-7 24M284 74l-7 22M346 56l-8 26M368 126l-8 24M22 194l-8 24M90 176l-7 22M144 214l-7 22M230 178l-8 24M310 212l-8 22M384 190l-7 22"/>
    </g>

    <!-- дом на скале -->
    <path d="M166 398 L190 318 L226 300 L310 304 L336 330 L356 398 Z" fill="#06141d"/>
    <path d="M190 318 L320 322 L336 342 L178 338 Z" fill="#0b222d"/>
    <rect x="216" y="268" width="22" height="46" fill="#081923"/>
    <path d="M212 270 L227 250 L242 270 Z" fill="#0d2732"/>
    <rect x="326" y="274" width="16" height="40" fill="#081923"/>
    <rect x="198" y="336" width="134" height="62" fill="#071923"/>

    <!-- освещённая музейная витрина с силуэтом рыбы -->
    <ellipse cx="266" cy="362" rx="92" ry="62" fill="url(#cv-glow)"/>
    <rect x="216" y="320" width="100" height="70" rx="5" fill="#041118" stroke="#b78a4e" stroke-width="3"/>
    <rect x="221" y="325" width="90" height="60" rx="2" fill="url(#cv-tank)"/>
    <path d="M243 355 C255 338 282 338 295 355 C282 372 255 372 243 355 Z" fill="#06232b" opacity=".9"/>
    <path d="M295 355 L311 344 L307 355 L311 366 Z" fill="#06232b" opacity=".9"/>
    <circle cx="252" cy="350" r="2.4" fill="#d9b170"/>
    <path d="M221 338 C242 331 262 342 282 336 C296 332 306 337 311 335" fill="none" stroke="#9edbd1" stroke-opacity=".34" stroke-width="1.4"/>
    <rect x="210" y="390" width="112" height="6" fill="#0b2029" stroke="#8e6c3e" stroke-width="1"/>

    <!-- тёплые окна -->
    <g fill="#e7b56b">
      <rect x="188" y="350" width="13" height="20" rx="1" opacity=".86"/>
      <rect x="330" y="350" width="13" height="20" rx="1" opacity=".7"/>
      <rect x="221" y="284" width="12" height="16" rx="1" opacity=".46"/>
    </g>
    <path d="M195 370 L182 398 L222 398 Z" fill="url(#cv-warm)" opacity=".5"/>
    <path d="M337 370 L322 398 L362 398 Z" fill="url(#cv-warm)" opacity=".42"/>

    <!-- отражения на воде -->
    <g fill="#d5a35c" opacity=".18">
      <rect x="186" y="412" width="18" height="3" rx="1.5"/>
      <rect x="192" y="422" width="26" height="3" rx="1.5"/>
      <rect x="180" y="434" width="36" height="3" rx="1.5"/>
      <rect x="196" y="450" width="22" height="3" rx="1.5"/>
      <rect x="184" y="470" width="40" height="3" rx="1.5"/>
      <rect x="200" y="494" width="22" height="3" rx="1.5"/>
    </g>
    <g fill="#69c5bb" opacity=".14">
      <rect x="238" y="416" width="44" height="3" rx="1.5"/>
      <rect x="228" y="430" width="66" height="3" rx="1.5"/>
      <rect x="242" y="448" width="48" height="3" rx="1.5"/>
      <rect x="230" y="468" width="72" height="3" rx="1.5"/>
      <rect x="248" y="492" width="50" height="3" rx="1.5"/>
    </g>

    <!-- скала на переднем плане -->
    <path d="M0 545 C48 520 92 540 128 572 C170 608 214 606 260 640 L310 700 L0 700 Z" fill="#031018"/>
    <path d="M400 610 C362 590 326 600 300 628 L282 700 L400 700 Z" fill="#031018"/>
    <rect width="400" height="700" fill="url(#cv-vignette)"/>
  </svg>`;
}

function hallArt() {
  return `<svg class="room-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Холл музея: большой аквариум с ядовитыми рыбами, стойка со справкой, газетная вырезка и служебный терминал.">
    <defs>
      <linearGradient id="hl-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#06141f"/>
        <stop offset="55%" stop-color="#0a2633"/>
        <stop offset="100%" stop-color="#0d3039"/>
      </linearGradient>
      <linearGradient id="hl-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2b8f88"/>
        <stop offset="28%" stop-color="#14606a"/>
        <stop offset="100%" stop-color="#062a35"/>
      </linearGradient>
      <linearGradient id="hl-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a2530"/>
        <stop offset="100%" stop-color="#031018"/>
      </linearGradient>
      <linearGradient id="hl-lamp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffd898" stop-opacity=".5"/>
        <stop offset="100%" stop-color="#ffd898" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="hl-tank-glow" cx="50%" cy="38%" r="60%">
        <stop offset="0%" stop-color="#9be1d4" stop-opacity=".28"/>
        <stop offset="100%" stop-color="#0d3d45" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="hl-tank-clip">
        <path d="M54 304 V170 C54 108 96 83 158 79 C220 83 262 108 262 170 V304 Z"/>
      </clipPath>
      ${VIGNETTE('hl-vig')}
    </defs>

    <rect width="400" height="500" fill="url(#hl-wall)"/>

    <!-- музейные панели и арки -->
    <g fill="none" stroke="#c69a5d" stroke-opacity=".12">
      <path d="M0 58 H400 M0 62 H400"/>
      <path d="M18 62 V352 M382 62 V352"/>
      <path d="M292 78 V330 M300 78 V330"/>
    </g>
    <g fill="#071a24" opacity=".7">
      <rect x="0" y="330" width="400" height="10"/>
    </g>

    <!-- подвесные светильники -->
    <g>
      <path d="M68 0 V58 M336 0 V64" stroke="#8e6a3d" stroke-width="2"/>
      <path d="M44 72 Q68 48 92 72 Z" fill="#8d6738" stroke="#c79a58" stroke-width="1.5"/>
      <path d="M312 78 Q336 54 360 78 Z" fill="#8d6738" stroke="#c79a58" stroke-width="1.5"/>
      <ellipse cx="68" cy="72" rx="17" ry="5" fill="#ffe1a9" opacity=".8"/>
      <ellipse cx="336" cy="78" rx="17" ry="5" fill="#ffe1a9" opacity=".8"/>
      <path d="M50 74 L-8 240 L154 240 L86 74 Z" fill="url(#hl-lamp)" opacity=".55"/>
      <path d="M318 80 L244 250 L400 250 L354 80 Z" fill="url(#hl-lamp)" opacity=".45"/>
    </g>

    <!-- большой аквариум в арочной нише -->
    <g>
      <path d="M34 326 V166 C34 92 86 62 158 58 C230 62 282 92 282 166 V326 Z" fill="#05121a" stroke="#9d7641" stroke-width="6"/>
      <path d="M46 316 V168 C46 102 92 74 158 70 C224 74 270 102 270 168 V316 Z" fill="#0a1d26" stroke="#d1a566" stroke-width="1.5" opacity=".8"/>
      <path d="M54 304 V170 C54 108 96 83 158 79 C220 83 262 108 262 170 V304 Z" fill="url(#hl-water)"/>
      <g clip-path="url(#hl-tank-clip)">
        <ellipse cx="150" cy="165" rx="135" ry="120" fill="url(#hl-tank-glow)"/>
        <!-- поверхность воды -->
        <path d="M48 132 C76 122 96 138 124 130 C152 122 176 140 204 131 C230 123 250 136 270 128 L270 146 C246 152 228 143 204 150 C178 158 152 143 126 150 C100 158 76 146 48 152 Z" fill="#a6ded4" opacity=".26"/>
        <path d="M52 136 C80 126 100 141 128 133 C156 125 180 143 208 134 C232 127 250 139 266 132" fill="none" stroke="#d4f0e9" stroke-opacity=".44" stroke-width="1.4"/>
        <!-- лучи -->
        <g fill="#c4ece2" opacity=".08">
          <path d="M86 84 L112 84 L156 310 L112 310 Z"/>
          <path d="M150 82 L172 82 L198 310 L168 310 Z"/>
          <path d="M208 90 L226 92 L248 310 L220 310 Z"/>
        </g>
        <!-- камни и водоросли -->
        <path d="M60 306 C78 280 104 286 120 270 C142 282 166 278 182 292 C204 280 224 292 238 284 C248 294 258 300 268 304 L268 316 L56 316 Z" fill="#07212a"/>
        <g fill="none" stroke="#0d3d3e" stroke-width="5" stroke-linecap="round">
          <path d="M84 294 C76 266 92 250 86 226 C82 212 90 202 88 190"/>
          <path d="M96 294 C104 270 92 254 104 234 C110 224 104 214 110 204"/>
          <path d="M228 292 C220 272 236 260 230 240 C226 228 234 218 230 206"/>
        </g>
        <!-- рыба-шар -->
        <g transform="translate(207 192)">
          <g stroke="#05171e" stroke-width="3" stroke-linecap="round">
            <path d="M0 -25 V-35 M17 -18 L25 -26 M25 0 H35 M17 18 L25 26 M0 25 V35 M-17 18 L-25 26 M-25 0 H-35 M-17 -18 L-25 -26"/>
          </g>
          <circle r="23" fill="#09262e"/>
          <path d="M-20 8 C-4 24 15 23 23 5 C12 13 -6 14 -20 8 Z" fill="#10424a" opacity=".7"/>
          <circle cx="9" cy="-5" r="3.2" fill="#d8b271"/>
          <circle cx="10" cy="-5" r="1.2" fill="#05141a"/>
          <path d="M15 7 Q20 9 23 5" fill="none" stroke="#9dcfc5" stroke-opacity=".5" stroke-width="1.3"/>
        </g>
        <!-- крылатка -->
        <g transform="translate(102 184) rotate(-4)" fill="#071d24">
          <path d="M0 0 C18 -19 46 -16 60 2 C42 14 16 13 0 0 Z"/>
          <path d="M-4 0 L-26 -19 M1 -4 L-13 -29 M10 -8 L8 -33 M21 -9 L25 -32 M32 -6 L41 -24 M42 -1 L55 -12" fill="none" stroke="#071d24" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M58 2 L79 -10 L74 3 L80 14 Z"/>
          <circle cx="12" cy="-4" r="2" fill="#d3a562"/>
        </g>
        <!-- осьминог в расщелине -->
        <g transform="translate(136 268)" fill="none" stroke="#071b22" stroke-width="5.5" stroke-linecap="round">
          <path d="M-22 22 C-34 12 -36 2 -28 -6 C-22 -12 -14 -8 -18 0"/>
          <path d="M-14 26 C-24 18 -24 6 -16 -2"/>
          <path d="M-2 26 C-4 12 2 2 10 -4 C16 -8 22 -4 18 4"/>
          <path d="M10 26 C14 14 22 10 30 2"/>
          <path d="M18 24 C28 20 36 14 34 6"/>
        </g>
        <ellipse cx="136" cy="267" rx="17" ry="14" fill="#081f26"/>
        <circle cx="132" cy="263" r="1.8" fill="#c9a25e"/>
        <circle cx="141" cy="264" r="1.8" fill="#c9a25e"/>
        <!-- пузырьки -->
        <g fill="none" stroke="#b6e6dd" stroke-opacity=".44" stroke-width="1.2" class="bubbles">
          <circle cx="178" cy="242" r="3"/><circle cx="184" cy="224" r="2"/><circle cx="175" cy="208" r="3.6"/>
          <circle cx="190" cy="190" r="2.2"/><circle cx="181" cy="168" r="3"/><circle cx="176" cy="146" r="1.8"/>
          <circle cx="70" cy="252" r="2.6"/><circle cx="76" cy="234" r="1.8"/><circle cx="69" cy="216" r="3"/>
        </g>
        <!-- блики стекла -->
        <path d="M72 166 C78 124 100 102 126 94 L132 94 C102 112 86 136 82 176 Z" fill="#d9f5ef" opacity=".14"/>
        <path d="M226 104 C242 118 250 140 252 168 L260 170 C256 136 246 116 232 102 Z" fill="#d9f5ef" opacity=".09"/>
      </g>
      <rect x="30" y="318" width="256" height="10" rx="2" fill="#0b222b" stroke="#8e6a3d" stroke-width="1.5"/>
      <rect x="78" y="328" width="160" height="14" fill="#071820" stroke="#7a5d36" stroke-width="1"/>
      <path d="M54 210 V300" stroke="#cfece5" stroke-opacity=".18" stroke-width="2"/>
    </g>

    <!-- пол -->
    <path d="M0 352 L400 330 L400 500 L0 500 Z" fill="url(#hl-floor)"/>
    <g stroke="#b58b53" stroke-opacity=".13" fill="none">
      <path d="M0 372 L400 346 M0 408 L400 372 M0 454 L400 406"/>
      <path d="M70 362 L18 500 M152 354 L112 500 M232 346 L218 500 M312 338 L326 500 M374 334 L396 480"/>
    </g>
    <!-- дорожка-ковёр -->
    <path d="M136 392 L270 378 L320 500 L158 500 Z" fill="#0c2e35" opacity=".7"/>
    <path d="M154 398 L264 386 L304 500 L176 500 Z" fill="none" stroke="#c29657" stroke-opacity=".25" stroke-width="1.5"/>

    <!-- стойка со справкой о Джиби -->
    <g>
      <rect x="311" y="296" width="9" height="110" fill="#513f28"/>
      <rect x="311" y="296" width="3" height="110" fill="#b5874c" opacity=".6"/>
      <ellipse cx="316" cy="408" rx="40" ry="11" fill="#0a1b22" stroke="#8b693b" stroke-width="1.5"/>
      <g transform="rotate(-6 316 266)">
        <rect x="277" y="220" width="80" height="92" rx="4" fill="#0a2832" stroke="#c79a57" stroke-width="3"/>
        <rect x="284" y="228" width="66" height="76" rx="2" fill="#0d3740" opacity=".85"/>
        <path d="M300 252 C308 239 334 239 344 252 C334 263 308 263 300 252 Z" fill="#08212a"/>
        <path d="M344 252 L355 245 L352 252 L355 260 Z" fill="#08212a"/>
        <circle cx="307" cy="249" r="1.5" fill="#e0b574"/>
        <g stroke="#d6ecdf" stroke-opacity=".42" stroke-width="2" stroke-linecap="round">
          <path d="M294 272 H340 M294 280 H330 M294 288 H336"/>
        </g>
        <path d="M286 296 H346" stroke="#d6b06e" stroke-opacity=".5" stroke-width="1"/>
      </g>
    </g>

    <!-- газетная вырезка на наклонном столике -->
    <g>
      <path d="M48 370 L124 356 L138 402 L60 420 Z" fill="#0a1f28" stroke="#8c693d" stroke-width="1.5"/>
      <g transform="rotate(-9 94 382)">
        <rect x="62" y="358" width="68" height="48" rx="2" fill="#d9cdb4"/>
        <rect x="62" y="358" width="68" height="48" rx="2" fill="none" stroke="#b29462" stroke-width="1.5"/>
        <path d="M68 366 H112 M116 366 H124" stroke="#3d3222" stroke-width="4" stroke-linecap="round"/>
        <g stroke="#6c5c43" stroke-width="1.4" stroke-linecap="round">
          <path d="M68 375 H122 M68 380 H122 M68 385 H118 M68 390 H122 M68 395 H104"/>
        </g>
        <rect x="70" y="399" width="24" height="3" fill="#8b3b2d" opacity=".65"/>
      </g>
      <path d="M60 420 V438 M134 404 V428" stroke="#5d492c" stroke-width="4"/>
      <ellipse cx="98" cy="436" rx="48" ry="8" fill="#06141c" opacity=".7"/>
    </g>

    <!-- служебный терминал iZec 2 -->
    <g>
      <path d="M292 446 L298 388 H330 L336 446 Z" fill="#0a1f28" stroke="#7f6240" stroke-width="1.5"/>
      <ellipse cx="314" cy="448" rx="36" ry="9" fill="#06141b" stroke="#7f6240" stroke-width="1.5"/>
      <rect x="286" y="352" width="60" height="44" rx="7" fill="#08202a" stroke="#bf9356" stroke-width="2.5"/>
      <rect x="291" y="357" width="50" height="34" rx="4" fill="#0c3740"/>
      <circle cx="316" cy="374" r="10" fill="#06141c" stroke="#d5aa66" stroke-width="2"/>
      <circle cx="316" cy="374" r="5" fill="#dca64e"/>
      <circle cx="317.5" cy="372.5" r="1.6" fill="#fff0cc"/>
      <path d="M297 364 H305 M327 364 H333" stroke="#8bc7bd" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M286 402 H346" stroke="#9e7844" stroke-opacity=".6" stroke-width="2"/>
    </g>

    <rect width="400" height="500" fill="url(#hl-vig)"/>
  </svg>`;
}

function diningArt() {
  return `<svg class="room-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Столовая: музейная реконструкция обеда с рыбными блюдами и вином, окно с дождём и океаном, аудиостанция и экран с кулинарной передачей.">
    <defs>
      <linearGradient id="dn-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#071722"/>
        <stop offset="58%" stop-color="#0c2a35"/>
        <stop offset="100%" stop-color="#071c24"/>
      </linearGradient>
      <linearGradient id="dn-cloth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e2d7bf"/>
        <stop offset="55%" stop-color="#c7b898"/>
        <stop offset="100%" stop-color="#8e8267"/>
      </linearGradient>
      <linearGradient id="dn-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#153b45"/>
        <stop offset="48%" stop-color="#0b2e3a"/>
        <stop offset="100%" stop-color="#061820"/>
      </linearGradient>
      <linearGradient id="dn-lamp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffd795" stop-opacity=".55"/>
        <stop offset="100%" stop-color="#ffd795" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="dn-wood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0a1d25"/>
        <stop offset="50%" stop-color="#12313a"/>
        <stop offset="100%" stop-color="#081820"/>
      </linearGradient>
      <clipPath id="dn-win-clip">
        <path d="M108 208 V104 C108 62 138 42 200 40 C262 42 292 62 292 104 V208 Z"/>
      </clipPath>
      ${VIGNETTE('dn-vig')}
    </defs>

    <rect width="400" height="500" fill="url(#dn-wall)"/>

    <!-- настенные панели -->
    <g fill="none" stroke="#c69a5d" stroke-opacity=".12">
      <rect x="16" y="34" width="72" height="174" rx="3"/>
      <rect x="312" y="34" width="72" height="174" rx="3"/>
      <path d="M0 232 H400 M0 246 H400"/>
      <path d="M54 98 H96 M320 98 H362 M54 122 H96 M320 122 H362"/>
    </g>

    <!-- окно в штормовой океан -->
    <g>
      <path d="M98 218 V102 C98 54 134 32 200 30 C266 32 302 54 302 102 V218 Z" fill="#041017" stroke="#9e7842" stroke-width="5"/>
      <path d="M108 208 V104 C108 62 138 42 200 40 C262 42 292 62 292 104 V208 Z" fill="url(#dn-sea)"/>
      <g clip-path="url(#dn-win-clip)">
        <circle cx="238" cy="84" r="22" fill="#dfe8d9" opacity=".18"/>
        <ellipse cx="238" cy="84" rx="36" ry="10" fill="#0a2530" opacity=".9"/>
        <path d="M104 136 C136 126 162 142 194 132 C228 122 256 142 300 130 L300 150 C266 156 238 142 206 152 C170 162 140 148 104 154 Z" fill="#1a4f56" opacity=".65"/>
        <path d="M104 162 C140 152 166 168 202 158 C238 148 266 166 300 156" fill="none" stroke="#9bd1c8" stroke-opacity=".3" stroke-width="1.5"/>
        <path d="M104 184 C140 172 174 190 212 178 C246 168 274 184 300 176" fill="none" stroke="#9bd1c8" stroke-opacity=".2" stroke-width="1.5"/>
        <!-- дождь на стекле -->
        <g stroke="#b6ded7" stroke-opacity=".28" stroke-width="1.2" stroke-linecap="round">
          <path d="M126 58 L116 92 M152 46 L144 78 M182 54 L174 86 M214 44 L206 80 M246 56 L238 90 M274 68 L266 102 M134 124 L128 148 M260 120 L252 150 M198 110 L192 138"/>
        </g>
        <!-- отражение света в стекле -->
        <path d="M118 100 C122 74 142 56 164 50 L170 50 C146 62 132 80 128 108 Z" fill="#d8f2eb" opacity=".12"/>
        <g stroke="#e7b974" stroke-opacity=".25" stroke-width="2">
          <path d="M190 172 H214 M180 180 H224 M194 188 H210"/>
        </g>
      </g>
      <!-- шторы -->
      <path d="M84 26 C96 68 88 150 96 230 L82 230 C74 150 82 68 72 28 Z" fill="#0b2732" stroke="#c09457" stroke-opacity=".35"/>
      <path d="M316 26 C304 68 312 150 304 230 L318 230 C326 150 318 68 328 28 Z" fill="#0b2732" stroke="#c09457" stroke-opacity=".35"/>
      <path d="M96 26 H304" stroke="#9d7641" stroke-width="4"/>
    </g>

    <!-- подвесной светильник над столом -->
    <g>
      <path d="M200 0 V58" stroke="#8e6a3d" stroke-width="2"/>
      <path d="M172 72 Q200 46 228 72 Z" fill="#8c6637" stroke="#c69a59" stroke-width="1.6"/>
      <ellipse cx="200" cy="72" rx="20" ry="6" fill="#ffe2ad" opacity=".85"/>
      <path d="M178 76 L112 314 L288 314 L222 76 Z" fill="url(#dn-lamp)" opacity=".55"/>
    </g>

    <!-- сервант с аудиостанцией -->
    <g>
      <rect x="-8" y="206" width="96" height="154" fill="url(#dn-wood)" stroke="#8b6a3f" stroke-width="1.5"/>
      <rect x="-8" y="200" width="100" height="12" fill="#0d2731" stroke="#a67d47" stroke-width="1.5"/>
      <rect x="6" y="234" width="68" height="52" fill="#081b23" stroke="#6f5634" stroke-width="1"/>
      <rect x="6" y="298" width="68" height="46" fill="#081b23" stroke="#6f5634" stroke-width="1"/>
      <circle cx="66" cy="260" r="3" fill="#c49a5c"/><circle cx="66" cy="321" r="3" fill="#c49a5c"/>
      <g transform="rotate(5 50 198)">
        <rect x="22" y="182" width="62" height="38" rx="4" fill="#0c2933" stroke="#c79a57" stroke-width="2"/>
        <rect x="28" y="188" width="50" height="26" rx="2" fill="#12434c" opacity=".85"/>
        <path d="M32 201 C38 192 42 210 48 198 C53 188 57 208 63 198 C67 191 70 202 74 196" fill="none" stroke="#f0d39a" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="76" cy="222" r="7" fill="none" stroke="#c79a57" stroke-width="2"/>
        <path d="M68 216 C60 208 48 210 44 218" fill="none" stroke="#c79a57" stroke-width="1.6" stroke-linecap="round"/>
      </g>
    </g>

    <!-- стулья по сторонам -->
    <g fill="#071922" stroke="#9a7542" stroke-opacity=".4">
      <path d="M12 246 C12 220 30 210 46 214 L46 394 H28 V278 H12 Z"/>
      <path d="M388 246 C388 220 370 210 354 214 L354 394 H372 V278 H388 Z"/>
    </g>

    <!-- стол -->
    <g>
      <path d="M14 234 L386 234 L342 500 L58 500 Z" fill="url(#dn-cloth)"/>
      <path d="M14 234 L386 234 L382 250 L18 250 Z" fill="#e9dfc8" opacity=".5"/>
      <path d="M38 250 L362 250 L334 500 L66 500 Z" fill="none" stroke="#8d7b5e" stroke-opacity=".35" stroke-width="1.5"/>
      <path d="M104 250 L296 250 L278 500 L122 500 Z" fill="#0f3740" opacity=".78"/>
      <path d="M114 250 L286 250 L270 500 L130 500 Z" fill="none" stroke="#c59a5d" stroke-opacity=".35" stroke-width="1.5"/>
      <path d="M0 234 L18 234 L60 500 L0 500 Z" fill="#031018" opacity=".5"/>
      <path d="M382 234 L400 234 L400 500 L340 500 Z" fill="#031018" opacity=".5"/>
    </g>

    <!-- музейная реконструкция обеда -->
    <g>
      <!-- большое блюдо с рыбой -->
      <ellipse cx="192" cy="321" rx="58" ry="24" fill="#0a1b21" opacity=".28"/>
      <ellipse cx="192" cy="312" rx="56" ry="23" fill="#d8ceb4" stroke="#9c8c6f" stroke-width="1.5"/>
      <ellipse cx="192" cy="311" rx="43" ry="17" fill="#b8aa8c"/>
      <path d="M164 308 C172 294 194 292 210 300 C214 304 214 313 208 316 C190 320 174 317 164 308 Z" fill="#9a7440"/>
      <path d="M168 303 C178 296 196 296 208 302" fill="none" stroke="#d2a568" stroke-width="3" stroke-linecap="round"/>
      <path d="M208 307 L224 300 L220 310 L226 318 Z" fill="#8d6938"/>
      <path d="M180 313 C190 310 200 312 208 308" fill="none" stroke="#6f875f" stroke-width="2" stroke-linecap="round"/>
      <!-- малая тарелка с морепродуктами -->
      <ellipse cx="238" cy="340" rx="35" ry="14" fill="#d8ceb4" stroke="#9c8c6f" stroke-width="1.3"/>
      <ellipse cx="238" cy="339" rx="24" ry="9" fill="#c7b99b"/>
      <circle cx="232" cy="337" r="7" fill="#a65f45"/><circle cx="245" cy="340" r="6" fill="#b87352"/>
      <path d="M224 343 C232 348 244 348 252 343" fill="none" stroke="#6f875f" stroke-width="2" stroke-linecap="round"/>
      <!-- бокал белого вина -->
      <g transform="translate(270 276)">
        <ellipse cx="0" cy="35" rx="16" ry="5" fill="#0a1a20" opacity=".25"/>
        <path d="M-11 -18 H11 L9 4 C8 12 -8 12 -9 4 Z" fill="#d9d0bb" opacity=".36" stroke="#d9d0bb" stroke-width="1.4"/>
        <path d="M-9 3 C-6 9 6 9 9 3 L8 9 C4 14 -4 14 -8 9 Z" fill="#d9b45e" opacity=".72"/>
        <path d="M0 12 V32 M-10 34 H10" stroke="#d8cfb8" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <!-- музейная табличка "реконструкция" -->
      <g transform="rotate(4 146 354)">
        <rect x="112" y="342" width="68" height="24" rx="2" fill="#e6dcc6" stroke="#9c8a69" stroke-width="1"/>
        <path d="M120 350 H172 M120 356 H158" stroke="#6e5e45" stroke-width="1.6" stroke-linecap="round"/>
      </g>
    </g>

    <!-- экран с кулинарной передачей -->
    <g transform="translate(292 242) rotate(-3)">
      <ellipse cx="0" cy="26" rx="30" ry="7" fill="#08191f" opacity=".35"/>
      <rect x="-35" y="-25" width="70" height="50" rx="6" fill="#071a22" stroke="#c79a57" stroke-width="2.2"/>
      <rect x="-29" y="-19" width="58" height="38" rx="2" fill="#124650"/>
      <path d="M-20 9 C-11 -2 8 -2 18 9 Z" fill="#e2c089" opacity=".85"/>
      <circle cx="-4" cy="-7" r="5" fill="#f0d29e" opacity=".85"/>
      <path d="M10 -10 L21 -4 L10 2 Z" fill="#f4e3c1" opacity=".9"/>
      <path d="M-29 15 C-16 9 0 19 13 13 C21 9 27 13 29 11" fill="none" stroke="#9fd6cc" stroke-opacity=".36" stroke-width="1.3"/>
      <path d="M-21 29 V34 M21 29 V34" stroke="#8d6a3d" stroke-width="4"/>
      <rect x="-28" y="33" width="56" height="5" rx="2" fill="#0a1f27"/>
    </g>

    <!-- блик на столе и виньетка -->
    <path d="M16 234 L386 234 L384 242 L18 242 Z" fill="#fff0cf" opacity=".16"/>
    <rect width="400" height="500" fill="url(#dn-vig)"/>
  </svg>`;
}

function bedroomArt() {
  return `<svg class="room-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Спальня профессора: кровать с раскрытым блокнотом, кресло с подлинной пижамой, тумбочка с экраном интервью, музейная табличка и высокое окно на океан.">
    <defs>
      <linearGradient id="bd-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#06141f"/>
        <stop offset="55%" stop-color="#0b2733"/>
        <stop offset="100%" stop-color="#081c25"/>
      </linearGradient>
      <linearGradient id="bd-dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#345c66"/>
        <stop offset="35%" stop-color="#8ba9a3"/>
        <stop offset="52%" stop-color="#c3b996"/>
        <stop offset="72%" stop-color="#1a4d57"/>
        <stop offset="100%" stop-color="#08212a"/>
      </linearGradient>
      <linearGradient id="bd-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a232c"/>
        <stop offset="100%" stop-color="#031017"/>
      </linearGradient>
      <linearGradient id="bd-bed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1a4a52"/>
        <stop offset="100%" stop-color="#0a262f"/>
      </linearGradient>
      <linearGradient id="bd-light" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffe3ae" stop-opacity=".34"/>
        <stop offset="100%" stop-color="#ffe3ae" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="bd-win-clip">
        <rect x="152" y="42" width="100" height="160" rx="50"/>
      </clipPath>
      ${VIGNETTE('bd-vig')}
    </defs>

    <rect width="400" height="500" fill="url(#bd-wall)"/>

    <!-- панели и пол -->
    <g fill="none" stroke="#c69a5d" stroke-opacity=".11">
      <path d="M0 224 H400 M0 230 H400"/>
      <rect x="20" y="60" width="90" height="126" rx="2"/>
      <rect x="294" y="60" width="86" height="126" rx="2"/>
    </g>
    <path d="M0 386 L400 368 L400 500 L0 500 Z" fill="url(#bd-floor)"/>
    <g stroke="#b58b53" stroke-opacity=".12" fill="none">
      <path d="M0 410 L400 390 M0 452 L400 422 M0 494 L400 460"/>
      <path d="M70 400 L28 500 M150 394 L128 500 M232 388 L232 500 M314 382 L336 500"/>
    </g>

    <!-- ковёр -->
    <path d="M62 402 L338 386 L372 500 L42 500 Z" fill="#0c2c35" opacity=".78"/>
    <path d="M86 410 L326 396 L350 500 L74 500 Z" fill="none" stroke="#c39758" stroke-opacity=".24" stroke-width="1.5"/>

    <!-- музейная табличка об обстоятельствах смерти -->
    <g>
      <rect x="47" y="126" width="66" height="52" rx="3" fill="#0b232c" stroke="#c29657" stroke-width="2"/>
      <rect x="53" y="132" width="54" height="40" rx="1" fill="#123b45" opacity=".85"/>
      <path d="M59 141 H100 M59 147 H94 M59 153 H98 M59 159 H88 M59 165 H95" stroke="#e5dcc4" stroke-opacity=".72" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="100" cy="171" r="3" fill="#d9ad68"/>
    </g>

    <!-- высокое окно на океан -->
    <g>
      <rect x="142" y="32" width="120" height="180" rx="60" fill="#041118" stroke="#9d7742" stroke-width="5"/>
      <rect x="152" y="42" width="100" height="160" rx="50" fill="url(#bd-dawn)"/>
      <g clip-path="url(#bd-win-clip)">
        <circle cx="218" cy="96" r="20" fill="#f1e2bd" opacity=".4"/>
        <ellipse cx="218" cy="100" rx="45" ry="11" fill="#2a555c" opacity=".65"/>
        <path d="M150 142 C168 136 184 146 202 140 C226 132 246 146 262 140 L262 160 C244 166 226 154 204 160 C182 166 168 156 150 160 Z" fill="#17464f" opacity=".8"/>
        <path d="M150 170 C176 160 196 174 222 166 C240 160 254 170 264 166 L264 198 L150 198 Z" fill="#08242d"/>
        <g fill="none" stroke="#b8d9d0" stroke-opacity=".25" stroke-width="1.2">
          <path d="M150 132 C172 126 190 136 210 130 C230 124 246 134 260 128"/>
          <path d="M150 150 C174 144 194 154 216 148 C234 142 248 150 260 146"/>
          <path d="M150 182 C178 172 200 186 226 178 C242 173 252 180 262 178"/>
        </g>
        <!-- каменная арка у берега -->
        <path d="M188 198 C188 180 196 172 204 172 C212 172 220 180 220 198 Z" fill="#031018"/>
        <path d="M194 198 C194 186 199 180 204 180 C209 180 214 186 214 198 Z" fill="#123f48"/>
      </g>
      <path d="M202 34 V212 M142 112 H262" stroke="#8b693d" stroke-width="3"/>
      <path d="M130 28 C118 68 126 150 118 226 L130 226 C138 152 132 68 142 30 Z" fill="#0a2631" stroke="#c09457" stroke-opacity=".3"/>
      <path d="M270 28 C282 68 274 150 282 226 L270 226 C262 152 268 68 258 30 Z" fill="#0a2631" stroke="#c09457" stroke-opacity=".3"/>
    </g>
    <!-- утренний свет из окна -->
    <path d="M262 60 L400 170 L400 396 L310 388 Z" fill="url(#bd-light)" opacity=".55"/>

    <!-- кровать -->
    <g>
      <rect x="86" y="236" width="228" height="64" rx="8" fill="#0b222b" stroke="#9a7542" stroke-width="2.5"/>
      <path d="M94 250 C150 240 250 240 306 250 L306 300 H94 Z" fill="#12343d" opacity=".8"/>
      <rect x="92" y="292" width="216" height="92" rx="8" fill="#0d2a33" stroke="#81633b" stroke-width="2"/>
      <path d="M98 300 H302 L310 372 C246 386 154 386 90 372 Z" fill="url(#bd-bed)" stroke="#c59a5d" stroke-opacity=".3"/>
      <!-- подушка -->
      <path d="M126 268 C146 254 242 252 270 266 C280 278 274 292 258 296 C214 304 166 304 132 294 C118 290 116 276 126 268 Z" fill="#b9b7a2" stroke="#7e806e" stroke-width="1.5"/>
      <path d="M140 276 C170 282 226 282 260 274" fill="none" stroke="#8e8e79" stroke-width="1.4" opacity=".6"/>
      <!-- складки одеяла -->
      <g fill="none" stroke="#3d7679" stroke-opacity=".35" stroke-width="2">
        <path d="M116 334 C164 344 246 344 290 332"/>
        <path d="M104 356 C166 370 246 368 300 352"/>
      </g>
      <!-- раскрытый блокнот на кровати -->
      <g transform="rotate(-6 208 328)">
        <rect x="177" y="314" width="62" height="30" rx="3" fill="#0a222b" stroke="#c79a59" stroke-width="1.8"/>
        <path d="M208 316 V342" stroke="#8e7448" stroke-width="1.6"/>
        <path d="M183 322 H203 M183 327 H201 M183 332 H204 M183 337 H197" stroke="#d8c9a8" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M213 322 H231 M213 327 H229 M213 332 H232 M213 337 H225" stroke="#d8c9a8" stroke-opacity=".62" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M196 314 L196 308 M200 312 L202 308" stroke="#b68a4e" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <!-- ножки -->
      <path d="M104 384 V402 M296 384 V402" stroke="#6f5634" stroke-width="6" stroke-linecap="round"/>
    </g>

    <!-- кресло с пижамой -->
    <g>
      <path d="M18 288 C18 270 34 258 54 262 L92 270 C106 274 110 286 108 300 L104 396 H26 L20 320 Z" fill="#0b2731" stroke="#9b7644" stroke-width="2"/>
      <path d="M26 300 C42 292 76 296 96 306 L94 384 H32 Z" fill="#123d46" opacity=".82"/>
      <path d="M14 320 C8 314 8 300 18 296 L30 300 L28 336 Z" fill="#0b2731" stroke="#9b7644" stroke-width="1.5"/>
      <path d="M34 396 V410 M96 396 V410" stroke="#6f5634" stroke-width="6" stroke-linecap="round"/>
      <!-- пижама: ткань и мокрые рукава -->
      <path d="M40 274 C54 262 78 266 86 282 L82 346 C72 356 52 354 42 344 Z" fill="#d9d2bd" stroke="#9c9480" stroke-width="1.4"/>
      <path d="M44 290 C34 302 30 322 28 342 L42 346 C46 326 50 310 58 300 Z" fill="#cfc7b0" stroke="#9c9480" stroke-width="1.4"/>
      <path d="M82 286 C94 296 100 316 102 338 L88 342 C84 324 78 310 72 300 Z" fill="#c8bfa7" stroke="#9c9480" stroke-width="1.4"/>
      <path d="M28 342 L42 346 M88 342 L102 338" stroke="#6f8f8c" stroke-width="4" stroke-linecap="round" opacity=".85"/>
      <path d="M42 320 C54 326 70 326 82 320 M42 332 C54 338 70 338 82 332" fill="none" stroke="#9c9480" stroke-width="1.2" opacity=".7"/>
      <path d="M52 278 L58 300 L68 278" fill="none" stroke="#9c9480" stroke-width="1.3"/>
      <!-- бирка эксперта -->
      <rect x="62" y="303" width="24" height="15" rx="2" fill="#b08a54" opacity=".9"/>
      <path d="M66 308 H82 M66 312 H78" stroke="#2c2215" stroke-width="1.2"/>
    </g>

    <!-- тумбочка с лампой и экраном интервью -->
    <g>
      <rect x="304" y="302" width="78" height="92" rx="3" fill="#0b222b" stroke="#98713f" stroke-width="2"/>
      <rect x="300" y="296" width="86" height="12" rx="2" fill="#0f303a" stroke="#b68a4e" stroke-width="1.5"/>
      <rect x="314" y="330" width="58" height="22" rx="2" fill="#081b23" stroke="#745a37"/>
      <rect x="314" y="362" width="58" height="22" rx="2" fill="#081b23" stroke="#745a37"/>
      <circle cx="343" cy="341" r="2.6" fill="#c7a05f"/><circle cx="343" cy="373" r="2.6" fill="#c7a05f"/>
      <!-- лампа -->
      <path d="M346 242 V282" stroke="#9a7542" stroke-width="3"/>
      <path d="M326 242 Q346 214 366 242 Z" fill="#8d6738" stroke="#c79b59" stroke-width="1.6"/>
      <ellipse cx="346" cy="242" rx="16" ry="5" fill="#ffe0a6" opacity=".8"/>
      <ellipse cx="346" cy="286" rx="28" ry="7" fill="#0a1a21" opacity=".8"/>
      <ellipse cx="346" cy="286" rx="22" ry="5" fill="#caa15f" opacity=".6"/>
      <path d="M334 244 L282 303 L400 303 L360 244 Z" fill="#ffd898" opacity=".12"/>
      <!-- экран с интервью -->
      <g transform="rotate(3 326 318)">
        <ellipse cx="326" cy="335" rx="25" ry="5" fill="#07151c" opacity=".6"/>
        <rect x="302" y="297" width="48" height="36" rx="4" fill="#0a222b" stroke="#c79a59" stroke-width="1.8"/>
        <rect x="306" y="301" width="40" height="28" rx="2" fill="#14424b"/>
        <circle cx="322" cy="311" r="5" fill="#e0b77c" opacity=".85"/>
        <path d="M310 326 C315 318 335 318 342 326 Z" fill="#d7ae75" opacity=".8"/>
        <path d="M339 305 L348 310 L339 315 Z" fill="#f7e7c8" opacity=".9"/>
        <path d="M302 333 V338 M350 333 V338" stroke="#8d6a3d" stroke-width="3"/>
      </g>
    </g>

    <!-- светильник у кровати и тени -->
    <rect width="400" height="500" fill="url(#bd-vig)"/>
  </svg>`;
}

function officeArt() {
  return `<svg class="room-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Кабинет профессора: пустой аквариум со скрытым проходом в океан, повреждённый коммуникатор, рабочий стол и терминал с восстановленным документом.">
    <defs>
      <linearGradient id="of-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#06131d"/>
        <stop offset="55%" stop-color="#0a2531"/>
        <stop offset="100%" stop-color="#071922"/>
      </linearGradient>
      <linearGradient id="of-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#17464e"/>
        <stop offset="45%" stop-color="#0d2a34"/>
        <stop offset="100%" stop-color="#06161e"/>
      </linearGradient>
      <linearGradient id="of-passage" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#020b11"/>
        <stop offset="55%" stop-color="#051e27"/>
        <stop offset="100%" stop-color="#1d6a6d"/>
      </linearGradient>
      <linearGradient id="of-desk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#12313a"/>
        <stop offset="100%" stop-color="#071920"/>
      </linearGradient>
      <linearGradient id="of-lamp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffd795" stop-opacity=".5"/>
        <stop offset="100%" stop-color="#ffd795" stop-opacity="0"/>
      </linearGradient>
      ${VIGNETTE('of-vig')}
    </defs>

    <rect width="400" height="500" fill="url(#of-wall)"/>

    <!-- каменная кладка -->
    <g fill="none" stroke="#7ca3a3" stroke-opacity=".08" stroke-width="1.2">
      <path d="M0 40 H400 M0 88 H400 M0 136 H400 M0 184 H400 M0 232 H400 M0 280 H400 M0 328 H400"/>
      <path d="M56 0 V40 M150 0 V40 M248 0 V40 M344 0 V40 M100 40 V88 M200 40 V88 M300 40 V88 M32 88 V136 M124 88 V136 M220 88 V136 M330 88 V136 M76 136 V184 M170 136 V184 M270 136 V184 M356 136 V184 M44 184 V232 M138 184 V232 M240 184 V232 M342 184 V232 M92 232 V280 M190 232 V280 M288 232 V280 M40 280 V328 M130 280 V328 M228 280 V328 M332 280 V328"/>
    </g>

    <!-- верхний светильник -->
    <g>
      <path d="M196 0 V40" stroke="#8e6a3d" stroke-width="2"/>
      <path d="M168 52 Q196 26 224 52 Z" fill="#8c6637" stroke="#c69a59" stroke-width="1.6"/>
      <ellipse cx="196" cy="52" rx="20" ry="6" fill="#ffe2ad" opacity=".8"/>
      <path d="M174 56 L98 360 L294 360 L218 56 Z" fill="url(#of-lamp)" opacity=".52"/>
    </g>

    <!-- пустой аквариум -->
    <g>
      <rect x="16" y="68" width="220" height="258" rx="5" fill="#051219" stroke="#9b7440" stroke-width="6"/>
      <rect x="26" y="78" width="200" height="238" rx="2" fill="url(#of-glass)" stroke="#c69a5d" stroke-width="1.4"/>
      <!-- разводы на стекле -->
      <g fill="none" stroke="#bfe2dc" stroke-opacity=".2" stroke-width="1.4">
        <path d="M42 92 C58 110 46 134 66 156 C82 174 70 204 88 224"/>
        <path d="M64 88 C78 110 66 128 84 146 C98 160 90 184 102 196"/>
        <path d="M206 96 C194 120 208 138 194 162 C182 182 196 204 184 222"/>
        <path d="M222 130 C212 150 222 168 210 190"/>
      </g>
      <!-- песок и камни на дне -->
      <path d="M26 290 C56 278 88 286 118 278 C150 272 174 284 226 278 L226 316 L26 316 Z" fill="#0a222b"/>
      <path d="M26 300 C64 292 104 300 140 292 C172 286 198 296 226 292 L226 316 L26 316 Z" fill="#123039" opacity=".8"/>
      <!-- тёмный скрытый проход в задней стенке -->
      <rect x="106" y="246" width="78" height="66" rx="3" fill="#030c11" stroke="#9e7a48" stroke-width="2.5"/>
      <rect x="112" y="252" width="66" height="54" rx="2" fill="url(#of-passage)"/>
      <path d="M112 284 C130 278 154 290 178 282 L178 306 L112 306 Z" fill="#0a3038" opacity=".85"/>
      <path d="M120 280 C134 276 148 284 160 280" fill="none" stroke="#7dd0c1" stroke-opacity=".32" stroke-width="1.5"/>
      <!-- приоткрытая створка -->
      <path d="M106 250 L94 238 L94 292 L106 302 Z" fill="#123e47" stroke="#c29858" stroke-width="1.8"/>
      <path d="M112 278 C108 272 100 272 96 278" fill="none" stroke="#d3b375" stroke-width="1.6"/>
      <circle cx="106" cy="268" r="2.6" fill="#d8b06c"/>
      <!-- блики пустого стекла -->
      <path d="M36 88 C48 112 40 140 52 174 L62 176 C50 140 58 112 46 88 Z" fill="#d7f1eb" opacity=".1"/>
      <path d="M206 84 C222 100 224 126 220 150 L228 152 C234 124 230 98 214 82 Z" fill="#d7f1eb" opacity=".07"/>
      <rect x="10" y="320" width="230" height="12" rx="2" fill="#0b222b" stroke="#8e6a3d" stroke-width="1.5"/>
      <rect x="16" y="332" width="218" height="16" fill="#06171e" stroke="#6f5634" stroke-width="1"/>
    </g>

    <!-- терминал с восстановленным документом на верхней полке -->
    <g>
      <rect x="286" y="78" width="108" height="10" fill="#0d2832" stroke="#9a7542" stroke-width="1.5"/>
      <rect x="292" y="88" width="8" height="66" fill="#0a1e26" stroke="#6f5634"/>
      <rect x="380" y="88" width="8" height="66" fill="#0a1e26" stroke="#6f5634"/>
      <rect x="300" y="92" width="84" height="50" rx="4" fill="#0a222b" stroke="#bd9154" stroke-width="2"/>
      <rect x="306" y="97" width="72" height="36" rx="2" fill="#123d46" opacity=".9"/>
      <path d="M312 105 H368 M312 111 H360 M312 117 H366 M312 123 H350" stroke="#d7eadf" stroke-opacity=".62" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M356 127 H366" stroke="#e9c889" stroke-width="2" stroke-linecap="round"/>
      <circle cx="308" cy="137" r="2" fill="#d99a5e"/>
      <circle cx="315" cy="137" r="2" fill="#79b9ad"/>
      <path d="M286 154 H394 M292 158 V176 M386 158 V176" stroke="#6f5634" stroke-width="3"/>
    </g>

    <!-- повреждённый коммуникатор -->
    <g>
      <rect x="246" y="164" width="142" height="160" rx="8" fill="#081b24" stroke="#9d7742" stroke-width="2.5"/>
      <rect x="258" y="178" width="118" height="84" rx="4" fill="#041118" stroke="#6c5a3c" stroke-width="1.5"/>
      <!-- трещины экрана -->
      <g fill="none" stroke-linecap="round">
        <path d="M272 190 L302 214 L292 236 L318 254 M302 214 L334 200 M302 214 L338 238 L360 232" stroke="#a6d6cd" stroke-opacity=".55" stroke-width="1.8"/>
        <path d="M272 190 L292 236 L292 252 M334 200 L350 190 M318 254 L336 258" stroke="#a6d6cd" stroke-opacity=".3" stroke-width="1.2"/>
        <path d="M318 222 L326 208 L342 216 L352 204" stroke="#d8ad68" stroke-opacity=".5" stroke-width="2"/>
      </g>
      <circle cx="268" cy="190" r="2.4" fill="#d18a56" opacity=".8"/>
      <!-- панели и кабели -->
      <g fill="#0a2530" stroke="#8c6d40" stroke-width="1.2">
        <rect x="258" y="274" width="36" height="18" rx="2"/>
        <rect x="300" y="274" width="36" height="18" rx="2"/>
        <rect x="342" y="274" width="34" height="18" rx="2"/>
      </g>
      <g fill="none" stroke="#c3985a" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round">
        <path d="M262 250 C250 260 252 284 266 294"/>
        <path d="M376 242 C394 252 390 282 372 292"/>
        <path d="M286 324 C282 338 270 340 262 346"/>
      </g>
      <!-- сажа и запах гари -->
      <path d="M268 180 C288 174 312 182 328 176 C346 170 362 184 370 180 L370 200 C348 204 330 192 306 198 C290 202 276 194 268 196 Z" fill="#1a1714" opacity=".5"/>
      <g fill="none" stroke="#9fb9b5" stroke-opacity=".16" stroke-width="2" stroke-linecap="round">
        <path d="M334 150 C326 136 340 126 334 112"/>
        <path d="M352 152 C344 138 358 128 350 116"/>
      </g>
      <rect x="246" y="324" width="142" height="8" fill="#0c2832" stroke="#8b693d" stroke-width="1"/>
    </g>

    <!-- рабочий стол -->
    <g>
      <path d="M48 350 L352 350 L322 500 L78 500 Z" fill="url(#of-desk)" stroke="#a67d48" stroke-width="2"/>
      <path d="M48 350 L352 350 L348 362 L52 362 Z" fill="#1a4550" opacity=".6"/>
      <!-- настольная лампа слева -->
      <g>
        <ellipse cx="94" cy="356" rx="24" ry="6" fill="#07171e" stroke="#a17a48" stroke-width="1.5"/>
        <path d="M94 352 V318 C94 306 108 300 118 306" fill="none" stroke="#b68a50" stroke-width="3" stroke-linecap="round"/>
        <path d="M106 312 Q124 296 140 314 L132 326 Q120 318 112 326 Z" fill="#8d6738" stroke="#d0a562" stroke-width="1.5"/>
        <ellipse cx="126" cy="326" rx="12" ry="4" fill="#ffe2ad" opacity=".8"/>
        <path d="M128 330 L196 400 L322 400 L148 330 Z" fill="#ffd898" opacity=".13"/>
      </g>
      <!-- бумаги -->
      <g transform="rotate(-4 266 388)">
        <rect x="228" y="372" width="80" height="50" rx="2" fill="#cdbf9f"/>
        <rect x="234" y="378" width="68" height="38" fill="none" stroke="#96825f" stroke-width="1"/>
        <path d="M240 386 H292 M240 392 H286 M240 398 H280 M240 404 H270" stroke="#6e5e45" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <!-- перо и мензурка -->
      <path d="M286 368 L312 352" stroke="#c69a5d" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M292 364 C300 356 310 352 314 352 L302 368 Z" fill="#8e7a54"/>
      <rect x="308" y="410" width="14" height="26" rx="2" fill="#0f3942" stroke="#b38a50" stroke-width="1.2" opacity=".8"/>
      <path d="M310 422 H320" stroke="#93c9c0" stroke-opacity=".5" stroke-width="1"/>
    </g>

    <!-- пол и виньетка -->
    <path d="M0 444 L400 424 L400 500 L0 500 Z" fill="#031017" opacity=".65"/>
    <rect width="400" height="500" fill="url(#of-vig)"/>
  </svg>`;
}

const ART = {
  hall: hallArt,
  dining: diningArt,
  bedroom: bedroomArt,
  office: officeArt
};

export function roomArt(roomId) {
  const fn = ART[roomId] || hallArt;
  return fn();
}
