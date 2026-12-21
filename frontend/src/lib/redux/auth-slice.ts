import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type UserRole = "USER" | "ADMIN" | "TECHNICIAN";
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  locationId?: string | null;
  phone?: string | null;
}

function sessionFields(user: SessionUser): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    locationId: user.locationId,
    phone: user.phone,
  };
}

interface AuthState {
  user: SessionUser | null;
  loading: boolean;
}

const initialState: AuthState = { user: null, loading: true };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<SessionUser | null>) {
      state.user = action.payload ? sessionFields(action.payload) : null;
      state.loading = false;
    },
    updateSessionProfile(state, action: PayloadAction<SessionUser>) {
      if (state.user?.id === action.payload.id) {
        state.user = sessionFields({ ...state.user, ...action.payload });
      }
    },
  },
});

export const { setSession, updateSessionProfile } = authSlice.actions;
export default authSlice.reducer;
