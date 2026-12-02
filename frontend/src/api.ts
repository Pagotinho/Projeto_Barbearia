export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
export async function api<T>(
  route: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch("/api/" + route, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && route !== "login")
      window.dispatchEvent(new Event("sessao-expirada"));
    throw new ApiError(result.erro || "Erro na solicitação.", response.status);
  }
  return result;
}
export function mensagem(err: unknown) {
  return err instanceof ApiError
    ? err.message
    : "Não foi possível acessar a barbearia. Confira se a API está disponível.";
}
