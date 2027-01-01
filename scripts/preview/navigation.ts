import { useSyncExternalStore } from "react";

let current = read();
function read() {
  const name = location.hash.slice(1);
  return name === "" || name === "home" ? "/" : `/${name.replaceAll("--", "/")}`;
}
const listeners = new Set<() => void>();
addEventListener("hashchange", () => {
  // A heading inside the page, not another page.
  if (document.getElementById(location.hash.slice(1))) return;
  current = read();
  listeners.forEach((l) => l());
  scrollTo(0, 0);
});
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const usePathname = () => useSyncExternalStore(subscribe, () => current);
