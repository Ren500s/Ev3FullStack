import { products } from "../data/products";
import { users } from "../data/users";
import { KEYS, readRaw, writeBatch } from "./storage";
export function initializeData() {
  const changes = [
    [KEYS.products, products],
    [KEYS.users, users],
  ].filter(([key]) => readRaw(key) === null);
  if (changes.length) writeBatch(changes);
}
