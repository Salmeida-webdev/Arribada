# V3 — desempenho e SEO técnico
Correções realizadas sobre a V2 privada, sem alterar dados, regras de cotação, paleta ou identidade.

- Fontes geográficas preservadas: Natural Earth; projeção e arcos geodésicos mantidos. Base do mapa plano gerada como SVG estático, evitando carregar a topologia completa para a primeira interface.
- O globo da abertura tem pôster cartográfico derivado das coordenadas existentes; no desktop, WebGL inicia após carregamento e ociosidade; no celular, a ativação do globo é explícita, com o atlas 3D sempre disponível no percurso. A narrativa mobile usa transições e progressão leves, e o globo da jornada pode ser ativado pelo visitante. A segunda cena desktop carrega sob visibilidade real. Resolução e DPR do WebGL se adaptam ao celular.
- Fichas apresentam imagem responsiva e preload com srcset idêntico no HTML inicial e renderização interativa; variantes 480/640 e originais preservadas, com dimensões físicas e texto alternativo. HTML inicial inclui a descrição e fatos relevantes do catálogo, roteiros por dia, textos editoriais e links.
- Metadados de título, descrição, canonical, hreflang, Open Graph e JSON-LD derivam de uma única função compartilhada entre build e SPA. A navegação interna, troca de idioma e retorno atualizam o head. Dados estruturados descrevem destino, roteiro e conteúdo editorial; hospedagens conceituais não são marcadas como empresas reais e não há avaliações, preços ou reservas falsas.
- A versão privada continua com noindex,nofollow, robots.txt bloqueado e acesso privado. O sitemap tem 224 URLs de conteúdo candidatas à indexação no futuro, sem rascunhos, favoritos, comparação, cotações/recibos ou políticas. Somente publicação pública expressamente aprovada deverá usar variáveis ARRIBADA_SITE_ORIGIN (origem HTTPS real) e ARRIBADA_PUBLIC_INDEX=1; o build rejeita ativação pública acidental no domínio privado.
- Testes de laboratório são locais, em Chromium, CPU 4× e rede 1,6 Mbps/150 ms para celular, sem compressão do servidor local. Não equivalem ao INP/LCP/CLS de campo, nem a uma nota Lighthouse.

## Medições comparativas (laboratório, 31/12/2026)
| Página | V2 desktop LCP | V3 desktop LCP | V2 mobile LCP | V3 mobile LCP |
|---|---:|---:|---:|---:|
| Início | 0,168 s | 0,116 s | 0,700 s | 0,936 s |
| Atlas | 0,192 s | 0,084 s | 0,692 s | 0,932 s |
| Destino Fernando de Noronha | 0,180 s | 0,076 s | 4,930 s | 0,958 s |
| Planejamento | 0,132 s | 0,112 s | 0,712 s | 0,760 s |

Três amostras por perfil na abertura; duas amostras V3 no atlas e na ficha; uma no planejamento. A V2 mobile da ficha teve duas medições consecutivas de 4,928 e 4,932 s. A V3 móvel teve 0,968 e 0,948 s (redução de aproximadamente 80,6%). O carregamento da abertura permanece abaixo da meta de 2,5 s, mesmo que o LCP tenha crescido ligeiramente, com redução da transferência inicial sem compressão de 1.616 KiB para 856 KiB (-47%). O bloqueio aproximado das tarefas longas na abertura (não TBT Lighthouse) caiu de mediana 759 ms para 76 ms (-90%). As interações observadas no móvel chegaram a 88 ms, sem pretender medir INP de campo; CLS máximo 0,0259 (abaixo de 0,1). A ativação 3D completa foi testada como interação separada, não confundida com o LCP da apresentação.

SEO: 238 URLs localizadas, canonical, hreflang recíproco, títulos, descrições, H1 e JSON-LD verificados; 224 URLs de conteúdo no sitemap futuro. Navegação SPA PT/EN, retorno no histórico e acesso direto reproduzem canonical, Open Graph, descrição e dados estruturados. Sem publicação pública e sem alegações sobre ranking ou indexação.

## Liberação da V3
Reteste do pacote final (após status de WebGL e ajuste de contraste): mobile LCP início 1,072 s, atlas 0,936 s, ficha 0,960 s, planejamento 0,756 s; CLS máximo 0,0259. Nenhum erro de página observado. Testes de regressão: 238 rotas renderizadas, 63 verificações responsivas em 9 larguras, 7 jornadas integradas mais checks de metadados SPA, globo sob demanda, filtros, galerias e política CSP. 12 testes unitários e de integração passaram. Teste de fechamento por Escape validado aguardando a remoção do diálogo. Axe em 8 telas sem violações detectadas. Não houve alterações de infraestrutura ou dados externos.
