import ProductDetailDisplayComponent from "@/components/products/detail/ProductDetailDisplayComponent";
import { DUMMY_BASE_URL } from "@/lib/products";

const getSingleProduct = (proId: number) =>
  fetch(`${DUMMY_BASE_URL}/products/${proId}`)
    .then((data) => data.json());

export default async function ProductDetailPage({
  params
}:{
  params: Promise<{ id: number }>;
}) {
  const { id } = await params;

  const singleProduct = getSingleProduct(id);

  return <ProductDetailDisplayComponent product={singleProduct} />;
}
