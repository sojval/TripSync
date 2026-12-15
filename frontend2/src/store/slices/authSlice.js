import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as authApi from '../../api/auth'
import { getErrorMessage } from '../../api/client'
import {
  clearAuth,
  getDisplayName,
  getEmail,
  getToken,
  saveAuth,
} from '../../utils/storage'

const initialState = {
  token: getToken(),
  email: getEmail(),
  name: getDisplayName(),
  status: 'idle',
  error: null,
  registeredEmail: null,
}

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await authApi.login(email, password)
      return {
        token: response.accessToken,
        email,
        name: getDisplayName() || email.split('@')[0],
      }
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Invalid email or password'))
    }
  },
)

export const register = createAsyncThunk(
  'auth/register',
  async ({ fullName, email, password }, { rejectWithValue }) => {
    try {
      // Avoid sending a stale JWT with public auth calls.
      clearAuth()
      const user = await authApi.register({ fullName, email, password })
      return {
        email: user?.email || email,
        name: user?.fullName || fullName,
      }
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not create account'))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      clearAuth()
      state.token = null
      state.email = null
      state.name = null
      state.status = 'idle'
      state.error = null
      state.registeredEmail = null
    },
    clearAuthError(state) {
      state.error = null
    },
    clearRegisteredEmail(state) {
      state.registeredEmail = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        const { token, email, name } = action.payload
        saveAuth({ token, email, name })
        state.token = token
        state.email = email
        state.name = name
        state.status = 'succeeded'
        state.error = null
        state.registeredEmail = null
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Invalid email or password'
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading'
        state.error = null
        state.token = null
        state.email = null
      })
      .addCase(register.fulfilled, (state, action) => {
        const { email, name } = action.payload
        localStorage.setItem('tripsync_name', name)
        state.name = name
        state.registeredEmail = email
        state.status = 'succeeded'
        state.error = null
        state.token = null
        state.email = null
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Could not create account'
      })
  },
})

export const { logout, clearAuthError, clearRegisteredEmail } = authSlice.actions

export const selectAuth = (state) => state.auth
export const selectIsAuthenticated = (state) => Boolean(state.auth.token)
export const selectAuthLoading = (state) => state.auth.status === 'loading'

export default authSlice.reducer
