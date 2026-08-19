# request_capability

The canonical abstraction:

```
request_capability(capability, artifact, constraints, evidence_policy)
```

Meaning:

An authorized participant requested capability `X` against artifact `Y`
under contract `Z`.

It is not:

```
ask_grok()
ask_chatgpt()
github.create_issue()
```

Those are adapter operations. They may appear only after capability
resolution, and writes only after a grant.

## Access surfaces

`mcp | api | sdk | ui`

Same intent shape. The surface is not authority.

Current implementation: UI only (`access: "ui"`).
MCP, API, and SDK are specified, not served.
