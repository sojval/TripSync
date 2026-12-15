import api from './client'

export async function getItineraries(tripId) {
  const { data } = await api.get(`/api/trips/${tripId}/itineraries`)
  return data
}

export async function createItinerary(tripId, payload) {
  const { data } = await api.post(`/api/trips/${tripId}/itineraries`, payload)
  return data
}

export async function updateItinerary(tripId, itineraryId, payload) {
  const { data } = await api.put(`/api/trips/${tripId}/itineraries/${itineraryId}`, payload)
  return data
}

export async function deleteItinerary(tripId, itineraryId) {
  await api.delete(`/api/trips/${tripId}/itineraries/${itineraryId}`)
}

export async function createActivity(tripId, itineraryId, payload) {
  const { data } = await api.post(
    `/api/trips/${tripId}/itineraries/${itineraryId}/activities`,
    payload,
  )
  return data
}

export async function updateActivity(tripId, itineraryId, activityId, payload) {
  const { data } = await api.put(
    `/api/trips/${tripId}/itineraries/${itineraryId}/activities/${activityId}`,
    payload,
  )
  return data
}

export async function deleteActivity(tripId, itineraryId, activityId) {
  await api.delete(
    `/api/trips/${tripId}/itineraries/${itineraryId}/activities/${activityId}`,
  )
}
