import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Login } from "../features/auth/pages/Login";
import { Cadastro } from "../features/register/pages/Cadastro";

export function RotasPublicas({ entrar }: { entrar: (nome: string) => void }) {
  const navigate = useNavigate();
  const [emailCadastrado, setEmailCadastrado] = useState("");
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === "/cadastro") setEmailCadastrado("");
  }, [pathname]);

  function concluirCadastro(email: string) {
    setEmailCadastrado(email);
    navigate("/", { replace: true });
  }

  return (
    <Routes>
      <Route index element={<Login entrar={entrar} emailCadastrado={emailCadastrado} />} />
      <Route path="/cadastro" element={<Cadastro aoCadastrar={concluirCadastro} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
