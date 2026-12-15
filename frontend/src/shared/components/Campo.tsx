import type { ComponentProps, ReactNode } from "react";

const estilo = "w-full min-w-0 rounded-md border border-[#c7cbbb] bg-[#fbfaf4] p-3 text-[#193b30]";

function Rotulo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return <label className="grid gap-[7px] text-sm font-bold">{rotulo}{children}</label>;
}

type Props = ComponentProps<"input"> & { rotulo: string };

export function Campo({ rotulo, ...props }: Props) {
  return (
    <Rotulo rotulo={rotulo}>
      <input className={estilo} required {...props} />
    </Rotulo>
  );
}

type SelecaoProps = {
  rotulo: string;
  valor: number;
  aoSelecionar: (id: number) => void;
  children: ReactNode;
};

export function CampoSelecao({ rotulo, valor, aoSelecionar, children }: SelecaoProps) {
  return (
    <Rotulo rotulo={rotulo}>
      <select className={estilo} value={valor} onChange={e => aoSelecionar(Number(e.target.value))}>
        {children}
      </select>
    </Rotulo>
  );
}
