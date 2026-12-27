const day = 60 * 60 * 24;
export default {
  images: { qualities: [75, 90] },
  // Photos rarely change. Without this the browser asks about every photo on every visit.
  // A photo that does change needs a new file name to show at once.
  headers: async () => [
    {
      source: "/:path*.webp",
      headers: [
        { key: "Cache-Control", value: `public, max-age=${day}, stale-while-revalidate=${day * 7}` },
      ],
    },
  ],
};
