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
      name: "ratings",
      title: "Ratings",
      type: "array",
      of: [defineArrayMember({
        type: "object",
        fields: [
          defineField({ name: "name", title: "Reviewer", type: "string" }),
          defineField({ name: "rating", title: "Stars", type: "number" }),
        ],
      })],
    }),
  ],
  preview: {
    select: { syncedAt: "syncedAt" },
    prepare: ({ syncedAt }) => ({ title: "Facebook Marketplace ratings", subtitle: syncedAt }),
  },
});
