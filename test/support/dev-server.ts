import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { type AddressInfo, createServer, type Server } from "node:net";

const READY_MARKER: string = "Ready";

async function freePort(): Promise<number> {
  const probe: Server = createServer();
  await new Promise<void>((resolve: () => void): void => {
    probe.listen(0, resolve);
  });
  const address: AddressInfo | string | null = probe.address();
  await new Promise<void>((resolve: () => void): void => {
    probe.close((): void => {
      resolve();
    });
  });
  if (address === null || typeof address === "string") {
    throw new Error("Could not find a free port");
  }
  return address.port;
}

function spawnNext(port: number): ChildProcessWithoutNullStreams {
  return spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "dev", "--port", String(port)],
    {
      detached: true,
      env: {
        ...process.env,
        NEXT_DIST_DIR: ".next/acceptance",
        NODE_ENV: "development",
      },
    },
  );
}

async function waitUntilReady(
  server: ChildProcessWithoutNullStreams,
): Promise<void> {
  let output: string = "";
  await new Promise<void>(
    (resolve: () => void, reject: (reason: Error) => void): void => {
      const collect: (chunk: Buffer) => void = (chunk: Buffer): void => {
        output += chunk.toString();
        if (output.includes(READY_MARKER)) {
          resolve();
        }
      };
      server.stdout.on("data", collect);
      server.stderr.on("data", collect);
      server.once("exit", (): void => {
        reject(
          new Error(`The dev server stopped before being ready:\n${output}`),
        );
      });
    },
  );
}

export interface DevServer {
  readonly stop: () => Promise<void>;
  readonly url: string;
}

export async function startDevServer(): Promise<DevServer> {
  const port: number = await freePort();
  const server: ChildProcessWithoutNullStreams = spawnNext(port);
  const exited: Promise<void> = new Promise<void>(
    (resolve: () => void): void => {
      server.once("exit", (): void => {
        resolve();
      });
    },
  );
  await waitUntilReady(server);
  return {
    stop: async (): Promise<void> => {
      if (server.exitCode === null && server.pid !== undefined) {
        process.kill(-server.pid);
      }
      await exited;
    },
    url: `http://localhost:${String(port)}`,
  };
}
