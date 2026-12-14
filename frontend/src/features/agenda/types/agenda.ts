export type Servico = { id: number; nome: string; descricao: string; preco: string };
export type Barbeiro = { id: number; nome: string };
export type Reserva = {
  id: number;
  data: string;
  hora: string;
  barbeiro: string;
  servico: string;
  status: string;
};
export type Catalogo = { servicos: Servico[]; barbeiros: Barbeiro[] };
export type NovaReserva = { servico: number; barbeiro: number; data: string; hora: string };
