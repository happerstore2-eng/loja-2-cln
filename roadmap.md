# Roadmap

- [x] Kids Laser Tag checkout-only code fix: removed Storefront bypass, restored normal Checkouts entry and fallback variant 55030919758008; both CTAs verified against this draft's saved active LUXBAGFINDS configuration, editable field confirmed after admin sign-in, 184 tests passed. Product pages unchanged.
- [x] Kids Laser Tag variant registration: owner-approved data-only migration records kids-laser-tag-blaster-set → 55030919758008 in the existing active checkout.luxbagfinds.com config, with guards preserving domain and all other IDs. Verified through get_active_checkout_config in this draft; reaches the app only on draft acceptance. Draft not accepted or deployed.

- [x] Kids Laser Tag: isolated CH-25-style page with all eight supplied images, US$59/US$199, policy-only footer, FAQ and sticky CTA; fixed LUXBAGFINDS checkout binding shown in Checkouts. Mobile/desktop and real checkout confirmed the exact set at US$59; 183 tests passed. No order placed; existing product pages unchanged.

- [x] CH-25: preço baixado para US$289 (de US$389) em /ch-25, todas as cores, /ch-25-cart, /ch-25-g, catálogo e capa; comparativo US$6.900 mantido; 125 testes passaram e o celular confirmou $289.00 em cada página.
- [ ] CH-25: alinhar o preço cobrado — a variante na loja de pagamento precisa passar a custar US$289 (e +10% nos mercados fora dos EUA); até lá o checkout cobra o preço antigo.

- [x] /ninja-cooker isolada: US$99 com faca grátis, textos da referência, idioma/moeda/país automáticos; 6 testes e conferência no celular.
- [ ] /ninja-cooker: liberar compra — proprietário cadastra o ID real do kit (panela + jogo de facas) em Checkouts a US$99.
- [ ] /ninja-cooker: avaliações — aguardando avaliações próprias do proprietário (as da SharkNinja não foram copiadas).

- [x] /eilik: preço base US$79, conversão automática, preço comparativo e brinde preservados; 14 testes passaram e página confirmou $79.00.
- [x] /eilik isolada no layout da referência: £79 de £299, cores Blue/Pink, checkout UK na mesma janela; 6 testes e conferência no celular.
- [x] /eilik: estilo CH-25, fotos rosa, brinde Flyball (£59 grátis), botão verde, ponto verde pulsando, depoimentos e vídeos da referência.
- [ ] /eilik: liberar compra — proprietário cadastra IDs reais de Eilik Blue/Pink + Free Flyball em Checkouts (cada variante já com o Flyball), com preço base US$79 na loja de pagamento.

- [x] Campanha mundial: preços convertidos (não-USD) +10% sobre o checkout em páginas, catálogo e carrinho; EUA inalterado; idioma/moeda automáticos pelo país; checkout na mesma aba com país pré-selecionado. Testes e navegador (DE €390,56 / US $389) conferidos.
- [ ] Cobrança +10% no checkout fora dos EUA — depende do proprietário adicionar ajuste de preço +10% em cada mercado na Shopify (Markets); até lá o checkout cobra ~10% menos que o site.

- [x] /ch-25-mini: seletores de cores e promoção de brinco removidos, fotos ampliadas/centralizadas e US$289 somente na página isolada; seis testes e conferência visual no celular passaram. UK e checkout configurado preservados; /ch-25 mantém US$389 e brinde.
- [x] /ch-25-mini: preço exibido voltou a US$389 e o brinde do brinco voltou a aparecer (cores continuam ocultas).

- [x] Simplificar somente /ch-25-mini: logo sem menu/carrinho, botão preto Finalizar compra, sem comunidade/gatilhos de confiança, alerta vermelho sem fundo, reviews compactas, FAQ seguida de rodapé com textos sem links e sem cartões/linha inferior. Conferido no celular e desktop; /ch-25 original preservada, cinco testes passaram.

- [x] Criar /ch-25-mini isolada com logos fornecidas, cabeçalho branco, rodapé preto e galeria de fundo branco; preservar oferta, brinco, gatilhos e checkout da /ch-25. Conferida em celular e desktop com imagens servidas pelo serviço de arquivos; 10 testes existentes passaram.

- [x] Corrigir destino das mudanças CelluLift: aplicar imagem 2 principal, preto e checkout direto na mesma aba somente em /cellulift-jp; restaurar galeria, vermelho e carrinho internacionais.
- [x] Manter CelluLift Japão separado em Checkouts, resolvendo exclusivamente a variante japonesa com JP/JPY.
- [ ] CelluLift Japão: alinhar preço na loja de pagamento — checkout real abriu em japonês na mesma aba, mas cobra ¥12.100 enquanto a página mostra ¥12.500; depende do ajuste pelo proprietário.
- [x] Corrigir Bad Request do checkout CH-25 Japão: preservar flag checkout sem sinal de igual; cinco testes passaram e checkout real abriu em japonês na mesma guia com HTTP 200.
- [x] CH-25 Japão: /ch-25-jp e páginas de apoio isoladas em japonês, ¥34.900 de ¥1.168.000, produto separado em Checkouts; testes e navegador confirmam preços, FAQ e navegação sem substituição.
- [ ] CH-25 Japão: alinhar preço cobrado — variante japonesa 67946715218205 abre o checkout, mas cobra ¥34.500; proprietário precisa ajustar para ¥34.900 na loja de pagamento. Nenhum pedido foi concluído.

- [x] Flyball: seis avaliações ilustrativas com estrelas douradas e rodapé completo com logo, suporte e políticas; links e layout verificados no celular.

- [x] Flyball: visual aproximado da ch-25, logo central e idioma/moeda abreviados no canto, três fotos no carrossel de reviews e benefícios abaixo da compra; verificado no celular sem sobreposição.
- [x] Flyball: substituir exemplos pelos 20 depoimentos enviados e total informado de 6.404 reviews, sem inventar nota média ou associar fotos a nomes.
- [ ] Flyball: escassez — depende da quantidade de estoque informada pelo proprietário.

- [x] Flyball: produto com foto/preço registrado em Checkouts e imagem enviada na seção de depoimentos, sem inventar avaliações.

- [x] Criar /flyball isolada: Natal, segunda foto principal, três bolas por US$79 de US$199, idiomas/moedas locais e sem outros produtos.
- [x] Flyball: botão ligado à variante real cadastrada; cartCreate confirmado com kit de três bolas por US$79 e abertura do checkout real.
- [ ] Flyball: finalizar compra — checkout real informa SOLD OUT para a variante 67936619888925; proprietário precisa disponibilizar estoque na loja de pagamento. Nenhum pedido foi concluído.

- [x] Contabilidade: editar e salvar custo unitário diretamente ao lado dos produtos no ranking; salvamento real e persistência após recarregar confirmados sem alterar o valor existente.

- [x] /ch-25: upsells lado a lado com imagens enviadas e nome Luxury Mystery Box; preservar preços e seleção.
- [x] Contabilidade: API real confirma 0 pedidos em 31/10 e 6 em 30/10 no GMT−3; não alterar cálculo correto. Adicionar teste da virada de data com horário real do último pedido.

- [x] /ch-25: adicionar seleção em um clique de Luxury Surprise Gift ($199 → $49) e 2-Year Warranty ($49) abaixo da compra, registrar opções em Checkouts; 13 testes passaram e compra conjunta verificada no navegador com IDs de teste.
- [ ] /ch-25 upsells: vincular IDs reais e confirmar cobrança dos dois adicionais a $49 na loja — depende dos IDs e preços cadastrados pelo proprietário em Checkouts; pagamento real não foi verificado.

- [x] Pushcut: substituir dados fixos do teste pelo último pedido real da loja, compartilhar cálculo de quantidade/total com notificações automáticas; cinco testes passaram e funções atualizadas.
- [ ] Pushcut: confirmar recebimento real no app — depende de um teste autorizado no painel protegido da loja; envio real não foi executado nesta sessão.

- [x] Fixar o preço exibido da Chanel 25 Mini no Reino Unido em £220, preservando a base de US$289 e os totais por quantidade.
- [ ] Confirmar cobrança CH-25 de £220 na loja de checkout — depende de acesso administrativo à loja e preço de mercado britânico configurado.

- [x] Criar /gravity-glider isolada no estilo da referência, com galeria, kits, cores, brindes e bateria adicional.
- [x] Registrar produtos e kits de Gravity Glider somente em Checkouts para o proprietário vincular IDs; testar preços, brindes e seleção sem substituição. Não criar produtos na Shopify.
- [ ] Vincular variantes reais Gravity Glider para liberar pagamentos — proprietário vinculará IDs reais dos kits por combinação de cores e da bateria em Checkouts; pagamento real ainda não verificável sem esses IDs.

- [x] Aplicar envio em dois dias, frete local geolocalizado e clientes satisfeitos abaixo da compra, com pulsação verde discreta em todas as páginas de produtos.

- [x] Ajustar apresentação das ofertas Smartwatch D2: each somente na opção 2, brindes lado a lado, cores e seleção claras, sem texto abaixo do título; aviso vermelho de 15 unidades em /watch-d2 e /ch-25.

- [x] Watch D2: oferecer 1 por US$149 e 2 por US$249 com oxímetro e medidor de glicose grátis; cadastrar os kits por cor e verificar a seleção e bloqueio sem ID.
- [ ] Watch D2: liberar checkout dos kits Black/White — depende dos IDs reais dos kits de duas unidades com os dois brindes, a US$249 na loja de pagamento.

- [x] Cadastrar Blue, Black e White da JBL em Checkouts com foto, preço e ID independente; direcionar a compra para a cor selecionada.

- [x] /jbl-boombox: mover Why Boombox 4 após reviews, adicionar faixa Black Friday/envio local e completar rodapé ecommerce.

- [x] /jbl-boombox: intercalar textos e fotos, compactar brinde antes da compra e abaixo, envio expresso local, cabeçalho/rodapé pretos com logo branca.

- [x] Vincular todos os produtos `/w` exclusivamente aos IDs e domínios configurados em Checkouts, mantendo as rotas de tráfego e removendo a compra pela Whop.

- [x] Adicionar ranking dos produtos mais acessados hoje e nos últimos 3, 7 e 30 dias no painel administrativo.

- [x] Conferir histórico e contagem da PANTHARI PAY 4: quatro vendas hoje, dois pedidos ontem no fuso Shopify; histórico disponível carrega e acompanha filtros de datas.

- [x] Remover gatilhos extras Pré-Black Friday, aplicar preto e trocar Early Access por Cost Price.
- [x] Restaurar o gatilho original "Limited Stock — Selling Fast" nas páginas de produto (mantendo os selos "Cost Price" na home e na coleção).
- [x] Aumentar preços cadastrados e preços-base das bolsas em US$120, exceto Chanel 25/25 Mini e kits dessas linhas.
- [ ] Atualizar os preços cobrados pelas variantes da loja ativa www.panth-us.com — sem acesso administrativo a essa loja; medições reais de checkout ainda retornam valores anteriores e não devem ser adulteradas.

- [x] Aplicar tema Pré-Black Friday no cabeçalho, home, catálogo, produtos e carrinho sem alterar preços ou checkout.

- [x] Remover condicionais de acesso por parâmetro nos elementos públicos e manter atribuição dos anúncios.

- [x] Deixar o checkout de /dy-whop igual ao de /ch-whop
- [x] Envio automatico de pedidos para a Quickdrop (painel /admin/quickdrop)
- [ ] Cancelar o pedido de teste QD-TEST-0001 no painel da Quickdrop
- [x] Criar página em inglês do kit Chanel + Gucci Earrings (US$99 de US$900), com fotos enviadas e checkout pelo ID da variante cadastrado; compra desabilitada sem ID.
- [ ] Cadastrar o ID real da variante do kit no checkout ativo — depende do ID fornecido pelo usuário.
- [x] Adicionar quatro fotos e exemplos de avaliações no mesmo formato de carrossel com estrelas da /ch-25, identificados como ilustrativos até receber depoimentos reais; alinhar cabeçalho e rodapé.
- [x] Mostrar o país detectado no envio local da página do kit de brincos, como na /ch-25.
- [x] Landing page standalone JBL Boombox 4 (/jbl-boombox): inglês, $450→$189, checkout direto via ID configurado
- [x] /jbl-boombox: fotos reais do site da Vivo (azul) + seletor de cores Blue/Black/White com variantes geradas da foto real
- [x] /jbl-boombox: 3 fotos lifestyle reais (piscina/praia/noite) + seção de brinde Galaxy Watch Ultra ($450 → FREE, hoje, últimas 10 unidades)
- [ ] /ch-25-mini-uk (FARFETCH UK £149): cadastrar o ID real da variante em Checkouts no campo "CHANEL 25 Mini · FARFETCH UK + Earrings (£149)" — botão fica desativado até lá; a variante deve cobrar £149 no mercado UK.
- [x] /ch-25-mini-uk: foto do kit (bolsa + brinco + caixa) como imagem principal, sem o corte aproximado, e preço comparativo removido só dessa página; seis testes passaram e o celular conferiu £149 sem valor riscado, /ch-25-mini e /ch-25 inalteradas.

- [x] /balcony-lights: luzes de Natal para varanda, Medium US$79 e Large US$99; combos Medium 2x$149/3x$189 e Large 2x$179/3x$239; fotos e textos da outra loja do dono; 8 testes e conferência no celular
- [ ] /balcony-lights: cadastrar os 6 IDs reais (2 tamanhos x 3 combos) em Checkouts — depende do dono; Large 3x sai a US$79,67/unidade (cobra $239,01) ou o combo vira $240

- [x] Alma BB: 20 depoimentos enviados e sete fotos de unboxing separadas dos nomes nas páginas /w/dome-bb e /s/louis-vuitton-alma-bb-bag; testes e conferência visual em celular e desktop, com ampliação das fotos.
