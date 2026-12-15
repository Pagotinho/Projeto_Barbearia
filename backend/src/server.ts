import "dotenv/config";
import express, { type RequestHandler } from "express";
import { randomBytes, createHash } from "node:crypto";
import path from "node:path";
import bcrypt from "bcryptjs";
import pg from "pg";

const db = new pg.Pool();
const app = express();
app.use(express.json({ limit: "16kb" }));
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const tokenFrom = (cookie = "") =>
  /(?:^|;\s*)sessao=([a-f0-9]{64})(?:;|$)/.exec(cookie)?.[1] || "";
const agora = "(CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo')";

app.post("/api/conta", async (req, res) => {
  const { nome, email, senha } = req.body ?? {};
  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    nome.trim().length > 80 ||
    typeof email !== "string" ||
    email.length > 254 ||
    !/^\S+@\S+\.\S+$/.test(email.trim()) ||
    typeof senha !== "string" ||
    senha.length < 8 ||
    Buffer.byteLength(senha) > 72
  ) {
    res
      .status(400)
      .json({
        erro: "Informe nome, e-mail válido e senha com pelo menos 8 caracteres (até 72 bytes).",
      });
    return;
  }
  const result = await db.query(
    "INSERT INTO clientes(nome,email,senha_hash) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id",
    [nome.trim(), email.trim().toLowerCase(), await bcrypt.hash(senha, 12)],
  );
  if (!result.rowCount) {
    res.status(409).json({ erro: "E-mail já cadastrado." });
    return;
  }
  res.status(201).json({ ok: true });
});

app.post("/api/login", async (req, res) => {
  const { email, senha } = req.body ?? {};
  const {
    rows: [cliente],
  } = await db.query("SELECT * FROM clientes WHERE email=$1", [
    typeof email === "string" ? email.trim().toLowerCase() : "",
  ]);
  if (
    !cliente ||
    typeof senha !== "string" ||
    !(await bcrypt.compare(senha, cliente.senha_hash))
  ) {
    res.status(401).json({ erro: "E-mail ou senha incorretos." });
    return;
  }
  const token = randomBytes(32).toString("hex");
  await db.query("INSERT INTO sessoes VALUES($1,$2,NOW()+interval '8 hours')", [
    hash(token),
    cliente.id,
  ]);
  res
    .cookie("sessao", token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/api",
      maxAge: 28800000,
    })
    .json({ nome: cliente.nome });
});

const autenticar: RequestHandler = async (req, res, next) => {
  const token = tokenFrom(req.headers.cookie);
  if (!token) {
    res.status(401).json({ erro: "Entre na sua conta para continuar." });
    return;
  }
  const {
    rows: [cliente],
  } = await db.query(
    "SELECT c.id,c.nome FROM sessoes s JOIN clientes c ON c.id=s.cliente_id WHERE s.token_hash=$1 AND expira_em>NOW()",
    [hash(token)],
  );
  if (!cliente) {
    res.status(401).json({ erro: "Entre na sua conta para continuar." });
    return;
  }
  res.locals.cliente = cliente;
  next();
};
app.use("/api", autenticar);
app.get("/api/eu", (_req, res) => {
  res.json(res.locals.cliente);
});
app.post("/api/sair", async (req, res) => {
  await db.query("DELETE FROM sessoes WHERE token_hash=$1", [
    hash(tokenFrom(req.headers.cookie)),
  ]);
  res.clearCookie("sessao", { path: "/api" }).json({ ok: true });
});
app.get("/api/catalogo", async (_req, res) => {
  const [servicos, barbeiros] = await Promise.all([
    db.query("SELECT * FROM servicos ORDER BY id"),
    db.query("SELECT * FROM barbeiros ORDER BY id"),
  ]);
  res.json({ servicos: servicos.rows, barbeiros: barbeiros.rows });
});

function dataValida(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < "2000-01-01"
  )
    return false;
  const time = Date.parse(value + "T00:00:00Z");
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
  );
}
// A listagem e a reserva usam a mesma regra de disponibilidade.
const livres = `SELECT h FROM generate_series($1::date + time '09:00',$1::date + time '17:30',interval '30 minutes') AS slots(h)
 WHERE h > ${agora} AND extract(isodow FROM h) BETWEEN 2 AND 6
 AND EXISTS (SELECT 1 FROM barbeiros WHERE id=$2)
 AND NOT EXISTS (SELECT 1 FROM agendamentos a WHERE NOT a.cancelado AND a.inicio=h AND (a.barbeiro_id=$2 OR a.cliente_id=$3))`;
const idValido = (v: unknown) =>
  Number.isInteger(v) && Number(v) > 0 && Number(v) <= 2147483647;

app.get("/api/horarios", async (req, res) => {
  const { data, barbeiro } = req.query;
  if (!dataValida(data) || !idValido(Number(barbeiro))) {
    res.status(400).json({ erro: "Data ou barbeiro inválido." });
    return;
  }
  const { rows } = await db.query(
    `SELECT to_char(h,'HH24:MI') AS hora FROM (${livres}) s ORDER BY h`,
    [data, barbeiro, res.locals.cliente.id],
  );
  res.json(rows.map((r) => r.hora));
});
app.post("/api/agendamentos", async (req, res) => {
  const { data, hora, barbeiro, servico } = req.body ?? {};
  if (
    !dataValida(data) ||
    typeof hora !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora) ||
    !idValido(barbeiro) ||
    !idValido(servico)
  ) {
    res.status(400).json({ erro: "Confira os dados da reserva." });
    return;
  }
  const result = await db.query(
    `INSERT INTO agendamentos(cliente_id,barbeiro_id,servico_id,inicio)
    SELECT $3,$2,$4,h FROM (${livres}) s WHERE h::time=$5::time AND EXISTS (SELECT 1 FROM servicos WHERE id=$4)
    ON CONFLICT DO NOTHING RETURNING id`,
    [data, barbeiro, res.locals.cliente.id, servico, hora],
  );
  if (!result.rowCount) {
    res
      .status(409)
      .json({ erro: "Horário indisponível. Escolha outro horário." });
    return;
  }
  res.status(201).json(result.rows[0]);
});
app.get("/api/agendamentos", async (_req, res) => {
  const { rows } = await db.query(
    `SELECT a.id, to_char(inicio,'DD/MM/YYYY') AS data, to_char(inicio,'HH24:MI') AS hora,
    b.nome AS barbeiro,s.nome AS servico, CASE WHEN cancelado THEN 'Cancelado' WHEN inicio<=${agora} THEN 'Encerrado' ELSE 'Agendado' END AS status
    FROM agendamentos a JOIN barbeiros b ON b.id=a.barbeiro_id JOIN servicos s ON s.id=a.servico_id
    WHERE cliente_id=$1 ORDER BY inicio DESC,a.id DESC`,
    [res.locals.cliente.id],
  );
  res.json(rows);
});
app.delete("/api/agendamentos/:id", async (req, res) => {
  if (!idValido(Number(req.params.id))) {
    res.status(400).json({ erro: "Reserva inválida." });
    return;
  }
  const result = await db.query(
    `UPDATE agendamentos SET cancelado=true WHERE id=$1 AND cliente_id=$2 AND NOT cancelado AND inicio>${agora}`,
    [req.params.id, res.locals.cliente.id],
  );
  if (!result.rowCount) {
    res.status(409).json({ erro: "Esta reserva não pode ser cancelada." });
    return;
  }
  res.json({ ok: true });
});
app.use("/api", (_req, res) => {
  res.status(404).json({ erro: "Recurso não encontrado." });
});
app.use(express.static(path.resolve("frontend/dist")));
const onError: express.ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err.message);
  const mensagens: Record<string, string> = {
    "28P01": "O PostgreSQL recusou o login. Confira PGUSER e PGPASSWORD no .env da pasta navalha e reinicie npm run dev.",
    "3D000": "Banco não encontrado. Confira PGDATABASE no .env e o nome do banco no pgAdmin.",
    "42P01": "Tabela ausente. No pgAdmin, selecione o banco indicado em PGDATABASE e execute database/schema.sql inteiro.",
    "42501": "O usuário do PostgreSQL não tem permissão para esta operação. Confira PGUSER e as permissões no banco.",
    ECONNREFUSED: "O PostgreSQL recusou a conexão. Verifique se o serviço está iniciado e confira PGHOST e PGPORT no .env.",
    ENOTFOUND: "Endereço do PostgreSQL não encontrado. Confira PGHOST no .env."
  };
  const orientacao = mensagens[err.code] ||
    (String(err.message).includes("client password must be a string")
      ? "Falta a senha do PostgreSQL. Defina PGPASSWORD no arquivo .env da pasta navalha e reinicie npm run dev."
      : undefined);
  res.status(orientacao ? 503 : err.status || 500).json({
    erro: orientacao || "Falha na solicitação. Veja a mensagem no terminal da API."
  });
};
app.use(onError);
app.listen(Number(process.env.PORT || 3001), process.env.API_HOST || "127.0.0.1", () =>
  console.log("API Navalha pronta."),
);
