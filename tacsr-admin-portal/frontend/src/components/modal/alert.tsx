import Modal from "./modal";
import { Button, Input } from "../ui";
import { useAlertStore } from "../../store";
import { useEffect, useState } from "react";

const Alert = () => {
  const {
    isOpen,
    type,
    title,
    message,
    close,
    resolveAlert,
    resolveConfirm,
    resolveConfirmDelete,
    resolveConfirmPassword,
  } = useAlertStore();
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (type === "confirmDelete" || type === "confirmPassword") {
        setInputValue("");
        setError("");
      }
    }
  }, [isOpen, type]);

  if (!isOpen) return null;

  const handleConfirmDelete = () => {
    if (inputValue === message) {
      resolveConfirmDelete?.(true);
      close();
    } else {
      setError("문자열이 일치하지 않습니다.");
    }
  };

  const handleConfirmPassword = () => {
    if (inputValue) {
      resolveConfirmPassword?.(inputValue);
      close();
    } else {
      setError("패스워드를 입력해주세요.");
    }
  };

  return (
    <Modal
      zIndex={1000}
      width={400}
      isOpen={isOpen}
      onClose={() => {
        if (type === "confirm") resolveConfirm?.(false);
        if (type === "confirmPassword") resolveConfirmPassword?.(null);
        close();
      }}
      title={title}
      footer={
        type === "alert" ? (
          <Button
            label="확인"
            variant={"primary"}
            onClick={() => {
              resolveAlert?.();
              close();
            }}
          />
        ) : type === "confirm" ? (
          <>
            <Button
              label="취소"
              onClick={() => {
                resolveConfirm?.(false);
                close();
              }}
            />
            <Button
              label="확인"
              variant={"primary"}
              onClick={() => {
                resolveConfirm?.(true);
                close();
              }}
            />
          </>
        ) : type === "confirmDelete" ? (
          <>
            <Button
              label="취소"
              onClick={() => {
                resolveConfirmDelete?.(false);
                close();
              }}
            />
            <Button label="확인" variant={"primary"} onClick={handleConfirmDelete} />
          </>
        ) : type === "confirmPassword" ? (
          <>
            <Button
              label="취소"
              onClick={() => {
                resolveConfirmPassword?.(null);
                close();
              }}
            />
            <Button label="확인" variant={"primary"} onClick={handleConfirmPassword} />
          </>
        ) : null
      }
    >
      {type === "alert" || type === "confirm" ? (
        <div className="mu-alert-body">
          <p>{message}</p>
        </div>
      ) : type === "confirmDelete" ? (
        <div className="mu-alert-body">
          <p>삭제하시려면 아래 표시된 문자열을 입력해주세요.</p>
          <p className="color-info">
            <b>{message}</b>
          </p>
          <Input
            type="text"
            value={inputValue}
            placeholder="표시된 문자열을 입력해주세요."
            onChange={(e) => {
              setInputValue(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleConfirmDelete();
              }
            }}
          />
          {error && (
            <p className="color-negative">
              {error}
            </p>
          )}
        </div>
      ) : type === "confirmPassword" ? (
        <div className="mu-alert-body">
          <p>패스워드를 입력해주세요.</p>
          <Input
            type="password"
            value={inputValue}
            placeholder="패스워드를 입력해주세요."
            onChange={(e) => {
              setInputValue(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleConfirmPassword();
              }
            }}
          />
          {error && (
            <p className="color-positive">
              {error}
            </p>
          )}
        </div>
      ) : null}
    </Modal>
  );
};

export default Alert;
