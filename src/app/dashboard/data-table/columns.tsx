"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import type { DataTableFeatures } from "./table-features";

export type ProductTableType = {
  id?: string | number;
  sku: string;
  title: string;
  price: number;
  category: string;
  images: string[];
  stock: number;
};

const columnHelper = createColumnHelper<DataTableFeatures, ProductTableType>();

export const columns = columnHelper.columns([
  columnHelper.display({
    id: "select",
    header: ({ table }) => (
      <input
        type="checkbox"
        aria-label="Select all rows on this page"
        checked={table.getIsAllPageRowsSelected()}
        ref={element => {
          if (element) {
            element.indeterminate =
              table.getIsSomePageRowsSelected() &&
              !table.getIsAllPageRowsSelected();
          }
        }}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
        className="size-4 accent-primary"
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        aria-label={`Select ${row.original.title || "product"}`}
        checked={row.getIsSelected()}
        onChange={row.getToggleSelectedHandler()}
        className="size-4 accent-primary"
      />
    ),
    enableHiding: false,
    enableSorting: false,
  }),
  columnHelper.accessor("sku", {
    header: "SKU",
    cell: ({ row }) => (
      <span className="text-muted-foreground font-mono text-xs">
        {row.original.sku}
      </span>
    ),
  }),
  columnHelper.accessor("images", {
    id: "image",
    header: "Image",
    cell: ({ row, getValue }) => {
      const [imageOne] = getValue();

      if (!imageOne) {
        return <div className="bg-muted h-[100px] w-[100px] rounded" />;
      }

      return (
        <Image
          src={imageOne}
          alt={row.original.title}
          width={100}
          height={100}
          unoptimized
          className="h-[100px] w-[100px] rounded object-contain"
        />
      );
    },
  }),
  columnHelper.accessor("title", {
    id: "name",
    filterFn: "includesString",
    sortFn: "alphanumeric",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="-ml-3 h-8 px-3 font-semibold"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Name
        <ArrowUpDown className="ml-2 h-3.5 w-3.5" />
      </Button>
    ),
    cell: ({ getValue }) => (
      <span className="font-normal">{getValue()}</span>
    ),
  }),
  columnHelper.accessor("price", {
    sortFn: "alphanumeric",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="-ml-3 h-8 px-3 font-semibold"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Price
        <ArrowUpDown className="ml-2 h-3.5 w-3.5" />
      </Button>
    ),
    cell: ({ getValue }) => (
      <span className="text-right font-medium">
        {new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(getValue())}
      </span>
    ),
  }),
  columnHelper.accessor("category", {
    header: "Category",
    sortFn: "text",
    filterFn: (row, id, value) => {
      if (!value || value === "all") return true;
      return (
        String(row.getValue(id)).toLowerCase() === String(value).toLowerCase()
      );
    },
    cell: ({ getValue }) => (
      <span className="text-muted-foreground italic">{getValue()}</span>
    ),
  }),
  columnHelper.accessor("stock", {
    sortFn: "alphanumeric",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="-ml-3 h-8 px-3 font-semibold"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        StockQuantity
        <ArrowUpDown className="ml-2 h-3.5 w-3.5" />
      </Button>
    ),
    cell: ({ getValue }) => <span>{getValue()}</span>,
  }),
]);
