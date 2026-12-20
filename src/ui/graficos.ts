import {
  calcularEvolucaoMensal,
  calcularVariacaoMensal,
  somarDespesas,
  somarValores,
} from "../domain.ts"
import type { Despesa } from "../types.ts"
import { CATEGORIAS } from "../types.ts"
import {
  formatadorMoeda,
  formatarNomeMes,
  nomesCategoria,
} from "../utils/formatacao.ts"

export function atualizarGraficoCategorias(
  chart: HTMLDivElement,
  caption: HTMLSpanElement,
  despesasVisiveis: Despesa[],
): void {
  const totais = CATEGORIAS.map((categoria) => ({
    categoria,
    total: somarDespesas(despesasVisiveis, { categoria }),
  }))
  const maiorTotal = Math.max(...totais.map((item) => item.total), 0)
  const categoriaEmDestaque = totais.reduce(
    (maior, item) => (item.total > maior.total ? item : maior),
    totais[0] ?? { categoria: "alimento", total: 0 },
  )

  chart.replaceChildren()
  for (const item of totais) {
    const linha = document.createElement("div")
    linha.className = "chart-row"

    const label = document.createElement("span")
    label.className = "chart-label"
    label.textContent = nomesCategoria[item.categoria]

    const track = document.createElement("div")
    track.className = "chart-track"
    const barra = document.createElement("span")
    barra.className = "chart-bar"
    barra.dataset.chartCategory = item.categoria
    barra.style.width =
      maiorTotal > 0 ? `${(item.total / maiorTotal) * 100}%` : "0%"
    track.append(barra)

    const valor = document.createElement("strong")
    valor.className = "chart-value"
    valor.textContent = formatadorMoeda.format(item.total)
    linha.append(label, track, valor)
    chart.append(linha)
  }

  const totalGasto = somarValores(despesasVisiveis.map(({ valor }) => valor))
  if (totalGasto > 0 && categoriaEmDestaque.total > 0) {
    caption.textContent = `${Math.round((categoriaEmDestaque.total / totalGasto) * 100)}% em ${nomesCategoria[categoriaEmDestaque.categoria]}`
  } else {
    caption.textContent = "Sem dados"
  }
}

export function atualizarGraficoEvolucao(
  grafico: HTMLDivElement,
  comparacao: HTMLParagraphElement,
  despesas: readonly Despesa[],
): void {
  const meses = calcularEvolucaoMensal(despesas)
  const maiorTotal = Math.max(...meses.map((mes) => mes.total), 0)
  grafico.replaceChildren()

  for (const [indice, mes] of meses.entries()) {
    const data = new Date(`${mes.mes}-01T00:00:00`)
    const linha = document.createElement("div")
    linha.className = "trend-row"
    linha.setAttribute("role", "listitem")
    linha.setAttribute(
      "aria-label",
      `${formatarNomeMes(mes.mes)}: ${formatadorMoeda.format(mes.total)}`,
    )

    const rotulo = document.createElement("span")
    rotulo.className = "trend-label"
    rotulo.textContent = `${data.toLocaleDateString("pt-BR", { month: "short" }).replace(/\.$/, "")}/${String(data.getFullYear()).slice(-2)}`

    const trilha = document.createElement("div")
    trilha.className = "trend-track"
    trilha.setAttribute("aria-hidden", "true")
    const barra = document.createElement("span")
    barra.className = "trend-bar"
    barra.style.width =
      maiorTotal > 0 ? `${(mes.total / maiorTotal) * 100}%` : "0%"
    if (indice === meses.length - 1) barra.classList.add("is-current")
    trilha.append(barra)

    const valor = document.createElement("strong")
    valor.className = "trend-value"
    valor.textContent = formatadorMoeda.format(mes.total)
    linha.append(rotulo, trilha, valor)
    grafico.append(linha)
  }

  const variacao = calcularVariacaoMensal(despesas)
  if (!variacao) return
  const nomeMesAnterior = formatarNomeMes(variacao.mesAnterior)
  if (variacao.direcao === "igual") {
    comparacao.textContent =
      variacao.totalAtual === 0
        ? "Sem gastos registrados nos dois últimos meses."
        : `Mesmo valor de ${nomeMesAnterior}.`
  } else if (variacao.totalAnterior === 0) {
    comparacao.textContent = `Sem gastos em ${nomeMesAnterior}; ${formatadorMoeda.format(variacao.totalAtual)} no mês atual.`
  } else {
    const direcao = variacao.direcao === "aumento" ? "Aumento" : "Queda"
    const detalhePercentual =
      variacao.percentual > 0 ? ` (${variacao.percentual}%)` : ""
    comparacao.textContent = `${direcao} de ${formatadorMoeda.format(Math.abs(variacao.diferenca))}${detalhePercentual} em relação a ${nomeMesAnterior}.`
  }
}
