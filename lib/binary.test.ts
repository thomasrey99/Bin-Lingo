import { describe, expect, it } from "vitest";
import { decode, encode } from "./binary";

describe("binary", () => {
  it("codifica", () => {
    expect(encode("Hi")).toBe("01001000 01101001");
    expect(encode("ñ")).toBe("11000011 10110001");
    expect(encode("")).toBe("");
  });

  it("hace ida y vuelta", () => {
    expect(decode(encode("Canción 😀"))).toEqual({ status: "ok", text: "Canción 😀" });
  });

  it("detecta errores", () => {
    expect(decode("0100")).toEqual({ status: "incomplete", missingBits: 4 });
    expect(decode("012")).toEqual({ status: "invalid", reason: "chars" });
    expect(decode("11000011")).toEqual({ status: "invalid", reason: "utf8" });
  });
});