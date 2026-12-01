# Orçamento — Carpintaria São Francisco

Aplicação web para criar, editar e exportar orçamentos em PDF (A4) direto do navegador, com histórico de orçamentos salvo em banco de dados.

## Funcionalidades

- **Edição no próprio layout**: cliente, referência, itens (descrição, quantidade, preço), desconto, forma de pagamento e observações são editados direto na folha. O que aparece na tela é exatamente o que vai para o PDF.
- **Paginação automática e exata**: as quebras de página são calculadas uma única vez e usadas tanto na tela quanto no PDF. Por isso o número de páginas é sempre o mesmo nos dois. Nada é cortado: descrições ou observações maiores que uma página continuam na página seguinte.
- **Exportação em PDF**: uma imagem por página A4, nomeada `Orcamento_<cliente>.pdf`. No celular abre o menu de compartilhar; no computador, baixa o arquivo.
- **Histórico**: o ícone de menu (☰) abre a barra lateral com os orçamentos agrupados por cliente, com busca por nome e o botão **Novo orçamento**. Um orçamento entra no histórico quando o PDF é baixado. Ao abrir um orçamento do histórico e baixar de novo, o registro é atualizado.
- **Rascunho local**: o orçamento em edição fica salvo no navegador (localStorage) e não se perde ao recarregar a página.
- Preços aceitam o formato brasileiro (`1.250,75`). Enter avança para o próximo campo e Shift+Enter quebra linha na descrição e nas observações.

## Tecnologias

React 19 + TypeScript, Vite, Tailwind CSS 4, snapDOM + jsPDF (PDF), Prisma 7 + PostgreSQL (Supabase), funções serverless da Vercel (`/api`).

## Configuração

1. `npm install` (também gera o Prisma Client).
2. Copie `.env.example` para `.env` e preencha com as strings de conexão do Supabase (**Project Settings → Database → Connection string**):
   - `DATABASE_URL`: *Transaction pooler* (porta 6543), usada pela API.
   - `DIRECT_URL`: *Session pooler* ou conexão direta (porta 5432), usada nas migrações.
3. `npm run db:deploy` cria as tabelas no Supabase (com RLS ativado, para que a API REST pública do Supabase não exponha os dados).
4. `npm run login:configurar` cria o usuário e a senha (veja [Login](#login)).
5. `npm run dev` sobe o front e a API juntos em `http://localhost:5173`.

### Deploy (Vercel)

Configure `DATABASE_URL`, `LOGIN_USUARIO`, `LOGIN_SENHA_HASH` e `SESSAO_CHAVE` nas variáveis de ambiente do projeto na Vercel (somente em *Production*) **antes** de publicar: sem as variáveis de login, a API fica bloqueada e ninguém consegue entrar. As funções em `api/` são publicadas automaticamente. Depois de alterar o `schema.prisma`, rode `npm run db:migrate` localmente e `npm run db:deploy` apontando para produção.

### Login

A empresa usa um único usuário e senha. A API exige login antes de consultar o banco, e a senha não é guardada: só o hash (scrypt) fica nas variáveis de ambiente.

1. Rode `npm run login:configurar` e escolha o usuário e a senha. O comando salva `LOGIN_USUARIO`, `LOGIN_SENHA_HASH` e `SESSAO_CHAVE` no `.env`.
2. Copie essas três variáveis para a Vercel, sem as aspas, e publique.

A sessão dura 400 dias, em um cookie assinado `HttpOnly`, e o prazo recomeça sempre que o app é aberto. Para trocar a senha, repita os passos: todos os aparelhos precisarão entrar de novo. O botão **Sair**, na barra lateral, encerra a sessão no aparelho e apaga o rascunho local.

São permitidas 5 tentativas por IP a cada 15 minutos. Como esse contador fica na memória de cada instância da função, crie também na Vercel (**Firewall**) uma regra de *rate limit* para `/api/sessao`.

## Licença

Código disponível apenas para visualização. Todos os direitos reservados. Veja [LICENSE](LICENSE).

## Estrutura

```
api/                        Funções serverless (Prisma) — GET/POST /api/orcamentos, GET/PUT/DELETE /api/orcamentos/:id, GET/POST/DELETE /api/sessao
scripts/                    Configuração do login
prisma/                     schema.prisma e migrações
src/
  components/documento/     Blocos do orçamento (um único conjunto, modo "edicao" ou "impressao")
    ArvoreMedicao.tsx       Layout de impressão fora da tela, usado para medir as alturas
    Documento.tsx           Folhas A4 (tela e PDF)
  components/Toolbar.tsx    Botões de ação
  components/HistoricoSidebar.tsx
  hooks/                    useOrcamento (estado), usePaginacao, useHistorico, useDisplayScale
  lib/paginacao.ts          Algoritmo de quebra de páginas (função pura)
  lib/medicao.ts            Leitura das alturas do DOM
  lib/exportarPdf.ts        Geração e entrega do PDF
  lib/calculos.ts           Totais e formatação (compartilhado com a API)
```

### Como a paginação funciona

1. `ArvoreMedicao` renderiza todo o orçamento no layout de impressão, fora da tela e sem escala.
2. `medir()` lê a altura do cabeçalho, do cabeçalho da tabela, de cada linha, do bloco de totais e do rodapé.
3. `paginar()` distribui o conteúdo na área útil exata da folha (altura A4 − margens − rodapé). O que não cabe vai para a próxima página; textos maiores que uma página são divididos entre palavras.
4. As mesmas páginas são renderizadas na tela (modo edição, com escala) e, na exportação, fora da tela no modo impressão, que é o que vai para o PDF.
