import React, { ChangeEvent } from "react";

interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label?: string;
  labelClass?: string;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

const Textarea: React.FC<TextareaProps> = ({
  label,
  labelClass,
  className,
  value,
  onChange,
  placeholder = "",
  ...props
}) => {
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e.target.value);
  };

  return (
    <div className={`${className || ""}`}>
      {label && <label className={`${labelClass || ""}`}>{label}</label>}
      <textarea
        className="mu-area"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
};

export default Textarea;
