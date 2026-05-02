import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../config/axios";

/* =========================
   CREATE COMPANY (company role)
========================= */
export const createCompany = createAsyncThunk(
  "company/create",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await axios.post("/company/create", formData);
      return res.data; // backend returns company object
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.errors || err.response?.data?.error
      );
    }
  }
);

//company list
export const fetchCompanies = createAsyncThunk(
  "companies/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/company/list");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || err.message
      );
    }
  }
);

/* =========================
   GET COMPANY PROFILE (company role)
========================= */
export const fetchCompanyProfile = createAsyncThunk(
  "company/profile",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/company/profile");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);

/* =========================
   UPDATE COMPANY (company role)
========================= */
export const updateCompany = createAsyncThunk(
  "company/update",
  async ({ id, values }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`/company/update/${id}`, values);
      return res.data.company; // backend sends { message, company }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);

/* =========================
   SHOW COMPANY BY ID (admin role)
========================= */
export const fetchCompanyById = createAsyncThunk(
  "company/show",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/company/show/${id}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);

/* =========================
   DELETE COMPANY (admin role)
========================= */
export const deleteCompany = createAsyncThunk(
  "company/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/company/remove/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error);
    }
  }
);

/* =========================
   SLICE
========================= */
const companySlice = createSlice({
  name: "company",
  initialState: {
    profile: null,         
    selectedCompany: null,  
    loading: false,
    loadingCompanies: false, 
    companyList: [], 
    error: null,
  },
  reducers: {
    clearCompanyError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* CREATE */
      .addCase(createCompany.pending, (state) => {
        state.loading = true;
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(createCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* PROFILE */
      .addCase(fetchCompanyProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCompanyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchCompanyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

       /* ALL COMPANIES */
          
          .addCase(fetchCompanies.pending, (state) => {
          state.loadingCompanies = true;
          state.error = null;
          })
          .addCase(fetchCompanies.fulfilled, (state, action) => {
          state.loadingCompanies = false;
          state.companyList = action.payload;
          })
          .addCase(fetchCompanies.rejected, (state, action) => {
          state.loadingCompanies = false;
          state.error = action.payload;
          })
      /* UPDATE */
      .addCase(updateCompany.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateCompany.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(updateCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* SHOW (ADMIN) */
      .addCase(fetchCompanyById.fulfilled, (state, action) => {
        state.selectedCompany = action.payload;
      })

      /* DELETE (ADMIN) */
      .addCase(deleteCompany.fulfilled, (state) => {
        state.selectedCompany = null;
      });
  },
});

export const { clearCompanyError } = companySlice.actions;
export default companySlice.reducer;
