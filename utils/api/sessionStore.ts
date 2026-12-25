import { create } from 'zustand';

interface SessionState {
  /** an authorized request got 401 and the token could not be refreshed */
  expired: boolean;
  setExpired: (expired: boolean) => void;
  /** the texts about the accounts that were not restored are on (BLD-772), set by the layout */
  relogin: boolean;
  /** the old session was refused while `relogin` is on */
  lost: boolean;
}

export const useSessionStore = create<SessionState>((set) => ({
  expired: false,
  setExpired: (expired) => set({ expired }),
  relogin: false,
  lost: false
}));
