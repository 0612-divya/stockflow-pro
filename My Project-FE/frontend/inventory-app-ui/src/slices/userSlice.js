import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../config/axios";

/* =========================
   FETCH USER LIST 
========================= */
export const fetchUserList = createAsyncThunk(
  "users/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/user/list");
      return res.data; 
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

/* =========================
   FETCH PROFILE
========================= */
export const fetchUserProfile = createAsyncThunk(
  "userProfile/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/users/profile");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

/* =========================
   UPDATE PROFILE
========================= */
export const updateUserProfile = createAsyncThunk(
  "userProfile/updateProfile",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await axios.put(`/users/update/${userData._id}`, userData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

/* =========================
   SLICE
========================= */
const userSlice = createSlice({
  name: "users",
  initialState: {
    // User list
    userList: [],
    loadingList: false,
    errorList: null,

    // Logged-in user profile
    profile: null,
    loadingProfile: false,
    errorProfile: null,
    successProfile: false,
  },
  reducers: {
    clearUserList: (state) => {
      state.userList = [];
      state.loadingList = false;
      state.errorList = null;
    },
    clearProfileError: (state) => {
      state.errorProfile = null;
    },
    resetProfileSuccess: (state) => {
      state.successProfile = false;
    },
  },
  extraReducers: (builder) => {
    /* =========================
       FETCH USER LIST
    ========================= */
    builder
      .addCase(fetchUserList.pending, (state) => {
        state.loadingList = true;
        state.errorList = null;
      })
      .addCase(fetchUserList.fulfilled, (state, action) => {
        state.loadingList = false;
        state.userList = action.payload;
        state.errorList = null;
      })
      .addCase(fetchUserList.rejected, (state, action) => {
        state.loadingList = false;
        state.errorList = action.payload;
      });

    /* =========================
       FETCH PROFILE
    ========================= */
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loadingProfile = true;
        state.errorProfile = null;
        state.successProfile = false;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loadingProfile = false;
        state.profile = action.payload;
        state.errorProfile = null;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loadingProfile = false;
        state.errorProfile = action.payload;
      });

    /* =========================
       UPDATE PROFILE
    ========================= */
    builder
      .addCase(updateUserProfile.pending, (state) => {
        state.loadingProfile = true;
        state.errorProfile = null;
        state.successProfile = false;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loadingProfile = false;
        state.profile = action.payload.userCtrl || action.payload;
        state.successProfile = true;
        state.errorProfile = null;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loadingProfile = false;
        state.errorProfile = action.payload;
        state.successProfile = false;
      });
  },
});

export const { clearUserList, clearProfileError, resetProfileSuccess } = userSlice.actions;
export default userSlice.reducer;
