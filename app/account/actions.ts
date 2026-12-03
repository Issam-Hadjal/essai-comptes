"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Signs out on the server: the plugin nextCookies (lib/auth.ts) removes the cookies.
export async function signOut() {
  const request = await headers();
  await auth().api.signOut({ headers: request });
  redirect("/");
}
