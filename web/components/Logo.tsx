import React from "react";

interface LogoProps {
  variant?: "full" | "monogram" | "wordmark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Logo ZwaBillet inspiré de l'esthétique minimaliste Calvin Klein (Noir & Blanc).
 */
export function Logo({
  variant = "full",
  size = "md",
  className = "",
}: LogoProps) {
  if (variant === "wordmark") {
    const textSizes = {
      sm: "text-sm tracking-[0.35em]",
      md: "text-lg tracking-[0.42em]",
      lg: "text-2xl tracking-[0.48em]",
    };
    return (
      <span
        className={`inline-block font-sans font-semibold uppercase text-zinc-950 dark:text-white ${textSizes[size]} ${className}`}
      >
        ZWABILLET
      </span>
    );
  }

  const dimensions = {
    sm: 44,
    md: 80,
    lg: 140,
  };
  const px = dimensions[size];

  return (
    <div
      className={`inline-flex select-none items-center justify-center ${className}`}
      aria-label="ZwaBillet RDC"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 600 600"
        width={px}
        height={px}
        className="text-zinc-950 dark:text-white"
      >
        <path
          d="M 70 70 H 530 V 276 A 24 24 0 0 0 530 324 V 530 H 70 V 324 A 24 24 0 0 0 70 276 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />

        <path
          d="M 135 225 H 275 V 247 L 171 393 H 278 V 418 H 130 V 396 L 234 250 H 135 Z"
          fill="currentColor"
        />
        <path
          d="M 302 145 H 398 C 442 145 468 168 468 208 C 468 237 451 259 424 270 C 458 280 478 306 478 343 C 478 390 446 418 396 418 H 302 Z
             M 334 174 V 259 H 392 C 421 259 436 242 436 214 C 436 188 420 174 392 174 Z
             M 334 286 V 389 H 395 C 428 389 446 372 446 341 C 446 307 425 286 390 286 Z"
          fill="currentColor"
        />

        {variant === "full" && (
          <>
            <rect
              x="95"
              y="274"
              width="410"
              height="48"
              className="fill-white dark:fill-zinc-950"
            />
            <line
              x1="115"
              y1="274"
              x2="485"
              y2="274"
              stroke="currentColor"
              strokeWidth="2"
            />
            <line
              x1="115"
              y1="322"
              x2="485"
              y2="322"
              stroke="currentColor"
              strokeWidth="2"
            />
            <text
              x="306"
              y="306"
              textAnchor="middle"
              fontSize="22"
              fontWeight="600"
              letterSpacing="0.42em"
              fill="currentColor"
              style={{
                fontFamily:
                  '"Futura", "ITC Avant Garde Gothic", "Century Gothic", sans-serif',
              }}
            >
              ZWABILLET
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
