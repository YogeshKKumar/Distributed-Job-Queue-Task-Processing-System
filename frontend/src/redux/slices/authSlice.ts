import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api";

type User = { id: string; email: string; full_name: string; role: "Admin" | "Worker" | "User" };
type AuthState = { user?: User; loading: boolean };

export const login = createAsyncThunk("auth/login", async (payload: { email: string; password: string }) => {
  const { data } = await api.post("/auth/login", payload);
  localStorage.setItem("accessToken", data.access_token);
  localStorage.setItem("refreshToken", data.refresh_token);
  const profile = await api.get<User>("/auth/profile");
  return profile.data;
});

export const loadProfile = createAsyncThunk("auth/profile", async () => (await api.get<User>("/auth/profile")).data);

const authSlice = createSlice({
  name: "auth",
  initialState: { loading: false } as AuthState,
  reducers: {
    logout(state) {
      state.user = undefined;
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    },
  },
  extraReducers: (builder) => {
    builder.addCase(login.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(login.fulfilled, (state, action) => {
      state.user = action.payload;
      state.loading = false;
    });
    builder.addCase(login.rejected, (state) => {
      state.loading = false;
    });
    builder.addCase(loadProfile.fulfilled, (state, action) => {
      state.user = action.payload;
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
