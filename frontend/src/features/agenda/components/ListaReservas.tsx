import { Botao } from "../../../shared/components/Botao";
import { PainelAgenda } from "./PainelAgenda";
import type { Reserva } from "../types/agenda";

type Props = {
  reservas: Reserva[] | null;
  ocupado: boolean;
  aoCancelar: (id: number) => void;
};

export function ListaReservas({ reservas, ocupado, aoCancelar }: Props) {
  return (
    <PainelAgenda titulo="Meus agendamentos">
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
              <Botao
                disabled={ocupado}
                variante="link"
                onClick={() => aoCancelar(r.id)}
              >
                Cancelar reserva
              </Botao>
            )}
          </article>
        ))
      )}
    </PainelAgenda>
  );
}
