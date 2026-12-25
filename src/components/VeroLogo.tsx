"use client";

interface VeroLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  stacked?: boolean;
}

export function VeroLogo({
  variant = "light",
  showTagline = true,
  size = "md",
  stacked = false,
}: VeroLogoProps) {
  const isDarkSurface = variant === "dark";
  const primaryColor = isDarkSurface ? "#FFFFFF" : "#101D32";
  const taglineColor = isDarkSurface ? "#CBD5E1" : "#687386";

  const iconSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize =
    size === "sm"
      ? "text-xl"
      : size === "lg"
      ? "text-3xl"
      : "text-[1.65rem]";
  const taglineSize =
    size === "sm"
      ? "text-[7px] tracking-[0.18em]"
      : size === "lg"
      ? "text-[10px] tracking-[0.22em]"
      : "text-[8px] tracking-[0.19em]";

  return (
    <span
      className={`inline-flex ${
        stacked ? "flex-col items-center gap-1.5 text-center" : "items-center gap-2.5"
      }`}
    >
      {/* Crisp dual-wing geometric V mark inspired by VERO brand sheet */}
      <svg
        viewBox="0 0 64 56"
        className={`${iconSize} shrink-0`}
        fill="none"
        aria-hidden="true"
      >
        {/* Left Midnight Navy / White wing */}
        <path
          d="M4 6 L22 6 L33 34 L25 52 Z"
          fill={primaryColor}
        />
        {/* Right Editorial Red wing */}
        <path
          d="M43 6 L60 6 L33 44 L26 28 Z"
          fill="#C73535"
        />
        {/* Subtle crisp center bevel triangle */}
        <path
          d="M25 52 L33 34 L38 40 L25 52 Z"
          fill={isDarkSurface ? "#0D1729" : "#FFFFFF"}
          opacity="0.18"
        />
      </svg>

      <span className={`flex flex-col leading-none ${stacked ? "items-center" : ""}`}>
        <span
          className={`font-brand ${textSize} font-extrabold tracking-[0.06em] leading-none`}
          style={{ color: primaryColor }}
        >
          VERO
        </span>
        {showTagline && (
          <span
            className={`mt-1 font-semibold uppercase leading-none ${taglineSize}`}
            style={{ color: taglineColor }}
          >
            TRUTH WITHOUT BORDERS.
          </span>
        )}
      </span>
    </span>
  );
}

