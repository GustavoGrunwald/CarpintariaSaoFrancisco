import { createHash, createHmac, scrypt, timingSafeEqual } from "node:crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";

const COOKIE = "sessao";
const VALIDADE_SEGUNDOS = 400 * 24 * 60 * 60;
const TAMANHO_MINIMO_CHAVE = 43;
const MAX_TENTATIVAS = 5;
const JANELA_TENTATIVAS_MS = 15 * 60 * 1000;
const MAX_IPS = 10_000;

type Handler = (req: VercelRequest, res: VercelResponse) => unknown;

interface Configuracao {
  usuario: string;
  sal: string;
  hash: string;
  chave: string;
}

const tentativas = new Map<string, { total: number; expira: number }>();

const normalizarUsuario = (usuario: string) => usuario.normalize("NFKC").trim().toLowerCase();

function configuracao(): Configuracao | null {
  const usuario = normalizarUsuario(process.env.LOGIN_USUARIO ?? "");
  const chave = process.env.SESSAO_CHAVE ?? "";
  const senha = /^([\w-]{22})\.([\w-]{86})$/.exec(process.env.LOGIN_SENHA_HASH ?? "");
  if (!usuario || !senha || chave.length < TAMANHO_MINIMO_CHAVE) return null;
  return { usuario, sal: senha[1], hash: senha[2], chave };
}

function iguais(a: string, b: string) {
  const resumo = (texto: string) => createHash("sha256").update(texto).digest();
  return timingSafeEqual(resumo(a), resumo(b));
}

function gerarHash(senha: string, sal: string) {
  return new Promise<string>((resolve, reject) => {
    scrypt(
      senha.normalize("NFKC"),
      Buffer.from(sal, "base64url"),
      64,
      { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 },
      (erro, resultado) => (erro ? reject(erro) : resolve(resultado.toString("base64url"))),
    );
  });
}

export async function credenciaisCorretas(usuario: string, senha: string) {
  const config = configuracao();
  if (!config) return false;
  const senhaCorreta = iguais(await gerarHash(senha, config.sal), config.hash);
  const usuarioCorreto = iguais(normalizarUsuario(usuario), config.usuario);
  return senhaCorreta && usuarioCorreto;
}

function ipDe(req: VercelRequest) {
  const ip = req.headers["x-real-ip"];
  return (typeof ip === "string" && ip) || req.socket?.remoteAddress || "desconhecido";
}

export function registrarTentativa(req: VercelRequest) {
  const agora = Date.now();
  const ip = ipDe(req);
  let registro = tentativas.get(ip);
  if (!registro || registro.expira <= agora) {
    for (const [chave, { expira }] of tentativas) {
      if (expira <= agora) tentativas.delete(chave);
    }
    if (tentativas.size >= MAX_IPS) return false;
    registro = { total: 0, expira: agora + JANELA_TENTATIVAS_MS };
    tentativas.set(ip, registro);
  }
  if (registro.total >= MAX_TENTATIVAS) return false;
  registro.total += 1;
  return true;
}

export function limparTentativas(req: VercelRequest) {
  tentativas.delete(ipDe(req));
}

const assinar = (expira: string, { usuario, sal, hash, chave }: Configuracao) =>
  createHmac("sha256", chave)
    .update(JSON.stringify(["sessao:v1", expira, usuario, sal, hash]))
    .digest("base64url");

function definirCookie(res: VercelResponse, valor: string, validade: number) {
  const atributos = [
    `${COOKIE}=${valor}`,
    "Path=/api",
    `Max-Age=${validade}`,
    "HttpOnly",
    "SameSite=Strict",
  ];
  if (process.env.NODE_ENV !== "development") atributos.push("Secure");
  res.setHeader("Set-Cookie", atributos.join("; "));
}

export function criarSessao(res: VercelResponse) {
  const config = configuracao();
  if (!config) throw new Error("Login não configurado.");
  const expira = String(Math.floor(Date.now() / 1000) + VALIDADE_SEGUNDOS);
  definirCookie(res, `${expira}.${assinar(expira, config)}`, VALIDADE_SEGUNDOS);
}

export function apagarSessao(res: VercelResponse) {
  definirCookie(res, "", 0);
}

export function autenticado(req: VercelRequest) {
  const config = configuracao();
  if (!config) return false;
  const cookie = (req.headers.cookie ?? "")
    .split(";")
    .map((parte) => parte.trim())
    .find((parte) => parte.startsWith(`${COOKIE}=`));
  const [expira, assinatura, ...resto] = cookie?.slice(COOKIE.length + 1).split(".") ?? [];
  if (!expira || !assinatura || resto.length > 0 || !/^\d{1,12}$/.test(expira)) return false;
  return iguais(assinatura, assinar(expira, config)) && Number(expira) > Date.now() / 1000;
}

export function baseSegura(handler: Handler): Handler {
  return (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!configuracao()) {
      console.error("Login ausente ou inválido nas variáveis de ambiente: API bloqueada.");
      return res.status(503).json({ erro: "Serviço indisponível." });
    }
    const origem = req.headers["sec-fetch-site"];
    if (origem && origem !== "same-origin" && origem !== "none") {
      return res.status(403).json({ erro: "Origem não permitida." });
    }
    return handler(req, res);
  };
}

export function protegido(handler: Handler): Handler {
  return baseSegura((req, res) => {
    if (!autenticado(req)) return res.status(401).json({ erro: "Login necessário." });
    return handler(req, res);
  });
}
