// Checks that every hostname in wrangler.jsonc serves an MTA-STS policy.
// Usage: npm run check-hosts
import { readFileSync } from "node:fs";

const config = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
const hosts = [...config.matchAll(/"pattern":\s*"([^"/]+)/g)].map((m) => m[1]);

async function check(host) {
	try {
		const res = await fetch(`https://${host}/.well-known/mta-sts.txt`, {
			redirect: "manual",
			signal: AbortSignal.timeout(10_000),
		});
		if (res.status !== 200) return `HTTP ${res.status}`;
		return (await res.text()).startsWith("version: STSv1") ? null : "not an MTA-STS policy";
	} catch (error) {
		const code = error.cause?.code ?? error.name;
		return code === "ENOTFOUND" ? "DNS record not found (ENOTFOUND)" : code;
	}
}

const results = await Promise.all(hosts.map(async (host) => [host, await check(host)]));
const failed = results.filter(([, problem]) => problem);

for (const [host, problem] of failed) console.log(`FAIL  ${host}  ${problem}`);
console.log(`${hosts.length - failed.length}/${hosts.length} hosts OK`);
process.exitCode = failed.length ? 1 : 0;
