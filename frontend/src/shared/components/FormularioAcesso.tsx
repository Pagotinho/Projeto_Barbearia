import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { mensagem } from "../services/api";
import { PainelAcesso } from "./PainelAcesso";
import { TituloPagina } from "./TituloPagina";
import { Botao, estiloLink } from "./Botao";

type Props = {
  titulo: string;
  descricao: string;
  acao: string;
  aviso?: string;
  alternativa: { pergunta: string; texto: string; destino: string };
  children: ReactNode;
  aoEnviar: (campos: FormData) => Promise<void>;
};

export function FormularioAcesso({
  titulo, descricao, acao, aviso, alternativa, children, aoEnviar,
}: Props) {
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    setErro("");
    try {
      await aoEnviar(new FormData(evento.currentTarget));
    } catch (err) {
      setErro(mensagem(err));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <PainelAcesso>
      <TituloPagina titulo={titulo} descricao={descricao} />
      <form className="grid gap-[18px] text-left" onSubmit={enviar}>
        {children}
        <div role="status">{erro || (!ocupado && aviso)}</div>
        <Botao type="submit" disabled={ocupado}>
          {ocupado ? "Aguarde…" : acao}
        </Botao>
      </form>
      <p className="mt-[18px] text-sm text-[#586458]">
        {alternativa.pergunta}{" "}
        <Link
          className={estiloLink}
          to={alternativa.destino}
          aria-disabled={ocupado}
          onClick={(evento) => ocupado && evento.preventDefault()}
        >
          {alternativa.texto}
        </Link>
      </p>
    </PainelAcesso>
  );
}
