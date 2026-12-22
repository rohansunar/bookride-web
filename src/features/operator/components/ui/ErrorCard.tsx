export default function ErrorCard({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="break-words rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-5 text-red-800"
    >
      {message}
    </div>
  );
}
