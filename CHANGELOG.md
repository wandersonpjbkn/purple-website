# Changelog — site Purple

Histórico de decisões e mudanças relevantes do projeto. Os docs em
[`src/docs/`](src/docs/README.md) descrevem **só o estado atual**; qualquer
menção ao que já mudou/foi decidido pertence aqui, não lá — ver a regra em
[`src/docs/README.md`](src/docs/README.md).

## 2026-11-13

- **Search Console: API do blog fora do índice** — o Google rastreou a raiz
  de `blog.purplecomunicacao.com.br` (o JSON legado com todos os posts) e a
  listou como "rastreada, mas não indexada". O Worker passou a responder
  `X-Robots-Tag: noindex` em toda rota da API. Os demais itens do relatório
  (`/blog?categoria=…`, `/contato?servico=…`, `http://` → `https://`) são
  comportamento esperado.
- **Prerender diz por que saiu sem posts** — o aviso de rota sem posts traz
  o status do `/index` (com `cf-mitigated`, quando houver) ou o erro de rede,
  para diagnosticar o snapshot vazio em produção pelo log do Render.

## 2026-11-06

- **Regras de doc viraram trava** — import de composable pelo barrel (lint
  `no-restricted-imports`), toda rota citada em `pages.json`/`footer.json`
  existe no router e todo stat publicado cita fonte (testes em
  `src/data/__tests__`). Só existiam em texto.
- **Docs só com o que o código não diz** — `src/docs` passou de 11 docs
  (1.612 linhas) para 8, guardando decisões, regras, produto e operação; o
  que repetia o código (estrutura, campos, contagens, valores de token,
  descrição de cada teste) saiu. `IMAGES.md` entrou no `CONTENT_MODEL.md`
  (guia de autoria). `UX_REVIEW.md` saiu: as decisões de UX em vigor foram
  para `CONVENTIONS.md` § UX, as recomendações abertas para
  `PROJECT_STATE.md`, e o histórico das auditorias segue legível no git
  (`git show cc77d28:src/docs/UX_REVIEW.md`). As skills
  `code-conventions-checklist`, `design-system-checklist` e
  `testing-checklist` saíram: repetiam os docs e estavam mais desatualizadas
  que eles. O `CLAUDE.md` passa a indicar qual doc ler por tipo de mudança.
- **Workers: secrets do e-mail e falhas no log** — desde o deploy de
  2026-07-09 21:21 UTC o Worker de e-mail estava sem `EMAIL_FROM`/`EMAIL_TO`:
  tinham sido criadas como variáveis no painel, e o `wrangler deploy` as
  apagou. O Resend recusava o envio e o site mostrava
  `Erro ao enviar e-mail.`. As duas viraram secrets, e os `wrangler.toml`
  deixaram de indicar um comando que não existe (`wrangler put`) e uma lista incompleta de
  secrets. Respostas `500` do mail e do blog não trazem mais a mensagem da
  exceção (campo `error`, que nenhum consumidor do front lia); o motivo vai
  para o log do Worker: `resend_failed` (status, `name` e `message` do erro
  do Resend), `request_failed`, `posts_failed`, `deploy_failed` e
  `deploy_hook_failed` (hook do Render recusado, depois do `200` do
  `/deploy`).
- **Sentry nos Workers** — mail e blog enviam ao projeto `purple-website`
  (tag `service`) toda falha que já iam para o log, inclusive
  `site_page_failed`, que antes era um `console.error` sem nome. A coleta de
  dado pessoal do SDK fica desligada (IP, cookies, cabeçalhos, corpos, query
  string, variáveis da pilha); sem `SENTRY_DSN` o SDK não liga, e o ambiente
  vem de `SENTRY_ENVIRONMENT` (padrão `production`). Para não gastar a cota
  com bot nem levar o formulário ao Sentry: corpo que não é JSON responde
  `400` no mail, URL malformada em `/blog/*` cai na origem e em
  `/posts/:slug` responde `404`, sem registrar falha.
  `@sentry/cloudflare` fixado em 11.9.0 e flag `nodejs_compat` nos dois
  `wrangler.toml`.
- **Sentry no front** — o site envia ao mesmo projeto `purple-website`
  (tag `service: frontend`) os erros não tratados, só no host de
  `VITE_SITE_URL`: o snapshot do prerender (`localhost:4180`), o
  `vite preview` e o modo dev não enviam. Coleta de dado pessoal desligada
  como nos Workers e sem as props dos componentes junto do erro
  (`attachProps`), sem tracing, sem a sessão por visita
  (`BrowserSession`) e só com erros vindos dos scripts do próprio site
  (`allowUrls`). O SDK é carregado sob demanda: no import estático ele
  dobrava o chunk de entrada (36,7 → 76,3 KB gzip). Com
  `SENTRY_AUTH_TOKEN` no build, os source maps sobem ao Sentry e são
  apagados do `dist/`; sem ele, nenhum `.map` é gerado. `@sentry/vue` e
  `@sentry/vite-plugin` fixados em 11.9.0.
- **Política de Privacidade registra o monitoramento de erros** — seção 1
  (o que o registro de erro leva e não leva) e seção 4 (monitoramento de
  erros entre os terceiros).
- **READMEs dos Workers em inglês** — `workers/mail` e `workers/blog`
  descrevem o que cada Worker faz, rotas, variáveis e secrets, deploy e
  diagnóstico. O README da raiz ganhou `yarn test:e2e` e aponta para eles.
  `PLAYWRIGHT_BROWSERS_PATH` saiu do `.env.example`: nada carrega o `.env`
  no processo do Playwright.
- **Docs alinhadas ao código** — contagens de testes e de ícones (26), `ApproachPage`, `isValid` do
  `useTurnstile`, `faq`/`privacy` em `src/data`, import direto entre
  composables, hook do Render sempre chamado pelo `/deploy`, sitemap com
  10 URLs, fontes do hero e do panorama, lista de alvos de toque e campo de
  interesse do formulário. Trechos do `DESIGN_SYSTEM.md` que estavam
  fora de ordem voltaram para as seções certas, e frases que narravam
  histórico saíram das docs.

## 2026-11-05

- **Aviso de cookies não esconde mais o foco** — sem o modal, o aviso fixo
  podia cobrir o elemento focado (botões do topo da Home e compartilhar do
  cabeçalho do post, a 390px). Ele publica a própria altura em
  `--consent-banner-height` (o `body` reserva esse espaço no fim) e rola a
  página quando o foco cai embaixo dele.
- **Compartilhar mais robusto** — `withShareUtm` devolve a URL como veio
  quando ela não é absoluta, em vez de lançar erro e derrubar a página; o
  "Copiar link" volta a ser anunciado num segundo clique antes de o aviso
  sumir.
- **Callouts "Resumo" e "Em números" sem borda lateral** — saíram a borda
  grossa à esquerda, os cantos arredondados só à direita e o título em eyebrow
  em caixa alta; entraram painéis com cantos iguais, título em etiqueta
  pílula e, no `[!stat]`, um traço lime curto no topo e o número em
  `--text-xl`.
- **Card de serviço no fim do post** — a caixa tingida com borda lime deu
  lugar ao `ServiceTeaserCard` (prop nova `horizontal`), o mesmo card de
  serviço da Home e da Abordagem. O link de todos os cards de serviço passou a
  "Conhecer o serviço" (antes "Saiba mais" e "Ver esse serviço") e agora cobre
  o card inteiro, que já tinha `cursor: pointer` sem ser clicável.
- **Compartilhar o post** — `PostShare` junto da autoria no cabeçalho e no
  rodapé do card do artigo (o card passou do `.prose` para um
  `<article class="post-article">` que envolve o texto e o `<footer>`): LinkedIn, X e WhatsApp (nova aba), "Copiar link" e, onde o
  navegador oferece, a gaveta nativa. Links com UTM (`utm_source` = rede,
  `copy` ou `native`; `utm_medium=social`; `utm_campaign=blog-share`), montados
  por `useShareLinks` a partir de `SITE_URL` (agora exportado por
  `usePageMeta`). Ícones novos em `icons.ts`: `x`, `whatsapp`, `link`, `share`.
- **Citações sem caixa, no site inteiro** — saiu o bloco tingido com borda
  lime e itálico (no post e na frase de cada pessoa do `TeamCard`, Home e
  Sobre); entrou um estilo global de `blockquote` em `base/_typography.scss`:
  texto centralizado entre dois fios, com traço lime curto. Post e card só
  ajustam tamanho e margem. No post, o `h2` logo depois de uma citação perde o
  próprio fio (antes eram dois fios empilhados); no `TeamCard`, aspas retas
  viraram curvas.
- **Link terciário do `CtaBanner` centralizado** — botões com a mesma largura
  e o link de conteúdo centralizado sob eles (antes, encostado à esquerda).
- **Aviso de cookies deixou de bloquear a página** — saíram o overlay roxo,
  a trava de rolagem, o focus trap, o foco automático e o `aria-modal`; o
  card no rodapé da viewport fica igual. Motivo (dono do produto): o overlay
  "distrai/perturba demais". O banner passou a ser montado logo depois do
  skip-link, para quem navega por teclado chegar nele no segundo Tab. Esc
  com o foco no banner continua valendo "Recusar". `prerender.mjs` perdeu a
  limpeza do `overflow` (não há mais trava); `color-audit.mjs` e o e2e
  fecham o aviso clicando em "Recusar análise" em vez de Esc.
- **Capa do post no cabeçalho, ao lado do título** — antes ficava no topo do
  corpo, ao lado do sumário, e ocupava ~520px de altura no desktop antes do
  texto (um limite de 200px chegou a ser aplicado, mas cortava a foto em
  faixa). Agora, a partir de 900px, fica à direita de título, resumo e
  autoria, em 16:9 inteira, ocupando a metade do cabeçalho que estava vazia;
  o texto do post começa ~145px mais acima em 1366px. Abaixo de 900px empilha
  depois da autoria (máx. 32rem de largura); no celular a altura não muda.
- **Sumário do post sem entidade HTML crua** — títulos com aspas, `&`, `<`
  ou `>` apareciam como `&quot;`/`&amp;` no "Neste artigo" (lateral e
  mobile): os títulos eram tirados do HTML do post por regex, que removia as
  tags mas não decodificava as entidades. `extractHeadings` (em
  `useBlog.ts`) passou a ler o HTML com `DOMParser` e usar o `textContent`
  de cada `h2[id]`/`h3[id]`.
- **Sitemap dos posts** — `/sitemap-posts.xml`, gerado pelo Worker do blog a
  partir do índice do R2, declarado no `robots.txt` ao lado do `sitemap.xml`
  estático (que ganhou as páginas de autor e um teste de sincronia com
  `ROUTES`/`team.json`). Antes, posts só eram descobertos pelos links
  internos.
- **Capa do `PostCard` com fallback** — em erro de carga, cai no placeholder
  da categoria em vez do ícone de imagem quebrada.
- **`.post-layout-grid` sem duplicata** — removida a cópia global de
  `_cards.scss`, idêntica à do `BlogPostPage.vue` (dono do estilo).
- **`resolveChromium` aceita `chrome-linux64/`** como alternativa ao
  `chrome-linux/` na auto-detecção (layout das versões recentes do
  Playwright); o caminho antigo continua tentado primeiro.

- **Parser do blog trocado de regex para `marked` (Fase 3)** —
  `workers/blog/src/markdown.ts`. Corrige: imagem com caminho relativo
  resolvida a partir de `/blog/` (quebrava) — agora vai para o CDN, com
  `loading="lazy"`, dimensões via `#LxA` e `<figure>`/`<figcaption>`;
  `<p><figure>`/`<p><div>` aninhados; uma citação por linha `>`; parágrafo
  depois de tabela/lista saindo sem `<p>` (afetava 4 dos 5 posts
  publicados); HTML cru e links `javascript:` repassados ao `v-html` — agora
  escapados/removidos. Callouts `[!summary]` e `[!stat]` novos. Bundle do
  Worker: +~15 KB gzip. Regressão nos 5 posts: só aspas escapadas e os `<p>`
  que faltavam.

- **Página do post (Fase 2)** — capa no topo do corpo (`coverAlt` novo no
  frontmatter, `alt=""` quando ausente, dimensões reservadas contra CLS,
  removida se falhar); sumário recolhível (`<details>`) abaixo de `lg`, onde
  antes não havia sumário (lista extraída para `PostToc.vue`, reaproveitada no
  lateral); tabelas de 3+ colunas empilhadas abaixo de `sm` com rótulo por
  célula (`data-label` gerado pelo parser); `scroll-margin-top` nos headings
  do corpo — o salto do sumário escondia o título atrás do header sticky.
  `PostCard` passou a `alt=""` (capa decorativa sob link `aria-hidden`).
  Regressão do parser nos 5 posts publicados: única diferença é o
  `data-label` nas `<td>`.

- **Posts do blog com meta tags próprias para quem não executa JS** — antes,
  `/blog/:slug` e `/blog/autor/:slug` caíam na catch-all do Render e recebiam o
  snapshot da home: preview de LinkedIn/WhatsApp e crawlers sem JS liam
  título, descrição, `og:image` e JSON-LD da home em qualquer post, e slug
  inexistente respondia 200 com a home. Decisão (opção "b" da investigação):
  o Worker `purple-blog` ganhou rotas no domínio principal
  (`purplecomunicacao.com.br/blog/*`) e serve, via `HTMLRewriter`, o shell do
  SPA (`/spa-shell.html`, emitido pelo build) com `<title>`, description,
  canonical, OG, Twitter e JSON-LD do post — post novo fica correto na hora,
  sem rebuild. Slug inexistente responde 404. Autores passaram a ser
  prerenderizados no build (`AUTHOR_ROUTES`, de `team.json`) e servidos pelo
  mesmo Worker. Descartadas: prerender dos slugs no build + deploy hook
  (deixa post novo sem snapshot até o deploy terminar e depende do fetch do
  índice no build, que já falha em produção) e rewrite do Render para o
  Worker (salto extra, sem fallback se o Worker cair).
- **`og:image` do post passou a ser a capa** — `BlogPostPage` passa
  `useCdnAsset(post.cover)` (e data, autor e categoria) ao `usePageMeta`;
  `og:image:width/height` (1200×630) só são emitidos para a imagem padrão.
  O JSON-LD do `usePageMeta` ganhou a chave `jsonld`, que o SPA usa para
  reaproveitar o bloco injetado pelo Worker em vez de duplicá-lo.

## 2026-09-05

- **Bio do Wanderson reescrita** — a versão anterior abria com "Desenvolvedor
  web com vivências em experiência do usuário" e fechava com "Especialista em
  experiências digitais centradas em pessoas", duas afirmações de senioridade
  diferentes em três linhas. O texto novo em `team.json` traz uma leitura só
  (desenvolvedor web que migrou para UX/pesquisa/produto, bacharel em
  Psicologia). Fecha a recomendação registrada em `UX_REVIEW.md`.
- **Auditoria doc↔código** — varredura de `src/docs/*.md` contra o repositório
  e contra o site em produção. Ficou legado e foi corrigido: `ARCHITECTURE.md`
  ainda descrevia as 11 rotas dentro de `router/index.ts` (hoje em
  `router/modules/{base,blog}.ts`), não listava `BaseCombobox`, `SocialLink`,
  `components/forms/`, `useServiceInterest` nem `workers/shared/security.ts`, e
  dizia que `public/` tinha uma pasta `images/` inexistente; `DESIGN_SYSTEM.md`
  citava tokens `--radius-md`/`--shadow-md` que nunca existiram (o passo do
  meio é o token sem sufixo), contava 21 ícones em vez de 22, dava só
  `linkedin` como glifo preenchido (é `linkedin` **e** `medium`) e omitia
  `--surface-soft`, `--danger*` e `--tap-target-min`; `CONTENT_MODEL.md` não
  registrava `footer.legal[]` nem `home.hero.background`; `TESTING.md` listava
  15 dos 19 arquivos de teste e ainda dava `workers/mail` como sem suíte
  própria (tem 6 testes desde 2026-07-09, o que o próprio `UX_REVIEW.md` já
  afirmava — os dois docs estavam em conflito); `IMAGES.md` não tinha o fundo
  do hero da Home.
- **Regras de rota do Render confirmadas em produção** — a pendência aberta em
  2026-08-20 (regras precisam ser aplicadas à mão no painel, senão toda rota
  sem barra final devolve a home) está fechada: as 8 rotas estáticas respondem
  com `<title>`, `canonical` e OG próprios. Com isso caiu também a ressalva de
  que o prerender no Build Command do Render não estava validado.
- **JSON-LD duplicado em toda rota prerenderizada — corrigido** — `/sobre`,
  `/abordagem`, `/servicos`, `/contato`, `/blog`, `/faq` e `/privacidade`
  publicavam **dois** blocos `application/ld+json`, o `WebPage` da home à
  frente do correto. Causa: o servidor estático do prerender fazia fallback SPA
  lendo `dist/index.html` a cada request, e a primeira iteração do laço (`/`)
  já havia sobrescrito esse arquivo com o snapshot da home — as rotas seguintes
  bootavam sobre o `<head>` dela. `canonical`/OG/`description` escapavam porque
  o unhead deduplica por chave; um `<script>` inline não tem chave que case.
  O servidor saiu de `scripts/prerender.mjs` para `scripts/dist-server.mjs` e
  passou a ler o shell **uma vez, antes do laço**, servindo-o de memória.
  Descartadas: reordenar `ROUTES` para gravar `/` por último (dependência de
  ordem implícita num array compartilhado com `color-audit.mjs` e
  `render-routes.spec.ts`) e deduplicar o JSON-LD na limpeza do snapshot
  (trata sintoma; qualquer tag futura sem chave vazaria igual).
- **Prerender recusa rodar sobre um `dist/` já prerenderizado** — a correção
  acima sozinha não cobria `yarn prerender` duas vezes sem `yarn build` no
  meio: o shell "pristino" lido do disco seria o snapshot da run anterior, e a
  duplicação voltava — inclusive na home. Agora o script falha com mensagem
  acionável quando `dist/index.html` não tem mais o ponto de montagem vazio que
  o Vite emite. `yarn build:static` builda antes, então a guarda não dispara no
  deploy. Coberto por `scripts/__tests__/dist-server.spec.ts`.
- **Aviso de snapshot sem posts repetido no resumo final** — o `console.warn`
  por rota some no meio do log de build e o script encerrava com "8 rotas
  geradas." e código 0, fazendo uma publicação sem conteúdo de blog parecer
  execução limpa. O comportamento de publicar assim mesmo **não** mudou (é
  deliberado: não derrubar o deploy inteiro por um fetch de terceiro) — só
  deixou de ser silencioso.
- **Snapshots de `/` e `/blog` em produção sem nenhum post** — observado no
  deploy no ar, com o Worker respondendo e o build local trazendo os cards.
  Causa raiz **não diagnosticada** (depende do log de build do Render);
  nenhuma mudança de comportamento feita a esse respeito, para não consertar no
  escuro. Rastreado em `PROJECT_STATE.md`.

## 2026-08-20

- **Rotas do site deixavam de existir para crawlers** — auditoria do site já
  publicado mostrou que `/blog`, `/servicos`, `/sobre` e as demais rotas
  **sem barra final** devolviam o HTML da home: mesmo `<title>`, mesmo
  `canonical`, mesmas OG tags. Causa: o Render só ignora as regras de rota
  quando existe um recurso no caminho exato pedido, e `/blog` não é um recurso
  (o arquivo é `/blog/index.html`, sem resolução de índice de diretório) — a
  catch-all `/* → /index.html` engolia tudo e anulava o prerender inteiro.
  Agravante: `public/sitemap.xml` lista exatamente as URLs sem barra, então o
  sitemap entregava 8 cópias da home ao Google. `render.yaml` passou a declarar
  um rewrite por rota prerenderizada antes da catch-all, com
  `scripts/__tests__/render-routes.spec.ts` guardando a correspondência com
  `ROUTES`. **Como o serviço no Render não é gerenciado por Blueprint, as
  regras precisam ser aplicadas à mão no painel** — rastreado em
  `PROJECT_STATE.md`.
- **Prerender publicava um erro de runtime como conteúdo** — o snapshot no ar
  trazia "Não conseguimos carregar os posts do blog no momento" congelado na
  Home e no `/blog`, apesar de o Worker estar no ar e o visitante com JS ver os
  posts normalmente (a falha foi de rede no ambiente de build). O
  `scripts/prerender.mjs` esperava `.post-card, .blog-empty, .home-blog-empty`
  com `.catch(() => {})`, então qualquer falha virava snapshot publicado. Agora
  espera **só** os cards, recarrega e tenta uma segunda vez, avisa alto no log
  se ainda assim não vierem — e **remove o bloco de erro do snapshot** antes de
  gravar, pelo mesmo motivo que já removia o `overflow` travado do
  `CookieConsent`: estado transitório de runtime não é conteúdo de página.
- **`/favicon.ico` respondia HTML** — não existia arquivo nesse caminho, então
  ele caía na catch-all e devolvia a home com `Content-Type: text/html`.
  Como o Google exige que o Googlebot-Image consiga rastrear o arquivo do
  favicon, isso é candidato direto a explicar o favicon ausente nos resultados
  de busca. `scripts/gen-brand-assets.mjs` passou a empacotar um
  `public/favicon.ico` real (16/32/48, PNG embutido, sem dependência nova) e
  o `index.html` a declará-lo. O mesmo script deixou de apontar para um
  Chromium hardcoded inexistente e passou a reusar o `resolveChromium()` de
  `scripts/shared.mjs`, com os dois laços de screenshot compartilhando um
  helper em vez de repetir a sequência de abrir página/capturar/fechar.
- **Tópicos do rodapé apontavam todos para o mesmo lugar** — os 4 itens de
  `footer.topics` linkavam `/servicos` sem âncora, e um deles ("UX Design") não
  correspondia a nenhum dos 7 serviços do catálogo. `topics` passou de
  `string[]` para `{ label, serviceId }[]`, com `AppFooter.vue` resolvendo a
  rota por nome (`{ name: 'services', hash }`) conforme `CONVENTIONS.md`;
  "UX Design" passou a apontar para `carreiras-portal` (Página de Carreiras e
  Portal do Colaborador), por decisão do dono do produto. Novo
  `src/data/__tests__/footer.spec.ts` garante que todo tópico aponta para um
  serviço real e sem destino repetido.
- **Typo na bio da fundadora** — "soma ações e **estratégicas** focadas nas
  pessoas colaboradoras" → "estratégias", em `team.json`.

## 2026-08-16

- **Catálogo de serviços virou master-detail** — o catálogo de 7 serviços em
  `ServicesPage.vue` era um grid de 2 colunas onde cada card expandia em
  linha (accordion), o que exigia sucessivas correções pontuais (single-open,
  `.svc-catalog--stacked`) para conter um bug de "buraco no grid" quando um
  card abria ao lado de outro fechado — histórico completo em
  `UX_REVIEW.md` § Catálogo de serviços. Substituído por um grid de cards
  seletores que nunca mudam de altura + um único painel de detalhe
  compartilhado abaixo, que troca de conteúdo conforme o card selecionado —
  elimina a classe inteira do bug por construção, já que nenhuma seleção
  altera a altura de nenhuma linha do grid. Âncoras (`/servicos#<id>`) e o
  CTA de "Pedir proposta" (pré-preenche `/contato?servico=<id>`) seguem
  funcionando sem alteração de contrato.
- **Navegação anterior/próximo no painel de detalhe** — o painel único do
  catálogo master-detail (item acima) ganhou setas de navegação
  (`.svc-detail__nav`, ícone `chevron-left`/`chevron-right` novo em
  `icons.ts`) e um contador "X de 7", no mesmo padrão (desabilita nas
  pontas, sem wraparound) de `BlogPagination.vue`. Evita ter que rolar de
  volta até a grade a cada troca de serviço.

## 2026-07-09

- **Regra 60/30/10 de cor formalizada + `yarn color-audit`** — a proporção
  neutro/roxo/lima já existia na prática mas não estava escrita em nenhum
  doc; nova seção em `DESIGN_SYSTEM.md` formaliza os números e
  `scripts/color-audit.mjs` (relatório, não teste) confere por screenshot
  full-page de cada rota, classificando pixels por matiz (HSL) sem depender
  de lib de imagem nova. `scripts/prerender.mjs` teve `ROUTES` e
  `resolveChromium` extraídos para `scripts/shared.mjs`, reaproveitados
  pelos dois scripts.
- **Blog migrado de build-time para runtime (worker + cache)** — o
  `vite-plugin-blog.ts` baixava **todos** os posts (já com HTML) durante o
  build e os embutia no bundle JS via `virtual:blog-posts`: com o catálogo
  crescendo, todo visitante baixaria todos os posts, e publicar exigia rebuild
  no Render. Removidos o plugin e o módulo virtual; o Worker ganhou
  `GET /index` (metadados sem HTML) e `GET /posts/:slug` (post completo), com
  edge cache (`caches.default`), `Cache-Control` (300s/3600s), ETag fraco +
  `304`, CORS anexado por request e listagem R2 paginada por cursor (>1000
  objetos). As rotas legadas `GET /` e `GET /posts` seguem no ar durante a
  transição. `POST /deploy` passou a purgar o cache do índice; o hook do
  Render virou opcional (só refresca o snapshot SEO prerenderizado).
- **Cache client-side em IndexedDB (stale-while-revalidate)** — novos
  `useBlogData` (singleton reativo: índice compartilhado, dedupe, throttle de
  revalidação de 60s) e `useBlogCache` (DB `purple-blog`, stores `meta` e
  `posts`, invalidação por stamp = ETag do índice; sem IndexedDB degrada para
  network-only). Visitas repetidas praticamente não geram requests — relevante
  no free tier do Cloudflare/Render. Tipos do blog agora em
  `src/types/blog.ts`; `BlogPage` ganhou skeleton de carregamento e
  `BlogPostPage` estados `loading | ready | not-found` (sem flash de 404).
- **Barra de categorias virou filtro de verdade (`CategoryFilter.vue`)** — a
  barra sticky renderizava todas as categorias como pills, crescendo sem
  limite conforme os posts. Agora: "Todos" + até 4 quick pills + botão
  "Filtrar" com dropdown acessível (aria-expanded/haspopup, Escape devolve o
  foco, click-outside) listando todas as categorias com contagem; no mobile
  (≤640px) as quick pills somem e a barra vira uma linha só. Novo ícone
  `chevron-down` no registry.
- **Typewriter do hero pausa fora de vista e não derruba mais o layout** —
  extraído para `useTypewriter` (composable): `IntersectionObserver` +
  `visibilitychange` pausam o loop quando o hero sai da viewport ou a aba
  fica oculta (retoma do ponto exato); no template, sizers invisíveis em
  `inline-grid` (`hero__rotator`) reservam a altura/largura da frase mais
  longa — o conteúdo abaixo não pula quando uma frase quebra em 2 linhas.
- **Título do hero não corta mais em 360px** — o piso do clamp global de h1
  (2.5rem) + `white-space: nowrap` no `<em>` estouravam a largura. Override
  local no tier `xs` (`clamp(1.9rem, 9vw, 2.5rem)`) e, se ainda precisar
  quebrar, o sublinhado lime vira `background` clonado por fragmento
  (`box-decoration-break`), já que o `::before` absoluto não acompanha quebra
  de linha. Removida regra morta `.hero__typewriter.is-complete::before`.
- **Prerender espera o conteúdo do blog** — `scripts/prerender.mjs` aguarda os
  cards (ou o estado vazio) nas rotas `/` e `/blog` antes do snapshot, com
  timeout tolerante; CORS do Worker ganhou `localhost:4180` (prerender) e
  `localhost:4173` (vite preview).
- **Testes** — suíte da raiz foi de 46 para 66 (novos specs: `useBlogData`,
  `useBlogCache` com `fake-indexeddb` dev-only, `useTypewriter`,
  `CategoryFilter`; `vite-plugin-blog.spec.ts` removido junto do plugin);
  `workers/blog` foi de 14 para 26 (rotas, cache/ETag/304, CORS, deploy).

## 2026-07-08

- **Testes corrigidos pós-migração do blog para R2** — a suíte quebrou (12/49
  falhando) porque `src/plugins/vite-plugin-blog.spec.ts` ainda testava
  funções de parsing (`slugify`, `parseFrontmatter`, `markdownToHtml`,
  `countWords`) que foram movidas para `workers/blog/src/index.ts`, e
  `useBlog.spec.ts` dependia de rede (`virtual:blog-posts` fazia fetch real
  para `localhost:8787`). Reescrito para testar o comportamento atual do
  plugin (fetch mockado) e mockar `virtual:blog-posts` com fixture
  determinística, respectivamente.
- **Cobertura de teste adicionada em `workers/blog`** — as funções de parsing
  de markdown, movidas para lá sem nenhum teste, ganharam `vitest` + suíte
  própria (`workers/blog/src/__tests__/index.spec.ts`).
- **`workers/shared/http.ts` extraído** — `json()` e a lista de origens
  permitidas (CORS) estavam duplicados entre `workers/mail` e `workers/blog`;
  consolidados num módulo compartilhado.
- **IP de LAN de desenvolvimento removido do código** — `192.168.15.12:5173`
  estava hardcoded no CORS de ambos os Workers; a origem local extra agora é
  opcional via env (`ALLOWED_ORIGIN_LAN`), não commitada.
- **Mapeamento categoria de blog → serviço movido para `services.json`** —
  antes vivia como uma tabela hardcoded (`CATEGORY_TO_SERVICE`) dentro de
  `BlogPostPage.vue`, acoplando blog e catálogo de serviços sem que nenhum dos
  dois soubesse do outro. Agora cada serviço declara suas `blogCategories`.
- **Dead code removido** — `language` era computado em
  `workers/mail/src/emailTemplate.ts` e nunca usado no template do e-mail.
- **Estado vazio/erro adicionado ao blog** — se o fetch para `workers/blog`
  falhar, `vite-plugin-blog.ts` já caía graciosamente para `posts = []`, mas a
  Home e a página de Blog não sinalizavam nada ao usuário (grade vazia,
  silenciosa). Ambas passaram a mostrar uma mensagem quando não há posts.
- **Docs de `src/docs/` revisadas** — histórico misturado ao estado atual foi
  extraído para este arquivo; `ARCHITECTURE.md`, `CONTENT_MODEL.md` e
  `TESTING.md` foram atualizadas para descrever a arquitetura real
  pós-migração do blog (estavam desatualizadas, ainda descrevendo
  `content/posts/*.md` local).
- **Hierarquia de CTA corrigida (funil macro/micro)** — o botão de marca
  (primário) levava ao formulário `/contato` e o link discreto (terciário)
  levava ao WhatsApp — invertido em relação ao funil real (macro conversão =
  WhatsApp; micro I = formulário; micro II = navegação de conteúdo).
  `CtaBanner.vue` redesenhado com os 3 níveis, novos composables
  `useWhatsapp.ts`/`useCtaTracking.ts`, botão fixo do `AppHeader` também
  aponta para WhatsApp, e cliques/envios agora disparam eventos GTM
  (`whatsapp_click`, `contact_form_submit`) — antes só existia pageview
  automático, sem medir a origem de cada conversão.
- **`CookieConsent.vue` passou a bloquear a página** — backdrop, `overflow`
  travado, focus trap real (Tab/Shift+Tab), `aria-modal="true"` e Esc
  equivalente a "Recusar" (decisão: ausência de escolha explícita não concede
  analytics). Aplica viés de ancoragem de forma deliberada e documentada
  (comentário permanente no componente — ver `CONVENTIONS.md` § Vieses
  cognitivos, regra nova).
- **Acordeões padronizados** — `FaqSection.vue` (um item por vez) migrado
  para o mesmo modelo multi-aberto de `ServicesPage.vue`.
- **Roteamento consolidado** — `pages.json`/`footer.json` guardavam `path`
  como string literal duplicada dos mesmos paths já declarados em
  `router/modules/base.ts`, sem referência cruzada (renomear um path
  quebraria o menu/rodapé silenciosamente). Agora referenciam rotas por
  `routeName`, resolvido via `RouterLink :to="{ name }"`. `blog.ts`
  simplificado (removida a indireção `${name}-post`/`${name}-author`).
- **Barrel de composables completo** — `useMail`, `useTurnstile`,
  `useContactForm` (+ os novos `useWhatsapp`/`useCtaTracking`) passaram a ser
  reexportados por `src/composables/index.ts`; imports diretos por caminho
  de arquivo removidos.
- **Alvos de toque padronizados** — token `--tap-target-min` (44px) em
  `_tokens.scss`, aplicado no hambúrguer, limpar-busca do blog, rodapé
  (cookies + redes sociais) e "Saiba mais" de Serviços.
- **Menu mobile: Esc e clique-fora** — Esc já fechava; clique-fora passou a
  usar `onClickOutside` do `@vueuse/core` (primeiro uso real dessa
  dependência, que estava instalada e nunca importada).
- **`workers/mail` ganhou suíte de testes e `try/catch`** — o handler não
  tinha nenhum tratamento de erro; um corpo JSON inválido ou falha de rede
  ao Turnstile/Resend propagava exceção sem os headers de CORS, fazendo o
  browser reportar erro de CORS em vez da causa real. Validação de campos
  extraída para função pura testável.
- **`workers/blog`: comparação de token não constant-time** — o endpoint
  `/deploy` comparava o token com `!==` simples; trocado por comparação
  constant-time (`workers/shared/security.ts`).
- **`markdownToHtml` ganhou suporte a imagem** (`![alt](src)`) — antes caía
  na regra de link e quebrava (`!<a href="src">alt</a>`).
- **Turnstile: retry/poll** — `useTurnstile.ts` falhava direto se o script do
  CDN ainda não tivesse carregado (rede lenta); agora tenta por até ~8s antes
  de desistir.
- **`eslint-plugin-sonarjs` adicionado** — achados reais corrigidos: 2
  asserções de teste mais específicas, uma função com complexidade cognitiva
  acima do limite (`workers/blog`'s `fetch`, dividida em
  `handleDeployRequest`/`listPosts`), uma classe de caractere redundante
  (`[\w]` → `\w`); 4 alertas de "regex super-linear" verificados
  empiricamente como falsos positivos (testados com entradas adversariais de
  50k caracteres, <1ms) e suprimidos pontualmente com justificativa.
- **Dead code removido**: `.search-input` (CSS sem uso).
- **Kicker do hero (`home.json`) alinhado a pesquisa de público-alvo** —
  amostra pequena (5 respostas) mas direcional: as palavras mais citadas para
  descrever a dor do dia a dia concentram-se em "comunicação interna" e
  "liderança"; `hero.eyebrow` ajustado de "Comunicação" para "Comunicação
  Interna".

## jul/2026

- **Blog migrado de markdown local para Cloudflare Worker + R2** —
  `content/posts/*.md` (lido em build/dev time por `vite-plugin-blog.ts`, com
  `fs.watch` para HMR) foi substituído por um fetch HTTP a um Worker dedicado
  (`workers/blog`), que lê os arquivos de um bucket R2 e devolve os posts já
  processados (frontmatter + markdown→HTML). O conteúdo do blog deixou de
  estar versionado neste repositório.
- **Discovery de negócio concluída** — o modelo de negócio validou alvo
  (empresas de médio porte, 40+ colaboradores, sem área estruturada de
  comunicação/employer branding), oferta (catálogo de 7 serviços + 3 planos
  recorrentes + 3 projetos pontuais, sem preços publicados) e posicionamento
  ("entrega prática antes de consultoria"). Estado validado em
  [`POSITIONING.md`](src/docs/POSITIONING.md).
- **Hipótese de posicionamento via NR-1 descartada como porta de entrada** —
  a aposta inicial de usar a NR-1 (risco psicossocial) como gatilho legal de
  compra não foi o que a discovery confirmou; o modelo validou entrada pelo
  prático (LinkedIn/comunicados). O território "ambientes de trabalho
  saudáveis" seguiu como pano de fundo da marca (panorama de dados, blog); o
  gatilho NR-1 pode voltar como argumento comercial pontual, mas não é o
  produto nem o headline.
- **Placeholders de conteúdo preenchidos** — `src/content/placeholders.ts`
  (dois slots reservados, `{{POSITIONING_HOOK}}` e `{{SERVICE_OFFER}}`) foi
  aposentado: o conteúdo validado passou a viver em `home.json` (hero) e
  `services.json` (oferta); o rascunho `SERVICE_OFFER_DRAFT` foi absorvido no
  catálogo de `services.json`.
- **Stack legado do blog removido** — `src/data/posts.json` → `BlogList` →
  `BlogCard` foi removido; todo o blog, inclusive os destaques da Home,
  passou a ler de `virtual:blog-posts`.
- **Refator do repositório (Grupos 1-7)** — órfãos removidos; tokens
  centralizados em `_tokens.scss`; botão único (`BaseButton`); página
  Abordagem criada; consentimento LGPD autoral implementado; GTM passou a
  carregar só após opt-in.
- **Componentes duplicados consolidados** — o card de estatística duplicado
  entre Home e Sobre virou `StatCard`; o teaser de serviço duplicado entre
  Home e Abordagem virou `ServiceTeaserCard`; o hero de página interna virou
  `PageHero`. Os antigos `.panorama-card*`/`.data-stat-card*`/`.stats-band*`
  foram removidos.
- **Prop morta removida** — `alt` existia em `BaseAvatar` sem nunca chegar a
  `AvImage`/`AvInitials`; removida.
- **Iconografia real implementada** — `BaseIcon` passou a renderizar o
  conjunto próprio de `src/components/ui/icons.ts` (stroke + glifos de marca),
  no lugar de um placeholder.
- **Newsletter do footer removida** — o bloco não tinha backend por trás;
  removido do `AppFooter`.
- **Pass de UX** — correção de ícones escuro-sobre-escuro; rework de paleta
  (novos tokens `--section-dark`, `--lime-ink`, `--bg-rgb`;
  `--muted`/`--subtle`/`--on-dark-*` ajustados para AA); Abordagem e Blog
  passaram a linkar Serviços (fim dos becos sem saída); Serviços ganhou
  sub-nav fixa + catálogo em cards expansíveis; logo passou a renderizar
  inline via `BrandLogo`; footer ganhou redes sociais; páginas FAQ,
  Privacidade (LGPD) e 404 foram criadas; favicons/OG gerados a partir da
  marca; `prefers-reduced-motion`, skip-link e `:focus-visible` implementados.
- **Spec de guarda de placeholders removido** —
  `content/__tests__/placeholders.spec.ts` foi removido junto com os
  placeholders que ele protegia; seu inverso (garantir que o copy final foi
  publicado, sem tokens nem preços) passou a viver em
  `data/__tests__/services.spec.ts`.
