// src/index.ts
var index_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (/(?:^|\/)\.env(?:$|\.)/i.test(url.pathname)) {
      return new Response("Not found", { status: 404 });
    }
    if (url.pathname === "/debug/default/view" || url.pathname.endsWith("/debug/default/view")) {
      return new Response("Not found", { status: 404 });
    }
    if (/(?:^|\/)\.git\/config$/i.test(url.pathname)) {
      return new Response("Not found", { status: 404 });
    }
    if (url.pathname !== "/.well-known/mta-sts.txt") {
      return new Response("Not found", { status: 404 });
    }
    return new Response(
      "version: STSv1\nmode: enforce\nmx: mx1.larksuite.com\nmx: mx3.larksuite.com\nmx: mx2.larksuite.com\nmax_age: 2419200\n",
      {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=300"
        }
      }
    );
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

