## O que vai ser construído

Um dashboard secreto em `/admin-pixels` (sem login) onde você cadastra pixels Facebook ou TikTok, escolhe em quais páginas eles disparam, e o tracking acontece automaticamente assim que publicar. **Páginas novas aparecem sozinhas no dashboard** — sem precisar mexer em código a cada rota nova.

## Como o dashboard descobre as páginas automaticamente

Vou criar um único arquivo `src/lib/appRoutes.ts` que é a **fonte da verdade** das rotas do app:

```ts
export const APP_ROUTES = [
  { path: "/", label: "Home" },
  { path: "/vomero-co", label: "Vomero CO" },
  { path: "/nike-mind-001", label: "Nike Mind 001" },
  // ...
];
```

- O `App.tsx` passa a renderizar `<Routes>` a partir desse array (cada entrada também aponta para seu component)
- O dashboard de pixels lê o mesmo array para listar páginas no formulário
- **Resultado**: quando você (ou eu, nas próximas conversas) criar uma página nova, basta adicionar uma linha em `appRoutes.ts` e ela aparece automaticamente no dashboard de pixels, no próximo deploy

Também adiciono a opção `"*" — Todas as páginas` no topo da lista.

## Funcionalidades do dashboard

- Listar todos os pixels cadastrados (plataforma, ID, label, páginas, ativo/inativo)
- Adicionar pixel: plataforma (Facebook/TikTok), Pixel ID, API Access Token, label, checkboxes das páginas, toggle ativo
- Editar / Deletar
- Reenviar token (campo write-only que substitui o existente, sem nunca exibir o atual)

## Como o tracking funciona

1. `PixelManager` montado no App carrega pixels ativos do backend
2. Em cada mudança de rota:
   - Filtra pixels cujo array `pages` contém o pathname atual **ou** `"*"`
   - Injeta `fbq` / `ttq` se ainda não foi injetado para aquele pixel ID
   - Dispara PageView
3. `trackAddToCart` / `trackInitiateCheckout` / `trackPurchase` iteram sobre os pixels ativos da página atual
4. Eventos server-side vão para uma edge function `pixel-events` que busca o `api_token` no banco e envia para Meta CAPI / TikTok Events API

## Migração

- Desligo o pixel hardcoded em `src/lib/fbPixel.ts` (FB `2045382523038174`, TikTok, Pinterest)
- Pré-cadastro no banco: FB `2045382523038174` e o TikTok atual, ambos com `pages = ['*']` e `enabled = true`
- Você só precisa entrar em `/admin-pixels` e colar os tokens uma vez
- Pinterest sai completamente (você só pediu FB e TikTok)

## Detalhes técnicos

### Backend

Tabela `public.pixel_configs`:
- `id uuid pk`, `platform text`, `pixel_id text`, `api_token text`, `label text`, `pages text[]`, `enabled bool`, `created_at`, `updated_at`

Como não há login, o `api_token` **nunca** é exposto ao client. Para isso:
- Tabela base acessível só pelo `service_role`
- RPC `list_pixels()` devolve tudo **exceto** `api_token`
- RPC `upsert_pixel(...)` cria/edita campos não-secretos
- RPC `set_pixel_token(id, token)` grava o token
- RPC `delete_pixel(id)` remove
- Todas com `SECURITY DEFINER` e `GRANT EXECUTE TO anon, authenticated`

Edge function `pixel-events` (`verify_jwt = false`): recebe `{ pixel_id, platform, event_name, event_id, user_data, custom_data }`, busca token, envia para CAPI/Events API.

### Frontend

- `src/lib/appRoutes.ts` — array único de rotas (fonte da verdade)
- `src/App.tsx` — refatorado para mapear `APP_ROUTES` em `<Route>`s
- `src/pages/AdminPixelsPage.tsx` — UI do dashboard (Card, Table, Dialog, Switch, Checkbox)
- `src/components/PixelManager.tsx` — injeção de scripts + PageView por rota
- `src/lib/pixelRegistry.ts` — store que carrega pixels e expõe `getActivePixelsForPath(path)`
- `src/lib/fbPixel.ts` — reescrito para iterar sobre pixels dinâmicos (mantém a mesma API pública)
- Rota `/admin-pixels` adicionada

## Riscos

- **Sem login**: qualquer um com o link `/admin-pixels` pode trocar seus pixels. O token nunca aparece (write-only), mas alguém pode desativar tracking. Dá pra adicionar login depois.
- **Pinterest é removido** junto com a migração.

Posso seguir?