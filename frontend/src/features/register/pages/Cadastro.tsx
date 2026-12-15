import { Campo } from "../../../shared/components/Campo";
import { CampoEmail, CampoSenha } from "../../../shared/components/CampoAcesso";
import { FormularioAcesso } from "../../../shared/components/FormularioAcesso";
import { registerService } from "../services/registerService";

type Props = { aoCadastrar: (email: string) => void };

export function Cadastro({ aoCadastrar }: Props) {
  async function cadastrar(campos: FormData) {
    const email = String(campos.get("email") ?? "");
    await registerService.cadastro({
      nome: String(campos.get("nome") ?? ""),
      email,
      senha: String(campos.get("senha") ?? ""),
    });
    aoCadastrar(email);
  }

  return (
    <FormularioAcesso
      titulo="Crie sua conta"
      descricao="Cadastre-se para reservar seu primeiro horário."
      acao="Criar conta"
      alternativa={{ pergunta: "Já tem conta?", texto: "Entrar", destino: "/" }}
      aoEnviar={cadastrar}
    >
      <Campo rotulo="Nome" name="nome" autoComplete="name" maxLength={80} placeholder="Seu nome" />
      <CampoEmail />
      <CampoSenha nova />
    </FormularioAcesso>
  );
}
