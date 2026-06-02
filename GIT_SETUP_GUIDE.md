# 🚀 Guia de Inicialização do Git - GYMcontrol

## Status Atual

✅ `.gitignore` já foi criado com as seguintes regras:
- `.env` - não será enviado
- `node_modules/` - pasta de dependências
- `.DS_Store` - arquivos do macOS

## O que está pronto

1. Arquivo `.gitignore` configurado
2. Script de setup do Git (`setup-git.ps1`) criado
3. Repositório remoto informado: `https://github.com/nicolasrorigues-tech/GYMcontrol`

## Próximas etapas

### 1️⃣ Instale o Git
Se ainda não tiver o Git instalado, baixe em: https://git-scm.com/download/win

### 2️⃣ Execute o script de setup

Abra o PowerShell como administrador na pasta do projeto e execute:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup-git.ps1
```

Ou, se preferir comandos manuais:

```powershell
git init
git config user.name "GYMcontrol User"
git config user.email "user@example.com"
git remote add origin https://github.com/nicolasrorigues-tech/GYMcontrol.git
git add .
git commit -m "Initial commit: GYMcontrol workout tracker application"
git branch -M main
git push -u origin main
```

### 3️⃣ Autenticar no GitHub

Quando solicitado, use um **Personal Access Token** (PAT):
1. Vá para https://github.com/settings/tokens
2. Clique em "Generate new token (classic)"
3. Selecione os escopos: `repo`, `write:packages`
4. Copie o token e use como senha no prompt do Git

## Verificação após o push

Para confirmar que tudo foi enviado corretamente:

```powershell
git status                    # Deve mostrar "nothing to commit"
git log --oneline             # Mostra histórico de commits
git remote -v                 # Mostra o repositório remoto conectado
```

## Estrutura do repositório

```
GYMcontrol/
├── .env                      # ⚠️ Não será enviado (em .gitignore)
├── .gitignore                # ✅ Regras de exclusão
├── .env.example              # ✅ Exemplo de variáveis de ambiente
├── src/                       # ✅ Código-fonte
├── package.json              # ✅ Dependências
├── tsconfig.json             # ✅ Configuração TypeScript
├── vite.config.ts            # ✅ Configuração Vite
└── index.html                # ✅ HTML principal
```

## Troubleshooting

**Erro: "git" não é reconhecido**
- Reinicie o terminal PowerShell após instalar Git
- Ou use o caminho completo: `C:\Program Files\Git\bin\git.exe`

**Erro: "fatal: not a git repository"**
- Execute `git init` novamente na pasta do projeto

**Erro: "Authentication failed"**
- Use um Personal Access Token em vez de sua senha
- Ou configure SSH key: https://github.com/settings/keys

---

💡 Após completar essas etapas, seu projeto estará no GitHub e pronto para colaboração!
