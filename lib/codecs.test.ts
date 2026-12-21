import { describe, expect, it } from "vitest";
import { codecs, decode, encode, type CodecId } from "./codecs";

const ids = Object.keys(codecs) as CodecId[];

describe("encode", () => {
  it.each([
    ["binary", "01001000 01101001"],
    ["hex", "48 69"],
    ["decimal", "72 105"],
    ["base64", "SGk="],
  ] as const)("codifica en %s", (id, expected) => {
    expect(encode(id, "Hi")).toBe(expected);
  });
});

describe("decode", () => {
  it.each(ids)("hace ida y vuelta en %s", (id) => {
    const text = "Canción ñ 日本語 😀";
    expect(decode(id, encode(id, text))).toEqual({ status: "ok", text });
  });

  it.each(ids)("acepta vacío en %s", (id) => {
    expect(decode(id, "")).toEqual({ status: "ok", text: "" });
  });

  it.each([
    ["binary", "0100", 4],
    ["hex", "4", 1],
    ["base64", "SGk", 1],
  ] as const)("detecta entrada incompleta en %s", (id, input, missing) => {
    expect(decode(id, input)).toEqual({ status: "incomplete", missing });
  });

  it.each([
    ["binary", "012"],
    ["hex", "zz"],
    ["decimal", "256"],
    ["base64", "%%%%"],
  ] as const)("rechaza caracteres en %s", (id, input) => {
    expect(decode(id, input)).toEqual({ status: "invalid", reason: "chars" });
  });

  it("rechaza UTF-8 inválido", () => {
    expect(decode("hex", "c3")).toEqual({ status: "invalid", reason: "utf8" });
  });
});