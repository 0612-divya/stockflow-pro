import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../config/axios";

/* =========================
   CREATE SITE
========================= */
export const createSite = createAsyncThunk(
  "site/create",
  async (values, { rejectWithValue }) => {
    try {
      const res = await axios.post("/site/create", values);
      return res.data.site; 
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Create failed");
    }
  }
);

/* =========================
   GET COMPANY SITES
========================= */
export const getCompanySites = createAsyncThunk(
  "site/list",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/site/list");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Fetch failed");
    }
  }
);

/* =========================
   UPDATE SITE
========================= */
export const updateSite = createAsyncThunk(
  "site/update",
  async ({ id, values }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`/site/update/${id}`, values);
      return res.data.updatedSite;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Update failed");
    }
  }
);

/* =========================
   DELETE SITE
========================= */
export const deleteSite = createAsyncThunk(
  "site/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/site/remove/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Delete failed");
    }
  }
);

//* =========================
//   ASSIGN USER TO SITE
//========================= */
export const assignUserToSite = createAsyncThunk(
  "site/assignUser",
  async ({ siteId, userId }, { rejectWithValue }) => {
    try {
      const res = await axios.put("/assign/user", {
        siteId,
        userId,
      });

      return res.data.site; 
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Assignment failed"
      );
    }
  }
);

const siteSlice = createSlice({
  name: "site",
  initialState: {
    list: [],
    selectedSite: null, 
    loading: false,
    error: null,
  },
  reducers: {
    clearSiteError: (state) => {
      state.error = null;
    },
    setSelectedSite: (state, action) => {
      state.selectedSite = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // CREATE
      .addCase(createSite.pending, (state) => {
        state.loading = true;
      })
      .addCase(createSite.fulfilled, (state, action) => {
        state.loading = false;
        state.list.push(action.payload);
      })
      .addCase(createSite.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // LIST
      .addCase(getCompanySites.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCompanySites.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        
      })
      .addCase(getCompanySites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE
      .addCase(updateSite.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          (site) => site._id === action.payload._id
        );
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      })

      // DELETE
      .addCase(deleteSite.fulfilled, (state, action) => {
        state.list = state.list.filter(
          (site) => site._id !== action.payload
        );
      })

      // ASSIGN USER
      .addCase(assignUserToSite.fulfilled, (state, action) => {
  const index = state.list.findIndex(
    (site) => site._id === action.payload._id
  );

  if (index !== -1) {
    state.list[index] = action.payload;
  }
})

.addCase(assignUserToSite.rejected, (state, action) => {
  state.error = action.payload;
})
  },
});

export const { clearSiteError, setSelectedSite } = siteSlice.actions;

export default siteSlice.reducer;

