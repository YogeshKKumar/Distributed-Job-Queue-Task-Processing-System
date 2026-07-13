import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api";

export type Stats = {
  total_jobs: number;
  pending_jobs: number;
  running_jobs: number;
  completed_jobs: number;
  failed_jobs: number;
  cancelled_jobs: number;
  retry_count: number;
  average_processing_time: number;
  longest_running_job: number;
  fastest_job: number;
  worker_count: number;
  queue_length: number;
  redis_status: string;
  database_status: string;
};

export const fetchStats = createAsyncThunk("dashboard/stats", async () => (await api.get<Stats>("/dashboard/stats")).data);
export const fetchAnalytics = createAsyncThunk("dashboard/analytics", async () => (await api.get<Array<Record<string, number | string>>>("/analytics")).data);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: { stats: undefined as Stats | undefined, analytics: [] as Array<Record<string, number | string>> },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchStats.fulfilled, (state, action) => {
      state.stats = action.payload;
    });
    builder.addCase(fetchAnalytics.fulfilled, (state, action) => {
      state.analytics = action.payload;
    });
  },
});

export default dashboardSlice.reducer;
