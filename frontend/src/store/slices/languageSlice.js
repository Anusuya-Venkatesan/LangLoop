import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  languages: [],
  loading: false,
  error: null,
};

const languageSlice = createSlice({
  name: "language",
  initialState,

  reducers: {
    setLanguages: (state, action) => {
      state.languages = action.payload;
    },

    addLanguage: (state, action) => {
      state.languages.push(action.payload);
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setLanguages,
  addLanguage,
  setLoading,
  setError,
  clearError,
} = languageSlice.actions;

export default languageSlice.reducer;