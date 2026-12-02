import { useEffect, useState, type FormEvent } from "react";
import { api, mensagem } from "./api";
type Servico = { id: number; nome: string; descricao: string; preco: string };
type Barbeiro = { id: number; nome: string };
type Reserva = {
  id: number;
  data: string;
  hora: string;
  barbeiro: string;
  servico: string;
  status: string;
};
type Catalogo = { servicos: Servico[]; barbeiros: Barbeiro[] };
const reais = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const hoje = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(
    new Date(),
  );

export function Agenda({ nome }: { nome: string }) {
  const [catalogo, setCatalogo] = useState<Catalogo>({
    servicos: [],
    barbeiros: [],
  });
  const [servico, setServico] = useState(0),
    [barbeiro, setBarbeiro] = useState(0),
    [data, setData] = useState(hoje);
  const [horarios, setHorarios] = useState<string[] | null>(null),
    [hora, setHora] = useState("");
  const [reservas, setReservas] = useState<Reserva[] | null>(null),
    [aviso, setAviso] = useState(""),
    [erro, setErro] = useState("");
  const [ocupado, bloquear] = useState(false),
    [versao, atualizar] = useState(0);
  useEffect(() => {
    let ativo = true;
    api<Catalogo>("catalogo")
      .then((c) => {
        if (ativo) {
          setCatalogo(c);
          setServico((old) => old || c.servicos[0]?.id);
          setBarbeiro((old) => old || c.barbeiros[0]?.id);
        }
      })
      .catch((e) => {
        if (ativo) setErro(mensagem(e));
      });
    api<Reserva[]>("agendamentos")
      .then((r) => {
        if (ativo) setReservas(r);
      })
      .catch((e) => {
        if (ativo) setErro(mensagem(e));
      });
    return () => {
      ativo = false;
    };
  }, [versao]);
  useEffect(() => {
    let ativo = true;
    setHora("");
    setHorarios(null);
    if (data && barbeiro)
      api<string[]>("horarios?data=" + data + "&barbeiro=" + barbeiro)
        .then((r) => {
          if (ativo) setHorarios(r);
        })
        .catch((e) => {
          if (ativo) setErro(mensagem(e));
        });
    return () => {
      ativo = false;
    };
  }, [data, barbeiro, versao]);
  async function alterar(id?: number) {
    if (id && !window.confirm("Cancelar este agendamento e liberar o horário?"))
      return;
    bloquear(true);
    setAviso("");
    setErro("");
    try {
      if (id) {
        await api("agendamentos/" + id, "DELETE");
        setAviso("Agendamento cancelado.");
      } else {
        await api("agendamentos", "POST", { servico, barbeiro, data, hora });
        setAviso(
          "Horário reservado! Confira os detalhes em Meus agendamentos.",
        );
      }
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      atualizar((v) => v + 1);
      bloquear(false);
    }
  }
  const selecionado = catalogo.servicos.find((s) => s.id === servico);
  function enviar(e: FormEvent) {
    e.preventDefault();
    void alterar();
  }
  return (
    <main className="painel">
      <h1>Olá, {nome.split(" ")[0]}.</h1>
      <p className="sub">Terça a sábado, das 9h às 18h · Horário de Brasília</p>
      {erro && (
        <div className="feedback" role="alert">
          {erro}{" "}
          <button
            className="link"
            onClick={() => {
              setErro("");
              atualizar((v) => v + 1);
            }}
          >
            Atualizar
          </button>
        </div>
      )}
      {aviso && (
        <p className="feedback" role="status">
          {aviso}
        </p>
      )}
      <div className="colunas">
        <section>
          <h2>Reservar horário</h2>
          <form onSubmit={enviar}>
            <label>
              Serviço
              <select
                value={servico}
                onChange={(e) => setServico(Number(e.target.value))}
              >
                {catalogo.servicos.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome} · {reais.format(Number(s.preco))}
                  </option>
                ))}
              </select>
            </label>
            {selecionado && (
              <p className="detalhe">
                {selecionado.descricao} Duração de 30 minutos.
              </p>
            )}
            <div className="linha">
              <label>
                Barbeiro
                <select
                  value={barbeiro}
                  onChange={(e) => setBarbeiro(Number(e.target.value))}
                >
                  {catalogo.barbeiros.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Data
                <input
                  type="date"
                  required
                  min={hoje()}
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                />
              </label>
            </div>
            <fieldset>
              <legend>Horários disponíveis</legend>
              {!data ? (
                "Escolha uma data."
              ) : horarios === null ? (
                "Carregando horários…"
              ) : !horarios.length ? (
                "Nenhum horário livre nesta data. Escolha outro dia."
              ) : (
                <div className="horas">
                  {horarios.map((h) => (
                    <button
                      key={h}
                      type="button"
                      aria-pressed={hora === h}
                      onClick={() => setHora(h)}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              )}
            </fieldset>
            <button disabled={!hora || !servico || ocupado}>
              Confirmar agendamento
            </button>
          </form>
        </section>
        <section>
          <h2>Meus agendamentos</h2>
          {reservas === null ? (
            <p>Carregando agenda…</p>
          ) : !reservas.length ? (
            <p>Você ainda não tem agendamentos.</p>
          ) : (
            reservas.map((r) => (
              <article key={r.id}>
                <small>
                  {r.data} · {r.hora}
                </small>
                <h3>{r.servico}</h3>
                <p>
                  {r.barbeiro} · {r.status}
                </p>
                {r.status === "Agendado" && (
                  <button
                    disabled={ocupado}
                    className="link"
                    onClick={() => alterar(r.id)}
                  >
                    Cancelar reserva
                  </button>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
