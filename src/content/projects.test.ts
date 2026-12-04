import { describe, expect, it } from "vitest";
import {
  draughtsCapture,
  jwtDrawing,
  picktimeDrawing,
  projectCards,
} from "@/content/projects";
import { captureFaults } from "@/lib/draughts";

// The made-up key that signed the drawing's token. It is here, not in the content, so it
// never ships in the page's script.
const signingKey = "made-up key for the home page drawing";

// Base64url to text, with the browser's atob.
const decode = (part: string) =>
  atob(part.replaceAll("-", "+").replaceAll("_", "/"));

const readPart = (part: string) =>
  JSON.parse(decode(part)) as Record<string, unknown>;

// The HS256 signature of a token's first two parts, in base64url, with Web Crypto.
async function sign(text: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(signingKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(text)),
  );
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

describe("the project cards", () => {
  it("show the three featured projects in the spec's order (spec section 6.1.5)", () => {
    expect(projectCards.map((card) => card.name)).toEqual([
      "JWT Validator",
      "Draughts Game",
      "Picktime Automation",
    ]);
  });
});

// Test 17: the Draughts card shows a legal capture under the house rules.
describe("the Draughts drawing (test 17)", () => {
  it("is a legal capture: dark squares, light moving up, a light man jumping a dark man to an empty square", () => {
    expect(captureFaults(draughtsCapture)).toEqual([]);
  });
});

// Each detail is accurate (spec section 6.5, item 6): the token passes the four checks the
// drawing ticks.
describe("the JWT Validator drawing", () => {
  const { header, payload, signature } = jwtDrawing.token;

  it("WithSigningKeyFromSecret: the HS256 signature matches the key", async () => {
    expect(readPart(header)).toEqual({ alg: "HS256", typ: "JWT" });

    expect(signature).toBe(await sign(`${header}.${payload}`));
  });

  it("WithIssuer and WithAudience: the claims match", () => {
    expect(readPart(payload)).toMatchObject({
      iss: jwtDrawing.issuer,
      aud: jwtDrawing.audience,
    });
  });

  it("WithExpiryDate: the token is still valid in 2099", () => {
    const { exp } = readPart(payload);

    expect(exp).toBeGreaterThanOrEqual(Date.UTC(2099, 11, 31) / 1000);
  });
});

describe("the Picktime drawing", () => {
  it("books the preferred target, and the fallback only where it is taken", () => {
    const [preferred, fallback] = picktimeDrawing.preferred;

    for (const hour of picktimeDrawing.hours) {
      const preferredFree = !hour.taken.includes(preferred);
      expect(hour.booked, hour.time).toBe(preferredFree ? preferred : fallback);
      expect(hour.taken, hour.time).not.toContain(hour.booked);
    }
  });

  it("books 17:00, 18:00 and 19:00, as the PicktimeAutomation README says", () => {
    expect(picktimeDrawing.hours.map((hour) => hour.time)).toEqual([
      "17:00",
      "18:00",
      "19:00",
    ]);
  });
});
