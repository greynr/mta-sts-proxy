import { describe, expect, it } from "vitest";
import worker from "../src/index";

const URL_BASE = "https://mta-sts.example.com";
const POLICY_URL = `${URL_BASE}/.well-known/mta-sts.txt`;

const call = (url: string, method = "GET") =>
	worker.fetch(new Request(url, { method }));

describe("mta-sts-proxy", () => {
	it("serves a valid RFC 8461 policy", async () => {
		const res = await call(POLICY_URL);
		expect(res.status).toBe(200);
		expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
		expect(res.headers.get("x-content-type-options")).toBe("nosniff");

		const lines = (await res.text()).split("\r\n");
		expect(lines[0]).toBe("version: STSv1");
		expect(lines).toContain("mode: enforce");
		expect(lines.filter((l) => l.startsWith("mx: "))).toEqual([
			"mx: mx1.larksuite.com",
			"mx: mx2.larksuite.com",
			"mx: mx3.larksuite.com",
		]);
		expect(lines).toContain("max_age: 2419200");
		expect(lines.at(-1)).toBe(""); // trailing CRLF
	});

	it("answers HEAD without a body", async () => {
		const res = await call(POLICY_URL, "HEAD");
		expect(res.status).toBe(200);
		expect(await res.text()).toBe("");
	});

	it("returns 404 for any other path", async () => {
		for (const path of ["/", "/.env", "/.git/config", "/.well-known/other"]) {
			expect((await call(URL_BASE + path)).status).toBe(404);
		}
	});

	it("rejects non-GET/HEAD methods with 405", async () => {
		const res = await call(POLICY_URL, "POST");
		expect(res.status).toBe(405);
		expect(res.headers.get("allow")).toBe("GET, HEAD");
	});
});
