import { useContent } from "../../data/index.js";

// Fraction bars the tutor "draws" while explaining 3/4 vs 2/3. On the Arabic
// site the drawing is mirrored so the bars fill from the right.
export default function FractionBars() {
  const label = useContent().ui.visual.fractionAria;
  return (
    <svg viewBox="0 0 264 110" role="img" aria-label={label} className="h-auto w-full rtl:-scale-x-100">
      <rect x="2" y="8" width="195" height="36" rx="3" className="fill-primary" />
      <rect x="2" y="8" width="260" height="36" rx="3" fill="none" stroke="#111C2C" strokeWidth="2" />
      <path d="M67 8v36M132 8v36M197 8v36" stroke="#111C2C" strokeWidth="2" />
      <rect x="2" y="66" width="173" height="36" rx="3" className="fill-primary-soft" />
      <rect x="2" y="66" width="260" height="36" rx="3" fill="none" stroke="#111C2C" strokeWidth="2" />
      <path d="M88.7 66v36M175.3 66v36" stroke="#111C2C" strokeWidth="2" />
    </svg>
  );
}
