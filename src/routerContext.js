import { createContext, useContext } from "react";

export const RouterContext = createContext({ path: "/", navigate: () => {} });

export function useRouter() {
  return useContext(RouterContext);
}

export function isInternal(to) {
  return typeof to === "string" && to.startsWith("/") && !to.startsWith("//");
}
