const maxBytes = 512;

export async function readStatsRequest(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json" || !request.body ||
      Number(request.headers.get("content-length")) > maxBytes) return null;

  // Also bound streamed requests that arrive without a Content-Length.
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.byteLength > maxBytes) {
        await reader.cancel();
        return null;
      }
      bytes.set(value, size);
      size += value.byteLength;
    }
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size)));
    if (!body || typeof body.tab !== "string" || !/^[a-f0-9]{24}$/.test(body.tab) ||
        !["visit", "pulse", "leave"].includes(body.action) ||
        (body.summary !== undefined && typeof body.summary !== "boolean") ||
        Object.keys(body).some(key => !["action", "tab", "summary"].includes(key))) return null;
    return { action: body.action as string, tab: body.tab as string, summary: body.summary === true };
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
