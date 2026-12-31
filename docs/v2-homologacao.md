# Arribada — matriz de homologação V2
Referência exclusiva: escopo aprovado do Projeto 10/14, com 30 blocos e 25 técnicas embutidas. Não aplicar o adendo independente do Furdunço. Site privado, noindex, dados fictícios, sem novas integrações ou recursos externos. A versão final Netlify/GitHub/Cloudflare externa não faz parte desta publicação privada.

## Critérios de liberação
- Executar o build e todos os testes unitários, integrações, E2E, responsividade e acessibilidade após a última alteração.
- Conferir todas as 236 URLs PT e EN e 9 larguras de tela; conferir imagens e créditos.
- Nenhuma falha crítica/alta aberta; itens não testados devem ficar como pendências, nunca como aprovados.
- Verificar publicação privada, sem gravação de dados reais ou publicação pública.
- Não confundir medição sintética no Chromium com Core Web Vitals de campo.

## Matriz de escopo (evidência de implementação, ainda sujeita à homologação)
1. Site institucional/curadoria: arquitetura com 102 fichas e 16 seções por idioma.
2. Jornada comercial: exploração, comparação, planejamento e cotação demonstrativa.
3. Portfólio LMX: cartografia real, motion, funcionalidades, PT/EN, créditos.
4. Identidade: mantidos logo, cores, tipografia e conceito editorial; novos materiais visuais conceituais.
5. Mapa de site: rotas estáticas, páginas de detalhe, 404 e estado de formulário.
6. Navegação: cabeçalho, menu responsivo, breadcrumbs, idioma, favoritos, CTA, coleção e navegação anterior/próxima.
7. Abertura: camadas, fotografia regional, globo e CTAs estáveis.
8. Narrativa: oito capítulos independentes e progresso.
9. Globo: textura projetada com clipping antimeridiano, arcos geodésicos, oclusão de marcadores, seleção, zoom, rotação, reset, contexto reduzido.
10. Mapa: projeção geográfica real, linhas ilustrativas, filtros, zoom, seleção.
11. Destinos: 18, atrações, duração, favoritos, filtros e relações.
12. Hospedagens: 24, imagens de conceitos fictícios, capacidade, inventário simulado.
13. Experiências: 36, requisitos por categoria, organização em dias e horários, preços simulados.
14. Roteiros: 12, dias, hospedagens e atividades coerentes, valor estimado, mapas.
15. Planejador: dias individuais, arrastar/mover, calendário, conflitos, capacidade, resumo, confirmação.
16. Favoritos/comparação: persistência local, seleção até 3, atributos e inclusão no roteiro.
17. Cotação: API valida e normaliza dados, cálculo do servidor, idempotência concorrente, PDF, orçamento e observações.
18. Revista: 12 artigos com seções, autoria, data e capas próprias; informações institucionais.
19. Técnicas: ver matriz de movimento atualizada.
20. Motion: parâmetros reduzidos, ciclo de vida, preferência de movimento.
21. Fotografia: substituição de hospedagens, imagens editoriais e experiências inadequadas; conceito gerado explicitamente rotulado; créditos.
22. Arquitetura: Worker, D1 de avaliação, frontend estático, migrações; futura infraestrutura externa depende de autorização posterior.
23. PT/EN: rotas, textos, valores, estados e persistência; revisão linguística manual exigida.
24. Responsividade e desempenho: build dividido, WebGL lazy, imagens responsivas, testes sintéticos.
25. Acessibilidade: teclado, controles com nome, foco, alternativa ao globo, contraste, movimento reduzido; não declarar WCAG certificada.
26. SEO: conteúdo HTML estático, metadados e alternates; noindex para avaliação privada.
27. Segurança: origem e JSON, tamanho, validação, consultas parametrizadas, limitação, idempotência, CSP, sem leitura pública de solicitações.
28. Testes: scripts reproduzíveis e resultados locais.
29. Aceite: apenas após reconciliar falhas e pendências.
30. Entregáveis: fonte revisada, documentação e matriz; estudo de caso e materiais de portfólio são etapas próprias do projeto.

## Limitações ainda a confirmar antes da liberação
Qualidade de todas as imagens em telas de alta densidade; equivalência de todos os fluxos em celular físico; performance em hardware real, leitores de tela e compatibilidade cross-browser; qualidade de conteúdo editorial e referências; correções visuais adicionais que os testes revelarem. Não publicar enquanto itens obrigatórios relevantes estiverem pendentes.

## Evidência registrada em 31/12/2026
- Build final: comparação byte a byte com snapshot homologado.
- 238 rotas PT/EN: sem falha de carregamento, imagem quebrada ou overflow observado.
- 63 verificações em 9 larguras de 320 a 1920 px: sem overflow observado.
- 9 testes técnicos: aprovados, incluindo cálculo, idempotência, concorrência e descarte isolado.
- 7 jornadas E2E da versão final: aprovadas; testes específicos de filtros de atlas, galeria, idioma, WebGL e descarte também executados.
- 8 telas axe WCAG 2/2.1 AA: sem violações detectadas nos testes automatizados; não equivale à certificação WCAG integral.
- 90 imagens primárias de catálogo: arquivos íntegros, distintos; 24 imagens secundárias de hospedagem. Imagens geradas explicitamente identificadas como conceituais e não documentais.
- Medição sintética local em Chromium com rede interceptada: LCP observado 20–324 ms, CLS 0–0,0055, sem extrapolar para condições reais de rede. WebGL seleção, zoom, retorno e alternância 2D verificados. INP de campo, leitores de tela e hardware físico não homologados.
- Auditoria npm de produção: nenhuma vulnerabilidade conhecida reportada na consulta. Publicação privada não equivale a homologação da infraestrutura externa da versão final.
