import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

let oculto = false;
const saida = new Writable({
  write(pedaco, _codificacao, pronto) {
    if (!oculto) process.stdout.write(pedaco);
    pronto();
  },
});
const terminal = createInterface({ input: process.stdin, output: saida, terminal: true });

async function perguntarSenha(texto) {
  process.stdout.write(texto);
  oculto = true;
  const resposta = await terminal.question("");
  oculto = false;
  process.stdout.write("\n");
  return resposta.normalize("NFKC");
}

function falhar(mensagem) {
  console.error(mensagem);
  terminal.close();
  process.exit(1);
}

const usuario = (await terminal.question("Usuário: ")).normalize("NFKC").trim().toLowerCase();
if (!/^[a-z0-9._@-]{3,100}$/.test(usuario)) {
  falhar("Use de 3 a 100 caracteres: letras sem acento, números, ponto, hífen, _ ou @.");
}
const senha = await perguntarSenha("Senha (mínimo de 14 caracteres, não aparece ao digitar): ");
if (senha.length < 14 || senha.length > 200) falhar("A senha deve ter de 14 a 200 caracteres.");
if (senha !== (await perguntarSenha("Repita a senha: "))) falhar("As senhas não são iguais.");
terminal.close();

const sal = randomBytes(16);
const hash = scryptSync(senha, sal, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const atual = existsSync(".env") ? readFileSync(".env", "utf8") : "";
const chaveAtual = /^SESSAO_CHAVE="([\w-]{43,})"/m.exec(atual)?.[1];
const valores = {
  LOGIN_USUARIO: usuario,
  LOGIN_SENHA_HASH: `${sal.toString("base64url")}.${hash.toString("base64url")}`,
  SESSAO_CHAVE: chaveAtual ?? randomBytes(32).toString("base64url"),
};
const mantidas = atual
  .split(/\r?\n/)
  .filter((linha) => !Object.keys(valores).some((nome) => linha.startsWith(`${nome}=`)))
  .join("\n")
  .trimEnd();
const novas = Object.entries(valores).map(([nome, valor]) => `${nome}="${valor}"`);
writeFileSync(".env", `${mantidas ? `${mantidas}\n` : ""}${novas.join("\n")}\n`);
console.log("Login salvo no .env. Copie LOGIN_USUARIO, LOGIN_SENHA_HASH e SESSAO_CHAVE para a Vercel, sem as aspas.");
