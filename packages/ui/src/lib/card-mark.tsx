/** Mastercard's two circles, in their own colours on every theme. Drawn in a 48 by 32 box. `edge` keeps them apart from a red or orange card. */
export const TwoCircles = ({ edge }: { edge?: boolean }) => (
  <g>
    {edge ? <path d="M24 8.206a9 9 0 1 0 0 15.588a9 9 0 1 0 0-15.588z" fill="#fff" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /> : null}
    <circle cx="19.5" cy="16" r="9" fill="#eb001b" />
    <circle cx="28.5" cy="16" r="9" fill="#f79e1b" />
    <path d="M24 8.206a9 9 0 0 1 0 15.588a9 9 0 0 1 0-15.588z" fill="#ff5f00" />
  </g>
);
