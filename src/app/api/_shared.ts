import { SeasonQueryError } from "@/schemas/season-filters";

export async function respond(
  request: Request,
  allowed: readonly string[],
  load: (query: Partial<Record<string, string>>) => Promise<unknown>,
) {
  try {
    const params = new URL(request.url).searchParams;
    for (const key of params.keys()) {
      if (!allowed.includes(key) || params.getAll(key).length !== 1) {
        throw new SeasonQueryError(`Unsupported or repeated filter: ${key}`);
      }
    }
    return Response.json(await load(Object.fromEntries(params)));
  } catch (error) {
    if (!(error instanceof SeasonQueryError)) throw error;
    return Response.json({ error: error.message }, { status: error.status });
  }
}
