# rfc-2045-boundary

Generates MIME multipart boundary strings that are guaranteed not to appear in the enclosed payload.

## Usage

```js
import { generateBoundary } from 'rfc-2045-boundary';

const payload = 'Hello, world!';
const boundary = generateBoundary(payload);

console.log(boundary);
// e.g. "a1b2c3d4e5f6..." (64 hex characters)
```

## Why this exists

When constructing a MIME multipart message (RFC 2045), the boundary delimiter must not appear anywhere in the encapsulated part. If it does, the parser will split the message at the wrong place. Many libraries generate a boundary from a timestamp or a simple counter, which can collide with payload data in rare but real cases. This library generates a cryptographically random 64-character hexadecimal string and verifies it against the payload, looping until a non-colliding boundary is found. The trade-off is a small amount of extra computation (one random draw and one substring search) in exchange for a hard guarantee.

## Edge case

The function accepts strings, Buffers, and Uint8Arrays. If you pass a string, it is interpreted as UTF-8. If your payload is binary and you pass a string, the boundary check may not match the actual bytes you intend to send. Always pass a Buffer or Uint8Array for binary payloads.

## API

### `generateBoundary(payload)`

Returns a boundary string not present in `payload`.

- `payload`: `string | Buffer | Uint8Array`
- Returns: `string` (64 lowercase hex characters)
- Throws: `TypeError` if `payload` is not one of the accepted types.

### `boundaryAppearsIn(boundary, payload)`

Returns `true` if `boundary` occurs in `payload`.

- `boundary`: `string`
- `payload`: `string | Buffer | Uint8Array`
- Returns: `boolean`
- Throws: `TypeError` if `boundary` is not a string or `payload` is not one of the accepted types.

## Performance

The window keeps a bounded buffer, so `push` is constant time and memory does not
grow with the length of the stream. `peak` and `trough` are linear in the window
size, which is the trade that keeps `push` cheap.

