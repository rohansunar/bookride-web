import GoogleMark from "./GoogleMark";

type GoogleSignInButtonProps = {
  loading: boolean;
  onClick: () => void;
  idleLabel?: string;
  loadingLabel?: string;
};

export default function GoogleSignInButton({
  loading,
  onClick,
  idleLabel = "Continue with Google",
  loadingLabel = "Connecting to Google…",
}: GoogleSignInButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-busy={loading}
      className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink shadow-sm transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-wait disabled:opacity-60"
    >
      <GoogleMark />
      {loading ? loadingLabel : idleLabel}
    </button>
  );
}
