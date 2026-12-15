import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as tripApi from '../../api/trips'
import { getErrorMessage } from '../../api/client'
import { logout } from './authSlice'

const initialState = {
  items: [],
  current: null,
  members: [],
  status: 'idle',
  detailStatus: 'idle',
  error: null,
}

export const fetchMyTrips = createAsyncThunk(
  'trips/fetchMyTrips',
  async (_, { rejectWithValue }) => {
    try {
      return await tripApi.getMyTrips()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load trips'))
    }
  },
)

export const createTrip = createAsyncThunk(
  'trips/createTrip',
  async (payload, { rejectWithValue }) => {
    try {
      return await tripApi.createTrip(payload)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not create trip'))
    }
  },
)

export const fetchTripDetail = createAsyncThunk(
  'trips/fetchTripDetail',
  async (tripId, { rejectWithValue }) => {
    try {
      const [trip, members] = await Promise.all([
        tripApi.getTrip(tripId),
        tripApi.getTripMembers(tripId),
      ])
      return { trip, members }
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load trip'))
    }
  },
)

export const updateTrip = createAsyncThunk(
  'trips/updateTrip',
  async ({ tripId, payload }, { rejectWithValue }) => {
    try {
      return await tripApi.updateTrip(tripId, payload)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not update trip'))
    }
  },
)

export const deleteTrip = createAsyncThunk(
  'trips/deleteTrip',
  async (tripId, { rejectWithValue }) => {
    try {
      await tripApi.deleteTrip(tripId)
      return tripId
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not delete trip'))
    }
  },
)

const tripsSlice = createSlice({
  name: 'trips',
  initialState,
  reducers: {
    clearTripsError(state) {
      state.error = null
    },
    clearCurrentTrip(state) {
      state.current = null
      state.members = []
      state.detailStatus = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyTrips.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchMyTrips.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload || []
      })
      .addCase(fetchMyTrips.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Could not load trips'
      })
      .addCase(createTrip.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items]
      })
      .addCase(fetchTripDetail.pending, (state) => {
        state.detailStatus = 'loading'
        state.error = null
      })
      .addCase(fetchTripDetail.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded'
        state.current = action.payload.trip
        state.members = action.payload.members || []
      })
      .addCase(fetchTripDetail.rejected, (state, action) => {
        state.detailStatus = 'failed'
        state.current = null
        state.members = []
        state.error = action.payload || 'Could not load trip'
      })
      .addCase(updateTrip.fulfilled, (state, action) => {
        state.current = action.payload
        state.items = state.items.map((trip) =>
          trip.id === action.payload.id ? action.payload : trip,
        )
      })
      .addCase(deleteTrip.fulfilled, (state, action) => {
        state.items = state.items.filter((trip) => trip.id !== action.payload)
        state.current = null
        state.members = []
      })
      .addCase(logout, () => initialState)
  },
})

export const { clearTripsError, clearCurrentTrip } = tripsSlice.actions

export const selectTrips = (state) => state.trips
export const selectTripItems = (state) => state.trips.items
export const selectCurrentTrip = (state) => state.trips.current
export const selectTripMembers = (state) => state.trips.members

export default tripsSlice.reducer
