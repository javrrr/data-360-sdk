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
   * Convenience wrapper over `getConfig()` that parses the JSON payload inside
   * `config`, handling HTML-entity-encoded responses safely.
   *
   * Live-org quirk (verified on API v68.0): `GET /ssot/search-index/config`
   * returns `{ config: "{&quot;version&quot;:&quot;1.0&quot;,...}" }` — the
   * JSON payload inside `config` is HTML-entity-encoded, so a direct
   * `JSON.parse(res.config)` throws `SyntaxError`.
   *
   * Parsing behavior:
   *  1. If `config` is already a non-null, non-array object, return it directly.
   *  2. If `config` is a string, try `JSON.parse` on the original string first so
   *     already-valid JSON containing literal `&quot;` inside string values is
   *     never corrupted.
   *  3. Only if raw `JSON.parse` fails, apply a single-pass decode of the
   *     supported HTML entity subset (`&quot;`, `&#39;`, `&apos;`, `&lt;`,
   *     `&gt;`, `&amp;`) and parse again.
   *  4. Validate that the parsed result is a non-null, non-array object; throw
   *     a descriptive error when `config` is absent, malformed, or non-object.
   *
   * `getConfig()` preserves the raw wire response; call `getParsedConfig()` for
   * the validated, parsed object.
   */
  async getParsedConfig(options?: RequestOptions): Promise<Record<string, unknown>> {
    const raw = await this.getConfig(options);
    if (!isPlainObject(raw) || !("config" in raw) || raw.config === undefined || raw.config === null) {
      throw new Error(
        "SearchIndex.getParsedConfig(): response is missing a valid 'config' field.",
      );
    }

    const configVal = raw.config;
    if (typeof configVal !== "string") {
      if (isPlainObject(configVal)) {
        return configVal;
      }
      throw new Error(
        `SearchIndex.getParsedConfig(): expected 'config' to be a JSON string or plain object, received ${describeType(configVal)}.`,
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(configVal);
    } catch {
      const decoded = decodeHtmlEntitiesSinglePass(configVal);
      try {
        parsed = JSON.parse(decoded);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(
          `SearchIndex.getParsedConfig(): failed to parse 'config' JSON (raw and HTML-decoded): ${msg}`,
        );
      }
    }

    if (!isPlainObject(parsed)) {
      throw new Error(
        `SearchIndex.getParsedConfig(): expected parsed 'config' to be a JSON object, received ${describeType(parsed)}.`,
      );
    }
    return parsed;
  }
}

const HTML_ENTITY_MAP: Readonly<Record<string, string>> = {
  "&quot;": "\"",
  "&#39;": "'",
  "&apos;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&amp;": "&",
};

function decodeHtmlEntitiesSinglePass(input: string): string {
  return input.replace(/&(?:quot|#39|apos|lt|gt|amp);/g, (entity) => HTML_ENTITY_MAP[entity] ?? entity);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function describeType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
