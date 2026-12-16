import { defineArrayMember, defineField, defineType } from "sanity";

export const marketplaceReviews = defineType({
  name: "marketplaceReviews",
  title: "Facebook Marketplace ratings",
  type: "document",
  readOnly: true,
  fields: [
    defineField({ name: "profileUrl", title: "Marketplace profile", type: "url" }),
    defineField({ name: "syncedAt", title: "Last synced", type: "datetime" }),
    defineField({
      name: "sellerRating",
      title: "Overall seller rating",
      type: "object",
      fields: [
        defineField({ name: "value", title: "Stars", type: "number" }),
        defineField({ name: "count", title: "Total ratings", type: "number" }),
      ],
    }),
    defineField({
      name: "ratings",
      title: "Ratings",
      type: "array",
      of: [defineArrayMember({
        type: "object",
        fields: [
          defineField({ name: "name", title: "Reviewer", type: "string" }),
          defineField({ name: "rating", title: "Stars", type: "number" }),
          defineField({ name: "createdAt", title: "Rating date", type: "datetime" }),
        ],
      })],
    }),
  ],
  preview: {
    select: { syncedAt: "syncedAt" },
    prepare: ({ syncedAt }) => ({ title: "Facebook Marketplace ratings", subtitle: syncedAt }),
  },
});
