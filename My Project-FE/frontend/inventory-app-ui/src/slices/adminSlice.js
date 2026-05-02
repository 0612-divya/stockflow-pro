import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../config/axios";

/* ================= USERS ================= */

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/users/list");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

export const fetchPendingCompanies = createAsyncThunk(
  "companies/fetchPending",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/company/pendingList");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || err.message
      );
    }
  }
);

export const approveCompany = createAsyncThunk(
  "companies/approveCompany",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.put(`/company/approval/${id}`);
      return res.data; // { message, company }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);
export const fetchCompanyById = createAsyncThunk(
  "admin/fetchCompanyById",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/company/${id}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);


// 🔹 Delete User
export const deleteUser = createAsyncThunk(
  "admin/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/users/remove/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || err.message
      );
    }
  }
);

/* ================= SLICE ================= */

const userSlice = createSlice({
  name: "users",
  initialState: {
    list: [],
    profile: null,

    companyList: [],
    pendingCompanies: [],

    loadingUsers: false,
    loadingCompanies: false,
    loadingPending: false,
    loadingApprove: false,

    error: null
  },
  reducers: {},
  extraReducers: (builder) => {

    /* USERS LIST */
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loadingUsers = true;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loadingUsers = false;
        state.list = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loadingUsers = false;
        state.error = action.payload;
      });

    /* PENDING COMPANIES */
    builder
      .addCase(fetchPendingCompanies.pending, (state) => {
  state.loadingPending = true;
  state.error = null;
})
.addCase(fetchPendingCompanies.fulfilled, (state, action) => {
  state.loadingPending = false;
  state.pendingCompanies = action.payload;
})
.addCase(fetchPendingCompanies.rejected, (state, action) => {
  state.loadingPending = false;
  state.error = action.payload;
});


    /* APPROVE COMPANY */
    builder
      .addCase(approveCompany.pending, (state) => {
        state.loadingApprove = true;
      })
      .addCase(approveCompany.fulfilled, (state, action) => {
        state.loadingApprove = false;

        const approved = action.payload.company;

        // remove from pending
        state.pendingCompanies = state.pendingCompanies.filter(
          (c) => c._id !== approved._id
        );

        // update or insert into companyList
        const idx = state.companyList.findIndex(
          (c) => c._id === approved._id
        );

        if (idx >= 0) {
          state.companyList[idx] = approved;
        } else {
          state.companyList.push(approved);
        }
      })
      .addCase(approveCompany.rejected, (state, action) => {
        state.loadingApprove = false;
        state.error = action.payload;
      });

       /* FETCH COMPANY BY ID */
    builder
      .addCase(fetchCompanyById.fulfilled, (state, action) => {
        state.selectedCompany = action.payload;
      })


       // 🔹 Delete User
    .addCase(deleteUser.fulfilled, (state, action) => {
  if (state.list) {
    state.list = state.list.filter(
      (user) => user._id !== action.payload
    );
  }
});
  }
});

export default userSlice.reducer;



