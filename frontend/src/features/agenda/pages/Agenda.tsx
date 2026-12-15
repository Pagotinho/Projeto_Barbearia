import { Botao } from "../../../shared/components/Botao";
import { TituloPagina } from "../../../shared/components/TituloPagina";
import { FormularioReserva } from "../components/FormularioReserva";
import { ListaReservas } from "../components/ListaReservas";
import { useAgenda } from "../hooks/useAgenda";

const estiloMensagem = "mb-4 rounded-md bg-[#e5eadc] px-4 py-3";

export function Agenda({ nome }: { nome: string }) {
  const { formulario, reservas, aviso, erro, ocupado, recarregar, cancelar } = useAgenda();

  return (
    <main className="mx-auto max-w-[1140px] px-4 py-[clamp(24px,5vw,64px)] sm:px-6">
      <TituloPagina
        titulo={`Olá, ${nome.split(" ")[0]}.`}
        descricao="Terça a sábado, das 9h às 18h · Horário de Brasília"
      />
      {erro && (
        <div className={estiloMensagem} role="alert">
          {erro}{" "}
          <Botao variante="link" onClick={recarregar}>Atualizar</Botao>
        </div>
      )}
      {aviso && <p className={estiloMensagem} role="status">{aviso}</p>}
      <div className="grid items-start gap-[22px] min-[721px]:grid-cols-[1.17fr_1fr]">
        <FormularioReserva {...formulario} />
        <ListaReservas reservas={reservas} ocupado={ocupado} aoCancelar={cancelar} />
      </div>
    </main>
  );
}
