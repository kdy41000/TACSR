import React, { useEffect, useRef } from "react";
import styles from "./styles/checkbox.module.css";
import Tooltip from "./tooltip";

export interface CheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  tooltip?: string | string[];
  indeterminate?: boolean;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  tooltip,
  indeterminate,
  ...props
}) => {
  const ref = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = !!indeterminate;
    }
  }, [indeterminate]);

  return (
    <label className={styles.checkboxLabel}>
      <input ref={ref} type="checkbox" className={styles.checkbox} {...props} />
      <span className={styles.labelText}>{label}</span>
      {tooltip && <Tooltip contents={tooltip} />}
    </label>
  );
};

export default Checkbox;
