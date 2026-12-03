import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

describe("proxy", () => {
  it("sends a visitor without a session to the sign-in page, then back", () => {
    const response = proxy(new NextRequest("https://essai.example/account"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://essai.example/sign-in?next=%2Faccount");
  });

  it("lets a request with a session cookie through, the page checks the session", () => {
    const request = new NextRequest("https://essai.example/account", {
      headers: { cookie: "__Secure-better-auth.session_token=abc.def" },
    });
    expect(proxy(request).headers.get("x-middleware-next")).toBe("1");
  });
});
