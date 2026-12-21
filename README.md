<p align="center">
  <img src="app/icon.svg" alt="Icono de BinLingo" width="96" />
</p>

<h1 align="center">&gt; BinLingo_</h1>

<p align="center">
  Convierte texto a código y código a texto en tiempo real, con traducción opcional y estética de terminal.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white" alt="CSS" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/MyMemory-API-39ff6a?style=for-the-badge" alt="MyMemory API" />
</p>

## Funciones

- Conversión en ambos sentidos: binario, hexadecimal, decimal y Base64.
- Soporte de UTF-8: tildes, `ñ`, japonés y emojis.
- Traducción automática a español, inglés, portugués, japonés, alemán e italiano.
- Interfaz en el idioma del navegador.
- Aviso de entradas incompletas o no válidas.
- Diseño adaptable a móvil.

## Instalación

Requiere Node.js 22.12 o superior.

```bash
git clone https://github.com/thomasrey99/Bin-Lingo.git
cd bin-lingo
npm install
npm run dev
```

Abre http://localhost:3000. No necesita variables de entorno.

## Tests

26 tests con Vitest cubren los codecs y la API de traducción, sin llamar al servicio real.

```bash
npm test             # modo watch
npm test -- --run    # una sola ejecución
```

## Estructura

```
app/
  api/translate/
    route.ts               Traducción
    route.test.ts          Tests de la API
  icon.svg                 Icono
  layout.tsx, page.tsx     Página
  globals.css              Estilos
components/Converter.tsx   Interfaz y estado
lib/
  codecs.ts                Codificación y decodificación
  codecs.test.ts           Tests de los codecs
  i18n.ts                  Textos de la interfaz
```

## Limitaciones

- La traducción admite hasta 500 bytes por petición y MyMemory aplica un límite diario.
- El texto a traducir se envía a un servicio externo. No ingreses datos sensibles.

## Autor

Thomas Rey · [Portfolio](https://portfolio-thomas-sigma.vercel.app/es) · [LinkedIn](https://www.linkedin.com/in/thomas-rey-39099021b/)