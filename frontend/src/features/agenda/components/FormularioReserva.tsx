import { Botao } from "../../../shared/components/Botao";
import { PainelAgenda } from "./PainelAgenda";
import { Campo, CampoSelecao } from "../../../shared/components/Campo";
import { hoje, reais } from "../utils/formatacao";
import type { useAgenda } from "../hooks/useAgenda";

type Props = ReturnType<typeof useAgenda>["formulario"];

export function FormularioReserva({
  catalogo, servico, setServico, barbeiro, setBarbeiro, data, setData,
  horarios, hora, setHora, ocupado, selecionado, enviar,
}: Props) {
  return (
    <PainelAgenda titulo="Reservar horário">
      <form className="grid gap-[18px] text-left" onSubmit={enviar}>
        <CampoSelecao rotulo="Serviço" valor={servico} aoSelecionar={setServico}>
          {catalogo.servicos.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome} · {reais.format(Number(s.preco))}
            </option>
          ))}
        </CampoSelecao>
        {selecionado && (
          <p className="-mt-2.5 text-sm leading-relaxed text-[#586458]">
            {selecionado.descricao} Duração de 30 minutos.
          </p>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CampoSelecao rotulo="Barbeiro" valor={barbeiro} aoSelecionar={setBarbeiro}>
            {catalogo.barbeiros.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nome}
              </option>
            ))}
          </CampoSelecao>
          <Campo
            rotulo="Data"
            type="date"
            min={hoje()}
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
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
        <Botao type="submit" disabled={!hora || !servico || ocupado}>
          Confirmar agendamento
        </Botao>
      </form>
    </PainelAgenda>
  );
}
