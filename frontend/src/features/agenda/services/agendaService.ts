import { api } from "../../../shared/services/api";
import type { Catalogo, Reserva, NovaReserva } from "../types/agenda";
export const agendaService = {
 catalogo: () => api<Catalogo>("catalogo"),
 reservas: () => api<Reserva[]>("agendamentos"),
 horarios: (data: string, barbeiro: number) => api<string[]>("horarios?" + new URLSearchParams({ data, barbeiro: String(barbeiro) })),
 cancelar: (id: number) => api("agendamentos/" + id, "DELETE"),
 reservar: (dados: NovaReserva) => api("agendamentos", "POST", dados),
};
