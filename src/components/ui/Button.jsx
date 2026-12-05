const base =
  "inline-flex items-center justify-center gap-2 rounded font-semibold transition-all duration-200 min-h-[44px] px-6 py-3 text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:cursor-not-allowed";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-dark shadow-elevated hover:-translate-y-0.5",
  secondary:
    "bg-white text-primary border border-primary/20 hover:border-primary hover:bg-primary-50",
  ghost: "text-primary hover:bg-primary-50",
  onDark: "bg-white text-primary hover:bg-skyfield",
  onDarkGhost: "border border-white/30 text-white hover:bg-white/10",
};

export default function Button({
  as: Tag = "a",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Tag className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </Tag>
  );
}
