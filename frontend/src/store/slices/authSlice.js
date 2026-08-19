import { createSlice } from "@reduxjs/toolkit";

const savedToken = localStorage.getItem("token");
const savedRole = localStorage.getItem("role");

const initialState = {
  token: savedToken || null,
  role: savedRole || null,
  user: null,
  isAuthenticated: !!savedToken,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.isAuthenticated = true;

      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("role", action.payload.role);
    },

    logout: (state) => {
      state.token = null;
      state.role = null;
      state.user = null;
      state.isAuthenticated = false;

      localStorage.removeItem("token");
      localStorage.removeItem("role");
    },

    setUser: (state, action) => {
      state.user = action.payload;
    },
  },
});

export const {
  loginSuccess,
  logout,
  setUser,
} = authSlice.actions;

export default authSlice.reducer;