import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
export function pack(list) {
  const records = {};
  for (const row of list) {
    const {
      id,
      speaker,
      ps,
      status,
      filename,
      license,
      performer,
      reviewer,
      reviewDate,
      sha256,
    } = row;
    if (!id || !speaker || !ps || Object.hasOwn(records, id))
      throw Error("Missing fields or duplicate dialogue " + id);
    if (status === "missing") {
      records[id] = { speaker, ps, status };
      continue;
    }
    if (
      status !== "reviewed" ||
      ![reviewer, reviewDate, license, performer].every(
        (s) => typeof s === "string" && s.trim(),
      ) ||
      !filename ||
      !/^[-a-zA-Z0-9_]+\.mp3$/.test(filename)
    )
      throw Error("Incomplete review for " + id);
    const bytes = readFileSync("recordings/" + filename);
    if (
      !bytes.length ||
      createHash("sha256").update(bytes).digest("hex") !== sha256
    )
      throw Error("Recording checksum mismatch " + id);
    records[id] = {
      ...row,
      src: "data:audio/mpeg;base64," + bytes.toString("base64"),
    };
  }
  return records;
}
