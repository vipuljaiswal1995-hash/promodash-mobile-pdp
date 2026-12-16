export async function requestJson<ResponseBody>(path: string, requestBody?: unknown): Promise<ResponseBody> {
  if (path === "REPLACE_ME") throw new Error("This endpoint is a placeholder. Set it in .env.local.");

  const response = await fetch(path, {
    method: requestBody === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: requestBody === undefined ? undefined : JSON.stringify(requestBody),
  });
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return response.json() as Promise<ResponseBody>;
}
