import { useSyncExternalStore } from "react";
import { parseStored, readRaw, subscribe } from "./storage";
export function useStored(key, fallback = null) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key));
  return { value: parseStored(key, raw, fallback), revision: raw };
}
