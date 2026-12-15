type Props = { titulo: string; descricao: string };

export function TituloPagina({ titulo, descricao }: Props) {
  return (
    <>
        <h1 className="font-serif text-[clamp(2.2rem,6vw,3rem)] font-medium tracking-[-0.045em]">{titulo}</h1>
        <p className="mt-2 mb-7 leading-relaxed text-[#586458]">{descricao}</p>
    </>
  );
}
