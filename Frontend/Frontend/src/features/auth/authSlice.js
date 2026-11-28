
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    // Store logged-in user credentials
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.loading = false;
    },

    // Clear authentication state
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
    },

    // Update authentication loading state
    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Update user profile without changing authentication
    updateUser: (state, action) => {
      if (state.user) {
        state.user = {
          ...state.user,
          ...action.payload,
        };
      }
    },
  },
});

export const {
  setCredentials,
  logout,
  setLoading,
  updateUser,
} = authSlice.actions;

export default authSlice.reducer;
