type AuthAlertProps = {
  tone?: "error" | "warning";
  children: React.ReactNode;
};

const TONES = {
  error: "border-red-200 bg-red-50 text-red-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
};

export default function AuthAlert({ tone = "error", children }: AuthAlertProps) {
  return (
    <div
      role="alert"
      className={`break-words rounded-xl border p-3 text-sm leading-5 ${TONES[tone]}`}
    >
      {children}
    </div>
  );
}
