import { create } from "zustand";

interface ToastAction {
  label: string;
  run: () => void;
}

interface ToastMessage {
  id: number;
  text: string;
  action?: ToastAction;
}

interface ToastStore {
  toast: ToastMessage | null;
  show: (text: string, action?: ToastAction) => void;
  hide: () => void;
}

let nextId = 0;

export const useToastStore = create<ToastStore>((set) => ({
  toast: null,
  show: (text, action) =>
    set({ toast: { id: ++nextId, text, action } }),
  hide: () => set({ toast: null }),
}));
