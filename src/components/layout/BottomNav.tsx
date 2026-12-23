import SupportContacts from "./SupportContacts";

/** Bottom bar with the support contacts. Sticky, so it never covers the page content. */
export default function BottomNav() {
  return (
    <nav
      aria-label="Support"
      className="sticky bottom-0 z-50 border-t border-line bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2"
    >
      <div className="mx-auto flex w-full max-w-[448px] items-center justify-center">
        <SupportContacts />
      </div>
    </nav>
  );
}
