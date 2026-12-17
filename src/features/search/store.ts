import { createJsonStore } from "@/src/lib/storage/json-store";
import { searchRequestSchema } from "./schema";

// The current search stays tab-scoped so it never has to travel in the URL.
export const searchStore = createJsonStore("wayo_search", searchRequestSchema);
