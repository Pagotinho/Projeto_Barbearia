import { api } from "../../../shared/services/api";
import type { Usuario, DadosLogin, DadosCadastro } from "../types/auth";
export const authService = {
 login: (dados: DadosLogin) => api<Usuario>("login", "POST", dados),
 cadastro: (dados: DadosCadastro) => api("conta", "POST", dados),
 verificarSessao: () => api<Usuario>("eu"),
 sair: () => api("sair", "POST"),
};
