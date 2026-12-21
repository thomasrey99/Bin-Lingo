type DecodeResult=
    | {status: "ok", text: string}
    | {status: "incomplete", missingBits: number}
    | {status: "invalid", reason: "chars" | "utf8"}


export function encode(text: string): string {
    return Array.from(new TextEncoder().encode(text), (byte) =>
        byte.toString(2).padStart(8, "0")
        ).join(" ");
}

export function decode(bits: string): DecodeResult {
    const clean = bits.replace(/\s/g, "");

    if (/[^01]/.test(clean)) {
        return { status: "invalid", reason: "chars" };
    }

    const rest = clean.length % 8;
    if (rest !== 0) {
        return { status: "incomplete", missingBits: 8 - rest };
    }

    const bytes = Uint8Array.from(clean.match(/.{8}/g) ?? [], (group) =>
        parseInt(group, 2)
    );

    try {
        const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        return { status: "ok", text };
    } catch {
        return { status: "invalid", reason: "utf8" };
    }
}