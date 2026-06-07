import { cookies } from "next/headers";

export type Lang = "ml" | "en";

export function getLang(): Lang {
  const cookieStore = cookies();
  const val = cookieStore.get("lang")?.value;
  return val === "en" ? "en" : "ml";
}
