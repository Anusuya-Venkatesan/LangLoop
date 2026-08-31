import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  sessions: [],
  currentSession: null,
  result: null,
  loading: false,
  error: null,
};

const studySlice = createSlice({
  name: "study",
  initialState,

  reducers: {
    setSessions: (state, action) => {
      state.sessions = action.payload;
    },

    setCurrentSession: (state, action) => {
      state.currentSession = action.payload;
    },

    setResult: (state, action) => {
      state.result = action.payload;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },

    clearStudy: (state) => {
      state.currentSession = null;
      state.result = null;
      state.error = null;
    },
  },
});

export const {
  setSessions,
  setCurrentSession,
  setResult,
  setLoading,
  setError,
  clearStudy,
} = studySlice.actions;

export default studySlice.reducer;