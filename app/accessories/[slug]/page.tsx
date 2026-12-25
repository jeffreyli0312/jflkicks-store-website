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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await Promise.resolve(params);

    if (!slug) return { title: "Accessories | JFLKicks" };

    const item = await sanity.fetch(
        `
    *[_type == "accessories" && slug.current == $slug][0]{
      title,
      description
    }
    `,
        { slug }
    );

    if (!item) return { title: "Item Not Found | JFLKicks" };

    return {
        title: item.title,
        description: item.description,
    };
}

export default async function AccessoriesItemPage({ params }: Props) {
    const { slug } = await Promise.resolve(params);
    if (!slug) return <div className="p-8">Missing accessory slug</div>;

    const item = await sanity.fetch(
        `
    *[_type == "accessories" && slug.current == $slug][0]{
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

    if (!item) return <div className="p-8">Item not found</div>;

    return <ProductDetails listing={item} category="accessories" />;
}
