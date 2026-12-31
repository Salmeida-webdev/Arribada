# Arribada

Projeto 10/14 de turismo e hotelaria. Atlas editorial bilíngue com globo WebGL, mapa plano, catálogos, planejamento local e solicitações demonstrativas persistidas em Cloudflare D1.

## Desenvolvimento

Requer Node.js 24 e npm. Execute `npm ci`, `npm run build`, `npm test` e `node scripts/serve.mjs`. O servidor local atende em http://127.0.0.1:4321 e usa SQLite local para simular o binding D1. O ambiente hospedado utiliza o binding `DB` do Cloudflare D1 configurado em `.openai/hosting.json`.

## Arquitetura

- `src/catalog.mjs` contém a curadoria demonstrativa de 18 destinos, 24 hospedagens, 36 experiências, 12 roteiros e 12 artigos.
- `src/globe.js` implementa esfera Three.js, coordenadas, seleção, rotas e mapa alternativo a partir de World Atlas.
- `src/motion.js` implementa a narrativa com GSAP e ScrollTrigger. O indicador cartográfico utiliza Lottie.
- `src/rules.mjs` concentra validação, preços e inventário demonstrativo, compartilhados com a API.
- `src/worker.mjs` serve a API e os arquivos estáticos. As solicitações são validadas e gravadas no D1, com chave de idempotência e limitação básica de frequência.
- `drizzle/` contém a migração de esquema e o journal. O catálogo é inicializado de forma idempotente no primeiro acesso à API.
- `src/media.json` registra fonte e licença das fotografias. As imagens são redimensionadas e convertidas para WebP. Capas de roteiros são mapas autorais gerados por `scripts/route-covers.mjs`.

## Operação e limites

Favoritos e rascunhos ficam no navegador. Hospedagens, disponibilidade e preços são simulados. Não há pagamento, reserva real, envio de e-mail ou painel administrativo público. A API não expõe solicitações para leitura. A política de retenção e o controle operacional de solicitações devem ser definidos antes de uso com dados reais.

A versão de avaliação usa noindex. A publicação definitiva exige revisão de SEO, política de privacidade, retenção, conta de infraestrutura e configuração de domínio.

## Homologação

`npm test` verifica preços, datas, capacidade, sobreposição, catálogo, persistência, idempotência e proteção de origem. Testes de navegador locais cobriram seleção no atlas, hospedagem, atividade, cotação, favoritos, idioma e larguras de 320 a 1920 px. As técnicas opcionais e reservadas estão documentadas em `docs/motion.md`.

## Infraestrutura de produção

Base visual e funcional recuperada do commit Sites 28fbe6e48841d386f2c856c0749c7fb689269af5.
O frontend é publicado na Netlify e a API em Cloudflare Workers com binding D1 DB.
O banco contém catálogo, solicitações, controle de frequência e metadados. Não há login de usuários no escopo.

Configure ARRIBADA_SITE_ORIGIN (origem HTTPS pública), ARRIBADA_PUBLIC_INDEX=1 e
ARRIBADA_API_ORIGIN (origem HTTPS do Worker) na Netlify. Execute npm ci, npm test e npm run build:netlify.
A migração está em drizzle/0000_initial_catalog.sql. O Worker usa deploy/entry.mjs, com DB e
FRONTEND_ORIGIN configurados no ambiente Cloudflare. O catálogo é inicializado pela API.
O proxy /api/* preserva o endereço público para o navegador. Nunca publique credenciais.
