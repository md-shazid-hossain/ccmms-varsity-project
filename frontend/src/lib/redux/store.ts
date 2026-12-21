import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth-slice";
import { ccmmsApi } from "./api";

// Create a fresh store per Provider instance (no shared server-side singleton).
export const makeStore = () => configureStore({
  reducer: { auth: authReducer, [ccmmsApi.reducerPath]: ccmmsApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(ccmmsApi.middleware),
  // API action metadata may contain passwords or temporary credentials.
  devTools: false,
});

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
