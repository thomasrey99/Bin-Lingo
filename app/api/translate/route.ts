const targets: Record<string, string> = {
  es: "es", en: "en", pt: "pt-BR", ja: "ja", de: "de", it: "it",
};

export async function POST(request: Request) {
  const { text, lang } = await request.json();

  if (typeof text !== "string" || !text.trim() || new TextEncoder().encode(text).length > 500 || !targets[lang]) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }

  const params = new URLSearchParams({ q: text, langpair: `Autodetect|${targets[lang]}` });
  const res = await fetch(`https://api.mymemory.translated.net/get?${params}`);
  const data = await res.json();

  // El texto ya está en el idioma de destino
  if (String(data.responseDetails).includes("TWO DISTINCT LANGUAGES")) {
    return Response.json({ text });
  }

  if (!res.ok || Number(data.responseStatus) !== 200) {
    return Response.json({ error: "translation failed" }, { status: 502 });
  }

  return Response.json({ text: data.responseData.translatedText });
}