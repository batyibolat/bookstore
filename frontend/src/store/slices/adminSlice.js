// frontend/src/store/slices/adminSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { adminService } from '../../services/adminService';

// Async thunks
export const fetchAdminOrders = createAsyncThunk(
  'admin/fetchOrders',
  async (params = {}, { rejectWithValue }) => {
    const response = await adminService.getOrders(params);
    if (!response.success) {
      return rejectWithValue(response.error);
    }
    return response.data;
  }
);

export const fetchOrderDetail = createAsyncThunk(
  'admin/fetchOrderDetail',
  async (orderId, { rejectWithValue }) => {
    const response = await adminService.getOrder(orderId);
    if (!response.success) {
      return rejectWithValue(response.error);
    }
    return response.data;
  }
);

export const updateOrderStatus = createAsyncThunk(
  'admin/updateOrderStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    const response = await adminService.updateOrderStatus(orderId, status);
    if (!response.success) {
      return rejectWithValue(response.error);
    }
    return response.data;
  }
);

export const fetchAdminStats = createAsyncThunk(
  'admin/fetchStats',
  async (_, { rejectWithValue }) => {
    const response = await adminService.getStatistics();
    if (!response.success) {
      return rejectWithValue(response.error);
    }
    return response.data;
  }
);

export const fetchStoreStats = createAsyncThunk(
  'admin/fetchStoreStats',
  async (_, { rejectWithValue }) => {
    const response = await adminService.getStoreStats();
    if (!response.success) {
      return rejectWithValue(response.error);
    }
    return response.data;
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    orders: [],
    selectedOrder: null,
    statistics: null,
    storeStats: null,
    loading: false,
    error: null,
    totalOrders: 0,
  },
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch orders
      .addCase(fetchAdminOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
        state.totalOrders = action.payload.length;
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch order detail
      .addCase(fetchOrderDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update order status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const updatedOrder = action.payload;
        const index = state.orders.findIndex(order => order.id === updatedOrder.id);
        if (index !== -1) {
          state.orders[index] = updatedOrder;
        }
        if (state.selectedOrder?.id === updatedOrder.id) {
          state.selectedOrder = updatedOrder;
        }
      })
      
      // Fetch stats
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.statistics = action.payload;
      })
      
      // Fetch store stats
      .addCase(fetchStoreStats.fulfilled, (state, action) => {
        state.storeStats = action.payload;
      });
  },
});

export const { clearAdminError, clearSelectedOrder } = adminSlice.actions;
export default adminSlice.reducer;