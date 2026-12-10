# Streaming UFMA

Projeto da disciplina de Laboratório de Programação: um streaming dos filmes do acervo cultural da UFMA.

O site exige login. Tem cadastro, perfil, catálogo com busca e filtros, página de cada filme, player e recuperação de senha por e-mail. Os filmes vêm do [UIRA](https://uira.ufma.br), a plataforma atual da UFMA: guardamos só os dados de cada filme, e o vídeo continua no EduPlay (RNP).

- **Backend:** Spring Boot, PostgreSQL e Flyway
- **Frontend:** Next.js
- **Crawler:** Python, puxa o catálogo do UIRA
- **Infra:** Supabase (banco e pôsteres), Render (backend) e Vercel (frontend)

## Como rodar

Precisa de Docker e de um projeto no [Supabase](https://supabase.com) (o plano grátis serve).

```bash
cp .env.example .env
docker compose up --build --watch
```

- Site: <http://localhost:3000>
- API: <http://localhost:8080>
- Swagger: <http://localhost:8080/swagger-ui/index.html> (só no ambiente local)

O Compose não sobe Postgres: o backend usa o banco do `.env` e cria as tabelas sozinho na primeira vez (Flyway).

### Variáveis do `.env`

| Variável | Para quê | Obrigatória |
|---|---|---|
| `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` | Banco. No Supabase: *Connect → Session pooler* | sim |
| `JWT_SECRET` | Assina o login. Gere com `openssl rand -base64 32` | sim |
| `UIRA_BASE_URL`, `UIRA_PASSWORD` | Acesso ao UIRA, para puxar o catálogo | só para o catálogo |
| `STORAGE_*` | Supabase Storage, onde ficam os pôsteres (*Storage → Settings → S3 Access Keys*). O bucket tem que ser público | catálogo e envio de pôster pelo painel de admin (no Render também) |
| `MAIL_RELAY_URL`, `MAIL_RELAY_SECRET` | Envio do e-mail de "esqueci minha senha" (Apps Script em `apps-script/`). Sem elas, o link sai no log do backend | não |
| `FRONTEND_URL` | Endereço do site, usado no link do e-mail | não |

### Catálogo

Sem rodar o crawler, o catálogo fica vazio. Com o acesso ao UIRA configurado:

```bash
./sincronizar-uira.sh             # catálogo inteiro (~8 min na primeira vez)
./sincronizar-uira.sh --limit 20  # só 20 filmes, para testar
```

Pode rodar de novo quando quiser: só o que mudou é atualizado e nada é apagado.

## CI/CD

Todo PR para a `main` roda os testes do backend, o lint e o build do frontend e a checagem do crawler. Depois do merge, a imagem do backend é publicada em `ghcr.io/samuelmpdev/streaming-ufma-backend` e o Render faz o deploy; o frontend é publicado pela Vercel.
