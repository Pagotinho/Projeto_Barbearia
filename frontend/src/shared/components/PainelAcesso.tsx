import type { ReactNode } from "react";
import { Marca } from "./Marca";

export function PainelAcesso({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_50%_35%,#fffdf7,transparent_70%)] bg-[#f1eee4] p-6">
      <section className="text-center w-full max-w-[440px] border-y border-[#c6bb9f] px-3 py-10 sm:px-[30px] [&>.inline-flex]:mb-[34px]">
        <Marca />
        {children}
      </section>
    </main>
  );
}
