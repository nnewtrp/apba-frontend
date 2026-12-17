import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/foundations/button";
import { IconButton } from "@/components/foundations/icon-button";

type PlayersPaginationProps = {
  page: number;
  pageCount: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
};

function pageNumbers(page: number, count: number) {
  if (count <= 5) return Array.from({ length: count }, (_, index) => index + 1);
  if (page <= 2) return [1, 2, 3, null, count];
  if (page >= count - 1) return [1, null, count - 2, count - 1, count];
  return [1, null, page, null, count];
}

export function PlayersPagination({ page, pageCount, pageSize, onPage, onPageSize }: PlayersPaginationProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 tablet-portrait:justify-between">
      <label className="flex items-center gap-2 text-body-sm font-medium">
        Rows per page
        <select
          className="min-h-11 cursor-pointer rounded-default border border-input bg-surface px-3 text-primary focus-visible:outline-2 focus-visible:outline-offset-2"
          value={pageSize}
          onChange={(event) => onPageSize(Number(event.target.value))}
        >
          {[25, 50, 100].map((size) => <option key={size}>{size}</option>)}
        </select>
      </label>
      <nav aria-label="Player pages" className="flex items-center gap-0.5 tablet-portrait:gap-1">
        <IconButton size="sm" variant="ghost" aria-label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft />
        </IconButton>
        {pageNumbers(page, pageCount).map((number, index) => number === null ? (
          <span key={index === 1 ? "left" : "right"} aria-hidden="true" className="w-4 text-center text-muted-foreground">…</span>
        ) : (
          <Button
            key={number}
            size="sm"
            className="min-w-9 px-1 tablet-portrait:min-w-10"
            variant={number === page ? "primary" : "ghost"}
            aria-current={number === page ? "page" : undefined}
            aria-label={`Page ${number}`}
            onClick={() => onPage(number)}
          >
            {number}
          </Button>
        ))}
        <IconButton size="sm" variant="ghost" aria-label="Next page" disabled={page === pageCount} onClick={() => onPage(page + 1)}>
          <ChevronRight />
        </IconButton>
      </nav>
    </div>
  );
}
