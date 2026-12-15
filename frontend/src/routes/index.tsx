import { RotasPrivadas } from "./RotasPrivadas";
import { RotasPublicas } from "./RotasPublicas";

type Props = {
  nome: string;
  entrar: (nome: string) => void;
  sair: () => void;
};

export function Rotas({ nome, entrar, sair }: Props) {
  return nome
    ? <RotasPrivadas nome={nome} sair={sair} />
    : <RotasPublicas entrar={entrar} />;
}
