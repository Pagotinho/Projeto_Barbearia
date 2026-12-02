BEGIN;
CREATE TABLE IF NOT EXISTS clientes (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome varchar(80) NOT NULL,
  email varchar(254) UNIQUE NOT NULL,
  senha_hash text NOT NULL
);
CREATE TABLE IF NOT EXISTS sessoes (
  token_hash text PRIMARY KEY,
  cliente_id integer NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  expira_em timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS barbeiros (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS servicos (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text UNIQUE NOT NULL,
  descricao text NOT NULL,
  preco numeric(8,2) NOT NULL CHECK (preco >= 0)
);
-- A barbearia trabalha com atendimentos de 30 minutos por cadeira.
CREATE TABLE IF NOT EXISTS agendamentos (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id integer NOT NULL REFERENCES clientes(id),
  barbeiro_id integer NOT NULL REFERENCES barbeiros(id),
  servico_id integer NOT NULL REFERENCES servicos(id),
  inicio timestamp NOT NULL,
  cancelado boolean NOT NULL DEFAULT false
);
CREATE UNIQUE INDEX IF NOT EXISTS cadeira_livre ON agendamentos(barbeiro_id,inicio) WHERE NOT cancelado;
CREATE UNIQUE INDEX IF NOT EXISTS cliente_livre ON agendamentos(cliente_id,inicio) WHERE NOT cancelado;
INSERT INTO barbeiros(nome) VALUES ('Davi Rocha'),('Lucas Vieira') ON CONFLICT DO NOTHING;
INSERT INTO servicos(nome, descricao, preco) VALUES
('Corte clássico','Tesoura e acabamento na nuca.',45),
('Degradê','Laterais em degradê e topo na medida.',55),
('Barba na navalha','Desenho, toalha quente e finalização.',35)
ON CONFLICT DO NOTHING;
COMMIT;
