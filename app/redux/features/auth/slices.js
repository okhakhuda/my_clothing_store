import { createSlice } from '@reduxjs/toolkit'
import {
  registerThunk,
  repeatIsSendEmailThunk,
  // loginThunk,
  // currentThunk,
  // logoutThunk
} from './thunks'

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    // user: {
    //   firstName: '',
    //   lastName: '',
    //   phone: '',
    //   email: '',
    //   avatarUrl: '',
    //   role: '',
    //   id: '',
    //   verify: '',
    // },
    // token: '',
    // isAuth: false,
    error: null,
    isLoading: false,
    isSend: false,
  },

  reducers: {},
  resetAuthError: state => {
    state.error = null
  },

  resetAuthState: state => {
    state.error = null
    state.isLoading = false
    state.isSend = false
  },

  extraReducers: builder => {
    builder
      .addCase(registerThunk.pending, (state, action) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.isLoading = false
        // state.user = action.payload.data
        // state.token = action.payload.token
        // state.isAuth = true
        state.isSend = action.payload.isSendEmailVerify ?? false
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      .addCase(repeatIsSendEmailThunk.pending, (state, action) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(repeatIsSendEmailThunk.fulfilled, (state, action) => {
        // console.log('action', action)
        state.isLoading = false
        state.isSend = action.payload.data?.isSend ?? false
      })
      .addCase(repeatIsSendEmailThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload.error
      })

    // .addCase(loginThunk.pending, (state, action) => {
    //   state.isLoading = true
    // })
    // .addCase(loginThunk.fulfilled, (state, action) => {
    //   state.isLoading = false
    //   state.user = action.payload.user
    //   state.token = action.payload.token
    //   state.isAuth = true
    // })
    // .addCase(loginThunk.rejected, (state, action) => {
    //   state.isLoading = false
    //   state.error = action.payload.error
    //   state.isAuth = false
    // })

    //     .addCase(currentThunk.pending, (state, action) => {
    //       state.isLoading = true
    //     })
    //     .addCase(currentThunk.fulfilled, (state, action) => {
    //       if (action.payload === undefined) {
    //         state.isLoading = false
    //         state.user = {
    //           firstName: '',
    //           lastName: '',
    //           phone: '',
    //           email: '',
    //           avatarUrl: '',
    //           role: '',
    //           token: '',
    //           id: '',
    //           verify: '',
    //           isSendEmailVerify: '',
    //         }
    //         state.token = ''
    //         state.isAuth = false
    //         return
    //       }
    //       state.isLoading = false
    //       state.isAuth = true
    //       state.user = action.payload?.data
    //     })
    //     .addCase(currentThunk.rejected, (state, action) => {
    //       state.isLoading = false
    //       state.error = action.payload?.error?.response?.data?.message
    //       state.user = { firstName: '', lastName: '', phone: '', email: '', avatarUrl: '', role: '', id: '' }
    //       state.token = ''
    //       state.isAuth = false
    //     })

    //     .addCase(logoutThunk.pending, (state, action) => {
    //       state.isLoading = true
    //     })
    //     .addCase(logoutThunk.fulfilled, (state, action) => {
    //       state.isLoading = false
    //       state.user = { firstName: '', lastName: '', phone: '', email: '', avatarUrl: '', role: '', id: '' }
    //       state.token = ''
    //       state.isAuth = false
    //     })
    //     .addCase(logoutThunk.rejected, (state, action) => {
    //       state.isLoading = false
    //       state.error = action.payload
    //     })
  },
})

export const { resetAuthError, resetAuthState } = authSlice.actions
export default authSlice.reducer
