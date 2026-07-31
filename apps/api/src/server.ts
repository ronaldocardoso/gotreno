import { buildApp } from "./app.js";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const host = process.env.HOST ?? "0.0.0.0";
const app = buildApp();

void app.listen({ host, port }).catch((error: unknown) => {
  app.log.error(error);
  process.exit(1);
});
