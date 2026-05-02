import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../config/axios";

/* ================= CREATE MATERIAL ================= */
export const createMaterial = createAsyncThunk(
  "material/create",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "/material/create",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || error.message
      );
    }
  }
);

/* ================= GET MATERIAL LIST ================= */
export const getMaterials = createAsyncThunk(
  "material/list",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/material/list");
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || "Failed to fetch materials");
    }
  }
);

/* ================= SHOW MATERIAL ================= */
export const showMaterial = createAsyncThunk(
  "material/showMaterial",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/material/show/${id}`);
      return response.data.material;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch material");
    }
  }
);

/* ================= UPDATE MATERIAL ================= */
export const updateMaterial = createAsyncThunk(
  "material/update",
  async ({ materialId, formData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `/material/update/${materialId}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" }, 
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || "Update failed");
    }
  }
);
/* ================= RESTOCK MATERIAL ================= */
export const restockMaterial = createAsyncThunk(
  "material/restock",
  async ({ materialId, quantity }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/material/restock/${materialId}`, { quantity });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || "Restock failed");
    }
  }
);

/* ================= USE STOCK MATERIAL ================= */
export const useStockMaterial = createAsyncThunk(
  "material/useStock",
  async ({ materialId, quantity }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/material/usestock/${materialId}`, { quantity });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || "Use stock failed");
    }
  }
);

/* ================= DELETE MATERIAL ================= */
export const deleteMaterial = createAsyncThunk(
  "material/delete",
  async (materialId, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`/material/remove/${materialId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || "Delete failed");
    }
  }
);

const materialSlice = createSlice({
  name: "material",
  initialState: {
    materials: [],
    selectedMaterial: null,
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    resetMaterialState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
/* ===== CREATE ===== */
.addCase(createMaterial.pending, (state) => {
  state.loading = true;
  state.error = null;
})

.addCase(createMaterial.fulfilled, (state, action) => {
  state.loading = false;
  state.materials.push(action.payload.material);
})

.addCase(createMaterial.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})
      /* ===== LIST ===== */
      .addCase(getMaterials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
     .addCase(getMaterials.fulfilled, (state, action) => {
  state.loading = false;

  state.materials = action.payload?.materials || [];
})
      .addCase(getMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ===== SHOW ===== */
      .addCase(showMaterial.pending, (state) => {
        state.loading = true;
      })
      .addCase(showMaterial.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedMaterial = action.payload;
      })
      .addCase(showMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ===== UPDATE ===== */
      .addCase(updateMaterial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMaterial.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload.material;

        // Update in list
        state.materials = state.materials.map((mat) =>
          mat._id === updated._id ? updated : mat
        );

        // Update selectedMaterial if open
        if (state.selectedMaterial?._id === updated._id) {
          state.selectedMaterial = updated;
        }
      })
      .addCase(updateMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ===== RESTOCK ===== */
      .addCase(restockMaterial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(restockMaterial.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload.material;

        state.materials = state.materials.map((mat) =>
          mat._id === updated._id ? updated : mat
        );

        if (state.selectedMaterial?._id === updated._id) {
          state.selectedMaterial = updated;
        }
      })
      .addCase(restockMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ===== USE STOCK ===== */
      .addCase(useStockMaterial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(useStockMaterial.fulfilled, (state, action) => {
        state.loading = false;
        const { materialId, remainingStock } = action.payload;

        state.materials = state.materials.map((mat) =>
          mat._id === materialId ? { ...mat, quantity: remainingStock } : mat
        );

        if (state.selectedMaterial?._id === materialId) {
          state.selectedMaterial.quantity = remainingStock;
        }
      })
      .addCase(useStockMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ===== DELETE ===== */
      .addCase(deleteMaterial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteMaterial.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload.material._id;
        state.materials = state.materials.filter((mat) => mat._id !== deletedId);

        if (state.selectedMaterial?._id === deletedId) {
          state.selectedMaterial = null;
        }
      })
      .addCase(deleteMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetMaterialState } = materialSlice.actions;
export default materialSlice.reducer;