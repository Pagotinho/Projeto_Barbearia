import { useState, type FormEvent } from "react";
import { mensagem } from "../../../shared/services/api";
import { authService } from "../services/authService";
export function useAcesso(entrar: (nome: string) => void) {
  const [cadastro, modo] = useState(false),
    [erro, setErro] = useState(""),
    [info, setInfo] = useState(""),
    [ocupado, bloquear] = useState(false);
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const campos = new FormData(form);
    const dados = { email: String(campos.get("email") ?? ""), senha: String(campos.get("senha") ?? "") };
    bloquear(true);
    setErro("");
    setInfo("");
    try {
      if (cadastro) {
        await authService.cadastro({ ...dados, nome: String(campos.get("nome") ?? "") });
        modo(false);
        setInfo("Conta criada! Entre com seu e-mail e senha.");
      } else {
        const user = await authService.login(dados);
        entrar(user.nome);
      }
    } catch (err) {
      setErro(mensagem(err));
    } finally {
      bloquear(false);
    }
  }
  return { cadastro, modo, erro, setErro, info, setInfo, ocupado, enviar };
}
