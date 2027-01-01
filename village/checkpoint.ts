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

// Prepare the recovery copy between saves. Only a synchronous commit writes
// storage. On a quick second save or unsupported browser, pack on demand.
export function checkpointCache() {
  let source: string | undefined, packed: string | undefined;
  let timer: number | undefined;
  async function prepare() {
    const raw = source;
    if (!raw) return;
    try {
      const stream = new Blob([raw])
        .stream()
        .pipeThrough(new CompressionStream("gzip"));
      const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
      if (source === raw) packed = prefix + btoa(strFromU8(bytes, true));
    } catch {
      // The synchronous encoder remains available.
    }
  }
  return {
    schedule(raw: string) {
      if (
        typeof window === "undefined" ||
        typeof CompressionStream === "undefined"
      )
        return;
      window.clearTimeout(timer);
      source = undefined;
      packed = undefined;
      if (raw.length >= 65536) {
        source = raw;
        timer = window.setTimeout(prepare, 120);
      }
    },
    get(raw: string) {
      return raw === source && packed !== undefined
        ? packed
        : packPrevious(raw);
    },
  };
}
