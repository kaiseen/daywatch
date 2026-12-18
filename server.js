import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { clean } from "./usage.js";

const data = clean(
  JSON.parse(
    readFileSync(process.env.USAGE_FILE || "service-usage.json", "utf8"),
  ),
);
const routes = new Map([
  ["/", ["text/html", readFileSync("index.html")]],
  ["/usage.js", ["text/javascript", readFileSync("usage.js")]],
  ["/api/usage", ["application/json", JSON.stringify(data)]],
]);
const port = Number(process.env.PORT || 3000);
createServer((req, res) => {
  const route = routes.get(req.url.split("?")[0]);
  if (!route) return res.writeHead(404).end();
  res.writeHead(200, {
    "Content-Type": route[0] + "; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(route[1]);
}).listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
