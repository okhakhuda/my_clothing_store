import axios from 'axios'
import { createApiThunk } from '../../helpers/createApiThunk'

export const fetchAllOrderThunk = createApiThunk('allOrder/fetchAllOrder', async ({ page = 1, limit = 10 } = {}) => {
  const { data } = await axios.get(`/api/dashboard/orders?page=${page}&limit=${limit}`, {
    baseURL: '',
  })
  return data.orders
})

export const fetchOrderByUserThunk = createApiThunk('order/fetchOrderByUser', async () => {
  const { data } = await axios.get('/api/account/orders', {
    baseURL: '',
  })

  return data
})

export const createOrderThunk = createApiThunk('order/createOrder', async orderData => {
  const { data } = await axios.post('/api/orders', orderData, {
    baseURL: '',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  return data
})
