export type Usuario = { nome: string };
export type DadosLogin = { email: string; senha: string };
export type DadosCadastro = DadosLogin & { nome: string };
