import { useEffect, useState, type FormEvent } from "react";
import { mensagem } from "../../../shared/services/api";
import type { Catalogo, Reserva } from "../types/agenda";
import { agendaService } from "../services/agendaService";
import { hoje } from "../utils/formatacao";
export function useAgenda() {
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
    agendaService.catalogo()
      .then((c) => {
        if (ativo) {
          setCatalogo(c);
          setServico((old) => old || (c.servicos[0]?.id ?? 0));
          setBarbeiro((old) => old || (c.barbeiros[0]?.id ?? 0));
        }
      })
      .catch((e) => {
        if (ativo) setErro(mensagem(e));
      });
    agendaService.reservas()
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
      agendaService.horarios(data, barbeiro)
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
        await agendaService.cancelar(id);
        setAviso("Agendamento cancelado.");
      } else {
        await agendaService.reservar({ servico, barbeiro, data, hora });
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
 function recarregar() {
    setErro("");
    atualizar((v) => v + 1);
  }

  return {
    formulario: {
      catalogo, servico, setServico, barbeiro, setBarbeiro, data, setData,
      horarios, hora, setHora, ocupado, selecionado, enviar,
    },
    reservas, aviso, erro, ocupado, recarregar, cancelar: alterar,
  };
}
