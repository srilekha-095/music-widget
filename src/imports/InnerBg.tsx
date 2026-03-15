export default function InnerBg() {
  return (
    <div className="relative size-full" data-name="inner-bg">
      <div className="absolute inset-[-1.82%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 228 228">
          <g filter="url(#filter0_f_1_18)" id="inner-bg" opacity="0.7">
            <rect fill="var(--fill-0, #7E387F)" height="220" rx="110" width="220" x="4" y="4" />
            <g filter="url(#filter1_f_1_18)" id="Ellipse 1">
              <ellipse cx="113.5" cy="114" fill="var(--fill-0, #D9D9D9)" fillOpacity="0.7" rx="33.5" ry="32" />
            </g>
            <circle cx="113.5" cy="113.5" fill="var(--fill-0, #D9D9D9)" fillOpacity="0.2" id="Ellipse 2" r="6.5" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="228" id="filter0_f_1_18" width="228" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend in="SourceGraphic" in2="BackgroundImageFix" mode="normal" result="shape" />
              <feGaussianBlur result="effect1_foregroundBlur_1_18" stdDeviation="2" />
            </filter>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="72" id="filter1_f_1_18" width="75" x="76" y="78">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend in="SourceGraphic" in2="BackgroundImageFix" mode="normal" result="shape" />
              <feGaussianBlur result="effect1_foregroundBlur_1_18" stdDeviation="2" />
            </filter>
          </defs>
        </svg>
      </div>
    </div>
  );
}