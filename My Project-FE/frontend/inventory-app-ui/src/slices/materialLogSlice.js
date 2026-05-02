import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../config/axios";

/* ===========================
   GET ALL LOGS (ROLE BASED)
=========================== */
export const getAllLogs = createAsyncThunk(
  "materialLogs/getAllLogs",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/materials/logs"); 
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch logs"
      );
    }
  }
);

const materialLogSlice = createSlice({
  name: "materialLogs",
  initialState: {
    logs: [],
    count: 0,
    role: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearLogs: (state) => {
      state.logs = [];
      state.count = 0;
      state.role = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = action.payload.logs || [];
        state.count = action.payload.count || 0;
        state.role = action.payload.role || null;
      })
      .addCase(getAllLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearLogs } = materialLogSlice.actions;
export default materialLogSlice.reducer;