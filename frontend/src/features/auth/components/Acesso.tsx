import { Marca } from "../../../shared/components/Marca";
import { useAcesso } from "../hooks/useAcesso";
export function Acesso({ entrar }: { entrar: (nome: string) => void }) {
 const { cadastro, modo, erro, setErro, info, setInfo, ocupado, enviar } = useAcesso(entrar);
  return (
    <main className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_50%_35%,#fffdf7,transparent_70%)] bg-[#f1eee4] p-6">
      <section className="text-center w-full max-w-[440px] border-y border-[#c6bb9f] px-3 py-10 sm:px-[30px] [&>.inline-flex]:mb-[34px]">
        <Marca />
        <h1 className="font-serif text-[clamp(2.2rem,6vw,3rem)] font-medium tracking-[-0.045em]">{cadastro ? "Crie sua conta" : "Entre na sua conta"}</h1>
        <p className="mt-2 mb-7 leading-relaxed text-[#586458]">
          {cadastro
            ? "Cadastre-se para reservar seu primeiro horário."
            : "Reserve seu corte e acompanhe seus horários."}
        </p>
        <form className="grid gap-[18px] text-left" onSubmit={enviar}>
          {cadastro && (
            <label className="grid gap-[7px] text-sm font-bold">
              Nome
              <input className="w-full min-w-0 rounded-md border border-[#c7cbbb] bg-[#fbfaf4] p-3 text-[#193b30]"
                name="nome"
                autoComplete="name"
                maxLength={80}
                placeholder="Seu nome"
                required
              />
            </label>
          )}
          <label className="grid gap-[7px] text-sm font-bold">
            E-mail
            <input className="w-full min-w-0 rounded-md border border-[#c7cbbb] bg-[#fbfaf4] p-3 text-[#193b30]"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              placeholder="voce@email.com"
              required
            />
          </label>
          <label className="grid gap-[7px] text-sm font-bold">
            Senha
            <input className="w-full min-w-0 rounded-md border border-[#c7cbbb] bg-[#fbfaf4] p-3 text-[#193b30]"
              key={String(cadastro)}
              name="senha"
              type="password"
              autoComplete={cadastro ? "new-password" : "current-password"}
              minLength={cadastro ? 8 : 1}
              placeholder={cadastro ? "Pelo menos 8 caracteres" : "Sua senha"}
              required
            />
          </label>
          <div role="status">{erro || info}</div>
          <button className="rounded-full bg-[#183d31] px-[22px] py-[13px] font-semibold text-white hover:brightness-110" disabled={ocupado}>
            {ocupado ? "Aguarde…" : cadastro ? "Criar conta" : "Entrar"}
          </button>
        </form>
        <p className="mt-[18px] text-sm text-[#586458]">
          {cadastro ? "Já tem conta?" : "Primeira visita?"}{" "}
          <button
            className="rounded-sm bg-transparent p-[3px] font-semibold text-[#794725] underline underline-offset-[3px]"
            disabled={ocupado}
            onClick={() => {
              modo(!cadastro);
              setErro("");
              setInfo("");
            }}
          >
            {cadastro ? "Entrar" : "Cadastre-se"}
          </button>
        </p>
      </section>
    </main>
  );
}
