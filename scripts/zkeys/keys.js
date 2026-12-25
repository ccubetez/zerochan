import {blake2b} from '@noble/hashes/blake2.js';
import {hexToBytes} from '@noble/hashes/utils.js';
import bs58check from 'bs58check';

// Micheline int tag, then signed Zarith. The first byte reserves a sign bit.
function nat(value) {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new TypeError('Expected a safe natural number');
  if (!['number', 'bigint', 'string'].includes(typeof value) || !/^(?:0|[1-9][0-9]*)$/.test(String(value))) throw new TypeError('Expected a natural number');
  let n = BigInt(value);
  let byte = Number(n & 63n);
  const bytes = [0];
  for (n >>= 6n; n; n >>= 7n) {
    bytes.push(byte | 128);
    byte = Number(n & 127n);
  }
  bytes.push(byte);
  return bytes;
}

// Micheline string tag, then a big-endian byte count and UTF-8 data.
function string(value) {
  const bytes = new TextEncoder().encode(value);
  const n = bytes.length;
  return [1, n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...bytes];
}

// PACK starts with 05. 07 07 is a Pair with two arguments and no annotations.
// Pass numbers or bigints for the first nat in a pair, strings select (string,nat).
export function key(value) {
  if (Array.isArray(value) && value.length !== 2) throw new TypeError('Expected a pair');
  const data = Array.isArray(value)
    ? [5, 7, 7, ...(typeof value[0] === 'string' ? string(value[0]) : nat(value[0])), ...nat(value[1])]
    : [5, ...nat(value)];
  const digest = blake2b(Uint8Array.from(data), {dkLen:32});
  return bs58check.encode(Uint8Array.of(13, 44, 64, 27, ...digest));
}

// RPC optimized Michelson address bytes, without entrypoint or PACK wrapper.
export function address(hex) {
  if (typeof hex !== 'string' || !/^[0-9a-f]{44}$/i.test(hex)) throw new TypeError('Expected 22 address bytes');
  const bytes = hexToBytes(hex);
  if (bytes[0] === 0 && bytes[1] <= 4) {
    const tag = [159, 161, 164, 166, 169][bytes[1]];
    return bs58check.encode(Uint8Array.of(6, 161, tag, ...bytes.subarray(2)));
  }
  const prefix = {1:[2, 90, 121], 3:[6, 124, 117], 4:[1, 23, 224, 125]}[bytes[0]];
  if (!prefix || bytes[21] !== 0) throw new TypeError('Invalid address tag or padding');
  return bs58check.encode(Uint8Array.of(...prefix, ...bytes.subarray(1,21)));
}
