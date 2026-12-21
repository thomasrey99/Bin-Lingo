"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import CopyButton from "@/components/CopyButton";
import { codecs, decode, encode, type CodecId } from "@/lib/codecs";
import { dictionaries, type Lang } from "@/lib/i18n";

type State = { source: "text" | "code"; value: string; lastText: string };
const langs = Object.keys(dictionaries) as Lang[];

const subscribe = () => () => {};
function browserLang(): Lang {
  const code = navigator.language.slice(0, 2);
  return langs.find((l) => l === code) ?? "en";
}

export default function Converter() {
  const [format, setFormat] = useState<CodecId>("binary");
  const [state, setState] = useState<State>({ source: "text", value: "", lastText: "" });
  const [target, setTarget] = useState<Lang | "">("");
  const [cache, setCache] = useState<Record<string, string>>({});
  const [failedKey, setFailedKey] = useState("");
  const lang = useSyncExternalStore<Lang>(subscribe, browserLang, () => "es");
  const t = dictionaries[lang];

  const text = state.source === "text" ? state.value : state.lastText;
  const needs = target !== "" && text.trim() !== "";
  const key = `${target}|${text}`;
  const failed = failedKey === key;
  const output = needs ? (cache[key] ?? (failed ? text : "")) : text;

  const result = state.source === "code" ? decode(format, state.value) : null;
  const code = state.source === "code" ? state.value : encode(format, output);

  let message = "";
  if (result?.status === "incomplete") message = t.incomplete(result.missing);
  if (result?.status === "invalid") message = t[result.reason];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!needs || cache[key] !== undefined) return;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setFailedKey("");
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang: target }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setCache((prev) => ({ ...prev, [key]: data.text }));
      } catch {
        if (!controller.signal.aborted) setFailedKey(key);
      }
    }, 800);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, needs, text, target, cache]);

  function handleText(value: string) {
    setState({ source: "text", value, lastText: value });
  }

  function handleCode(value: string) {
    const decoded = decode(format, value);
    setState({ source: "code", value, lastText: decoded.status === "ok" ? decoded.text : text });
  }

  function handleFormat(next: CodecId) {
    setFormat(next);
    handleText(text);
  }

  return (
    <main>
      <h1>BinLingo</h1>

      <div className="head head-text">
        <label htmlFor="text">{t.text}</label>
        <label className="to">
          {t.translateTo}{" "}
          <select value={target} onChange={(e) => setTarget(e.target.value as Lang | "")}>
            <option value="">{t.noTranslate}</option>
            {langs.map((id) => (
              <option key={id} value={id}>{dictionaries[id].name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="box box-text">
        <textarea id="text" value={text} placeholder={t.textPlaceholder}
          onChange={(e) => handleText(e.target.value)} />
        <CopyButton value={text} label={t.copy} doneLabel={t.copied} />
      </div>

      {needs && (
        <div className="translation">
          <p aria-live="polite">{cache[key] ?? (failed ? t.translateError : "...")}</p>
          <CopyButton value={cache[key] ?? ""} label={t.copy} doneLabel={t.copied} />
        </div>
      )}

      <div className="head head-code">
        <label htmlFor="bits">{t.format}</label>
        <select value={format} aria-label={t.format}
          onChange={(e) => handleFormat(e.target.value as CodecId)}>
          {(Object.keys(codecs) as CodecId[]).map((id) => (
            <option key={id} value={id}>{t.formats[id]}</option>
          ))}
        </select>
      </div>

      <div className="box box-code">
        <textarea
          id="bits"
          value={code}
          placeholder={t.codePlaceholder(t.formats[format])}
          onChange={(e) => handleCode(e.target.value)}
          aria-invalid={result?.status === "invalid"}
          aria-describedby="message"
        />
        <CopyButton value={code} label={t.copy} doneLabel={t.copied} />
      </div>

      <p id="message" aria-live="polite">{message}</p>

      <footer>
        by Thomas Rey
        <a href="https://TU-PORTFOLIO.com" target="_blank" rel="noopener noreferrer">portfolio</a>
        <a href="https://www.linkedin.com/in/TU-USUARIO" target="_blank" rel="noopener noreferrer">linkedin</a>
      </footer>
    </main>
  );
}