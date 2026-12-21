// Shared plates are defined once for the table, history and deck previews.
export function RoyalMint() {
  return <>
    <pattern id="hairline" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 0V3" stroke="#301f14" strokeWidth="1.55"/></pattern>
    <pattern id="hairlight" width="3.3" height="3.3" patternUnits="userSpaceOnUse" patternTransform="rotate(39)"><path d="M0 0V4" stroke="#301f14" strokeWidth=".93"/></pattern>
    <pattern id="burin" width="2.65" height="2.65" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><path d="M0 0V3" stroke="#271b11" strokeWidth="1.12"/></pattern>
    <pattern id="burin2" width="2.25" height="2.25" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><path d="M0 0V3" stroke="#291e17" strokeWidth="1.2"/></pattern>
    <pattern id="gilt" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-46)"><path d="M0 0V4" stroke="#6b3815" strokeWidth="1.45"/></pattern>
    <g id="royal-coin" stroke="currentColor" fill="#fff">
     <circle r="48" strokeWidth="1.764"/>
     <circle r="45.4" strokeWidth="0.84" fill="#fff"/>
     <circle r="43.1" strokeWidth="2.1" strokeLinecap="round" strokeDasharray=".1 4.13" fill="none"/>
     <circle r="40.2" strokeWidth="1.008"/>
     <circle r="38.6" strokeWidth="0.672" fill="#fff"/>
     <circle r="37.6" fill="url(#gilt)" stroke="none"/>
     <path d="M-22 -8Q0 -5 22 -8L21 11Q20 23 0 32Q-20 23 -21 11Z" strokeWidth="1.68" fill="#fff"/>
     <path d="M-19 -5L0 -4V27Q-18 20 -18 10ZM0 -4L19 -5L18 9H0Z" fill="currentColor"/>
     <path d="M-18 9H18M0 -4V27" fill="none" strokeWidth="1.68"/>
     <path d="M-18 9H0V27Q-14 22 -18 9Z" fill="#fff"/>
     <path d="M0 9H18Q17 20 0 27Z" fill="currentColor"/>
     <path d="M-13 10V17M-9 10V21M-5 10V23M6 -4V8M10 -4V8M14 -4V8" strokeWidth="1.806"/>
     <g stroke="none" fill="#fff">
     <path d="M-15 6V-1H-13V1H-12V-2H-9V1H-8V-1H-6V6H-9V4Q-10.5 2 -12 4V6Z"/>
     <path d="M7 11L8.6 14.4L12.4 14.7L9.5 17.1L10.4 21L7 19L3.6 21L4.5 17.1L1.6 14.7L5.4 14.4Z"/>
     </g>
     <path d="M-16 -12L-22 -23L-12 -18L-10 -26L-5 -20L0 -29L5 -20L10 -26L12 -18L22 -23L16 -12Z" fill="currentColor" strokeLinejoin="round" strokeWidth="1.386"/>
     <path d="M-17 -12Q0 -14 17 -12L17 -9Q0 -11 -17 -9Z" fill="#fff"/>
     <path d="M0 -32V-25M-3 -29H3" strokeWidth="1.68"/>
     <path d="M-13 -16L-10 -19L-8 -16L-10 -14ZM-2.5 -17L0 -21L2.5 -17L0 -15ZM8 -16L10 -19L13 -16L10 -14Z" fill="#fff" stroke="none"/>
     <g id="mint-leaf" fill="currentColor" strokeWidth="0.462">
      <path d="M-8 33Q-32 24 -29 -5" fill="none" strokeWidth="1.134"/>
      <path d="M-29 -1Q-34 -7 -26 -17Q-25 -7 -29 -1M-29 9Q-36 6 -35 -6Q-30 -2 -29 9M-26 18Q-33 17 -35 7Q-29 9 -26 18M-21 25Q-31 24 -32 17Q-25 19 -21 25M-11 32Q-19 33 -25 26Q-17 26 -11 32M-29 7Q-28 -2 -25 -4Q-23 1 -29 7M-25 20Q-27 14 -24 10Q-21 15 -25 20M-18 28Q-22 23 -21 20Q-16 23 -18 28"/>
     </g>
     <use href="#mint-leaf" transform="scale(-1 1)"/>
     <path d="M-45 10Q-26 51 14 45A47 47 0 0 0 47 1A48 48 0 0 1 -45 10" fill="currentColor" stroke="none"/>
    </g>
    <g id="rapier" stroke="currentColor" fill="#fff" strokeLinejoin="round" strokeWidth="1.26">
     <path d="M0 -65L7 -33L6 25H-6L-7 -33Z" fill="#fff" strokeWidth="1.932"/>
     <path d="M0 -60V23H6L7 -33Z" fill="url(#hairlight)"/>
     <path d="M0 -60V23H6L7 -33Z" fill="url(#burin)" strokeWidth="0.672"/>
     <path d="M-4.5 -29L-3.5 18M2 -26V17" strokeWidth="0.672" fill="none"/>
     <path d="M-5 8L0 14L5 8V23H-5Z" fill="url(#burin2)"/>
     <path d="M-4 29L-4.5 52L0 55L4.5 52L4 29" fill="currentColor" strokeWidth="1.764"/>
     <path d="M-4 36L4 33M-4 40L4 37M-4 44L4 41M-4 48L4 45M-4 52L4 49" stroke="#fff" strokeWidth="1.176"/>
     <path d="M-6 50H6V54H-6ZM0 54C-10 54 -9 63 0 67C9 63 10 54 0 54Z" strokeWidth="1.596"/>
     <path d="M0 54V66Q11 57 0 54" fill="url(#burin)" strokeWidth="0.672"/>
     <path d="M-5 28Q-22 25 -25 16Q-28 11 -33 16Q-38 21 -32 24Q-28 26 -27 21Q-25 28 -8 33H8Q25 28 27 21Q28 26 32 24Q38 21 33 16Q28 11 25 16Q22 25 5 28Z" strokeWidth="1.68"/>
     <path d="M-28 18Q-25 26 -8 30M28 18Q25 26 8 30" fill="none" strokeWidth="0.756"/>
     <path d="M-8 24L0 19L8 24L6 33L0 36L-6 33Z" strokeWidth="1.554"/>
     <path d="M0 22L5 27L0 32L-5 27Z" fill="currentColor" strokeWidth="1.134"/>
    </g>
    <g id="chalice" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.344" fill="#fff">
     <g id="ear" fill="#fff" strokeWidth="1.764">
      <path d="M-31 -37C-56 -51 -58 -19 -42 -10C-28 -3 -30 6 -21 6L-17 0C-33 -2 -31 -13 -41 -16C-54 -24 -48 -42 -39 -33C-47 -29 -41 -21 -35 -26Z"/>
      <path d="M-45 -38C-54 -34 -51 -19 -40 -13" strokeWidth="0.714" fill="none"/>
     </g>
     <use href="#ear" transform="scale(-1 1)"/>
     <path d="M-25 49Q-5 41 -6 27L-10 20L-6 11H6L10 20L6 27Q5 41 25 49Z" strokeWidth="1.68"/>
     <path d="M0 20V48H21Q4 40 6 24Z" fill="url(#burin2)" strokeWidth="0.504"/>
     <path d="M-16 46Q-5 41 -4 33M12 46Q2 39 2 32" fill="none" strokeWidth="0.756"/>
     <path d="M-25 48H25L30 53H-30Z" strokeWidth="1.68"/>
     <path d="M-30 53H29V56H-30Z" fill="currentColor"/>
     <path d="M-9 9Q-11 12 -5 15H5Q11 12 9 9Z"/>
     <path d="M-6 16Q-19 21 -5 26H5Q19 21 6 16Z" fill="currentColor"/>
     <path d="M-8 27H8V30H-8Z"/>
     <path d="M-35 -45C-34 -9 -29 5 0 12C29 5 34 -9 35 -45Z" fill="url(#hairline)" strokeWidth="2.016"/>
     <path d="M-32 -43C-30 -5 -20 3 -8 6C-21 -7 -22 -22 -21 -43Z" fill="url(#hairlight)" stroke="none"/>
     <path d="M13 -44Q18 -9 3 10Q33 2 35 -44Z" fill="url(#burin)" stroke="none"/>
     <path d="M-28 -15Q-12 -7 28 -15Q20 6 0 10Q-22 5 -28 -15Z"/>
     <path d="M-20 -10Q-10 4 -7 4M-10 -8Q-5 5 -1 6M20 -10Q10 4 7 4M10 -8Q5 5 1 6M0 -8V8" fill="none" strokeWidth="1.47"/>
     <path d="M-33 -34Q0 -28 33 -34L32 -29Q0 -23 -32 -29ZM-31 -19Q0 -12 31 -19L29 -14Q0 -7 -29 -14Z"/>
     <path d="M-6 -21L0 -26L6 -21L0 -16ZM-20 -23L-15 -27L-11 -22L-15 -18ZM20 -23L15 -27L11 -22L15 -18ZM-30 -25L-27 -28L-24 -24L-26 -21ZM30 -25L27 -28L24 -24L26 -21Z" strokeWidth="0.798" fill="#fff"/>
     <path d="M-38 -49Q0 -56 38 -49V-43Q0 -37 -38 -43Z" strokeWidth="1.764"/>
     <path d="M-37 -49Q0 -43 37 -49M-32 -38Q0 -33 32 -38" fill="none" strokeWidth="0.84"/>
    </g>
    <g id="branch" stroke="currentColor" fill="url(#hairlight)" strokeWidth="1.764" strokeLinejoin="round">
     <path d="M-7 59L-6 33L-10 28L-10 23L-7 17L-10 2L-22 -9L-21 -16L-13 -13L-15 -33L-20 -39L-16 -53Q-7 -62 8 -57L16 -49L14 -36L18 -31L14 -20L13 -4L21 -11L23 -3L13 7L8 31L7 56Q-1 64 -7 59Z" strokeWidth="2.1"/>
     <path d="M-16 -51Q0 -45 12 -51L8 -56Q-9 -60 -16 -51" fill="#fff" strokeWidth="1.26"/>
     <path d="M-11 -52Q-6 -56 6 -54L-4 -52" strokeWidth="0.756" fill="none"/>
     <path d="M-12 -47Q-9 -22 -3 -5L-4 10L-8 0L-14 -24L-11 -28L-16 -45Z" fill="url(#hairlight)" stroke="none"/>
     <path d="M3 -48Q2 -33 7 -28Q3 -14 6 0L1 10L1 34L-3 58L7 57L8 30L13 6L22 -3L20 -9L12 -3L14 -20L18 -30L13 -35L14 -48Z" fill="url(#burin)" strokeWidth="0.756"/>
     <path d="M-8 -45Q-6 -19 -2 -20Q2 -20 0 -38L4 -46M-1 -32L-3 -43M-10 -21Q-6 -14 -3 -14M6 -20Q-1 -15 4 -5M-17 -10L-4 2L-2 23L-6 32M16 0L7 9L4 29M2 13L0 27M-3 33L-4 53M4 35L2 57M-8 24L-6 27" fill="none" strokeWidth="1.05"/>
     <path d="M-8 -9C-5 -16 3 -12 1 -5C0 2 -9 -4 -8 -9Z" fill="url(#hairlight)" strokeWidth="1.05"/>
     <path d="M-5 -8Q-3 -12 -2 -5Q-4 -3 -5 -8" fill="currentColor" strokeWidth="0.84"/>
     <path d="M-8 47L8 44V49L-8 52ZM-9 53L8 50V55L-8 58Z" fill="#fff" strokeWidth="1.176"/>
    </g>
    <g id="sprig" stroke="currentColor" fill="url(#hairlight)" strokeWidth="1.428">
     <path d="M0 0Q-8 -22 -28 -28Q-26 -10 0 0ZM-14 -18Q-22 -37 -8 -50Q-1 -34 -14 -18Z"/>
     <path d="M-3 -3L-23 -24M-6 -8L-16 -10M-12 -12L-21 -14M-17 -17L-24 -19M-13 -12L-13 -20M-19 -18L-19 -23M-14 -17L-10 -43M-12 -28L-16 -34M-11 -34L-14 -39M-12 -26L-8 -30M-11 -31L-7 -36" strokeWidth="0.882" fill="none"/>
    </g>
    <g id="OROS" transform="translate(50 73) scale(.715)"><use href="#royal-coin" /></g>
    <g id="ESPADAS" transform="translate(50 73) rotate(29) scale(.795)"><use href="#rapier" /></g>
    <g id="COPAS" transform="translate(50 73) scale(.604)"><use href="#chalice" /></g>
    <g id="BASTOS" transform="translate(50 73) rotate(24) scale(.789)">
      <use href="#branch" />
      <use href="#sprig" transform="translate(-15 -12) rotate(-7) scale(.78)" />
    </g>
  </>
}
