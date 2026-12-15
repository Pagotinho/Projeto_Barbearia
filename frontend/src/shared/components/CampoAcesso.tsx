import { Campo } from "./Campo";

export function CampoEmail({ valorInicial }: { valorInicial?: string }) {
  return (
    <Campo
      rotulo="E-mail"
      name="email"
      type="email"
      autoComplete="email"
      maxLength={254}
      placeholder="voce@email.com"
      defaultValue={valorInicial}
    />
  );
}

export function CampoSenha({ nova = false }: { nova?: boolean }) {
  return (
    <Campo
      rotulo="Senha"
      name="senha"
      type="password"
      autoComplete={nova ? "new-password" : "current-password"}
      minLength={nova ? 8 : 1}
      placeholder={nova ? "Pelo menos 8 caracteres" : "Sua senha"}
    />
  );
}
