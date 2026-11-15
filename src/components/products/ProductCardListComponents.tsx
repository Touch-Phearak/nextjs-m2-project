
"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ProductCardComponent,
  type ProductResponse,
} from "./ProductCardComponent";

export default function ProductCardListComponents() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error("Unable to load products.");
      }

      const data: { products: ProductResponse[] } = await response.json();
      setProducts(data.products);
      } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to load products."
      );
      } finally {
      setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) {
    return <p className="p-8 text-center">Loading products...</p>;
  }

  if (error) {
    return (
      <p className="p-8 text-center text-destructive" role="alert">
        {error}
      </p>
    );
  }

  if (products.length === 0) {
    return <p className="p-8 text-center">No products found.</p>;
  }

  return (
    <section className="container grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 p-8 gap-8 mx-auto">
      {products.map(({ id, images, title, description, price }) => (
        <Link href={`/products/${id}`} key={id} className="block">
          <ProductCardComponent
            images={images}
            title={title}
            description={description}
            price={price}
          />
        </Link>
      ))}
    </section>
  );
}
