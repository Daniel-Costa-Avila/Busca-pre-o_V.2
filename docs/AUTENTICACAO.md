# Login, autocadastro e controle de acesso

A partir desta versao, a plataforma exige login por usuario para qualquer tela
(`/`, `/status/*`, `/results/*`, downloads e todas as rotas `/api/*`). O antigo
`API_TOKEN` compartilhado continua funcionando **apenas** para automacoes que
chamam `/api/*` diretamente (ex.: `tools/pm_client.py`, `cloud_relay`) — ele
sozinho nao abre mais o painel (`/`) para uma pessoa. Isso fecha o problema de
um link/token vazado dar acesso a quem nao tem cadastro aprovado.

## Fluxo do usuario

1. O usuario acessa `/login` e clica em "Criar conta".
2. Informa nome completo, e-mail e senha (minimo 8 caracteres, com letras e
   numeros).
3. O sistema compara o dominio do e-mail com `CORPORATE_EMAIL_DOMAINS`
   (variavel de ambiente, ver abaixo):
   - Dominio corporativo -> cadastro **aprovado automaticamente** e o usuario
     ja entra direto (sessao criada na hora).
   - Qualquer outro dominio -> cadastro fica com status `pending` ("Cadastro
     recebido. Um administrador precisa aprovar seu acesso"). Um e-mail e
     enviado (se o SMTP estiver configurado) para os administradores ativos
     avisando da solicitacao.
4. Um administrador aprova ou recusa em **Administracao -> Aprovacoes
   pendentes**. Ao aprovar, o usuario recebe um e-mail avisando (se SMTP
   configurado) e passa a poder entrar normalmente com e-mail e senha.

## Variavel `CORPORATE_EMAIL_DOMAINS`

```
CORPORATE_EMAIL_DOMAINS=colchoes.ind.br
```

- Aceita uma lista separada por virgula/ponto-e-virgula (mais de um dominio).
- A comparacao ignora acentos e caixa dos dois lados (config e e-mail do
  usuario), entao nao importa se em algum lugar aparece "colchões" ou
  "colchoes" — o resultado e o mesmo.
- **Confirme o valor antes de usar em producao.** O pedido original desta
  funcionalidade mencionava o dominio como `@colchões.in.br` (com til e
  `.in.br`), mas o restante do codigo ja usa `colchoes.ind.br` (sem acento e
  `.ind.br`) em `ALWAYS_EMAIL_RECIPIENTS` (`ui/server.py`). O valor padrao
  ficou como `colchoes.ind.br` por ser o que ja esta em uso operacional no
  sistema; ajuste `.env` se esse nao for o dominio correto.

Outras variaveis relacionadas (todas opcionais, com valores padrao razoaveis):

| Variavel | Padrao | O que faz |
| --- | --- | --- |
| `AUTH_DEFAULT_ROLE` | `operator` | Perfil atribuido a quem se autocadastra |
| `AUTH_MAX_FAILED_ATTEMPTS` | `5` | Tentativas de login erradas antes do bloqueio temporario |
| `AUTH_LOCKOUT_MINUTES` | `15` | Duracao do bloqueio temporario por tentativas erradas |
| `AUTH_PASSWORD_RESET_TTL_MINUTES` | `30` | Validade do link de "esqueci minha senha" |

## Paineis administrativos (aba "Administracao")

- **Aprovacoes pendentes**: lista quem se autocadastrou fora do dominio
  corporativo, com botoes Aprovar/Recusar.
- **Tabela de usuarios**: mostra todos os usuarios (exceto pendentes, que
  ficam na secao acima), com status (Aprovado/Bloqueado/Recusado), perfil
  (Admin/Operator/Viewer) e acoes: Bloquear/Desbloquear, trocar perfil, gerar
  nova senha e excluir.
- **Cadastro manual**: para contas de excecao (ex.: integracao). O caminho
  normal para colaboradores e o autocadastro em `/login`.
- **Auditoria**: historico de login, cadastro, aprovacao, bloqueio, troca de
  perfil etc., com data/hora, quem fez e IP de origem. Guardado em
  `runs/access_audit_log.jsonl` (nao versionado, arquivo local ao servidor).

## Seguranca implementada

- Senhas com PBKDF2-SHA256 (180.000 iteracoes) + salt por usuario (mesmo
  esquema que ja existia para os usuarios administrativos).
- Bloqueio temporario de conta apos `AUTH_MAX_FAILED_ATTEMPTS` tentativas
  erradas seguidas (`AUTH_LOCKOUT_MINUTES` minutos).
- Recuperacao de senha por e-mail com token de uso unico e validade
  (`AUTH_PASSWORD_RESET_TTL_MINUTES`); a resposta da API nunca revela se um
  e-mail existe ou nao no sistema.
- Sessao via cookie `httponly` (`pm_session`) — nao acessivel por JavaScript,
  reduzindo o risco de roubo de sessao via XSS.
- Protecao CSRF (`pm_csrf`, padrao *double-submit cookie*) exigida em toda
  chamada `POST`/`PUT`/`PATCH`/`DELETE` de `/api/*` autenticada por sessao.
- Limite de tentativas por IP em `/api/auth/login`, `/api/auth/register` e
  `/api/auth/forgot-password`, alem do bloqueio por conta.
- Todo evento relevante (login, cadastro, aprovacao, bloqueio, troca de
  perfil, reset de senha) fica registrado na auditoria.

## Compatibilidade

- Os usuarios administrativos ja existentes (`admin`, `ricardo`, em
  `runs/admin_users.json`) continuam funcionando com o mesmo usuario/senha; o
  arquivo so ganhou campos novos (status, tentativas, etc.) no proximo start
  do servidor.
- `tools/pm_client.py` e `cloud_relay` continuam autenticando via
  `Authorization: Bearer <API_TOKEN>` normalmente nas rotas `/api/*`.
- A tela Streamlit legada (`ui_streamlit/app.py`) tem seu proprio mecanismo
  antigo (`PASSWORD_AUTH_ENABLED`) e nao foi alterada por esta mudanca.
