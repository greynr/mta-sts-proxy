export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/.well-known/mta-sts.txt") {
      return new Response("Not found", { status: 404 });
    }
    return new Response(
      "version: STSv1\nmode: enforce\nmx: mx1.larksuite.com\nmx: mx3.larksuite.com\nmx: mx2.larksuite.com\nmax_age: 2419200\n",
      {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=300",
        },
      },
    );
  },
};
