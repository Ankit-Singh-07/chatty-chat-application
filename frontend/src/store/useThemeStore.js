import { create } from "zustand";
import { THEMES } from "../constants";

export const useThemeStore = create((set) => ({
  theme: (() => {
    const saved = localStorage.getItem("chat-theme") || "light";
    return THEMES.includes(saved) ? saved : "light";
  })(),
  messageSounds: JSON.parse(localStorage.getItem("chat-message-sounds") || "true"),
  readReceipts: JSON.parse(localStorage.getItem("chat-read-receipts") || "true"),
  lastSeen: JSON.parse(localStorage.getItem("chat-last-seen") || "true"),
  setTheme: (theme) => {
    const next = THEMES.includes(theme) ? theme : "light";
    localStorage.setItem("chat-theme", next);
    set({ theme: next });
  },
  setMessageSounds: (enabled) => {
    localStorage.setItem("chat-message-sounds", JSON.stringify(!!enabled));
    set({ messageSounds: !!enabled });
  },
  setReadReceipts: (enabled) => {
    localStorage.setItem("chat-read-receipts", JSON.stringify(!!enabled));
    set({ readReceipts: !!enabled });
  },
  setLastSeen: (enabled) => {
    localStorage.setItem("chat-last-seen", JSON.stringify(!!enabled));
    set({ lastSeen: !!enabled });
  },
}));
