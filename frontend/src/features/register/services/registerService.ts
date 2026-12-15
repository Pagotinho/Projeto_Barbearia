import { api } from "../../../shared/services/api";
import type { DadosCadastro } from "../types/register";

export const registerService = {
  cadastro: (dados: DadosCadastro) => api("conta", "POST", dados),
};
