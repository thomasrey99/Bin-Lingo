import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const call = (body: unknown) =>
  POST(new Request("http://test/api/translate", { method: "POST", body: JSON.stringify(body) }));

// Reemplaza fetch para no llamar a MyMemory
const mockApi = (data: unknown) => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json(data));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

describe("POST /api/translate", () => {
  it("devuelve la traducción", async () => {
    mockApi({ responseStatus: 200, responseData: { translatedText: "Olá" } });
    const res = await call({ text: "Hola", lang: "pt" });
    expect(await res.json()).toEqual({ text: "Olá" });
  });

  it("devuelve el original si ya está en ese idioma", async () => {
    mockApi({ responseStatus: "403", responseDetails: "PLEASE SELECT TWO DISTINCT LANGUAGES" });
    const res = await call({ text: "Hola", lang: "es" });
    expect(await res.json()).toEqual({ text: "Hola" });
  });

  it("responde 502 si falla el servicio", async () => {
    mockApi({ responseStatus: 429 });
    expect((await call({ text: "Hola", lang: "pt" })).status).toBe(502);
  });

  it.each([
    { text: "", lang: "pt" },
    { text: "Hola", lang: "xx" },
    { text: "a".repeat(501), lang: "pt" },
  ])("responde 400 sin llamar al servicio", async (body) => {
    const fetchMock = mockApi({});
    expect((await call(body)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});