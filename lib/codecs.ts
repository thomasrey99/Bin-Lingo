export type CodecId = "binary" | "hex" | "decimal" | "base64";

type Failure =
  | { status: "incomplete"; missing: number }
  | { status: "invalid"; reason: "chars" | "utf8" };

export type DecodeResult = { status: "ok"; text: string } | Failure;

type Codec = {
  fromBytes: (bytes: Uint8Array) => string;
  toBytes: (input: string) => Uint8Array | Failure;
};

const badChars: Failure = { status: "invalid", reason: "chars" };

function fixedWidth(radix: number, width: number, valid: RegExp): Codec {
  return {
    fromBytes: (bytes) =>
      Array.from(bytes, (b) => b.toString(radix).padStart(width, "0")).join(" "),
    toBytes: (input) => {
      const clean = input.replace(/\s/g, "");
      if (!valid.test(clean)) return badChars;
      const rest = clean.length % width;
      if (rest) return { status: "incomplete", missing: width - rest };
      const groups = clean.match(new RegExp(`.{${width}}`, "g")) ?? [];
      return Uint8Array.from(groups, (g) => parseInt(g, radix));
    },
  };
}

export const codecs: Record<CodecId, Codec> = {
  binary: fixedWidth(2, 8, /^[01]*$/),
  hex: fixedWidth(16, 2, /^[0-9a-f]*$/i),
  decimal: {
    fromBytes: (bytes) => bytes.join(" "),
    toBytes: (input) => {
      const parts = input.split(/\s+/).filter(Boolean);
      const valid = parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255);
      return valid ? Uint8Array.from(parts, Number) : badChars;
    },
  },
  base64: {
    fromBytes: (bytes) =>
      btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")),
    toBytes: (input) => {
      const clean = input.replace(/\s/g, "");
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) return badChars;
      const rest = clean.length % 4;
      if (rest) return { status: "incomplete", missing: 4 - rest };
      return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
    },
  },
};

export function encode(id: CodecId, text: string): string {
  return codecs[id].fromBytes(new TextEncoder().encode(text));
}

export function decode(id: CodecId, input: string): DecodeResult {
  const bytes = codecs[id].toBytes(input);
  if (!(bytes instanceof Uint8Array)) return bytes;
  try {
    return { status: "ok", text: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { status: "invalid", reason: "utf8" };
  }
}