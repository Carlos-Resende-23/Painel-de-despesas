import type {
  Categoria,
  FormaPagamento,
  FrequenciaRecorrencia,
} from "../types.ts"

export const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export const nomesCategoria: Record<Categoria, string> = {
  alimento: "Alimento",
  transporte: "Transporte",
  lazer: "Lazer",
  saúde: "Saúde",
  outros: "Outros",
}

export const nomesFormaPagamento: Record<FormaPagamento, string> = {
  pix: "Pix",
  credito: "Crédito",
  debito: "Débito",
  dinheiro: "Dinheiro",
}

export function obterDataISOlocal(data = new Date()): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, "0")
  const dia = String(data.getDate()).padStart(2, "0")
  return `${ano}-${mes}-${dia}`
}

export function obterDataParaFormulario(data?: string): string {
  if (!data) return obterDataISOlocal()
  if (/^\d{4}-\d{2}-\d{2}$/.test(data)) return data

  const dataBrasileira = /^(\d{2})-(\d{2})-(\d{4})$/.exec(data)
  if (dataBrasileira) {
    return `${dataBrasileira[3]}-${dataBrasileira[2]}-${dataBrasileira[1]}`
  }

  const dataConvertida = new Date(data)
  return Number.isNaN(dataConvertida.getTime())
    ? obterDataISOlocal()
    : obterDataISOlocal(dataConvertida)
}

export function obterNomeFrequencia(
  frequencia?: FrequenciaRecorrencia,
): string {
  switch (frequencia) {
    case "trimestral":
      return "Trimestral"
    case "anual":
      return "Anual"
    default:
      return "Mensal"
  }
}

export function obterMesDaData(dataISO?: string): string {
  const data = dataISO ?? obterDataISOlocal()
  if (/^\d{4}-\d{2}-\d{2}$/.test(data)) return data.slice(0, 7)

  const dataBrasileira = /^(\d{2})-(\d{2})-(\d{4})$/.exec(data)
  if (dataBrasileira) return `${dataBrasileira[3]}-${dataBrasileira[2]}`

  const dataConvertida = new Date(data)
  return Number.isNaN(dataConvertida.getTime())
    ? obterDataISOlocal().slice(0, 7)
    : obterDataISOlocal(dataConvertida).slice(0, 7)
}

export function formatarData(dataISO?: string): string {
  const data = obterDataParaFormulario(dataISO)
  const [ano, mes, dia] = data.split("-").map(Number)
  return new Date(ano, mes - 1, dia).toLocaleDateString("pt-BR")
}

export function formatarNomeMes(anoMes: string): string {
  const [ano, mes] = anoMes.split("-").map(Number)
  return new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  })
}
