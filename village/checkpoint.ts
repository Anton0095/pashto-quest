import { gzipSync, gunzipSync, strFromU8, strToU8 } from "fflate";
// Main save and manual exports remain plain JSON. Only the private previous
// copy gets packed, so the pair fits within typical Web Storage quotas.
const prefix = "gzip1:";
export function packPrevious(json: string) {
  if (json.length < 65536) return json;
  return prefix + btoa(strFromU8(gzipSync(strToU8(json), { level: 1 }), true));
}
export function unpackPrevious(value: string) {
  if (!value.startsWith(prefix)) return value;
  const bytes = strToU8(atob(value.slice(prefix.length)), true);
  const size = new DataView(
    bytes.buffer,
    bytes.byteOffset,
    bytes.length,
  ).getUint32(bytes.length - 4, true);
  if (size > 6 * 1024 * 1024) throw Error("Recovery file too large");
  return strFromU8(gunzipSync(bytes, { out: new Uint8Array(size) }));
}
