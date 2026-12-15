import type { ComponentProps } from "react";

export const estiloLink = "rounded-sm bg-transparent p-[3px] font-semibold text-[#794725] underline underline-offset-[3px]";

type Props = ComponentProps<"button"> & { variante?: "principal" | "link" };

export function Botao({ variante = "principal", type = "button", ...props }: Props) {
  const estilo = variante === "link" ? estiloLink : "rounded-full bg-[#183d31] px-[22px] py-[13px] font-semibold text-white hover:brightness-110";
  return <button type={type} className={estilo} {...props} />;
}
