import { createClient } from "@sanity/client";
import type { Metadata } from "next";
import ProductDetails from "@/app/components/products/ProductDetails";

const sanity = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2024-01-01",
  useCdn: true,
});

type Props = {
  params: { slug?: string } | Promise<{ slug?: string }>;
};

// Runs before rendering (Next.js metadata hook)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await Promise.resolve(params);

  if (!slug) return { title: "Sneakers | JLFKicks" };

  const product = await sanity.fetch(
    `
    *[_type == "product" && slug.current == $slug][0]{
      title,
      description
    }
    `,
    { slug }
  );

  if (!product) return { title: "Product Not Found | JLFKicks" };

  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await Promise.resolve(params);
  if (!slug) return <div className="p-8">Missing product slug</div>;

  const product = await sanity.fetch(
    `
    *[_type == "product" && slug.current == $slug][0]{
      title,
      price,
      size,
      condition,
      description,
      sold,
      images
    }
    `,
    { slug }
  );

  if (!product) return <div className="p-8">Product not found</div>;

  return <ProductDetails listing={product} category="sneakers" />;
}
