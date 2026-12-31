import { expect, it } from "vitest";
import { cleanUrl } from "../lib/visits";
const b = "https://www.comparemats.co.uk";
it.each([["/prices?q=bricks+for+12+High+St", "/prices"], ["/list#l=abc", "/list"], ["/app/c/123-abc", "/app/c/saved"], ["/auth/callback?code=secret", "/auth/callback"], ["/?utm_source=facebook&utm_medium=x", "/?utm_source=facebook"], ["/?utm_source=me%40home.com", "/"]])("%s", (a, z) => expect(cleanUrl(b + a)).toBe(b + z));
