# Renda Exata — Hub de Ferramentas Financeiras (`rendaexata.com.br`)

Portal estático de micro-ferramentas financeiras gratuitas, rápidas e sem cadastro, com deploy automático para o VPS via **GitHub Actions + `rsync`**.

## Ecossistema de Ferramentas

1. **Simulador “Amortizar Financiamento ou Investir?”** (`./amortizar-ou-investir/`) — **No ar** (Next.js estático + Vitest)
2. **Comparador Real de Renda Fixa (Pós-IR e Inflação)** (`./comparador-renda-fixa/`) — **No ar** (Next.js estático + Vitest)
3. **Calculadora de Preço Teto e Efeito Bola de Neve (Ações e FIIs)** (`./preco-teto-acoes-fiis/`) — **No ar** (Next.js estático + Vitest)

## Estrutura do projeto

- `index.html` — home do hub (CSS compilado em `assets/styles.css`, SEO técnico, Open Graph, JSON-LD `WebSite` e footer preparado para AdSense)
- `calculadoras/` — aplicação Next.js 14 unificada (App Router, TypeScript, Tailwind CSS, Recharts, Vitest) exportada estaticamente para `/amortizar-ou-investir/`, `/comparador-renda-fixa/` e `/preco-teto-acoes-fiis/`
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

## Hospedagem e medição (por que o painel da Hostinger não mostra visitas)

O site **não** é um "Website" gerenciado pelo hPanel (Construtor/Hospedagem compartilhada). Ele é um conjunto de arquivos estáticos servidos pelo **VPS** e publicados via GitHub Actions + `rsync`. Por isso, ferramentas/IA que consultam a API de *websites* da Hostinger relatam "site não encontrado" ou "domínio não conectado" e não exibem visitantes — isso é esperado e não indica problema.

Fontes de dados que valem para esta arquitetura:

| Pergunta | Onde ver |
| --- | --- |
| Visitantes, origem do tráfego, páginas mais acessadas, celular vs. desktop | **Google Analytics 4** (`G-C3QP3M9JXK`) → Relatórios |
| Uso do simulador (início, campos, resultado, resumo) | GA4 → Explorar → *Exploração de funil* com os eventos abaixo |
| Buscas no Google, impressões e posição | **Google Search Console** (enviar `https://rendaexata.com.br/sitemap.xml`) |
| Disponibilidade e erros 404/5xx | Logs do servidor web no VPS (ex.: `/var/log/nginx/access.log`; opcional: `goaccess`) |

### Eventos GA4 (sem valores financeiros)

Nenhum valor digitado (saldo, taxas, aportes, resultados em R$) é enviado. `trackEvent` (`calculadoras/src/lib/analytics.ts`) aceita apenas textos e booleanos.

| Evento | Parâmetros | Quando dispara |
| --- | --- | --- |
| `simulation_start` | `first_field` | Primeira alteração no formulário |
| `simulation_field_change` | `field_name`, `option_value` (só SAC/Price, prazo/parcela, IR) | 1ª alteração de cada campo numérico; toda troca de opção; `reset_defaults` |
| `simulation_result_view` | `verdict`, `sistema`, `estrategia`, `com_ir` | Após interagir, quando o veredito fica visível na tela |
| `simulation_summary_copy` | `success` | Clique em "Copiar resumo" |
| `simulation_summary_download` | `format` | Clique em "Baixar simulação (planilha)" |
| `assumptions_open` | — | Abriu "O que entra e o que fica de fora" |
| `guide_cta_click` | `guide_topic` | CTA dos blocos do Guia rápido |
| `select_intent` / `cta_click` / `waitlist_click` (home) | `intent` / `location` / `tool` | Cliques na página inicial |

Para usar os parâmetros nos relatórios, cadastre-os em GA4 → Administrador → *Definições personalizadas* → Dimensões personalizadas (escopo **Evento**). Funil sugerido: `page_view` (simulador) → `simulation_start` → `simulation_result_view` → `simulation_summary_copy`/`download`.

### Lista de espera das próximas ferramentas

Como o site é estático (sem backend/banco no deploy), o "Avise-me no lançamento" abre um `mailto:` com assunto pronto para `contato@rendaexata.com.br`. Basta filtrar a caixa de entrada pelo assunto "Avise-me:" no lançamento.
