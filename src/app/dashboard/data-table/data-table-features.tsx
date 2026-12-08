"use client";

import { type ReactTable } from "@tanstack/react-table";
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductTableType } from "./columns";
import { features } from "./table-features";

type ProductTable = ReactTable<
  typeof features,
  ProductTableType
>;

const columnLabels: Record<string, string> = {
  sku: "SKU",
  image: "Image",
  name: "Name",
  price: "Price",
  category: "Category",
  stock: "Stock Quantity",
};

interface DataTableToolbarProps {
  table: ProductTable;
  categories?: string[];
  isWorking: boolean;
  onUpdate: () => void;
  onDelete: () => void;
}

export function DataTableToolbar({
  table,
  categories = [],
  isWorking,
  onUpdate,
  onDelete,
}: DataTableToolbarProps) {
  const nameColumn = table.getColumn("name");
  const categoryColumn = table.getColumn("category");
  const nameFilter = nameColumn?.getFilterValue();
  const categoryFilter = categoryColumn?.getFilterValue();
  const searchValue = typeof nameFilter === "string" ? nameFilter : "";
  const selectedCategory =
    typeof categoryFilter === "string" ? categoryFilter : "all";

  const isFiltered = searchValue.length > 0 || selectedCategory !== "all";
  const selectedCount = table.getSelectedRowModel().rows.length;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <Input
          placeholder="Filter name..."
          value={searchValue}
          onChange={event => nameColumn?.setFilterValue(event.target.value)}
          className="max-w-sm"
        />

        {categories.length > 0 && (
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={event =>
              categoryColumn?.setFilterValue(
                event.target.value === "all" ? undefined : event.target.value,
              )
            }
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
          >
            <option value="all">All categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        )}

        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              nameColumn?.setFilterValue(undefined);
              categoryColumn?.setFilterValue(undefined);
            }}
          >
            Reset
            <X className="ml-1 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">
        {selectedCount > 0 && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={onUpdate}
              disabled={selectedCount !== 1 || isWorking}
            >
              Update
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={onDelete}
              disabled={selectedCount !== 1 || isWorking}
            >
              Delete
            </Button>
          </>
        )}
        <details className="relative">
          <summary className="flex h-8 cursor-pointer list-none items-center rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted">
            Columns
          </summary>
          <div className="bg-popover text-popover-foreground absolute right-0 z-20 mt-2 grid min-w-40 gap-1 rounded-md border p-1 shadow-md">
            {table
              .getAllColumns()
              .filter(column => column.getCanHide())
              .map(column => (
                <label
                  key={column.id}
                  className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm capitalize hover:bg-muted"
                >
                  <input
                    type="checkbox"
                    checked={column.getIsVisible()}
                    onChange={event =>
                      column.toggleVisibility(event.target.checked)
                    }
                    className="size-4 accent-primary"
                  />
                  {columnLabels[column.id] ?? column.id}
                </label>
              ))}
          </div>
        </details>
      </div>
    </div>
  );
}

interface DataTablePaginationProps {
  table: ProductTable;
}

export function DataTablePagination({ table }: DataTablePaginationProps) {
  const { pageIndex, pageSize } = table.state.pagination;
  const pageCount = table.getPageCount();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-2 py-4 text-sm">
      <div className="text-muted-foreground flex-1">
        {table.getFilteredSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} row(s) selected.
      </div>

      <div className="flex items-center gap-6">
        <label className="text-muted-foreground flex items-center gap-2">
          Rows per page
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={event => table.setPageSize(Number(event.target.value))}
            className="border-input bg-background h-8 rounded-md border px-2 text-foreground"
          >
            {[10, 20, 30, 50].map(size => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <span className="text-muted-foreground min-w-24 text-center">
          Page {pageCount === 0 ? 0 : pageIndex + 1} of {pageCount}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="First page"
            onClick={() => table.firstPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronFirst />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous page"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next page"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Last page"
            onClick={() => table.lastPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronLast />
          </Button>
        </div>
      </div>
    </div>
  );
}
