import HomeHeader from "@/src/features/home/components/HomeHeader";
import HomeSearchSection from "@/src/features/home/components/HomeSearchSection";
import BottomNav from "@/src/components/layout/BottomNav";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";

export const metadata = {
  title: "Home | WAYO Intercity",
};

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-[448px] flex-1 flex-col pb-[149px]">
        <HomeHeader />
        <main className="flex flex-1 flex-col gap-6">
          <HomeSearchSection />
        </main>
      </div>
      <BottomNav />
      <ApiModeBadge />
    </div>
  );
}
