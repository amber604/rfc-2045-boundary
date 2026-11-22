import { randomBytes } from 'node:crypto';

/**
 * Generates a MIME multipart boundary string that is guaranteed not to appear
 * in the provided payload.
 *
 * RFC 2045 requires that the boundary delimiter not appear in the encapsulated
 * part. We satisfy this by generating random candidate boundaries until one is
 * not found as a substring of the payload. The probability of a collision is
 * negligible for a 32-byte random boundary, but we check anyway so the guarantee
 * is absolute.
 *
 * The boundary is a string of 32 random bytes encoded as lowercase hexadecimal
 * (64 characters). This is compatible with the RFC's "boundary" ABNF production,
 * which allows any character except whitespace and certain specials, and is
 * long enough to make accidental collisions astronomically unlikely.
 *
 * @param {Buffer|Uint8Array|string} payload - The content that will be enclosed
 *   in the multipart body. If a string is given, it is interpreted as UTF-8.
 * @returns {string} A boundary string that does not occur in the payload.
 * @throws {TypeError} If payload is not a Buffer, Uint8Array, or string.
 */
export function generateBoundary(payload) {
  let payloadBuffer;
  if (typeof payload === 'string') {
    payloadBuffer = Buffer.from(payload, 'utf8');
  } else if (Buffer.isBuffer(payload)) {
    payloadBuffer = payload;
  } else if (payload instanceof Uint8Array) {
    payloadBuffer = Buffer.from(payload);
  } else {
    throw new TypeError('payload must be a string, Buffer, or Uint8Array');
  }

  // The boundary must not appear in the payload. We use a loop to handle the
  // (vanishingly unlikely) case of a collision. There is no upper bound on
  // iterations because the probability of repeated collisions is zero in
  // practice; if it ever happened, the loop would eventually find a unique one.
  for (;;) {
    const candidate = randomBytes(32).toString('hex');
    if (!boundaryAppearsIn(candidate, payloadBuffer)) {
      return candidate;
    }
  }
}

/**
 * Checks whether a boundary string appears anywhere in the payload.
 *
 * This is a helper used by {@link generateBoundary} and is exported for testing
 * and for callers who want to verify an existing boundary.
 *
 * @param {string} boundary - The boundary string to search for.
 * @param {Buffer|Uint8Array|string} payload - The content to search in.
 * @returns {boolean} True if the boundary occurs in the payload.
 * @throws {TypeError} If boundary is not a string or payload is not a
 *   Buffer, Uint8Array, or string.
 */
export function boundaryAppearsIn(boundary, payload) {
  if (typeof boundary !== 'string') {
    throw new TypeError('boundary must be a string');
  }
  let payloadBuffer;
  if (typeof payload === 'string') {
    payloadBuffer = Buffer.from(payload, 'utf8');
  } else if (Buffer.isBuffer(payload)) {
    payloadBuffer = payload;
  } else if (payload instanceof Uint8Array) {
    payloadBuffer = Buffer.from(payload);
  } else {
    throw new TypeError('payload must be a string, Buffer, or Uint8Array');
  }
  return payloadBuffer.includes(boundary, 'utf8');
}
