import { CampoEmail, CampoSenha } from "../../../shared/components/CampoAcesso";
import { FormularioAcesso } from "../../../shared/components/FormularioAcesso";
import { authService } from "../services/authService";

type Props = {
  entrar: (nome: string) => void;
  emailCadastrado: string;
};

export function Login({ entrar, emailCadastrado }: Props) {
  async function autenticar(campos: FormData) {
    const usuario = await authService.login({
      email: String(campos.get("email") ?? ""),
      senha: String(campos.get("senha") ?? ""),
    });
    entrar(usuario.nome);
  }

  return (
    <FormularioAcesso
      titulo="Entre na sua conta"
      descricao="Reserve seu corte e acompanhe seus horários."
      acao="Entrar"
      aviso={emailCadastrado && "Conta criada! Entre com seu e-mail e senha."}
      alternativa={{ pergunta: "Primeira visita?", texto: "Cadastre-se", destino: "/cadastro" }}
      aoEnviar={autenticar}
    >
      <CampoEmail valorInicial={emailCadastrado} />
      <CampoSenha />
    </FormularioAcesso>
  );
}
