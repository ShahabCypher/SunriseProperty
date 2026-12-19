import type { AddressInfo } from "node:net";
import type { Express, NextFunction, Request, Response } from "express";

// Tests pass hand-built req/res stand-ins; only the fields a middleware reads matter
export const fakeReq = (req: object) => req as Request;

type Middleware = (req: Request, res: Response, next: NextFunction) => unknown;

export type ChainResult = { status: number; body: unknown; passed: boolean };

// Runs middlewares in order, stopping at the first one that responds instead of calling next
export const runMiddlewares = async (
  middlewares: Middleware[],
  req: object,
): Promise<ChainResult> => {
  let status = 200;
  let body: unknown = null;
  const res = {
    status(code: number) {
      status = code;
      return {
        json(payload: unknown) {
          body = payload;
        },
      };
    },
  } as unknown as Response;

  for (const mw of middlewares) {
    let nexted = false;
    await mw(fakeReq(req), res, (err?: unknown) => {
      if (err) throw err;
      nexted = true;
    });
    if (!nexted) return { status, body, passed: false };
  }
  return { status, body, passed: true };
};

// Starts the app on a random port
export const listen = (app: Express) => {
  const srv = app.listen(0);
  const { port } = srv.address() as AddressInfo;
  return { base: `http://127.0.0.1:${port}`, close: () => srv.close() };
};
