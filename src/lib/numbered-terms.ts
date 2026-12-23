/** Terms whose digits are part of the word, so names ending in them do not form a series (`sha1` and `sha256`). */
const TERMS = new Set([
  "md4", "md5", "sha1", "sha224", "sha256", "sha384", "sha512", "crc16", "crc32", "crc64",
  "utf7", "utf8", "utf16", "utf32", "ucs2", "base16", "base32", "base36", "base58", "base62", "base64", "base85",
  "int8", "int16", "int32", "int64", "int128", "uint8", "uint16", "uint32", "uint64", "uint128", "float16", "float32",
  "float64", "bigint64", "biguint64", "u8", "u16", "u32", "u64", "i8", "i16", "i32", "i64", "f32", "f64",
  "x86", "x64", "amd64", "arm64", "aarch64", "win32", "win64", "ipv4", "ipv6", "http1", "http2", "http3", "oauth1",
  "oauth2", "h264", "h265", "vp8", "vp9", "av1", "mp3", "mp4", "s3", "ec2", "vec2", "vec3", "vec4", "mat2", "mat3",
  "mat4", "es5", "es6", "html5", "css3", "ie11", "p2p", "b2b", "e2e",
]);

const VERSIONED_TERM = /^(es|ecma|es20)\d+$/;

/** Whether the digits of `word`, in lower case, are part of a term (`sha256`, `es2015`) rather than a number added to a name. */
export function isNumberedTerm(word: string): boolean {
  return TERMS.has(word) || VERSIONED_TERM.test(word);
}
