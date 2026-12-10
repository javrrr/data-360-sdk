import { SearchIndexServiceBase } from "../generated/services/search-index.base.js";
import type { RequestOptions } from "../core/types.js";

export class SearchIndexService extends SearchIndexServiceBase {
  /**
   * DELETE /ssot/search-index/{searchIndexApiNameOrId} — Delete semantic search.
   *
   * Path-parameter quirk: this endpoint accepts the platform-assigned ID
   * (e.g. `18l...`) but NOT the developer name. A name-keyed delete returns
   * 404 even when the search index exists. Always pass the value returned
   * as `id` from the create response (or from the list response's
   * `semanticSearchDefinitionDetails[].id`), not the `developerName`.
   *
   * Asymmetric vs. GET, which accepts either the ID or the developer name.
   */
  override async delete(searchIndexApiNameOrId: string, options?: RequestOptions): Promise<void> {
    return super.delete(searchIndexApiNameOrId, options);
  }

  /**
   * Convenience wrapper over `getConfig()` that decodes HTML entities before
   * parsing JSON.
   *
   * Live-org quirk (verified on API v68.0): `GET /ssot/search-index/config`
   * returns `{ config: "{&quot;version&quot;:&quot;1.0&quot;,...}" }` — the
   * JSON payload inside `config` is HTML-entity-encoded, so a direct
   * `JSON.parse(res.config)` throws `SyntaxError`. `getConfig()` preserves the
   * raw wire response; call `getParsedConfig()` for the decoded object.
   */
  async getParsedConfig(options?: RequestOptions): Promise<Record<string, unknown>> {
    const raw = await this.getConfig(options);
    const encoded = (raw as { config?: unknown }).config;
    if (typeof encoded !== "string") {
      return (encoded && typeof encoded === "object" ? encoded : raw) as Record<string, unknown>;
    }
    const decoded = encoded
      .replace(/&quot;/g, "\"")
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
    return JSON.parse(decoded) as Record<string, unknown>;
  }
}
