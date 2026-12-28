# 📖 Open5e Grimoire

Grimório e bestiário de RPG construído com **Angular 22** e a [Open5e API](https://api.open5e.com/). Explore magias, monstros e classes de conteúdo aberto, filtre por nível, escola ou nível de desafio (ND), leia fichas detalhadas e monte seu grimório pessoal.

![Preview](docs/screenshot.png)

## Funcionalidades

- ✨ Aba de magias com busca por nome, filtro por nível (truque a 9º nível) e por escola de magia, com paginação
- 📜 Ficha da magia: tempo de conjuração, alcance, componentes e material, duração, concentração, ritual, classes, descrição e efeito em níveis superiores
- 🐉 Aba de monstros com busca por nome, filtro por ND (0 a 30, incluindo 1/8, 1/4 e 1/2) e por tipo, com paginação
- 🛡️ Ficha do monstro: tamanho, tipo, alinhamento, CA, PV, deslocamento, atributos com modificadores, perícias, resistências, imunidades, sentidos, idiomas, habilidades e ações
- 🧙 Aba de classes com busca em inglês ou português, dado de vida, proficiências, arquétipos e descrição
- ⭐ Grimório pessoal com magias, monstros e classes salvos em `localStorage`, com página própria agrupada por tipo
- 🌎 Interface em português com tradução de escolas, tipos, tamanhos, alinhamentos e classes (o conteúdo da API permanece no idioma original)
- ⏳ Estados de carregamento, erro com "Tentar novamente" e estados vazios
- 📱 Layout responsivo e acessível

## APIs utilizadas

- `GET https://api.open5e.com/v1/spells/?limit=24&page=1&search=...&level_int=...&school__iexact=...` — magias
- `GET https://api.open5e.com/v1/monsters/?limit=24&page=1&search=...&cr=...&type=...` — monstros
- `GET https://api.open5e.com/v1/classes/` — classes

Nenhuma chave de API é necessária.

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rotas com lazy loading)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`)
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos de magias, monstros, classes e grimório
├── pages/
│   ├── grimoire-page/       # Abas de magias, monstros e classes com fichas
│   └── saved-page/          # Grimório pessoal salvo
├── services/                # Open5eService (API) e GrimoireService (localStorage)
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Traduções, modificadores, paginação e formatação
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
