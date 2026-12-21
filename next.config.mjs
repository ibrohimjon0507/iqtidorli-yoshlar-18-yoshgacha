export default {
  poweredByHeader: false,
  async rewrites() {
    return { fallback: [{ source: "/:path*", destination: "/" }] };
  },
};
