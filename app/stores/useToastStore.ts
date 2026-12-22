import { create } from "zustand";
import type { IconName } from "@/app/components/ui/Icon";

interface ToastAction {
  label: string;
  run: () => void;
}

interface ToastMessage {
  id: number;
  icon: IconName;
  text: string;
  action?: ToastAction;
}

interface ToastStore {
  toast: ToastMessage | null;
  show: (icon: IconName, text: string, action?: ToastAction) => void;
  hide: () => void;
}

let nextId = 0;

export const useToastStore = create<ToastStore>((set) => ({
  toast: null,
  show: (icon, text, action) =>
    set({ toast: { id: ++nextId, icon, text, action } }),
  hide: () => set({ toast: null }),
}));
