import { useId } from 'react'

export type VignetteId = 'matrimandir' | 'serenity' | 'white-town' | 'fireside'

type LocalVignetteProps = {
  id: VignetteId
  className?: string
}

export function LocalVignette({ id, className }: LocalVignetteProps) {
  const uid = `vignette-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id={`${uid}-dawn`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b241e" />
          <stop offset="0.52" stopColor="#33443a" />
          <stop offset="1" stopColor="#b56547" />
        </linearGradient>
        <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b241e" />
          <stop offset="0.55" stopColor="#3f5a52" />
          <stop offset="1" stopColor="#8b9688" />
        </linearGradient>
        <linearGradient id={`${uid}-street`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f2ea" />
          <stop offset="1" stopColor="#d9c9ad" />
        </linearGradient>
        <linearGradient id={`${uid}-fire`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b241e" />
          <stop offset="0.68" stopColor="#26332b" />
          <stop offset="1" stopColor="#4b3c2a" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#f6f2ea" stopOpacity="0.3" />
          <stop offset="1" stopColor="#f6f2ea" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${uid}-grain`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.2" cy="1.2" r="0.55" fill="#f6f2ea" opacity="0.12" />
        </pattern>
      </defs>

      {id === 'matrimandir' ? (
        <g>
          <rect width="400" height="500" fill={`url(#${uid}-dawn)`} />
          <circle cx="200" cy="210" r="156" fill={`url(#${uid}-glow)`} />
          <g
            fill="none"
            stroke="#f6f2ea"
            strokeOpacity="0.13"
            strokeWidth="1"
          >
            <circle cx="200" cy="210" r="138" />
            <circle cx="200" cy="210" r="118" />
            <circle cx="200" cy="210" r="98" />
            <circle cx="200" cy="210" r="78" />
          </g>
          <g
            stroke="#f6f2ea"
            strokeOpacity="0.18"
            strokeWidth="0.75"
            strokeLinecap="round"
          >
            {Array.from({ length: 24 }, (_, index) => {
              const angle = (index / 24) * Math.PI * 2
              const inner = 67
              const outer = index % 2 === 0 ? 93 : 82
              return (
                <line
                  key={index}
                  x1={200 + Math.cos(angle) * inner}
                  y1={210 + Math.sin(angle) * inner}
                  x2={200 + Math.cos(angle) * outer}
                  y2={210 + Math.sin(angle) * outer}
                />
              )
            })}
          </g>
          <circle cx="200" cy="210" r="57" fill="#ebe4d5" />
          <circle cx="200" cy="210" r="44" fill="#d7c8ad" />
          <circle cx="200" cy="210" r="24" fill="#9e7b4f" />
          <circle cx="200" cy="210" r="9" fill="#f6f2ea" opacity="0.92" />
          <path
            d="M0 390 C68 356 130 372 186 386 C252 402 318 374 400 346 L400 500 L0 500 Z"
            fill="#1b241e"
            opacity="0.9"
          />
          <g fill="none" stroke="#f6f2ea" strokeOpacity="0.2" strokeWidth="1">
            <path d="M-10 413 C78 384 146 398 212 407 C280 416 330 402 410 378" />
            <path d="M-10 438 C76 416 142 424 214 431 C286 438 342 424 410 403" />
            <path d="M40 500 C92 450 136 424 200 408 C264 392 320 406 374 444" />
          </g>
          <g fill="#1b241e">
            <ellipse cx="64" cy="360" rx="39" ry="22" />
            <ellipse cx="84" cy="343" rx="25" ry="17" />
            <rect x="61" y="362" width="4" height="55" />
            <ellipse cx="337" cy="351" rx="46" ry="24" />
            <ellipse cx="315" cy="332" rx="27" ry="18" />
            <rect x="334" y="353" width="4" height="67" />
            <ellipse cx="370" cy="383" rx="26" ry="16" />
            <rect x="369" y="385" width="3" height="48" />
          </g>
          <g stroke="#f6f2ea" strokeOpacity="0.28" fill="none">
            <path d="M178 432 C188 418 212 418 222 432" />
            <path d="M169 452 C186 428 214 428 231 452" />
          </g>
          <rect width="400" height="500" fill={`url(#${uid}-grain)`} />
        </g>
      ) : null}

      {id === 'serenity' ? (
        <g>
          <rect width="400" height="500" fill={`url(#${uid}-sea)`} />
          <circle cx="292" cy="112" r="48" fill="#f6f2ea" opacity="0.76" />
          <circle cx="292" cy="112" r="68" fill="none" stroke="#f6f2ea" strokeOpacity="0.12" />
          <g
            fill="none"
            stroke="#f6f2ea"
            strokeOpacity="0.26"
            strokeLinecap="round"
          >
            <path d="M-20 226 C48 201 106 246 172 223 C232 202 290 242 420 210" />
            <path d="M-20 258 C58 234 118 273 184 252 C250 231 318 270 420 246" />
            <path d="M-20 293 C54 267 120 308 190 286 C260 264 324 300 420 278" />
          </g>
          <path
            d="M0 335 C84 306 154 330 220 320 C292 309 344 325 400 303 L400 500 L0 500 Z"
            fill="#c8b99f"
          />
          <path
            d="M0 375 C80 350 160 372 240 358 C310 346 352 354 400 338 L400 500 L0 500 Z"
            fill="#e0d3bb"
            opacity="0.72"
          />
          <g transform="translate(196 305) rotate(18)">
            <ellipse cx="0" cy="0" rx="22" ry="105" fill="#b56547" />
            <ellipse cx="0" cy="0" rx="14" ry="92" fill="#f6f2ea" opacity="0.28" />
            <path d="M0 -100 L0 100" stroke="#1b241e" strokeOpacity="0.3" />
          </g>
          <path
            d="M104 337 C150 324 188 339 226 332"
            fill="none"
            stroke="#1b241e"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g stroke="#1b241e" strokeOpacity="0.42" fill="none" strokeLinecap="round">
            <path d="M76 174 C88 162 104 162 116 172" />
            <path d="M98 158 C108 148 122 148 132 156" />
          </g>
          <g fill="#1b241e">
            <ellipse cx="62" cy="306" rx="34" ry="12" />
            <ellipse cx="344" cy="321" rx="26" ry="9" />
          </g>
          <g stroke="#f6f2ea" strokeOpacity="0.22" fill="none">
            <path d="M56 397 C126 382 192 391 260 380" />
            <path d="M98 426 C164 412 234 419 302 408" />
          </g>
          <rect width="400" height="500" fill={`url(#${uid}-grain)`} />
        </g>
      ) : null}

      {id === 'white-town' ? (
        <g>
          <rect width="400" height="500" fill={`url(#${uid}-street)`} />
          <path d="M0 350 L400 350 L400 500 L0 500 Z" fill="#cdbfa7" />
          <path d="M0 350 L200 272 L400 350 L400 390 L200 315 L0 390 Z" fill="#ded1bb" />
          <g stroke="#8f4a34" strokeOpacity="0.28" fill="none">
            <path d="M0 390 L176 330 L400 400" />
            <path d="M0 422 L178 356 L400 430" />
            <path d="M0 458 L180 384 L400 462" />
          </g>
          <g>
            <rect x="0" y="94" width="142" height="256" fill="#b56547" />
            <rect x="14" y="112" width="112" height="238" fill="#c47859" />
            <rect x="32" y="72" width="80" height="22" fill="#8f4a34" />
            <g fill="#f6f2ea" fillOpacity="0.82">
              <rect x="32" y="142" width="28" height="54" rx="1" />
              <rect x="80" y="142" width="28" height="54" rx="1" />
              <rect x="32" y="224" width="28" height="72" rx="1" />
              <rect x="80" y="224" width="28" height="72" rx="1" />
            </g>
            <g stroke="#1b241e" strokeOpacity="0.3" fill="none">
              <path d="M32 169 H60 M80 169 H108" />
              <path d="M46 142 V196 M94 142 V196" />
              <path d="M32 260 H60 M80 260 H108" />
            </g>
            <rect x="18" y="204" width="106" height="5" fill="#1b241e" opacity="0.54" />
            <g stroke="#1b241e" strokeOpacity="0.5">
              <path d="M28 204 V218 M42 204 V218 M56 204 V218 M70 204 V218 M84 204 V218 M98 204 V218 M112 204 V218" />
            </g>
          </g>
          <g>
            <rect x="272" y="126" width="128" height="224" fill="#9e7b4f" />
            <rect x="286" y="142" width="100" height="208" fill="#b89362" />
            <rect x="300" y="106" width="72" height="20" fill="#7e5f3b" />
            <g fill="#f6f2ea" fillOpacity="0.8">
              <rect x="302" y="168" width="28" height="50" rx="1" />
              <rect x="342" y="168" width="28" height="50" rx="1" />
              <rect x="302" y="242" width="28" height="64" rx="1" />
              <rect x="342" y="242" width="28" height="64" rx="1" />
            </g>
            <rect x="292" y="228" width="88" height="5" fill="#1b241e" opacity="0.52" />
            <g stroke="#1b241e" strokeOpacity="0.5">
              <path d="M298 228 V240 M312 228 V240 M326 228 V240 M340 228 V240 M354 228 V240 M368 228 V240" />
            </g>
          </g>
          <g fill="none" stroke="#1b241e" strokeOpacity="0.65" strokeLinecap="round">
            <circle cx="186" cy="408" r="16" />
            <circle cx="238" cy="408" r="16" />
            <path d="M186 408 L204 376 L226 408 M204 376 H220 L238 408 M202 390 H222" />
            <path d="M202 390 L188 368 H178 M222 390 L242 368 H250" />
          </g>
          <g fill="#1b241e" opacity="0.7">
            <circle cx="188" cy="356" r="5" />
            <path d="M179 375 C180 364 196 364 197 375 L194 398 H182 Z" />
          </g>
          <g stroke="#1b241e" strokeOpacity="0.26" fill="none">
            <path d="M20 350 C64 338 112 342 154 350" />
            <path d="M258 350 C300 340 342 342 384 350" />
          </g>
          <rect width="400" height="500" fill={`url(#${uid}-grain)`} />
        </g>
      ) : null}

      {id === 'fireside' ? (
        <g>
          <rect width="400" height="500" fill={`url(#${uid}-fire)`} />
          <g fill="#f6f2ea" opacity="0.36">
            <circle cx="48" cy="58" r="1.4" />
            <circle cx="92" cy="36" r="1" />
            <circle cx="150" cy="74" r="1.2" />
            <circle cx="252" cy="42" r="1" />
            <circle cx="322" cy="88" r="1.4" />
            <circle cx="360" cy="48" r="0.9" />
            <circle cx="212" cy="104" r="0.8" />
          </g>
          <circle cx="310" cy="96" r="38" fill="#f6f2ea" opacity="0.08" />
          <path
            d="M0 410 C62 388 122 398 184 405 C254 413 326 392 400 368 L400 500 L0 500 Z"
            fill="#141b16"
          />
          <g fill="#1b241e">
            <ellipse cx="64" cy="360" rx="44" ry="23" />
            <ellipse cx="86" cy="340" rx="28" ry="18" />
            <rect x="61" y="360" width="4" height="67" />
            <ellipse cx="344" cy="349" rx="46" ry="24" />
            <ellipse cx="320" cy="330" rx="28" ry="18" />
            <rect x="341" y="351" width="4" height="78" />
          </g>
          <path
            d="M142 438 L142 356 C142 303 258 303 258 356 L258 438 Z"
            fill="#262d26"
            stroke="#f6f2ea"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <path
            d="M160 438 L160 362 C160 324 240 324 240 362 L240 438 Z"
            fill="#b56547"
            opacity="0.3"
          />
          <g>
            <path
              d="M200 422 C174 396 188 376 200 362 C212 384 226 394 200 422 Z"
              fill="#b56547"
            />
            <path
              d="M200 416 C188 399 196 387 202 377 C210 391 214 403 200 416 Z"
              fill="#9e7b4f"
            />
            <path
              d="M200 408 C194 398 198 391 201 385 C205 394 207 401 200 408 Z"
              fill="#f6f2ea"
              opacity="0.64"
            />
          </g>
          <g stroke="#1b241e" strokeWidth="8" strokeLinecap="round">
            <path d="M166 430 L232 440" />
            <path d="M168 442 L226 428" />
          </g>
          <g fill="#1b241e">
            <path d="M92 438 L92 386 C92 372 138 372 138 386 L138 438 Z" opacity="0.85" />
            <path d="M88 386 C88 374 142 374 142 386" fill="none" stroke="#1b241e" strokeWidth="7" />
            <path d="M268 438 L268 392 C268 380 310 380 310 392 L310 438 Z" opacity="0.85" />
            <path d="M264 392 C264 381 314 381 314 392" fill="none" stroke="#1b241e" strokeWidth="7" />
          </g>
          <g>
            <path d="M318 438 L318 418 H352 L352 438" fill="#ebe4d5" opacity="0.86" />
            <path d="M322 422 C322 416 348 416 348 422" fill="none" stroke="#ebe4d5" strokeOpacity="0.7" />
            <path d="M354 426 C366 426 366 438 354 438" fill="none" stroke="#ebe4d5" strokeOpacity="0.7" />
            <g stroke="#ebe4d5" strokeOpacity="0.35" fill="none" strokeLinecap="round">
              <path d="M328 410 C323 403 333 399 328 392" />
              <path d="M340 410 C335 403 345 399 340 392" />
            </g>
          </g>
          <rect width="400" height="500" fill={`url(#${uid}-grain)`} />
        </g>
      ) : null}
    </svg>
  )
}
