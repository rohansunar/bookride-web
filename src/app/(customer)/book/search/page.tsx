import { Suspense } from "react";
import SearchResults from "@/src/features/booking/components/SearchResults";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";

export const metadata = {
  title: "Search Rides | WAYO Intercity",
};

export default function SearchPage() {
  return (
    <>
      <Suspense>
        <SearchResults />
      </Suspense>
      <ApiModeBadge />
    </>
  );
}
