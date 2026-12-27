# Renda Exata — Hub de Ferramentas Financeiras (`rendaexata.com.br`)

Portal estático de micro-ferramentas financeiras gratuitas, rápidas e sem cadastro, com deploy automático para o VPS via **GitHub Actions + `rsync`**.

## Ecossistema de Ferramentas

1. **Simulador “Amortizar Financiamento ou Investir?”** (`./amortizar-ou-investir/`) — **No ar** (Next.js estático + Vitest)
2. **Comparador Real de Renda Fixa (Pós-IR e Inflação)** — *Sprint 2 (em breve)*
3. **Calculadora de Preço Teto e Efeito Bola de Neve (Ações e FIIs)** — *Sprint 3 (em breve)*

## Estrutura do projeto

- `index.html` — home do hub autocontida (Tailwind CSS via CDN, SEO técnico, Open Graph, JSON-LD `WebSite` e footer preparado para AdSense)
- `simulador-amortizacao/` — aplicação Next.js (App Router, TypeScript, Tailwind CSS, Recharts, Vitest) exportada estaticamente para `/amortizar-ou-investir/`
- `.github/workflows/deploy.yml` — build, checagens, testes e deploy automático para `/var/www/rendaexata.com.br/`
- `.github/workflows/simulador-ci.yml` — CI para PRs e branches de desenvolvimento

## Secrets necessários no GitHub

| Secret | Obrigatório | Exemplo / Descrição |
| --- | --- | --- |
| `VPS_HOST` | Sim | `rendaexata.com.br` |
| `VPS_USER` | Sim | `deploy` (sem `sudo`) |
| `VPS_SSH_KEY` | Sim | Chave privada SSH dedicada ao deploy |
| `VPS_KNOWN_HOSTS` | Sim | Saída de `ssh-keyscan -H rendaexata.com.br` |
| `VPS_PORT` | Não | Porta SSH (padrão: `22`) |
| `VPS_TARGET` | Não | Diretório no servidor (padrão: `/var/www/rendaexata.com.br`) |
