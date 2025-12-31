import { useState, useCallback } from "react";
import { useAlertStore } from "../store";

export const useModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { openAlert, openConfirm, openConfirmDelete, openConfirmPassword } =
    useAlertStore();

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const alert = (message: string, title?: string) => {
    return openAlert(message, title);
  };

  const confirm = (message: string, title?: string) => {
    return openConfirm(message, title);
  };

  const confirmDelete = (message: string, title?: string) => {
    return openConfirmDelete(message, title);
  };

  const confirmPassword = (title?: string) => {
    return openConfirmPassword(title);
  };

  return {
    isOpen,
    open,
    close,
    alert,
    confirm,
    confirmDelete,
    confirmPassword,
  };
};
