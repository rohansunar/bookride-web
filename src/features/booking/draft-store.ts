import { createJsonStore } from "@/src/lib/storage/json-store";
import { draftSchema } from "./schema";

export const draftStore = createJsonStore("wayo_booking_draft", draftSchema);
