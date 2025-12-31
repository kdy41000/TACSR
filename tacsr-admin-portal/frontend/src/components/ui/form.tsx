import React, { ReactNode } from "react";

interface FormProps {
  children: ReactNode;
  onSubmit?: () => void;
}

const Form: React.FC<FormProps> = ({ children, onSubmit, ...props }) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (onSubmit) onSubmit(); // state는 외부에서 관리되므로 여기서는 호출만
  };

  return (
    <form className="mu-formbox-wrap" onSubmit={handleSubmit} {...props}>
      {children}
    </form>
  );
};

export default Form;
