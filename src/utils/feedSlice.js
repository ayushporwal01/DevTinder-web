import { createSlice } from "@reduxjs/toolkit";

const feedSlice = createSlice({
  name: "feed",
  initialState: [],
  reducers: {
    addFeed: (_state, action) => action.payload,
    appendFeed: (state, action) => {
      const existingIds = new Set(state.map((user) => user._id));
      const newUsers = action.payload.filter(
        (user) => !existingIds.has(user._id),
      );
      return [...state, ...newUsers];
    },
    removeUserFromFeed: (state, action) =>
      state.filter((user) => user._id !== action.payload),
    prependUserToFeed: (state, action) => {
      if (state.some((user) => user._id === action.payload._id)) {
        return state;
      }
      return [action.payload, ...state];
    },
  },
});

export const {
  addFeed,
  appendFeed,
  removeUserFromFeed,
  prependUserToFeed,
} = feedSlice.actions;
export default feedSlice.reducer;
