import type { ReactNode } from "react";

type Props = { titulo: string; children: ReactNode };

export function PainelAgenda({ titulo, children }: Props) {
  return (
    <section className="rounded-md border border-[#d6d5c6] border-t-[3px] border-t-[#365746] bg-[#fffdf6] p-[clamp(18px,3vw,32px)]">
      <h2 className="mb-5 font-serif text-[1.65rem] font-medium">{titulo}</h2>
      {children}
    </section>
  );
}
