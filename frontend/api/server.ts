import ssrHandler from "../.output/server/_ssr/ssr.mjs";

export default async function handler(request: Request): Promise<Response> {
  const target = ssrHandler as {
    fetch: (req: Request, env?: unknown, ctx?: unknown) => Promise<Response>;
  };
  return target.fetch(request, {}, {});
}
