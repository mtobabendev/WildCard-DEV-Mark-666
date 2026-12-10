# Ask Penny deployment provider discovery

The same-origin GET /api/penny returns a non-secret JSON provider descriptor with Cache-Control: no-store.
The public cloud relay returns {"provider":"gemini"}; PennyzLair's native API router returns {"provider":"local-pi"} for the main site hostnames. The Pi uses the existing offline llama-server and local adapter; no request is silently retried against a cloud provider.

On PennyzLair, update the native router before deploying this frontend. After resolving the known host/path route and before its method guard, handle GET for /api/penny with res.json({provider:'local-pi'}). Restrict this to the existing localPenny route. Keep the existing POST validation, origin check, rate limit and inference adapter unchanged. The public relay must not expose the local inference service.

The local provider accepts up to four messages, 500 characters per message and 1200 characters total. The UI preserves the latest user message and only uses history that fits. Browser-memory enrichment that exceeds the local input limit is omitted. External AI and live information still require connectivity. Local responses do not provide automatic access to private accounts or PennyCore.

Verify both the Ask Penny widget and thought-bubble chat against the Pi, then verify the hosted cloud path separately. A failed provider discovery or inference request fails closed. No provider keys belong in frontend assets.
