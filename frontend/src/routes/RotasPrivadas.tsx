import { Navigate, Route, Routes } from "react-router-dom";
import { Agenda } from "../features/agenda/pages/Agenda";
import { Botao } from "../shared/components/Botao";
import { Marca } from "../shared/components/Marca";

type Props = { nome: string; sair: () => void };

export function RotasPrivadas({ nome, sair }: Props) {
  return (
    <>
      <header className="flex items-center justify-between border-b border-[#cecbbf] bg-[#faf8ef] px-[max(5vw,20px)] py-3.5">
        <Marca />
        <Botao variante="link" onClick={sair}>Sair</Botao>
      </header>
      <Routes>
        <Route path="/agenda" element={<Agenda nome={nome} />} />
        <Route path="*" element={<Navigate to="/agenda" replace />} />
      </Routes>
    </>
  );
}
