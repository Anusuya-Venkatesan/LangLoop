import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: localStorage.getItem("langloop_token") || null,
  role: localStorage.getItem("langloop_role") || null,
  user: null,
  isAuthenticated: !!localStorage.getItem("langloop_token"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    loginSuccess: (state, action) => {
      const payload = action.payload || {};

      state.token = payload.token || null;
      state.role = payload.role || null;
      state.user = payload.user || null;
      state.isAuthenticated = true;

      if (payload.token) {
        localStorage.setItem("langloop_token", payload.token);
      }

      if (payload.role) {
        localStorage.setItem("langloop_role", payload.role);
      }
    },

    registerSuccess: (state, action) => {
      const payload = action.payload || {};

      state.token = payload.token || null;
      state.role = payload.role || null;
      state.user = payload.user || null;
      state.isAuthenticated = true;

      if (payload.token) {
        localStorage.setItem("langloop_token", payload.token);
      }

      if (payload.role) {
        localStorage.setItem("langloop_role", payload.role);
      }
    },

    logout: (state) => {
      state.token = null;
      state.role = null;
      state.user = null;
      state.isAuthenticated = false;

      localStorage.removeItem("langloop_token");
      localStorage.removeItem("langloop_role");

      // Remove old keys too, if they exist
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    },

    setUser: (state, action) => {
      state.user = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder.addCase("auth/login/fulfilled", (state, action) => {
      const payload = action.payload || {};

      // Supports either:
      // { username, role }
      // OR
      // { user: { username, role }, token }
      const user = payload.user || payload;

      state.user = user;
      state.role = user.role || payload.role || null;
      state.token = payload.token || user.token || null;
      state.isAuthenticated = true;

      if (state.token) {
        localStorage.setItem("langloop_token", state.token);
      }

      if (state.role) {
        localStorage.setItem("langloop_role", state.role);
      }
    });
  },
});

export const {
  loginSuccess,
  registerSuccess,
  logout,
  setUser,
} = authSlice.actions;

export default authSlice.reducer;