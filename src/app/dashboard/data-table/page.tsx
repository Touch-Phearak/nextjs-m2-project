import { Suspense } from "react";
import { columns, ProductTableType } from "./columns";
import { DataTable } from "./data-table";
import { DUMMY_BASE_URL } from "@/lib/products";
import { Skeleton } from "@/components/ui/skeleton";

type ProductResponse = {
  products: ProductTableType[];
};

async function getData(): Promise<ProductResponse> {
  const response = await fetch(`${DUMMY_BASE_URL}/products`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}

async function DataTableContent() {
  const data = await getData();
  const products = data?.products ?? [];
  const categories = Array.from(
    new Set(products.map(item => item.category).filter(Boolean)),
  );

  return (
    <div className="w-full p-6">
      <DataTable
        columns={columns}
        data={products}
        categories={categories}
        pageSize={10}
      />
    </div>
  );
}

export default function DataTablePage() {
  return (
    <Suspense
      fallback={
        <div className="w-full space-y-4 p-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-80" />
            <Skeleton className="h-9 w-24" />
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <DataTableContent />
    </Suspense>
  );
}
