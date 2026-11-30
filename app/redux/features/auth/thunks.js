import { createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

axios.defaults.baseURL = process.env.NEXT_PUBLIC_NEXT_API_URL

export const registerThunk = createAsyncThunk('user/register', async (user, { rejectWithValue }) => {
  try {
    const data = await axios.post('/api/auth/signup', user)

    return data.data
  } catch (error) {
    return rejectWithValue({ error: error.message })
  }
})

export const repeatIsSendEmailThunk = createAsyncThunk('user/repeatVerifyEmail', async (_, { rejectWithValue }) => {
  try {
    const response = await axios.post('/api/account/verify', {}, { baseURL: '' })

    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message)
  }
})

export const updateAvatarThunk = createAsyncThunk('user/updateAvatar', async (formData, { rejectWithValue }) => {
  try {
    const response = await axios.patch('/api/account/avatar', formData, {
      baseURL: '',
    })

    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message)
  }
})
