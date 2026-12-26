export type Toast = { id: number; message: string };

const DURATION_MS = 3500;
let toasts: Toast[] = [];
let nextId = 0;
const listeners = new Set<() => void>();

function publish(next: Toast[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

/** Confirms a finished action; `Toaster` in the operator shell displays it. */
export function showToast(message: string) {
  const id = ++nextId;
  publish([...toasts, { id, message }]);
  setTimeout(() => publish(toasts.filter((toast) => toast.id !== id)), DURATION_MS);
}

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getToasts = () => toasts;
