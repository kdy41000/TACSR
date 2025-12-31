import React, { ReactNode } from "react";

interface SearchWrapperProps {
  children: ReactNode;
  className?: string;
}

const SearchWrapper: React.FC<SearchWrapperProps> = ({ children }) => {
  return <div className="board-search">{children}</div>;
};

export default SearchWrapper;
