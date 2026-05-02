import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "../slices/adminSlice";
import companyReducer from "../slices/companySlice";
import siteReducer from "../slices/siteSlice";
import userReducer from "../slices/userSlice";
import materialReducer from "../slices/materialSlice";
import materialLogReducer from "../slices/materialLogSlice";

const createStore = configureStore({
  reducer: {
    admin: adminReducer,
    company: companyReducer,
    site:siteReducer,
    users:userReducer,
    material:materialReducer,
    materialLogs:materialLogReducer,
  },
});

export default createStore;
