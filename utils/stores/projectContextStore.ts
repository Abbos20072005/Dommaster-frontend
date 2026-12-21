import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface ProjectContextStore {
  clear: () => void;
  /** the project the customer went to the catalog from: its purchases go into it (BLD-748) */
  project: { id: number; name: string } | null;
  set: (project: { id: number; name: string }) => void;
}

/** Kept for the session (the tab): it follows the customer through the pages, ✕ removes it. */
export const useProjectContextStore = create<ProjectContextStore>()(
  persist(
    (set) => ({
      project: null,
      set: (project) => set({ project }),
      clear: () => set({ project: null })
    }),
    { name: 'project-context', storage: createJSONStorage(() => sessionStorage) }
  )
);
