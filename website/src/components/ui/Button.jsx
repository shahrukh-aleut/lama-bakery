import { useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";

const VARIANTS = {
  gold: "bg-[linear-gradient(135deg,#E8C48A,#D4A055_55%,#B8863B)] text-white shadow-[0_10px_24px_-8px_rgba(184,134,59,0.55)] hover:shadow-[0_18px_40px_-10px_rgba(184,134,59,0.65)]",
  choco: "bg-[linear-gradient(135deg,#6B3012,#3E1A08)] text-[#FFF8F0] shadow-[0_10px_24px_-8px_rgba(62,26,8,0.5)] hover:shadow-[0_18px_40px_-10px_rgba(62,26,8,0.6)]",
  outline:
    "border border-[#6B3012] bg-white/70 text-[#6B3012] backdrop-blur hover:bg-[#6B3012] hover:text-white",
  glass:
    "border border-white/45 bg-white/12 text-white backdrop-blur-md hover:bg-white/22",
  whatsapp:
    "bg-[#25D366] text-white shadow-[0_10px_24px_-8px_rgba(37,211,102,0.6)] hover:bg-[#1fbe5a]",
};

const SIZES = {
  sm: "px-4 py-2 text-xs sm:text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-sm sm:px-9 sm:py-4 sm:text-base",
};

/**
 * Button — pill CTA with ripple, shine sweep, hover lift and optional icon motion.
 *
 * Renders an <a> for `href`, a router <Link> for `to`, otherwise a <button>.
 */
export default function Button({
  children,
  variant = "choco",
  size = "md",
  icon = null,
  iconClass = "",
  trailingIcon = null,
  shine = true,
  pulse = false,
  className = "",
  href,
  to,
  onClick,
  ...rest
}) {
  const [ripples, setRipples] = useState([]);
  const reduce = useReducedMotion();

  const classes = [
    "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold",
    "transition-[transform,box-shadow,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
    VARIANTS[variant],
    SIZES[size],
    shine ? "shine" : "",
    pulse ? "anim-soft-pulse" : "",
    className,
  ].join(" ");

  const spawnRipple = (event) => {
    if (reduce) return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = {
      id: Date.now() + Math.random(),
      left: event.clientX - rect.left - size / 2,
      top: event.clientY - rect.top - size / 2,
      size,
    };
    setRipples((prev) => [...prev, ripple]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
    }, 650);
  };

  const handleClick = (event) => {
    spawnRipple(event);
    onClick?.(event);
  };

  const inner = (
    <>
      {icon ? <span className={iconClass}>{icon}</span> : null}
      <span className="relative z-10">{children}</span>
      {trailingIcon ? (
        <span className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-1">
          {trailingIcon}
        </span>
      ) : null}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-white/45"
          style={{
            left: r.left,
            top: r.top,
            width: r.size,
            height: r.size,
            animation: "ripple 0.65s cubic-bezier(0.22,1,0.36,1) forwards",
          }}
        />
      ))}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} onClick={handleClick} {...rest}>
        {inner}
      </Link>
    );
  }

  if (href) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        onClick={handleClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {inner}
      </a>
    );
  }

  return (
    <button type="button" className={classes} onClick={handleClick} {...rest}>
      {inner}
    </button>
  );
}