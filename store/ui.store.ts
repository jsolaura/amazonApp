import { create } from 'zustand';

interface UIState {
  showOverlay: boolean;
  toggleOverlay: () => void;
  openOverlay: () => void;
  closeOverlay: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  showOverlay: false,
  toggleOverlay: () =>
    set((state) => ({ showOverlay: !state.showOverlay })),
  openOverlay: () =>
    set({ showOverlay: true }),
  closeOverlay: () =>
    set({ showOverlay: false }),
}));
