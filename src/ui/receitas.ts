import type { Receita } from "../types.ts"
import {
  formatadorMoeda,
  formatarData,
} from "../utils/formatacao.ts"

export type ElementosReceitas = {
  lista: HTMLUListElement
  vazia: HTMLParagraphElement
  bloqueadas: boolean
  aoEditar: (receita: Receita) => void
  aoExcluir: (receita: Receita) => void
}

export function renderizarReceitas({
  lista,
  vazia,
  bloqueadas,
  aoEditar,
  aoExcluir,
}: ElementosReceitas,
receitas: readonly Receita[],
): void {
  lista.replaceChildren()
  vazia.hidden = receitas.length > 0

  const receitasOrdenadas = [...receitas].sort((a, b) =>
    (b.data ?? "").localeCompare(a.data ?? ""),
  )

  for (const receita of receitasOrdenadas) {
    const item = document.createElement("li")
    item.className = "expense-item"

    const conteudo = document.createElement("div")
    conteudo.className = "expense-details"

    const titulo = document.createElement("strong")
    titulo.className = "expense-title"
    titulo.textContent = receita.titulo

    const meta = document.createElement("span")
    meta.className = "expense-meta"
    meta.textContent = formatarData(receita.data)

    const observacao = document.createElement("p")
    observacao.className = "expense-observation"
    observacao.textContent = receita.observacao ?? ""
    observacao.hidden = !receita.observacao
    conteudo.append(titulo, meta, observacao)

    const valor = document.createElement("strong")
    valor.className = "expense-amount"
    valor.textContent = formatadorMoeda.format(receita.valor)

    const acoes = document.createElement("div")
    acoes.className = "expense-actions"

    const editar = document.createElement("button")
    editar.type = "button"
    editar.className = "expense-edit"
    editar.textContent = "Editar"
    editar.disabled = bloqueadas
    editar.setAttribute("aria-label", `Editar receita: ${receita.titulo}`)
    editar.addEventListener("click", () => aoEditar(receita))

    const excluir = document.createElement("button")
    excluir.type = "button"
    excluir.className = "expense-delete"
    excluir.textContent = "Excluir"
    excluir.disabled = bloqueadas
    excluir.setAttribute("aria-label", `Excluir receita: ${receita.titulo}`)
    excluir.addEventListener("click", () => aoExcluir(receita))

    acoes.append(editar, excluir)
    item.append(conteudo, valor, acoes)
    lista.append(item)
  }
}
