import React, { useMemo } from "react";
import { Button } from "../../ui";

interface PaginationProps {
  currentPage: number;
  lastPageIndex: number;
  goToPage: (pageIndex: number) => void;
}

const PAGE_BLOCK_SIZE = 10;

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  lastPageIndex,
  goToPage,
}) => {
  const visiblePages = useMemo(() => {
    const blockIndex = Math.floor(currentPage / PAGE_BLOCK_SIZE);

    const start = blockIndex * PAGE_BLOCK_SIZE;
    const end = Math.min(start + PAGE_BLOCK_SIZE - 1, lastPageIndex);

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [currentPage, lastPageIndex]);

  const canPrev = currentPage > 0;
  const canNext = currentPage < lastPageIndex;

  return (
    <div className="mu-pagination">
      <Button
        label=""
        className="mu-btn-paging"
        icon="first"
        onClick={() => goToPage(0)}
        disabled={!canPrev}
      />
      <Button
        label=""
        className="mu-btn-paging"
        icon="prev"
        onClick={() => goToPage(currentPage - 1)}
        disabled={!canPrev}
      />
      <div className="paging-list">
        {visiblePages.map((page) => (
          <Button
            key={page}
            label={`${page + 1}`}
            onClick={() => goToPage(page)}
            className={`mu-btn-paging ${page === currentPage ? "active" : ""}`}
          />
        ))}
      </div>
      <Button
        label=""
        className="mu-btn-paging"
        icon="next"
        onClick={() => goToPage(currentPage + 1)}
        disabled={!canNext}
      />
      <Button
        label=""
        className="mu-btn-paging"
        icon="last"
        onClick={() => goToPage(lastPageIndex)}
        disabled={!canNext}
      />
    </div>
  );
};

export default Pagination;
