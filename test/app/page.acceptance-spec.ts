import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type DevServer, startDevServer } from "../support/dev-server";

const HTTP_OK: number = 200;
const TITLE: RegExp = /<h1[^>]*>Las Delicias de Roxana<\/h1>/u;

describe("Home page", (): void => {
  let server: DevServer | undefined;

  beforeAll(async (): Promise<void> => {
    server = await startDevServer();
  });

  afterAll(async (): Promise<void> => {
    await server?.stop();
  });

  it("shows the initial page on the development server", async (): Promise<void> => {
    const response: Response = await fetch(server?.url ?? "");
    const html: string = await response.text();

    expect(response.status).toBe(HTTP_OK);
    expect(html).toMatch(TITLE);
  });
});
