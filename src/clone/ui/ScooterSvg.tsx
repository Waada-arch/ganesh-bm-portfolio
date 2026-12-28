/**
 * Original vector illustration of a retro scooter with a rider, drawn for Ganesh's
 * Bengaluru → Mysuru preloader. No reference assets are used.
 */
export default function ScooterSvg() {
  return (
    <svg className="scooter-svg" viewBox="0 0 680 470" role="img" aria-label="Rider on a golden retro scooter">
      <defs>
        <linearGradient id="sc-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7e4a8" />
          <stop offset="0.55" stopColor="#e8c97a" />
          <stop offset="1" stopColor="#cfa457" />
        </linearGradient>
        <linearGradient id="sc-body-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9a35f" />
          <stop offset="1" stopColor="#a47e43" />
        </linearGradient>
        <linearGradient id="sc-seat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b5b43" />
          <stop offset="1" stopColor="#5e3a2a" />
        </linearGradient>
        <linearGradient id="sc-jacket" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#64609a" />
          <stop offset="1" stopColor="#413d6c" />
        </linearGradient>
        <linearGradient id="sc-trousers" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3c446c" />
          <stop offset="1" stopColor="#2b3153" />
        </linearGradient>
        <linearGradient id="sc-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f1f7" />
          <stop offset="0.5" stopColor="#b8aec0" />
          <stop offset="1" stopColor="#81758b" />
        </linearGradient>
        <linearGradient id="sc-bag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d79668" />
          <stop offset="1" stopColor="#a66a45" />
        </linearGradient>
        <radialGradient id="sc-lamp" cx="0.42" cy="0.4" r="0.65">
          <stop offset="0" stopColor="#fff9e6" />
          <stop offset="0.55" stopColor="#ffe0a3" />
          <stop offset="1" stopColor="#e4a851" />
        </radialGradient>
        <radialGradient id="sc-skin" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#f0b58e" />
          <stop offset="1" stopColor="#c98a63" />
        </radialGradient>
        <filter id="sc-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="360" cy="438" rx="225" ry="18" fill="#7a6c80" opacity="0.26" filter="url(#sc-soft)" />

      {/* Exhaust puffs */}
      <g className="scooter-svg__puffs" fill="#c8c1cb" opacity="0.5">
        <circle cx="78" cy="330" r="13" />
        <circle cx="52" cy="310" r="20" />
        <circle cx="22" cy="286" r="27" />
      </g>

      {/* Wheels */}
      <g className="scooter-svg__wheel scooter-svg__wheel--rear">
        <circle cx="190" cy="350" r="76" fill="#3a3340" />
        <circle cx="190" cy="350" r="62" fill="none" stroke="#4b4352" strokeWidth="7" strokeDasharray="18 10" />
        <circle cx="190" cy="350" r="48" fill="#f2e6d2" />
        <circle cx="190" cy="350" r="41" fill="none" stroke="#cbbba6" strokeWidth="4" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x="186" y="306" width="8" height="88" rx="4" fill="#c0b09e" transform={`rotate(${i * 30} 190 350)`} />
        ))}
        <circle cx="190" cy="350" r="19" fill="#9a7d8c" />
        <circle cx="190" cy="350" r="9" fill="#f3e7d8" />
      </g>
      <g className="scooter-svg__wheel scooter-svg__wheel--front">
        <circle cx="496" cy="350" r="76" fill="#3a3340" />
        <circle cx="496" cy="350" r="62" fill="none" stroke="#4b4352" strokeWidth="7" strokeDasharray="18 10" />
        <circle cx="496" cy="350" r="48" fill="#f2e6d2" />
        <circle cx="496" cy="350" r="41" fill="none" stroke="#cbbba6" strokeWidth="4" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x="492" y="306" width="8" height="88" rx="4" fill="#c0b09e" transform={`rotate(${i * 30} 496 350)`} />
        ))}
        <circle cx="496" cy="350" r="19" fill="#9a7d8c" />
        <circle cx="496" cy="350" r="9" fill="#f3e7d8" />
      </g>

      {/* Rear fender */}
      <path d="M112 348 A80 80 0 0 1 268 344" fill="none" stroke="url(#sc-body)" strokeWidth="16" strokeLinecap="round" />
      <path d="M122 346 A70 70 0 0 1 258 343" fill="none" stroke="#f8ecc0" strokeWidth="4" strokeLinecap="round" opacity="0.65" />

      {/* Front fender */}
      <path d="M420 344 A80 80 0 0 1 574 342" fill="none" stroke="url(#sc-body)" strokeWidth="15" strokeLinecap="round" />
      <path d="M430 342 A70 70 0 0 1 564 341" fill="none" stroke="#f8ecc0" strokeWidth="4" strokeLinecap="round" opacity="0.65" />

      {/* Exhaust + chrome trim */}
      <rect x="118" y="368" width="110" height="22" rx="11" fill="url(#sc-chrome)" />
      <rect x="104" y="372" width="32" height="14" rx="7" fill="#c3b8ca" />
      <rect x="228" y="370" width="24" height="18" rx="8" fill="#645a6c" />

      {/* Rear body panel */}
      <path d="M140 282 C160 224 246 214 304 242 C332 256 346 290 338 326 L294 330 C284 300 252 282 214 286 C186 289 162 302 148 322 Z" fill="url(#sc-body)" />
      <path d="M160 272 C184 234 246 230 290 250" fill="none" stroke="#fff2c8" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
      <path d="M196 306 C226 292 270 294 300 318" fill="none" stroke="url(#sc-body-dark)" strokeWidth="8" strokeLinecap="round" />
      {/* Tail light */}
      <rect x="136" y="262" width="20" height="38" rx="9" fill="#ff8d7e" />
      <rect x="140" y="267" width="7" height="20" rx="3.5" fill="#ffd1c8" opacity="0.8" />

      {/* Floorboard */}
      <path d="M306 326 L438 326 L450 350 L300 350 Z" fill="url(#sc-body-dark)" />
      <path d="M320 330 L430 330" stroke="#f3dea9" strokeWidth="4" strokeLinecap="round" opacity="0.65" />

      {/* Front leg shield */}
      <path d="M428 334 C424 270 438 208 468 178 C486 160 512 168 516 192 C506 246 492 296 476 338 Z" fill="url(#sc-body)" />
      <path d="M448 310 C448 258 458 212 480 188" fill="none" stroke="#fff2c8" strokeWidth="7" strokeLinecap="round" opacity="0.6" />
      <path d="M448 286 C462 280 478 280 492 286" fill="none" stroke="url(#sc-body-dark)" strokeWidth="6" strokeLinecap="round" />
      {/* Front trim badge */}
      <circle cx="476" cy="248" r="17" fill="#f6e8bd" />
      <circle cx="476" cy="248" r="10" fill="none" stroke="#b78f52" strokeWidth="3" />

      {/* Steering column + handlebar */}
      <path d="M490 186 L474 150 L506 146" fill="none" stroke="url(#sc-chrome)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="492" y="138" width="64" height="15" rx="7.5" fill="#3c3344" />
      <rect x="538" y="140" width="14" height="11" rx="5" fill="#6c6075" />

      {/* Headlight */}
      <circle cx="522" cy="200" r="27" fill="url(#sc-chrome)" />
      <circle cx="524" cy="200" r="20" fill="url(#sc-lamp)" />
      <circle cx="530" cy="194" r="6" fill="#ffffff" opacity="0.75" />
      <path d="M546 182 L592 162 M548 202 L602 202 M544 220 L592 242" stroke="#ffe3a8" strokeWidth="4" strokeLinecap="round" opacity="0.45" />

      {/* Mirror */}
      <path d="M510 142 C520 112 544 108 552 121" fill="none" stroke="url(#sc-chrome)" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="556" cy="124" rx="17" ry="13" fill="url(#sc-chrome)" transform="rotate(-16 556 124)" />
      <ellipse cx="556" cy="123" rx="12" ry="8" fill="#dcd3e2" transform="rotate(-16 556 123)" />

      {/* Seat */}
      <path d="M168 238 C208 214 304 210 336 234 C342 246 332 258 316 260 L186 262 C168 260 160 250 168 238 Z" fill="url(#sc-seat)" />
      <path d="M184 238 C222 222 294 220 326 238" fill="none" stroke="#b07a5d" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
      {/* Grab rail */}
      <path d="M160 256 C140 254 132 268 140 282" fill="none" stroke="url(#sc-chrome)" strokeWidth="7" strokeLinecap="round" />

      {/* Rider — far leg */}
      <path d="M270 262 C310 264 340 284 356 302 C366 314 364 330 350 338 L322 330 C332 318 326 306 310 300 L266 288 Z" fill="#2c3152" />
      <rect x="344" y="324" width="56" height="24" rx="11" fill="#2b2431" transform="rotate(8 344 324)" />
      <path d="M360 334 L392 338" stroke="#f0e4d8" strokeWidth="4" strokeLinecap="round" opacity="0.5" />

      {/* Rider — near leg */}
      <path d="M246 258 C290 256 326 276 348 298 C362 312 360 330 344 340 L314 332 C326 320 320 306 302 298 L250 288 Z" fill="url(#sc-trousers)" />
      <path d="M262 268 C296 268 322 284 340 300" fill="none" stroke="#5a6390" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
      <rect x="336" y="332" width="64" height="27" rx="12" fill="#312a36" transform="rotate(8 336 332)" />
      <path d="M354 344 L386 348" stroke="#f0e4d8" strokeWidth="4.5" strokeLinecap="round" opacity="0.55" />
      <path d="M344 340 C336 350 346 360 360 358 L390 356" fill="none" stroke="#231d28" strokeWidth="7" strokeLinecap="round" />

      {/* Backpack on the back */}
      <g transform="rotate(-12 230 206)">
        <rect x="176" y="148" width="98" height="122" rx="28" fill="url(#sc-bag)" />
        <rect x="186" y="158" width="78" height="102" rx="24" fill="none" stroke="#f0c29e" strokeWidth="3" opacity="0.5" />
        <rect x="196" y="226" width="58" height="36" rx="13" fill="#9e6642" />
        <rect x="212" y="232" width="26" height="5" rx="2.5" fill="#f2d1ae" opacity="0.7" />
        <rect x="204" y="122" width="42" height="20" rx="10" fill="#b87a54" />
        <circle cx="258" cy="172" r="6" fill="#f2d1ae" opacity="0.8" />
      </g>

      {/* Rider — torso leaning into the ride */}
      <path d="M250 152 C282 146 322 168 342 204 C354 228 348 256 328 268 L268 270 C246 250 230 208 232 178 C233 164 240 155 250 152 Z" fill="url(#sc-jacket)" />
      <path d="M258 164 C284 168 306 186 322 212" fill="none" stroke="#8e89c4" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
      {/* Backpack strap */}
      <path d="M286 152 C274 180 272 218 286 252" fill="none" stroke="#2f2a4f" strokeWidth="11" strokeLinecap="round" />
      <path d="M286 152 C274 180 272 218 286 252" fill="none" stroke="#d79668" strokeWidth="4" strokeLinecap="round" strokeDasharray="8 10" />
      {/* Hood / collar */}
      <path d="M270 146 C286 138 316 148 330 168 C314 176 288 172 270 162 Z" fill="#3b3764" />
      <path d="M310 164 L346 214 L368 200 L338 166 Z" fill="#5a5690" />

      {/* Near arm + hand on grip */}
      <path d="M326 204 C350 214 378 220 404 214 C424 210 446 190 470 164 L488 176 C466 210 440 240 408 246 C378 252 342 240 316 228 Z" fill="url(#sc-jacket)" />
      <path d="M350 224 C382 234 414 232 444 212" fill="none" stroke="#8e89c4" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
      <rect x="462" y="158" width="34" height="24" rx="11" fill="url(#sc-skin)" transform="rotate(-36 462 158)" />

      {/* Neck + head */}
      <path d="M296 140 L310 158 L334 148 L320 126 Z" fill="#c98a63" />
      <g transform="rotate(-8 318 116)">
        <ellipse cx="318" cy="114" rx="34" ry="39" fill="url(#sc-skin)" />
        {/* ear */}
        <ellipse cx="292" cy="118" rx="8" ry="11" fill="#c58460" />
        {/* hair / helmet-like crop */}
        <path d="M282 112 C276 78 300 62 324 66 C350 70 362 92 354 118 C344 102 326 94 306 96 C296 98 288 104 282 112 Z" fill="#2f2430" />
        <path d="M326 70 C342 74 350 86 352 100" fill="none" stroke="#5a4656" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
        {/* sunglasses */}
        <path d="M316 108 L354 104 L352 122 C344 132 328 132 320 124 Z" fill="#2c2533" />
        <path d="M316 108 L298 111" stroke="#2c2533" strokeWidth="6" strokeLinecap="round" />
        <path d="M326 112 L342 110" stroke="#8a7e94" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        {/* nose + smile */}
        <path d="M352 122 L360 132 L350 138" fill="none" stroke="#c4825e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M334 144 C340 148 348 148 354 144" fill="none" stroke="#7e4a3a" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Tiny sparkles (route magic) */}
      <g className="scooter-svg__sparkles" fill="#fff1cf">
        <path d="M608 118 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4 z" opacity="0.8" />
        <path d="M82 112 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" opacity="0.6" />
        <circle cx="622" cy="292" r="4" opacity="0.6" />
      </g>
    </svg>
  );
}
