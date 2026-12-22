import Link from "next/link";

type WayoLogoProps = {
  href?: string;
  subtitle?: string;
  tone?: "default" | "inverted";
  size?: "md" | "lg";
  className?: string;
};

export default function WayoLogo({
  href = "/",
  subtitle,
  tone = "default",
  size = "md",
  className = "",
}: WayoLogoProps) {
  const inverted = tone === "inverted";
  const markSize = size === "lg" ? "size-11 text-xl" : "size-10 text-lg";

  return (
    <Link href={href} className={`flex items-center gap-3 ${className}`}>
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center rounded-xl font-bold ${markSize} ${
          inverted ? "bg-white/15 text-white" : "bg-brand text-white"
        }`}
      >
        W
      </span>
      <span className="min-w-0">
        <b className={`block text-base leading-5 ${inverted ? "text-white" : "text-ink"}`}>
          WAYO
        </b>
        {subtitle && (
          <small
            className={`block truncate text-xs leading-4 ${
              inverted ? "text-white/70" : "text-muted"
            }`}
          >
            {subtitle}
          </small>
        )}
      </span>
    </Link>
  );
}
