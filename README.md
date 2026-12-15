# Barbearia Navalha

Projeto de barbearia inspirado no PetCare. A interface em React e TypeScript usa uma API Express em TypeScript para cadastrar clientes, autenticar sessões e gravar agendamentos no PostgreSQL. O pgAdmin 4 permite criar, consultar e administrar o banco.

## Rodar a API com Docker Compose

Com o Docker Desktop em execução, abra o terminal na raiz do projeto. Se ainda não tiver um `.env`, copie o `.env.example` para `.env` e escolha uma senha em `PGPASSWORD` antes da primeira inicialização.

```sh
docker compose up -d --build --wait
docker compose logs -f backend
```

A API fica em `http://127.0.0.1:3001` por padrão. A variável `PORT` altera a porta local. Sem sessão, `GET /api/eu` deve retornar HTTP 401.

O Compose usa um PostgreSQL próprio em `db:5432`, independente de `PGHOST` e `PGPORT` locais. O banco começa sem os dados do PostgreSQL do computador. O script `database/schema.sql` roda apenas quando o volume está vazio. Alterar a senha no arquivo depois disso não altera a senha no banco.

Para usar o frontend, instale as dependências com `npm ci` e execute `npx vite --config frontend/vite.config.ts`. Evite `npm run dev` com o Compose ativo, pois ele também inicia a API na mesma porta.

Após editar o backend, repita o comando de inicialização com `--build`. Para parar mantendo os dados, use `docker compose down`.

As etapas a seguir descrevem a instalação local sem Docker.

## 1. Preparar o banco pelo pgAdmin

Instale o Node.js 22.12 ou superior, o servidor PostgreSQL e o pgAdmin 4. Durante a instalação do PostgreSQL, guarde a senha do usuário postgres.

1. Abra o pgAdmin e conecte-se ao servidor local. Caso ainda não apareça em **Servers**, use **Register > Server**, dê um nome à conexão e informe na aba **Connection** o host localhost, a porta 5432, o usuário postgres e a senha da instalação.
2. Clique com o botão direito em **Databases > Create > Database**, digite **barbearia** e salve.
3. Selecione o banco **barbearia** e abra **Tools > Query Tool**. Abra o arquivo **database/schema.sql** no editor e execute o script inteiro com **F5**. Ele cria as tabelas e cadastra três serviços e dois barbeiros. Pode ser executado novamente.
4. Atualize **Schemas > public > Tables**. As tabelas são clientes, sessoes, barbeiros, servicos e agendamentos.

## 2. Abrir o projeto no Windows

Extraia o ZIP e abra no VS Code a pasta **Navalha_Feature_Based**, onde está o package.json. No terminal PowerShell, execute:

~~~powershell
Copy-Item .env.example .env
~~~

Abra o arquivo **.env** e substitua o valor de **PGPASSWORD** pela senha do usuário postgres. Se o servidor usar outra porta ou outro usuário, ajuste PGPORT e PGUSER. Salve o arquivo. Em seguida:

~~~powershell
npm install
npm run dev
~~~

Abra **http://localhost:5173**. O mesmo comando inicia o frontend e a API. Mantenha o terminal aberto enquanto usa a aplicação. No Linux ou macOS, a cópia do arquivo é feita com `cp .env.example .env`.

## 3. Experimentar

Clique em **Cadastre-se**, crie uma conta e entre. Selecione serviço, barbeiro e data, escolha um horário e confirme. A agenda funciona de terça a sábado, das 9h às 18h, no horário de Brasília. Todos os serviços ocupam 30 minutos. O banco impede duas reservas ativas para o mesmo barbeiro ou o mesmo cliente no mesmo horário.

Em **Meus agendamentos**, cancele uma reserva futura para liberar o horário. O histórico continua disponível após sair da conta. Para conferir no pgAdmin, execute no banco barbearia:

~~~sql
SELECT a.id, c.nome AS cliente, b.nome AS barbeiro, s.nome AS servico,
       a.inicio, a.cancelado
FROM agendamentos a
JOIN clientes c ON c.id = a.cliente_id
JOIN barbeiros b ON b.id = a.barbeiro_id
JOIN servicos s ON s.id = a.servico_id
ORDER BY a.inicio DESC;
~~~

## Estrutura

- **frontend/src** – telas de cadastro, login e agenda, estilos e cliente HTTP.
- **backend/src/server.ts** – API, autenticação e regras de disponibilidade.
- **database/schema.sql** – estrutura e dados iniciais.
- **.env.example** – configuração de exemplo da conexão.

Para testar a versão compilada, encerre o modo de desenvolvimento com Ctrl+C, execute `npm run build` e depois `npm start`. Abra **http://localhost:3001**. A API serve os arquivos compilados do frontend nessa porta.

## Arquitetura Feature-Based e Tailwind CSS

- `app`: composição da aplicação.
- `features/auth`: interface, hooks, serviços e tipos de autenticação.
- `features/agenda`: interface, hook, serviço, tipos e formatação de reservas.
- `shared`: marca, cliente HTTP e CSS global com Tailwind v4.

Fluxo: componente → hook → serviço da feature → cliente HTTP → Express → PostgreSQL. O backend e o schema originais foram preservados.
