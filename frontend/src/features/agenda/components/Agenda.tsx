import { useAgenda } from "../hooks/useAgenda";
import { hoje, reais } from "../utils/formatacao";
export function Agenda({ nome }: { nome: string }) {
 const { catalogo, servico, setServico, barbeiro, setBarbeiro, data, setData, horarios, hora, setHora, reservas, aviso, erro, setErro, ocupado, atualizar, alterar, selecionado, enviar } = useAgenda();
  return (
    <main className="mx-auto max-w-[1140px] px-4 py-[clamp(24px,5vw,64px)] sm:px-6">
      <h1 className="font-serif text-[clamp(2.2rem,6vw,3rem)] font-medium tracking-[-0.045em]">Olá, {nome.split(" ")[0]}.</h1>
      <p className="mt-2 mb-7 leading-relaxed text-[#586458]">Terça a sábado, das 9h às 18h · Horário de Brasília</p>
      {erro && (
        <div className="mb-4 rounded-md bg-[#e5eadc] px-4 py-3" role="alert">
          {erro}{" "}
          <button
            className="rounded-sm bg-transparent p-[3px] font-semibold text-[#794725] underline underline-offset-[3px]"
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
        <p className="mb-4 rounded-md bg-[#e5eadc] px-4 py-3" role="status">
          {aviso}
        </p>
      )}
      <div className="grid items-start gap-[22px] min-[721px]:grid-cols-[1.17fr_1fr]">
        <section className="rounded-md border border-[#d6d5c6] border-t-[3px] border-t-[#365746] bg-[#fffdf6] p-[clamp(18px,3vw,32px)]">
          <h2 className="mb-5 font-serif text-[1.65rem] font-medium">Reservar horário</h2>
          <form className="grid gap-[18px] text-left" onSubmit={enviar}>
            <label className="grid gap-[7px] text-sm font-bold">
              Serviço
              <select className="w-full min-w-0 rounded-md border border-[#c7cbbb] bg-[#fbfaf4] p-3 text-[#193b30]"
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
              <p className="-mt-2.5 text-sm leading-relaxed text-[#586458]">
                {selecionado.descricao} Duração de 30 minutos.
              </p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="grid gap-[7px] text-sm font-bold">
                Barbeiro
                <select className="w-full min-w-0 rounded-md border border-[#c7cbbb] bg-[#fbfaf4] p-3 text-[#193b30]"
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
              <label className="grid gap-[7px] text-sm font-bold">
                Data
                <input className="w-full min-w-0 rounded-md border border-[#c7cbbb] bg-[#fbfaf4] p-3 text-[#193b30]"
                  type="date"
                  required
                  min={hoje()}
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                />
              </label>
            </div>
            <fieldset>
              <legend className="mb-2.5 text-sm font-bold">Horários disponíveis</legend>
              {!data ? (
                "Escolha uma data."
              ) : horarios === null ? (
                "Carregando horários…"
              ) : !horarios.length ? (
                "Nenhum horário livre nesta data. Escolha outro dia."
              ) : (
                <div className="flex flex-wrap gap-[7px]">
                  {horarios.map((h) => (
                    <button className="rounded-md border border-[#c5cbbd] px-3 py-1.5 text-sm text-[#254735] aria-pressed:bg-[#234b3c] aria-pressed:text-white"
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
            <button className="rounded-full bg-[#183d31] px-[22px] py-[13px] font-semibold text-white hover:brightness-110" disabled={!hora || !servico || ocupado}>
              Confirmar agendamento
            </button>
          </form>
        </section>
        <section className="rounded-md border border-[#d6d5c6] border-t-[3px] border-t-[#365746] bg-[#fffdf6] p-[clamp(18px,3vw,32px)]">
          <h2 className="mb-5 font-serif text-[1.65rem] font-medium">Meus agendamentos</h2>
          {reservas === null ? (
            <p>Carregando agenda…</p>
          ) : !reservas.length ? (
            <p>Você ainda não tem agendamentos.</p>
          ) : (
            reservas.map((r) => (
              <article className="border-t border-[#dad9cc] py-4" key={r.id}>
                <small className="font-bold text-[#80532e]">
                  {r.data} · {r.hora}
                </small>
                <h3 className="my-2 font-bold">{r.servico}</h3>
                <p>
                  {r.barbeiro} · {r.status}
                </p>
                {r.status === "Agendado" && (
                  <button
                    disabled={ocupado}
                    className="rounded-sm bg-transparent p-[3px] font-semibold text-[#794725] underline underline-offset-[3px]"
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
