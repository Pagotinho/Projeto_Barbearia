import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { api, ApiError, mensagem } from "./api";
import { Agenda } from "./Agenda";
import "./style.css";

function Marca() {
  return (
    <div className="marca">
      <i aria-hidden="true" />
      <span>
        Navalha<small>BARBEARIA</small>
      </span>
    </div>
  );
}
function Acesso({ entrar }: { entrar: (nome: string) => void }) {
  const [cadastro, modo] = useState(false),
    [erro, setErro] = useState(""),
    [info, setInfo] = useState(""),
    [ocupado, bloquear] = useState(false);
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const dados = Object.fromEntries(new FormData(form));
    bloquear(true);
    setErro("");
    setInfo("");
    try {
      if (cadastro) {
        await api("conta", "POST", dados);
        modo(false);
        setInfo("Conta criada! Entre com seu e-mail e senha.");
      } else {
        const user = await api<{ nome: string }>("login", "POST", dados);
        entrar(user.nome);
      }
    } catch (err) {
      setErro(mensagem(err));
    } finally {
      bloquear(false);
    }
  }
  return (
    <main className="acesso">
      <section className="cartao">
        <Marca />
        <h1>{cadastro ? "Crie sua conta" : "Entre na sua conta"}</h1>
        <p className="sub">
          {cadastro
            ? "Cadastre-se para reservar seu primeiro horário."
            : "Reserve seu corte e acompanhe seus horários."}
        </p>
        <form onSubmit={enviar}>
          {cadastro && (
            <label>
              Nome
              <input
                name="nome"
                autoComplete="name"
                maxLength={80}
                placeholder="Seu nome"
                required
              />
            </label>
          )}
          <label>
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              placeholder="voce@email.com"
              required
            />
          </label>
          <label>
            Senha
            <input
              key={String(cadastro)}
              name="senha"
              type="password"
              autoComplete={cadastro ? "new-password" : "current-password"}
              minLength={cadastro ? 8 : 1}
              placeholder={cadastro ? "Pelo menos 8 caracteres" : "Sua senha"}
              required
            />
          </label>
          <div role="status">{erro || info}</div>
          <button disabled={ocupado}>
            {ocupado ? "Aguarde…" : cadastro ? "Criar conta" : "Entrar"}
          </button>
        </form>
        <p>
          {cadastro ? "Já tem conta?" : "Primeira visita?"}{" "}
          <button
            className="link"
            disabled={ocupado}
            onClick={() => {
              modo(!cadastro);
              setErro("");
              setInfo("");
            }}
          >
            {cadastro ? "Entrar" : "Cadastre-se"}
          </button>
        </p>
      </section>
    </main>
  );
}
function App() {
  const [nome, setNome] = useState(""),
    [loading, carrega] = useState(true),
    [erro, setErro] = useState("");
  async function iniciar() {
    carrega(true);
    setErro("");
    try {
      setNome((await api<{ nome: string }>("eu")).nome);
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 401))
        setErro(mensagem(err));
    } finally {
      carrega(false);
    }
  }
  useEffect(() => {
    void iniciar();
    const expirar = () => setNome("");
    window.addEventListener("sessao-expirada", expirar);
    return () => window.removeEventListener("sessao-expirada", expirar);
  }, []);
  if (loading || erro)
    return (
      <main className="acesso">
        <section className="cartao">
          <Marca />
          <p role="status">{erro || "Carregando…"}</p>
          {erro && <button onClick={iniciar}>Tentar novamente</button>}
        </section>
      </main>
    );
  if (!nome) return <Acesso entrar={setNome} />;
  return (
    <>
      <header>
        <Marca />
        <button
          className="link"
          onClick={async () => {
            try {
              await api("sair", "POST");
              setNome("");
            } catch (err) {
              setErro(mensagem(err));
            }
          }}
        >
          Sair
        </button>
      </header>
      <Agenda nome={nome} />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

//Features based com tailwind//