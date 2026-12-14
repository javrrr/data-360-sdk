# Migration Guide

## Upgrading from `0.6.x` to `0.7.0` (Breaking Path-Parameter Order Fix)

In `0.6.x`, a bug in `scripts/generate-services.ts` placed declared child path parameters **before** omitted parent path parameters on 13 nested endpoints. Because both arguments are `string`s, TypeScript compiles calls without error, so callers passing arguments in the `0.6.x` order against `0.7.0` would silently interpolate swapped URL segments (including on `PATCH` / `DELETE` / `POST` calls).

In `0.7.0`, all 13 methods accept path parameters in **left-to-right URL template order** (parent before child).

> **Action required before upgrading to `0.7.0`:** Audit every call site of the 13 methods below and swap the positional path arguments to match URL order.

### Complete List of All 13 Changed Method Signatures

| # | Service & Method | Endpoint Template | Before (`0.6.x`) | After (`0.7.0`) |
|---:|---|---|---|---|
| 1 | `connections.postActions` | `POST /ssot/connections/{connectionId}/actions/{command}` | `postActions(command, connectionId, body, opts?)` | `postActions(connectionId, command, body, opts?)` |
| 2 | `dataGraphs.getDataByGet` | `GET /ssot/data-graphs/data/{dataGraphEntityName}/{id}` | `getDataByGet(id, dataGraphEntityName, params?, opts?)` | `getDataByGet(dataGraphEntityName, id, params?, opts?)` |
| 3 | `dataKits.listDependencies` | `GET /ssot/data-kits/{dataKitName}/components/{componentName}/dependencies` | `listDependencies(componentName, dataKitName, params, opts?)` | `listDependencies(dataKitName, componentName, params, opts?)` |
| 4 | `dataKits.getDeploymentStatus` | `GET /ssot/data-kits/{dataKitName}/components/{componentName}/deployment-status` | `getDeploymentStatus(componentName, dataKitName, opts?)` | `getDeploymentStatus(dataKitName, componentName, opts?)` |
| 5 | `dataModelObjects.patchMappingsFieldMappings` | `PATCH /ssot/data-model-object-mappings/{objectSourceTargetMapDeveloperName}/field-mappings/{fieldSourceTargetMapDeveloperName}` | `patchMappingsFieldMappings(fieldMapName, objectMapName, body, params?, opts?)` | `patchMappingsFieldMappings(objectMapName, fieldMapName, body, params?, opts?)` |
| 6 | `dataSpaces.getMembers` | `GET /ssot/data-spaces/{idOrName}/members/{dataSpaceMemberObjectName}` | `getMembers(memberObjectName, idOrName, opts?)` | `getMembers(idOrName, memberObjectName, opts?)` |
| 7 | `machineLearning.deleteRetrieversConfigurations` | `DELETE /ssot/machine-learning/retrievers/{retrieverIdOrName}/configurations/{retrieverConfigurationIdOrName}` | `deleteRetrieversConfigurations(configIdOrName, retrieverIdOrName, opts?)` | `deleteRetrieversConfigurations(retrieverIdOrName, configIdOrName, opts?)` |
| 8 | `machineLearning.getRetrieversConfigurations` | `GET /ssot/machine-learning/retrievers/{retrieverIdOrName}/configurations/{retrieverConfigurationIdOrName}` | `getRetrieversConfigurations(configIdOrName, retrieverIdOrName, opts?)` | `getRetrieversConfigurations(retrieverIdOrName, configIdOrName, opts?)` |
| 9 | `machineLearning.patchRetrieversConfigurations` | `PATCH /ssot/machine-learning/retrievers/{retrieverIdOrName}/configurations/{retrieverConfigurationIdOrName}` | `patchRetrieversConfigurations(configIdOrName, retrieverIdOrName, body, opts?)` | `patchRetrieversConfigurations(retrieverIdOrName, configIdOrName, body, opts?)` |
| 10 | `profile.getByGet` | `GET /ssot/profile/{dataModelName}/{id}` | `getByGet(id, dataModelName, params?, opts?)` | `getByGet(dataModelName, id, params?, opts?)` |
| 11 | `profile.getGet` | `GET /ssot/profile/{dataModelName}/{id}/{childDataModelName}` | `getGet(childDataModelName, dataModelName, id, params?, opts?)` | `getGet(dataModelName, id, childDataModelName, params?, opts?)` |
| 12 | `profile.getCalculatedInsights` | `GET /ssot/profile/{dataModelName}/{id}/calculated-insights/{ciName}` | `getCalculatedInsights(ciName, dataModelName, id, params?, opts?)` | `getCalculatedInsights(dataModelName, id, ciName, params?, opts?)` |
| 13 | `universalIdLookup.get` | `GET /ssot/universalIdLookup/{entityName}/{dataSourceId}/{dataSourceObjectId}/{sourceRecordId}` | `get(sourceRecordId, dataSourceId, dataSourceObjectId, entityName, opts?)` | `get(entityName, dataSourceId, dataSourceObjectId, sourceRecordId, opts?)` |

*(Note: `universalIdLookup.lookup(entityName, dataSourceId, dataSourceObjectId, sourceRecordId)` already used URL order and remains unchanged.)*

### Before / After Examples

```ts
// 1. connections.postActions
// Before (0.6.x):
await client.connections.postActions("test", "1WM...", body);
// After (0.7.0):
await client.connections.postActions("1WM...", "test", body);

// 2. dataGraphs.getDataByGet
// Before (0.6.x):
await client.dataGraphs.getDataByGet("rec-123", "Individual_DG");
// After (0.7.0):
await client.dataGraphs.getDataByGet("Individual_DG", "rec-123");

// 3 & 4. dataKits.listDependencies / getDeploymentStatus
// Before (0.6.x):
await client.dataKits.listDependencies("AccountDmo", "SalesKit", { componentType: "DataModelObject" });
await client.dataKits.getDeploymentStatus("AccountDmo", "SalesKit");
// After (0.7.0):
await client.dataKits.listDependencies("SalesKit", "AccountDmo", { componentType: "DataModelObject" });
await client.dataKits.getDeploymentStatus("SalesKit", "AccountDmo");

// 5. dataModelObjects.patchMappingsFieldMappings
// Before (0.6.x):
await client.dataModelObjects.patchMappingsFieldMappings("Severity__c_fieldmap_Severity__c", "MyDlo_map_MyDmo", body, { dataspace: "default" });
// After (0.7.0):
await client.dataModelObjects.patchMappingsFieldMappings("MyDlo_map_MyDmo", "Severity__c_fieldmap_Severity__c", body, { dataspace: "default" });

// 6. dataSpaces.getMembers
// Before (0.6.x):
await client.dataSpaces.getMembers("Account__dlm", "default");
// After (0.7.0):
await client.dataSpaces.getMembers("default", "Account__dlm");

// 7, 8 & 9. machineLearning.{delete,get,patch}RetrieversConfigurations
// Before (0.6.x):
await client.machineLearning.getRetrieversConfigurations("cfg-1", "ret-1");
await client.machineLearning.patchRetrieversConfigurations("cfg-1", "ret-1", body);
await client.machineLearning.deleteRetrieversConfigurations("cfg-1", "ret-1");
// After (0.7.0):
await client.machineLearning.getRetrieversConfigurations("ret-1", "cfg-1");
await client.machineLearning.patchRetrieversConfigurations("ret-1", "cfg-1", body);
await client.machineLearning.deleteRetrieversConfigurations("ret-1", "cfg-1");

// 10, 11 & 12. profile.{getByGet,getGet,getCalculatedInsights}
// Before (0.6.x):
await client.profile.getByGet("ind-1", "ssot__Individual__dlm");
await client.profile.getGet("ssot__ContactPointEmail__dlm", "ssot__Individual__dlm", "ind-1");
await client.profile.getCalculatedInsights("LTV__cio", "ssot__Individual__dlm", "ind-1");
// After (0.7.0):
await client.profile.getByGet("ssot__Individual__dlm", "ind-1");
await client.profile.getGet("ssot__Individual__dlm", "ind-1", "ssot__ContactPointEmail__dlm");
await client.profile.getCalculatedInsights("ssot__Individual__dlm", "ind-1", "LTV__cio");

// 13. universalIdLookup.get
// Before (0.6.x):
await client.universalIdLookup.get("src-rec-1", "ds-1", "dso-1", "Individual");
// After (0.7.0):
await client.universalIdLookup.get("Individual", "ds-1", "dso-1", "src-rec-1");
```
