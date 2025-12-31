interface CardWrapperProps {
  children: React.ReactNode;
  size?: "small" | "large";
}

const CardWrapper: React.FC<CardWrapperProps> = ({ children, size = "" }) => {
  return (
    <div className="dashboard-container">
      <div className={`dashboard-wrap ${size ? `dashboard-${size}` : ""}`}>
        {children}
      </div>
    </div>
  );
};

export default CardWrapper;
