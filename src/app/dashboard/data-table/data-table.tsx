"use client";

import * as React from "react";
import {
  ColumnFiltersState,
  ColumnVisibilityState,
  RowSelectionState,
  SortingState,
  useTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DataTablePagination, DataTableToolbar } from "./data-table-features";
import { columns, ProductTableType } from "./columns";
import { features } from "./table-features";

interface DataTableProps {
  columns: typeof columns;
  data: ProductTableType[];
  categories?: string[];
  pageSize?: number;
}

export function DataTable({
  columns,
  data,
  categories = [],
  pageSize = 10,
}: DataTableProps) {
  const [products, setProducts] = React.useState(data);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [editingProduct, setEditingProduct] =
    React.useState<ProductTableType | null>(null);
  const [editValues, setEditValues] = React.useState({
    title: "",
    price: "",
    category: "",
    stock: "",
  });
  const [isWorking, setIsWorking] = React.useState(false);
  const [actionMessage, setActionMessage] = React.useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const table = useTable({
    features,
    data: products,
    columns,
    getRowId: (row, index) => String(row.id ?? index),
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize,
      },
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  const selectedProduct = table.getSelectedRowModel().rows[0]?.original;

  const openUpdateDialog = () => {
    if (!selectedProduct) return;

    setActionMessage(null);
    setEditValues({
      title: selectedProduct.title,
      price: String(selectedProduct.price),
      category: selectedProduct.category,
      stock: String(selectedProduct.stock),
    });
    setEditingProduct(selectedProduct);
  };

  const updateSelectedProduct = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!editingProduct?.id) return;

    const price = Number(editValues.price);
    const stock = Number(editValues.stock);
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      setActionMessage({
        type: "error",
        text: "Enter a valid non-negative price and whole-number stock quantity.",
      });
      return;
    }

    const updates = {
      title: editValues.title.trim(),
      price,
      category: editValues.category.trim(),
      stock,
    };
    if (!updates.title || !updates.category) {
      setActionMessage({
        type: "error",
        text: "Product name and category are required.",
      });
      return;
    }

    setIsWorking(true);
    setActionMessage(null);
    try {
      const response = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const responseData = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        throw new Error(responseData?.error || "Unable to update product.");
      }

      setProducts(current =>
        current.map(product =>
          product.id === editingProduct.id
            ? { ...product, ...updates }
            : product,
        ),
      );
      setEditingProduct(null);
      setRowSelection({});
      setActionMessage({
        type: "success",
        text: "Product updated in this table. DummyJSON does not persist changes.",
      });
    } catch (error) {
      setActionMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to update product.",
      });
    } finally {
      setIsWorking(false);
    }
  };

  const deleteSelectedProduct = async () => {
    if (selectedProduct?.id === undefined) return;
    if (!window.confirm(`Delete "${selectedProduct.title}"?`)) {
      return;
    }

    setIsWorking(true);
    setActionMessage(null);
    try {
      const response = await fetch(`/api/products/${selectedProduct.id}`, {
        method: "DELETE",
      });
      const responseData = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        throw new Error(responseData?.error || "Unable to delete product.");
      }

      setProducts(current =>
        current.filter(product => product.id !== selectedProduct.id),
      );
      setRowSelection({});
      setActionMessage({
        type: "success",
        text: "Product removed from this table. DummyJSON does not persist changes.",
      });
    } catch (error) {
      setActionMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to delete product.",
      });
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="bg-background w-full">
      <DataTableToolbar
        table={table}
        categories={categories}
        isWorking={isWorking}
        onUpdate={openUpdateDialog}
        onDelete={deleteSelectedProduct}
      />
      {actionMessage && (
        <p
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`mb-3 text-sm ${
            actionMessage.type === "error" ? "text-destructive" : "text-muted-foreground"
          }`}
        >
          {actionMessage.text}
        </p>
      )}

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map(header => (
                  <TableHead
                    key={header.id}
                    className="text-foreground font-semibold"
                  >
                    {header.isPlaceholder
                      ? null
                      : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id} className="py-3">
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={table.getVisibleLeafColumns().length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination table={table} />

      <Dialog
        open={editingProduct !== null}
        onOpenChange={open => {
          if (!open && !isWorking) setEditingProduct(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update product</DialogTitle>
            <DialogDescription>
              Changes are reflected in this table only; DummyJSON resets them
              when the page reloads.
            </DialogDescription>
          </DialogHeader>
          <form id="update-product-form" onSubmit={updateSelectedProduct}>
            <div className="grid gap-3">
              <label className="grid gap-1 text-sm">
                Product name
                <Input
                  required
                  value={editValues.title}
                  onChange={event =>
                    setEditValues(current => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="grid gap-1 text-sm">
                Price
                <Input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={editValues.price}
                  onChange={event =>
                    setEditValues(current => ({
                      ...current,
                      price: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="grid gap-1 text-sm">
                Category
                <Input
                  required
                  value={editValues.category}
                  onChange={event =>
                    setEditValues(current => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="grid gap-1 text-sm">
                Stock
                <Input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={editValues.stock}
                  onChange={event =>
                    setEditValues(current => ({
                      ...current,
                      stock: event.target.value,
                    }))
                  }
                />
              </label>
            </div>
          </form>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isWorking}
              onClick={() => setEditingProduct(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="update-product-form"
              disabled={isWorking}
            >
              {isWorking ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
