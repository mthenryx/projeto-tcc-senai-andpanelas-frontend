import { authService } from './authService'
import { fetchComTimeout } from './apiFetch'

const BASE_URL = import.meta.env.VITE_API_URL
const url = `${BASE_URL}/geladeira/me/usuario`

async function request(endpoint = '', { method = 'GET', dados, jwt, fallbackError, baseUrl = url } = {}) {
  const token = jwt || authService.getToken()
  if (!token) {
    throw new Error('Sua sessão expirou. Faça login novamente.')
  }

  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`
  }

  if (dados !== undefined) headers['Content-Type'] = 'application/json'

  const options = {
    method,
    headers,
    ...(method === 'GET' ? { cache: 'no-store' } : {})
  }

  if (dados !== undefined) options.body = JSON.stringify(dados)

  const response = await fetchComTimeout(`${baseUrl}${endpoint}`, options)
  const data = await response.json().catch(() => null)

  if (!response.ok || (data && data.status === false)) {
    const erro = new Error(data?.message || data?.field || fallbackError || 'Não foi possível concluir a solicitação.')
    erro.status = response.status
    erro.resposta = data
    throw erro
  }

  return data ?? true
}

export async function getListarGeladeira(params = {}, jwt) {
  const query = new URLSearchParams(params).toString()
  return request(`${query ? `?${query}` : ''}`, {
    jwt,
    fallbackError: 'Erro ao listar os ingredientes da geladeira!'
  })
}

export async function postIngredienteGeladeira(dados, jwt) {
  const nomeIngrediente = String(dados?.nome_ingrediente ?? '').trim()
  if (!nomeIngrediente) {
    throw new Error('Informe o nome do ingrediente.')
  }

  return request('', {
    method: 'POST',
    dados: { nome_ingrediente: nomeIngrediente },
    jwt,
    fallbackError: 'Erro ao adicionar o ingrediente à geladeira!'
  })
}

export async function putIngredienteGeladeira(id, dados, jwt) {
  return request(`/${id}`, {
    method: 'PUT',
    dados,
    jwt,
    fallbackError: 'A API ainda não disponibiliza a edição direta de ingredientes da geladeira.'
  })
}

export async function deleteIngredienteGeladeira(id, jwt) {
  return request(`/${id}`, {
    method: 'DELETE',
    jwt,
    fallbackError: 'Erro ao deletar o ingrediente da geladeira!'
  })
}

export async function getCompatibilidadeGeladeira(jwt) {
  return request('/receitas/compatibilidade', {
    jwt,
    fallbackError: 'Erro ao buscar receitas compatíveis com a geladeira!'
  })
}

export const postCompatibilidadeGeladeira = getCompatibilidadeGeladeira
