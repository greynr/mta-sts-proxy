// src/index.ts
// Serves the MTA-STS policy (RFC 8461) at /.well-known/mta-sts.txt for every
// mta-sts.<domain> host routed to this Worker.

const POLICY_PATH = "/.well-known/mta-sts.txt";

const MX_HOSTS = [
  "mx1.larksuite.com",
  "mx2.larksuite.com",
  "mx3.larksuite.com",
];

// 28 days, in seconds. Keep this high once you are confident in the policy.
const MAX_AGE = 2_419_200;

// Use "testing" while validating, then switch to "enforce".
const MODE: "enforce" | "testing" | "none" = "enforce";

// RFC 8461 allows LF or CRLF line endings; CRLF is the most widely compatible.
const POLICY = [
  "version: STSv1",
  `mode: ${MODE}`,
  ...MX_HOSTS.map((mx) => `mx: ${mx}`),
  `max_age: ${MAX_AGE}`,
  "",
].join("\r\n");

const BASE_HEADERS = {
  "x-content-type-options": "nosniff",
};

function notFound(): Response {
  return new Response("Not found", {
    status: 404,
    headers: { ...BASE_HEADERS, "content-type": "text/plain; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { ...BASE_HEADERS, allow: "GET, HEAD" },
      });
    }

    const url = new URL(request.url);

    // Only the policy file is served; every other path (including probes for
    // .env, .git/config, debug pages, etc.) falls through to a 404.
    if (url.pathname !== POLICY_PATH) {
      return notFound();
    }

    return new Response(request.method === "HEAD" ? null : POLICY, {
      status: 200,
      headers: {
        ...BASE_HEADERS,
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    });
  },
} satisfies ExportedHandler;
