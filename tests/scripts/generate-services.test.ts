import { describe, it, expect } from "vitest";
import { parseOperation } from "../../scripts/generate-services.js";

describe("generate-services parseOperation() path parameter ordering", () => {
  it("places an omitted parent path parameter before a declared child parameter (left-to-right URL order)", () => {
    const parsed = parseOperation(
      "patch",
      "/ssot/data-model-object-mappings/{objectSourceTargetMapDeveloperName}/field-mappings/{fieldSourceTargetMapDeveloperName}",
      {
        parameters: [
          {
            name: "fieldSourceTargetMapDeveloperName",
            in: "path",
            required: true,
            description: "Field map dev name",
            schema: { type: "string" },
          },
        ],
      },
      [],
    );

    expect(parsed.pathParams.map((p) => p.name)).toEqual([
      "objectSourceTargetMapDeveloperName",
      "fieldSourceTargetMapDeveloperName",
    ]);
    expect(parsed.pathParams[0]).toMatchObject({
      name: "objectSourceTargetMapDeveloperName",
      in: "path",
      required: true,
      schema: { type: "string" },
    });
    expect(parsed.pathParams[1]?.description).toBe("Field map dev name");
  });

  it("reorders reversed declarations in op.parameters to match the URL template", () => {
    const parsed = parseOperation(
      "get",
      "/ssot/machine-learning/retrievers/{retrieverIdOrName}/configurations/{retrieverConfigurationIdOrName}",
      {
        parameters: [
          { name: "retrieverConfigurationIdOrName", in: "path", required: true, schema: { type: "string" } },
          { name: "retrieverIdOrName", in: "path", required: true, schema: { type: "string" } },
        ],
      },
      [],
    );

    expect(parsed.pathParams.map((p) => p.name)).toEqual([
      "retrieverIdOrName",
      "retrieverConfigurationIdOrName",
    ]);
  });

  it("merges path-level and operation-level declarations with operation-level taking precedence", () => {
    const parsed = parseOperation(
      "get",
      "/ssot/data-spaces/{idOrName}/members/{dataSpaceMemberObjectName}",
      {
        parameters: [
          {
            name: "idOrName",
            in: "path",
            required: true,
            description: "Operation-level override description",
            schema: { type: "integer" },
          },
          {
            name: "dataSpaceMemberObjectName",
            in: "path",
            required: true,
            description: "Member name",
            schema: { type: "string" },
          },
        ],
      },
      [
        {
          name: "idOrName",
          in: "path",
          required: true,
          description: "Path-level default description",
          schema: { type: "string" },
        },
      ],
    );

    expect(parsed.pathParams).toHaveLength(2);
    expect(parsed.pathParams[0]).toMatchObject({
      name: "idOrName",
      description: "Operation-level override description",
      schema: { type: "integer" },
    });
    expect(parsed.pathParams[1]).toMatchObject({
      name: "dataSpaceMemberObjectName",
      description: "Member name",
      schema: { type: "string" },
    });
  });

  it("preserves left-to-right URL order and declared types across 3+ path parameters", () => {
    const parsed = parseOperation(
      "get",
      "/ssot/universalIdLookup/{entityName}/{dataSourceId}/{dataSourceObjectId}/{sourceRecordId}",
      {
        parameters: [
          { name: "sourceRecordId", in: "path", required: true, schema: { type: "integer" } },
          { name: "dataSourceObjectId", in: "path", required: true, schema: { type: "string" } },
          // entityName & dataSourceId intentionally omitted from op.parameters
        ],
      },
      [
        { name: "dataSourceId", in: "path", required: true, description: "Source ID", schema: { type: "string" } },
      ],
    );

    expect(parsed.pathParams.map((p) => p.name)).toEqual([
      "entityName",
      "dataSourceId",
      "dataSourceObjectId",
      "sourceRecordId",
    ]);
    expect(parsed.pathParams[0]?.schema?.type).toBe("string");
    expect(parsed.pathParams[1]?.description).toBe("Source ID");
    expect(parsed.pathParams[3]?.schema?.type).toBe("integer");
  });
});
