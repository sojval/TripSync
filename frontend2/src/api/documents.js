import api from './client'

export async function listDocuments(tripId) {
  const { data } = await api.get(`/api/trips/${tripId}/documents`)
  return data
}

export async function uploadDocument(tripId, file) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post(`/api/trips/${tripId}/documents`, formData)
  return data
}

export async function getDownloadUrl(tripId, documentId) {
  const { data } = await api.get(`/api/trips/${tripId}/documents/${documentId}/download`)
  return data
}

export async function getPreviewUrl(tripId, documentId) {
  const { data } = await api.get(`/api/trips/${tripId}/documents/${documentId}/preview`)
  return data
}

export async function downloadDocument(tripId, documentId, fileName) {
  const data = await getDownloadUrl(tripId, documentId)
  const link = document.createElement('a')
  link.href = data.url
  link.download = fileName || data.originalFileName || 'document.pdf'
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  return data
}

export async function previewDocument(tripId, documentId) {
  const data = await getPreviewUrl(tripId, documentId)
  window.open(data.url, '_blank', 'noopener,noreferrer')
  return data
}

export async function deleteDocument(tripId, documentId) {
  await api.delete(`/api/trips/${tripId}/documents/${documentId}`)
}
