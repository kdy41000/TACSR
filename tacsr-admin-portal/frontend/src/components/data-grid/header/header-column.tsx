import React, { useState } from "react";
import type { IHeaderParams } from "ag-grid-community";
import { Button, Tooltip } from "../../ui";
import { DataGridColDef } from "../../../types";

interface HeaderColumnProps extends IHeaderParams {
  sortable?: boolean;
  filter?: boolean;
  onSortChange?: (colId: string, sort: "asc" | "desc" | null) => void;
}

const HeaderColumn: React.FC<HeaderColumnProps> = (params) => {
  const { displayName, column, api, enableSorting, enableMenu } = params;
  const [sort, setSort] = useState<"asc" | "desc" | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const colDef = column.getColDef() as DataGridColDef;
  const tooltip = colDef.tooltip;

  const toggleSort = () => {
    if (!enableSorting) return;
    const nextSort: "asc" | "desc" | null =
      sort === "asc" ? "desc" : sort === "desc" ? null : "asc";
    setSort(nextSort);
    params.onSortChange?.(column.getColId(), nextSort);
  };

  const toggleFilterMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!enableMenu) return;

    if (isFilterOpen) {
      if ((api as any)?.hidePopupMenu) {
        (api as any).hidePopupMenu();
      } else if ((api as any)?.context?.menuFactory) {
        (api as any).context.menuFactory.hideActiveMenu();
      }
      setIsFilterOpen(false);
    } else {
      api.showColumnMenuAfterButtonClick(column, e.currentTarget);
      setIsFilterOpen(true);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div
        style={{ cursor: enableSorting ? "pointer" : "default" }}
        onClick={toggleSort}
      >
        {displayName}
        {tooltip && <Tooltip contents={tooltip} />}{" "}
        {enableSorting &&
          (sort === "asc" ? (
            <i className="mu-icon-svg sort-up" />
          ) : sort === "desc" ? (
            <i className="mu-icon-svg sort-down" />
          ) : (
            <i className="mu-icon-svg sort-both" />
          ))}
      </div>
      {params.filter && (
        <Button
          className="mu-btn-icon mu-btn-borderless"
          icon="sort-filter"
          onClick={toggleFilterMenu}
        />
      )}
    </div>
  );
};

export default HeaderColumn;
