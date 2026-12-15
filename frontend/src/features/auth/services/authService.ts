import { api } from "../../../shared/services/api";
import type { Usuario, DadosLogin } from "../types/auth";
export const authService = {
  login: (dados: DadosLogin) => api<Usuario>("login", "POST", dados),
  verificarSessao: () => api<Usuario>("eu"),
  sair: () => api("sair", "POST"),
};
