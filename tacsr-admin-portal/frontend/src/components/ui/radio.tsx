import React from "react";
import styles from "./styles/radio.module.css";
import Tooltip from "./tooltip";

export interface RadioProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string; // 라디오 옆 텍스트
  tooltip?: string | string[];
  name: string; // 라디오 그룹 구분
  variant?: "default" | "button"; // 기본 라디오 or 버튼형
}

const Radio: React.FC<RadioProps> = ({
  label,
  tooltip,
  name,
  variant = "default",
  ...props
}) => {
  return (
    <label
      className={
        variant === "button" ? styles.radioButtonLabel : styles.radioLabel
      }
    >
      <input
        type="radio"
        className={variant === "button" ? styles.radioButton : styles.radio}
        name={name}
        {...props}
      />
      <span className={styles.labelText}>{label}</span>
      {tooltip && <Tooltip contents={tooltip} />}
    </label>
  );
};

export default Radio;
