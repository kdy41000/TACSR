import React from "react";
import { Selectbox, Button } from "../../ui";
import dayjs from "dayjs";
import { PaginationState } from "../../../types";

interface BoardToolbarProps {
  totalCount: number;
  insertCount?: number | null;
  duplicateCount?: number | null;
  timestamp?: Date | null;
  pagination?: PaginationState | null;
  onPageSizeChange?: (size: number) => void;
  showDeleteButton?: boolean;
  onDeleteClick?: () => void;
}

const BoardToolbar: React.FC<BoardToolbarProps> = ({
  totalCount,
  insertCount = null,
  duplicateCount = null,
  timestamp,
  pagination,
  onPageSizeChange,
  showDeleteButton,
  onDeleteClick,
}) => {
  return (
    <div className="board-toolbar">
      <div className="mu-total-num">총 {totalCount}건</div>
      {insertCount !== null && <div>등록 건수 {insertCount}건</div>}
      {duplicateCount !== null && <div>중복 건수 {duplicateCount}건</div>}
      {pagination && (
        <Selectbox
          options={[
            { label: "50건", value: "50" },
            { label: "100건", value: "100" },
            { label: "200건", value: "200" },
          ]}
          value={pagination?.pageSize?.toString() || "50"}
          onOptionSelect={(opt: any) => onPageSizeChange?.(Number(opt.value))}
        />
      )}
      {timestamp && (
        <div className="board-toolbar-options">
          <span>조회시간: </span>
          <span>{dayjs(timestamp).format("YYYY-MM-DD HH:mm:ss")}</span>
        </div>
      )}
      {showDeleteButton && (
        <div className="board-toolbar-buttons">
          <Button
            label={"선택삭제"}
            icon={"delete"}
            iconPosition={"left"}
            className="mu-btn-negative"
            onClick={onDeleteClick}
          />
        </div>
      )}
    </div>
  );
};

export default React.memo(BoardToolbar);
