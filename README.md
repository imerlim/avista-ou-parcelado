# À Vista ou Parcelado

![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat-square&logo=vite&logoColor=white)
[![Demo](https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-1d4ed8?style=flat-square&logo=github)](https://imerlim.github.io/avista-ou-parcelado/)

Calculadora financeira em Vue 3 para comparar compras **à vista** versus **parceladas**. A aplicação extrai a taxa de juros embutida na parcela (`RATE`) e a confronta com o custo de oportunidade do capital investido (`FV`) somado ao cashback do cartão, entregando um veredito objetivo em tempo real.

## Demo & Preview

- **Demo online:** https://imerlim.github.io/avista-ou-parcelado/

<!-- Substitua pelo screenshot final da interface (ex: docs/preview.png) -->
> ![Preview da Calculadora](docs/preview.png)

## Funcionalidades

- **Cálculo 100% reativo:** atualização instantânea conforme a digitação, sem necessidade de botão calcular.
- **Entradas amigáveis em `pt-BR`:** suporte a moeda BRL e percentuais com separador `,` ou `.`, além de tratamento de edge cases (`0`, `NaN`, 1 parcela, juros zero e desconto no parcelamento).
- **Taxa de juros embutida:** cálculo de `RATE` (Newton-Raphson com fallback por bisseção e expansão de Taylor próxima a zero) exibido em `% a.m.` e equivalente anual (`a.a.`).
- **Cashback editável:** percentual configurável pelo usuário (incluindo `0%`) com atalhos rápidos para `0%`, `0,5%` e `1%`.
- **Veredito e indicadores:** destaque principal para a decisão (`PARCELAR` vs `PAGAR À VISTA`) e cards individuais para todos os indicadores financeiros.
- **Tema Light / Dark:** alternância no cabeçalho via variáveis CSS, com persistência em `localStorage` e fallback automático para `prefers-color-scheme`.

## Fórmulas Financeiras

As regras replicam exatamente as funções financeiras de planilha (`RATE` e `FV` para anuidades ordinárias, `type = 0`):

| Indicador | Fórmula | Descrição |
| --- | --- | --- |
| **Total Parcelado** | `parcelas * valorParcela` | Soma bruta das parcelas pagas no prazo |
| **Juros Total** | `totalParcelado - valorAVista` | Diferença nominal entre parcelado e à vista |
| **Juros Loja (% a.m.)** | `RATE(parcelas, -valorParcela, valorAVista)` | Taxa mensal implícita na operação |
| **Cashback** | `(cashback% / 100) * totalParcelado` | Retorno percentual sobre o total parcelado |
| **Ganho do Investimento** | `FV(rendimento, parcelas, valorParcela, -valorAVista) - (valorAVista - totalParcelado)` | Rendimento líquido mantendo o valor aplicado |
| **Total Ganhos PG** | `ganhoInvestimento + cashback` | Soma dos ganhos ao optar pelo parcelamento |
| **Diferença Líquida** | `totalGanhosPG - jurosTotal` | Saldo financeiro líquido do parcelamento |
| **Veredito** | `diferencaLiquida > 0 ? "PARCELAR" : "PAGAR À VISTA"` | Decisão financeira recomendada |

## Stack Técnica

- **Vue 3** (`<script setup lang="ts">`, Composition API)
- **TypeScript** (checagem estrita com `vue-tsc`)
- **Vite** (dev server e bundling)
- **CSS moderno** com Custom Properties (`tokens.css`), sem bibliotecas de UI externas

## Estrutura do Projeto

```text
src/
├── assets/
│   └── styles/
│       └── tokens.css                  # Design tokens (Light & Dark) e reset base
├── components/
│   ├── CalculatorForm.vue              # Formulário de entrada e atalhos de cashback
│   ├── MetricCard.vue                  # Card reutilizável de indicador
│   ├── MetricsGrid.vue                 # Grid dos 6 indicadores secundários
│   ├── NumericInput.vue                # Input numérico pt-BR com stepper opcional
│   └── VerdictHero.vue                 # Destaque do veredito e taxa de juros embutida
├── composables/
│   ├── useInstallmentCalculator.ts     # Estado reativo e avaliação pura dos cenários
│   └── useTheme.ts                     # Alternância Light/Dark com localStorage
├── utils/
│   ├── financialMath.ts                # Implementações puras de calculateRate e calculateFutureValue
│   └── formatters.ts                   # Formatação BRL/percentual e parseLocaleNumber
├── App.vue                             # Layout principal e orquestração
└── main.ts                             # Ponto de entrada e importação dos tokens CSS
```

## Como Rodar Localmente

**Pré-requisitos:** Node.js `^22.18.0` ou `>=24.12.0`.

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Validar tipagem TypeScript
npm run type-check

# Gerar build de produção (type-check + vite build)
npm run build

# Visualizar build localmente
npm run preview
```
