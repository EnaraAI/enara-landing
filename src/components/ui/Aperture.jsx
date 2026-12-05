// Decorative rendering of the ENARA four-petal "aperture" mark, used as a
// subtle background watermark per the brand's Cognitive Infrastructure design system.
export default function Aperture({ className = "", opacity = 0.06 }) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ opacity }}
    >
      <path
        fill="currentColor"
        d="M25 25 H100 A75 75 0 0 1 25 100 Z
           M175 25 H100 A75 75 0 0 0 175 100 Z
           M25 175 H100 A75 75 0 0 0 25 100 Z
           M175 175 H100 A75 75 0 0 1 175 100 Z"
      />
    </svg>
  );
}
