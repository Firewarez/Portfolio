# Portfolio

Portfólio em Vue. A API Express recebe mensagens de contato e grava visualizações em PostgreSQL. O painel administrativo fica em `/dashboard` no host da API.

Uma visualização conta no máximo uma vez a cada 30 minutos para a mesma aba e caminho. A sessão fica no `sessionStorage` e representa uma aba do navegador. A API registra o caminho, a origem do referenciador e dados técnicos do navegador. A contagem de sessões não identifica visitantes individuais.

## Editar o portfólio

Atualize `src/portfolio.json` para revisar a apresentação, a trajetória, os links e os projetos. Substitua os textos entre colchetes antes de publicar. O primeiro projeto aparece em destaque na página inicial.

Para um domínio próprio, configure `VUE_APP_SITE_URL` no ambiente de build com a URL pública completa da página inicial. O build usa essa URL na tag canônica e no cartão de compartilhamento.

## Desenvolvimento

Use Node.js 22 LTS e um PostgreSQL local. Crie um banco novo, como `portfolio`, e confirme que `backend/.env` aponta para esse banco antes de aplicar a migração. O frontend de desenvolvimento acessa a API em `http://localhost:3001`.

```bash
# Terminal 1, a partir da raiz
cd backend
if [ ! -e .env ]; then cp .env.example .env; fi
# Ajuste DATABASE_URL e DIRECT_URL e defina ADMIN_PASSWORD em .env.
npm ci
npx prisma migrate deploy
node --env-file=.env ./bin/www
```

```bash
# Terminal 2, na raiz
npm ci
npm run serve
```

Abra `http://localhost:8080` para ver o site e `http://localhost:3001/dashboard` para entrar no painel. Use `npm run lint -- --no-fix` e `npm --prefix backend test` para rodar as verificações. Os testes usam dados fictícios e não precisam de um banco.

## Hospedar a API e o PostgreSQL na sua VM

Mantenha o site estático no Netlify. A VM roda três serviços: Caddy recebe HTTPS e encaminha à API, Express grava visitas e mensagens, e PostgreSQL mantém os dados em um volume do Docker. Apenas Caddy publica portas na VM.

### 1. Criar a VM na Oracle Cloud

1. Na região principal da conta OCI, crie uma VM **Always Free-eligible** `VM.Standard.A1.Flex` com **Ubuntu 24.04 LTS Arm64**, **1 OCPU** e **2 GB** de RAM para começar. A documentação atual lista até **2 OCPUs e 12 GB** no total para a conta Always Free Ampere. Confirme a elegibilidade no console. A oferta depende de capacidade e a Oracle pode recolher uma instância considerada ociosa numa janela de sete dias. [Recursos Always Free da Oracle](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)
2. Coloque a VM em uma sub-rede pública com IPv4 público e envie a sua **chave pública SSH** na criação. Nas regras de entrada da rede, permita TCP `22` do seu IP e TCP `80` e `443` da internet. Confira também o firewall do Ubuntu. [Regras de rede da Oracle](https://docs.oracle.com/en-us/iaas/tools/oci-cli/latest/oci_cli_docs/cmdref/network/security-list.html)
3. Crie um registro DNS `A` para um nome que você controla, por exemplo `api.seudominio.com`, apontando para o IPv4 da VM. Pode ser um subdomínio de um serviço de DNS dinâmico. O Caddy usa o DNS e as portas públicas para emitir e renovar o certificado. [HTTPS automático do Caddy](https://caddyserver.com/docs/automatic-https)

### 2. Subir os serviços

Entre com `ssh ubuntu@IP_DA_VM` e instale o Docker Engine com o plugin Compose seguindo o guia oficial para Ubuntu. Copie esta revisão do repositório para a VM e execute os próximos comandos na raiz. [Instalação do Docker no Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

```bash
umask 077
if [ ! -e .env ]; then cp .env.example .env; fi
openssl rand -hex 32
openssl rand -hex 32
nano .env
```

Em `.env`, preencha `API_DOMAIN` com o nome DNS sem `https://`, `FRONTEND_URL` com a origem do seu site Netlify sem barra final e `POSTGRES_PASSWORD` e `ADMIN_PASSWORD` com os dois valores distintos que você gerou. A senha do PostgreSQL precisa de caracteres seguros para URL, como os gerados pelo comando acima. Use a sua senha administrativa em `https://API_DOMAIN/dashboard`.

**Se quiser importar o histórico do Supabase**, faça a próxima seção antes de publicar a API. Para começar com um banco vazio, suba os três serviços agora.

```bash
sudo docker compose config --quiet
sudo docker compose up -d --build
sudo docker compose ps
sudo docker compose logs --tail=50 api caddy
curl -fsS https://api.seudominio.com/healthz
```

O backend aplica as migrações antes de começar a atender. `/healthz` confirma que a API iniciou. Abra o painel autenticado para confirmar também a leitura do banco.

### 3. Importar o histórico existente do Supabase

Faça a importação em um banco novo, antes de apontar o site para a VM. Se quiser preservar os registros até o instante da troca, suspenda o recebimento na API antiga durante a exportação final e a troca. A importação copia as tabelas do portfólio e suas sequências de IDs. A migração cria as tabelas vazias antes de carregar os dados.

1. No Supabase, copie host, porta e usuário em **Connect**. Use a conexão direta se houver IPv6 ou o pooler em modo **Session** na porta `5432` para IPv4. Use um `pg_dump` da mesma versão principal do banco de origem ou mais recente. [Conexões PostgreSQL no Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)
2. Em um terminal Bash com `pg_dump`, faça a exportação. O comando pede a senha do banco de origem.

```bash
umask 077
PGSSLMODE=require pg_dump -h HOST_SUPABASE -p 5432 -U USUARIO_SUPABASE -W -d postgres \
  --format=custom --data-only --no-owner --no-privileges \
  --table='public."PageView"' --table='public."PageView_id_seq"' \
  --table='public."ContactMessage"' --table='public."ContactMessage_id_seq"' \
  --file=portfolio-supabase.dump
scp portfolio-supabase.dump ubuntu@IP_DA_VM:~/portfolio-supabase.dump
```

3. Na raiz do repo na VM, suba o banco, aplique a migração e restaure o arquivo em uma transação.

```bash
sudo docker compose up -d --wait db
sudo docker compose run --rm --no-deps --build api ./node_modules/.bin/prisma migrate deploy
sudo docker compose exec -T db pg_restore -U portfolio -d portfolio \
  --data-only --no-owner --no-privileges --exit-on-error --single-transaction \
  < ~/portfolio-supabase.dump
sudo docker compose up -d --build
```

Compare os totais do painel e confira as mensagens importadas antes da troca. O arquivo contém os dados do formulário e deve ficar fora do repositório e de sites públicos.

### 4. Apontar o Netlify para a VM

Configure `VUE_APP_API_URL=https://api.seudominio.com` no ambiente de build do Netlify e publique um novo build com `npm run build`. O endereço é público. As senhas ficam no `.env` da VM. Se essa variável estiver vazia em um build de produção, o portfólio oferece contato pelo LinkedIn e desativa os envios de analytics e do formulário.

Abra o portfólio numa nova aba, envie uma mensagem de teste e confirme a visita e a mensagem no painel. Em caso de rollback, volte a variável à URL anterior, reative o backend antigo se ele tiver sido suspenso e publique o frontend novamente. Mantenha os dois bancos até conferir os registros gerados perto da troca.

### 5. Fazer backup e atualizar

Crie os backups fora do checkout e guarde cópias fora da VM. Teste a restauração em um banco separado antes de depender do backup.

```bash
umask 077
sudo docker compose exec -T db pg_dump -U portfolio -d portfolio -Fc > "$HOME/portfolio-$(date +%F).dump"
```

Depois de atualizar o código na VM, rode `sudo docker compose up -d --build` e confira a saúde da API. O volume `postgres_data` guarda o banco entre recriações de contêiner. O comando `docker compose down -v` apaga esse volume.

## GitHub Pages

Para publicar pelo script `npm run deploy`, o modo `github-pages` gera o site para `/Portfolio/`. Defina `VUE_APP_API_URL` no ambiente de build e use a origem `https://firewarez.github.io` em `FRONTEND_URL` caso use o GitHub Pages como frontend.
