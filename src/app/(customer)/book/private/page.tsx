import { Suspense } from "react";
import SearchResults from "@/src/features/booking/components/SearchResults";
import ApiModeBadge from "@/src/components/shared/ApiModeBadge";

export const metadata = {
  title: "Private Cab Search | WAYO Intercity",
};

export default function PrivateSearchPage() {
  return (
    <>
      <Suspense>
        <SearchResults mode="private" />
      </Suspense>
      <ApiModeBadge />
    </>
  );
}
