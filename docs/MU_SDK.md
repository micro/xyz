# Building with Mu

Before selecting an implementation, identify who owns the data, which actions need permission and whether multiple people benefit from live access. Check the target Mu version. Read [sandbox methods](https://github.com/micro/mu/blob/main/service/apps/sandbox.go), [app dispatch policy](https://github.com/micro/mu/blob/main/service/apps/sdk_service.go) and the relevant [service Spec and request/response types](https://github.com/micro/mu/tree/main/service). Inspect the actual app frame when available.

```js
async function hasMethod(name, method) {
  if (typeof window.mu?.services !== "function") return false;
  try {
    const available = await window.mu.services();
    return available.some(s => s.name === name &&
      s.methods.includes(method.toLowerCase()));
  } catch {
    return false;
  }
}
```

Call the verified method with await window.mu.service(name, method, args). Handle denied permission, login, credits, timeout and empty results. Discovery is a hint. The server authorizes each call. Never probe by performing a write. Test with a real response or a schema-matched fixture and report which you used.

| Job | Use |
| --- | --- |
| Small solo settings or progress | shared/storage.js or await mu.store.set(key, value). Surface failures. |
| Per-app records | mu.db.create(collection, data), list, get, update, del. Default private. Public records are not private collaboration. |
| Existing domain data | Use permitted service methods. Keep canonical data in Mu. |
| Static use | Provide honest local-only behavior or a clear unavailable state. |
| Shared work | Check [Mu session delivery](https://github.com/micro/mu/blob/main/docs/APP_SESSIONS.md) and https://github.com/micro/xyz/issues/54. Proposed methods are not available until verified. |

Keep ordinary app links separate from shared data. Never put private state or credentials in a URL. Avoid custom sockets, separate backends and polling public records to emulate missing capabilities. Link a Mu issue for reusable gaps.

For every relevant change record the service/method, evidence of availability, permission boundary, fallback and test results in the PR. Test signed out, signed in and denied. For live features also test two independent clients, late join, conflicting edits, resume and removal. Preserve solo use and rebuild generated HTML per CONTRIBUTING.md.
