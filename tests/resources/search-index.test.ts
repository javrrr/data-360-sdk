import { describe, it, expect, vi } from "vitest";
import { SearchIndexService } from "../../src/resources/search-index.js";
import type { HttpClient } from "../../src/core/http-client.js";

function createMockHttpClient() {
  return {
    get: vi.fn(async () => ({ data: [] })),
    post: vi.fn(async () => ({ id: "new-123" })),
    patch: vi.fn(async () => ({ id: "123" })),
    delete: vi.fn(async () => undefined),
  } as unknown as HttpClient;
}

describe("SearchIndexService", () => {
  it("list()", async () => {
    const httpClient = createMockHttpClient();
    const service = new SearchIndexService(httpClient);

    await service.list({ batchSize: 10 });

    expect(httpClient.get).toHaveBeenCalled();
  });

  it("get()", async () => {
    const httpClient = createMockHttpClient();
    const service = new SearchIndexService(httpClient);

    await service.get("test-apiNameOrId");

    expect(httpClient.get).toHaveBeenCalled();
  });

  it("getConfig()", async () => {
    const httpClient = createMockHttpClient();
    const service = new SearchIndexService(httpClient);

    await service.getConfig();

    expect(httpClient.get).toHaveBeenCalled();
  });

  it("getParsedConfig() decodes HTML-entity-encoded JSON returned by /ssot/search-index/config", async () => {
    const httpClient = createMockHttpClient();
    (httpClient.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      config:
        "{&quot;version&quot;:&quot;1.0&quot;,&quot;note&quot;:&quot;A &amp; B &lt;tag&gt; &#39;ok&#39;&quot;,&quot;embeddingModels&quot;:[{&quot;id&quot;:&quot;e5_large_v2&quot;}]}",
    });
    const service = new SearchIndexService(httpClient);

    const parsed = await service.getParsedConfig();

    expect(parsed).toEqual({
      version: "1.0",
      note: "A & B <tag> 'ok'",
      embeddingModels: [{ id: "e5_large_v2" }],
    });
  });

  it("getParsedConfig() parses already-valid raw JSON without corrupting literal HTML entities inside values", async () => {
    const httpClient = createMockHttpClient();
    (httpClient.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      config: '{"description":"Use &quot;example&quot; here","version":"1.0"}',
    });
    const service = new SearchIndexService(httpClient);

    const parsed = await service.getParsedConfig();

    expect(parsed).toEqual({
      description: 'Use &quot;example&quot; here',
      version: "1.0",
    });
  });

  it("getParsedConfig() returns config directly when already a plain object", async () => {
    const httpClient = createMockHttpClient();
    (httpClient.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      config: { version: "1.0", ready: true },
    });
    const service = new SearchIndexService(httpClient);

    expect(await service.getParsedConfig()).toEqual({ version: "1.0", ready: true });
  });

  it("getParsedConfig() throws descriptive errors on missing, non-object, array, primitive, or malformed config", async () => {
    const cases: Array<{ label: string; payload: unknown; pattern: RegExp }> = [
      { label: "missing config key", payload: { other: true }, pattern: /missing a valid 'config'/i },
      { label: "null config", payload: { config: null }, pattern: /missing a valid 'config'/i },
      { label: "array config value", payload: { config: [1, 2, 3] }, pattern: /received array/i },
      { label: "number config value", payload: { config: 42 }, pattern: /received number/i },
      { label: "JSON string parsing to array", payload: { config: "[1,2,3]" }, pattern: /received array/i },
      { label: "JSON string parsing to null", payload: { config: "null" }, pattern: /received null/i },
      { label: "JSON string parsing to primitive", payload: { config: '"hello"' }, pattern: /received string/i },
      { label: "unparseable string", payload: { config: "{not valid json" }, pattern: /failed to parse/i },
    ];

    for (const tc of cases) {
      const httpClient = createMockHttpClient();
      (httpClient.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce(tc.payload);
      const service = new SearchIndexService(httpClient);
      await expect(service.getParsedConfig(), tc.label).rejects.toThrow(tc.pattern);
    }
  });

  it("create()", async () => {
    const httpClient = createMockHttpClient();
    const service = new SearchIndexService(httpClient);

    await service.create({ test: true } as any);

    expect(httpClient.post).toHaveBeenCalled();
  });

  it("delete()", async () => {
    const httpClient = createMockHttpClient();
    const service = new SearchIndexService(httpClient);

    await service.delete("test-searchIndexApiNameOrId");

    expect(httpClient.delete).toHaveBeenCalled();
  });

  it("patch()", async () => {
    const httpClient = createMockHttpClient();
    const service = new SearchIndexService(httpClient);

    await service.patch("test-searchIndexApiNameOrId", { test: true } as any);

    expect(httpClient.patch).toHaveBeenCalled();
  });
});
