import { create } from "zustand";

interface AlertState {
  isOpen: boolean;
  type: "alert" | "confirm" | "confirmDelete" | "confirmPassword" | null;
  title?: string;
  message?: string;
  errorMessage: undefined;

  resolveAlert?: () => void;
  resolveConfirm?: (value: boolean) => void;
  resolveConfirmDelete?: (value: boolean) => void;
  resolveConfirmPassword?: (value: string | null) => void;

  openAlert: (message: string, title?: string) => Promise<void>;
  openConfirm: (message: string, title?: string) => Promise<boolean>;
  openConfirmDelete: (message: string, title?: string) => Promise<boolean>;
  openConfirmPassword: (title?: string) => Promise<string | null>;
  close: () => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  isOpen: false,
  type: null,
  title: undefined,
  message: undefined,
  errorMessage: undefined,
  resolveAlert: undefined,
  resolveConfirm: undefined,
  resolveConfirmDelete: undefined,
  resolveConfirmPassword: undefined,

  openAlert: (message, title = "알림") => {
    return new Promise<void>((resolve) => {
      set({
        isOpen: true,
        type: "alert",
        message,
        title,
        resolveAlert: resolve,
      });
    });
  },

  openConfirm: (message, title = "확인") => {
    return new Promise<boolean>((resolve) => {
      set({
        isOpen: true,
        type: "confirm",
        message,
        title,
        resolveConfirm: resolve,
      });
    });
  },

  openConfirmDelete: (message, title = "확인") => {
    return new Promise<boolean>((resolve) => {
      set({
        isOpen: true,
        type: "confirmDelete",
        message,
        title,
        resolveConfirmDelete: resolve,
      });
    });
  },

  openConfirmPassword: (title = "(Tango) 패스워드 확인") => {
    return new Promise<string | null>((resolve) => {
      set({
        isOpen: true,
        type: "confirmPassword",
        title,
        resolveConfirmPassword: resolve,
      });
    });
  },

  close: () =>
    set({
      isOpen: false,
      type: null,
      message: undefined,
      title: undefined,
      resolveAlert: undefined,
      resolveConfirm: undefined,
    }),
}));
