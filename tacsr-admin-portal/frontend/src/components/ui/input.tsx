import React from "react";
import Tooltip from "./tooltip";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelClass?: string;
  tooltip?: string | string[];
  className?: string;
  numericOnly?: boolean;
}

const Input: React.FC<InputProps> = ({
  label,
  labelClass,
  tooltip,
  className,
  numericOnly = false,
  onChange,
  ...props
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (numericOnly) {
      val = val.replace(/[^0-9]/g, "");
    }
    onChange?.({ ...e, target: { ...e.target, value: val } } as any);
  };
  return (
    <div className={`${className || ""}`}>
      <div className={`${labelClass || ""}`}>
        {label && <label>{label}</label>}
        {tooltip && <Tooltip contents={tooltip} />}
      </div>
      <div>
        <input className="mu-input" {...props} onChange={handleChange} />
      </div>
    </div>
  );
};

export default Input;
