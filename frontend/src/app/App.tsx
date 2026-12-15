import { Botao } from "../shared/components/Botao";
import { PainelAcesso } from "../shared/components/PainelAcesso";
import { Rotas } from "../routes";
import { useAuth } from "../features/auth/hooks/useAuth";

export function App() {
  const { nome, entrar, loading, erro, iniciar, sair } = useAuth();
  if (loading || erro)
    return (
      <PainelAcesso>
        <p role="status">{erro || "Carregando…"}</p>
        {erro && <Botao onClick={iniciar}>Tentar novamente</Botao>}
      </PainelAcesso>
    );
  return <Rotas nome={nome} entrar={entrar} sair={sair} />;
}
