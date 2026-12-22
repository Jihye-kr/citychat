import { create } from "zustand";
import type { IconName } from "@/app/components/ui/Icon";

interface ToastMessage {
  id: number;
  icon: IconName;
  text: string;
}

interface ToastStore {
  toast: ToastMessage | null;
  show: (icon: IconName, text: string) => void;
  hide: () => void;
}

let nextId = 0;

export const useToastStore = create<ToastStore>((set) => ({
  toast: null,
  show: (icon, text) => set({ toast: { id: ++nextId, icon, text } }),
  hide: () => set({ toast: null }),
}));
