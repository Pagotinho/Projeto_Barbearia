import { Marca } from "../shared/components/Marca";
import { Acesso } from "../features/auth/components/Acesso";
import { useAuth } from "../features/auth/hooks/useAuth";
import { Agenda } from "../features/agenda/components/Agenda";
export function App() {
 const { nome, entrar, loading, erro, iniciar, sair } = useAuth();
  if (loading || erro)
    return (
      <main className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_50%_35%,#fffdf7,transparent_70%)] bg-[#f1eee4] p-6">
        <section className="text-center w-full max-w-[440px] border-y border-[#c6bb9f] px-3 py-10 sm:px-[30px] [&>.inline-flex]:mb-[34px]">
          <Marca />
          <p role="status">{erro || "Carregando…"}</p>
          {erro && <button className="rounded-full bg-[#183d31] px-[22px] py-[13px] font-semibold text-white hover:brightness-110" onClick={iniciar}>Tentar novamente</button>}
        </section>
      </main>
    );
  if (!nome) return <Acesso entrar={entrar} />;
  return (
    <>
      <header className="flex items-center justify-between border-b border-[#cecbbf] bg-[#faf8ef] px-[max(5vw,20px)] py-3.5">
        <Marca />
        <button
          className="rounded-sm bg-transparent p-[3px] font-semibold text-[#794725] underline underline-offset-[3px]"
          onClick={sair}
        >
          Sair
        </button>
      </header>
      <Agenda nome={nome} />
    </>
  );
}
