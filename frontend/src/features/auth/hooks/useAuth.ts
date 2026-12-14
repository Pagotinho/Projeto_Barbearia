import { useEffect, useState } from "react";
import { ApiError, mensagem } from "../../../shared/services/api";
import { authService } from "../services/authService";
export function useAuth() {
  const [nome, setNome] = useState(""),
    [loading, carrega] = useState(true),
    [erro, setErro] = useState("");
  async function iniciar() {
    carrega(true);
    setErro("");
    try {
      setNome((await authService.verificarSessao()).nome);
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
  async function sair() {
    try { await authService.sair(); setNome(""); } catch (err) { setErro(mensagem(err)); }
  }
  return { nome, entrar: setNome, loading, erro, iniciar, sair };
}
