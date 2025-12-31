import { IHeaderParams } from "ag-grid-community";
import { useEffect, useState } from "react";

interface ServerSortHeaderProps extends IHeaderParams {
  onSortChange?: (colId: string, sort: "asc" | "desc" | null) => void;
  sortModel?: { colId: string; sort: "asc" | "desc" | null }[];
}

const ServerSort: React.FC<ServerSortHeaderProps> = ({
  onSortChange,
  column,
  displayName,
}) => {
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  useEffect(() => {
    const sort = column.getSort();
    setSortDirection(sort as "asc" | "desc" | null);
  }, [column]);

  const toggleSort = () => {
    let nextSort: "asc" | "desc" | null = null;
    if (sortDirection === null) nextSort = "asc";
    else if (sortDirection === "asc") nextSort = "desc";
    else nextSort = null;

    onSortChange?.(column.getColId(), nextSort);
  };

  return (
    <div
      style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
      onClick={toggleSort}
    >
      <span>{displayName}</span>
      <span style={{ marginLeft: 4 }}>
        {sortDirection === "asc" ? (
          <i className="mu-icon-svg sort-up" />
        ) : sortDirection === "desc" ? (
          <i className="mu-icon-svg sort-down" />
        ) : (
          <i className="mu-icon-svg sort-both" />
        )}
      </span>
    </div>
  );
};

export default ServerSort;
