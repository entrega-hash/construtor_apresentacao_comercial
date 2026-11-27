# App de apresentações comerciais

## Rodar localmente

```powershell
pnpm install --frozen-lockfile
pnpm --dir packages/templates install --frozen-lockfile
pnpm --dir packages/templates build
python -m pip install -r packages/brand/requirements.txt
pnpm web:build
pnpm web
```

Abra `http://127.0.0.1:4315`. O modo local usa Chrome ou Edge e guarda os casos novos em `runs/fase-6/app/`. O histórico abre os pacotes da calibração diretamente das pastas existentes. Use `PRESENTATION_PORT` para trocar a porta e `PRESENTATION_LOCAL_DATA` para escolher a pasta de trabalho.

Crie uma apresentação, envie os arquivos e gere a proposta ou importe um JSON de caso. Use os nomes de arquivo que aparecem na lista de insumos. A aba Roteiro mostra lacunas e fontes, permite editar o texto por slide e mover slides equivalentes dentro do mesmo bloco. Alterações de preço ou de números precisam entrar pelo briefing. A exportação vincula cada aprovação ao digest da revisão e gera uma versão com PDFs, PNGs e roteiro do closer.

## Organizações pelo Supabase

Use um projeto dedicado e aplique a migração da pasta `supabase/migrations/`. As tabelas de apresentações e os buckets privados aplicam o isolamento por organização. A fila usa bloqueio de linha e prazo de posse do job. O navegador usa a chave publicável e o worker usa a chave privada como variáveis de ambiente separadas.

Para testar em desenvolvimento com Docker ativo, execute `pnpm exec supabase start` e consulte `pnpm exec supabase status` para obter as configurações locais. A configuração deste repositório usa a API na porta 56321 e o banco na porta 56322.

No ambiente de build do frontend, configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Execute `pnpm web:build` e sirva `packages/web/dist/`. O frontend oferece cadastro, login e criação de organização. As permissões de editor e leitor vêm de `workspace_members`. Configure as URLs de autenticação e a confirmação de e-mail no projeto de destino.

Para o worker, configure `SUPABASE_URL`, `SUPABASE_SECRET_KEY` ou `SUPABASE_SERVICE_ROLE_KEY`, `PRESENTATION_WORKER_DATA`, `ENGINE_PYTHON` e, quando necessário, `ENGINE_CHROME`. Instale e compile os templates, instale PyMuPDF e execute `pnpm web:worker`. Use um volume persistente para a pasta do worker. O arquivo de revisão e os insumos assinados precisam estar disponíveis quando o operador aprovar a geração.

### Worker em contêiner

Na raiz do repositório, gere a imagem com `docker build -f packages/web/worker.Dockerfile -t apresentacoes-worker .`. O contexto do build inclui apenas código e dependências declaradas do worker. Configure `SUPABASE_URL` e `SUPABASE_SECRET_KEY` como variáveis privadas no serviço de hospedagem.

Execute uma instância do worker e monte um volume persistente gravável pelo UID 1000 em `/data`. Mantenha esse caminho e o volume entre atualizações. O Chromium roda como usuário sem privilégios e precisa de um ambiente que suporte seu sandbox. No Docker, siga o [perfil seccomp documentado pelo Playwright](https://playwright.dev/docs/docker#crawling-and-scraping).

## Verificação

```powershell
pnpm test
pnpm web:test
pnpm web:build
```

O teste de banco aplica a migração em PostgreSQL embarcado e verifica criação de organização, isolamento entre contas, acesso de leitura e conclusão de um job. O fluxo local foi verificado no Chrome com criação, upload, proposta, edição da copy, reordenação, aprovação, exportação, comentário e download. A pilha Supabase local também passou com login, conta de outra organização bloqueada, upload privado, fila, worker e PDF baixado por URL assinada. Os dois fluxos usaram um caso sintético de 13 slides.
