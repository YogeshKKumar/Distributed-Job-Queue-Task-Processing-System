import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api";

export type Job = {
  id: string;
  name: string;
  type: string;
  status: string;
  priority: string;
  queue: string;
  retry_count: number;
  created_at: string;
};

export const fetchJobs = createAsyncThunk("jobs/list", async () => (await api.get<Job[]>("/jobs")).data);
export const createJob = createAsyncThunk("jobs/create", async (payload: Record<string, unknown>) => (await api.post<Job>("/jobs", payload)).data);
export const actionJob = createAsyncThunk("jobs/action", async ({ id, action }: { id: string; action: string }) => (await api.post<Job>(`/jobs/${id}/${action}`)).data);

const jobsSlice = createSlice({
  name: "jobs",
  initialState: { items: [] as Job[], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchJobs.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchJobs.fulfilled, (state, action) => {
      state.items = action.payload;
      state.loading = false;
    });
    builder.addCase(createJob.fulfilled, (state, action) => {
      state.items.unshift(action.payload);
    });
    builder.addCase(actionJob.fulfilled, (state, action) => {
      const index = state.items.findIndex((job) => job.id === action.payload.id);
      if (index >= 0) state.items[index] = action.payload;
    });
  },
});

export default jobsSlice.reducer;
