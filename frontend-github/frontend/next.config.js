module.exports = {
  async rewrites() {
    return [
      { source: "/api/auth/:action", destination: "/api/auth?action=:action" },
      { source: "/api/projects/:id", destination: "/api/project?id=:id" },
      { source: "/api/py/:path*", destination: "/api/py?path=:path*" },
    ];
  },
};
