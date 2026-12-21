"use client";

import { useState } from "react";
import { decode, encode, type DecodeResult } from "@/lib/binary";

type State = { source: "text" | "bits"; value: string; lastText: string };

function errorMessage(result: DecodeResult | null): string {
  if (!result || result.status === "ok") return "";
  if (result.status === "incomplete") return `Faltan ${result.missingBits} bits`;
  return result.reason === "chars"
    ? "Usa solo ceros, unos y espacios"
    : "Los bytes no forman un texto válido";
}

export default function Converter() {
  const [state, setState] = useState<State>({ source: "text", value: "", lastText: "" });

  const result = state.source === "bits" ? decode(state.value) : null;
  const text = state.source === "text" ? state.value : state.lastText;
  const bits = state.source === "bits" ? state.value : encode(state.value);
  const message = errorMessage(result);

  function handleText(value: string) {
    setState({ source: "text", value, lastText: value });
  }

  function handleBits(value: string) {
    const decoded = decode(value);
    setState({
      source: "bits",
      value,
      lastText: decoded.status === "ok" ? decoded.text : text,
    });
  }

  return (
    <main>
      <h1>BinLingo</h1>

      <label htmlFor="text">Texto</label>
      <textarea id="text" value={text} onChange={(e) => handleText(e.target.value)} />

      <label htmlFor="bits">Binario</label>
      <textarea
        id="bits"
        value={bits}
        onChange={(e) => handleBits(e.target.value)}
        aria-invalid={result?.status === "invalid"}
        aria-describedby="message"
      />

      <p id="message" aria-live="polite">{message}</p>

      <footer>
        by Thomas Rey
        <a href="https://portfolio-thomas-sigma.vercel.app/es" target="_blank" rel="noopener noreferrer">
          portfolio
        </a>
        <a href="https://www.linkedin.com/in/thomas-rey-39099021b/" target="_blank" rel="noopener noreferrer">
          linkedin
        </a>
      </footer>
    </main>
  );
}