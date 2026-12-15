import api from './client'

export async function planAITrip(request) {
  const response = await api.post('/api/trips/ai/plan', request)
  return response.data
}
