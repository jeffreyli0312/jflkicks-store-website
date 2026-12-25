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

    if (!slug) return { title: "Clothing | JFLKicks" };

    const clothing = await sanity.fetch(
        `
    *[_type == "clothing" && slug.current == $slug][0]{
      title,
      description
    }
    `,
        { slug }
    );

    if (!clothing) return { title: "Item Not Found | JFLKicks" };

    return {
        title: clothing.title,
        description: clothing.description,
    };
}

export default async function ClothingPage({ params }: Props) {
    const { slug } = await Promise.resolve(params);
    if (!slug) return <div className="p-8">Missing clothing slug</div>;

    const clothing = await sanity.fetch(
        `
    *[_type == "clothing" && slug.current == $slug][0]{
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

    if (!clothing) return <div className="p-8">Item not found</div>;

    return <ProductDetails listing={clothing} category="clothing" />;
}
