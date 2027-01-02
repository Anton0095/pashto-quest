"""Assemble the owner-only RC1 from the pinned, already tested village build."""
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

docs = Path(__file__).resolve().parent
root = docs.parents[1]
village = root / "village"
name = "Saykanda-1.0.0-rc.1"
runtime = "2a90dd10e756196fd36dd1e90c40324eab47d95b5837750aa4c4219d46c58b63"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_language():
    def data(filename):
        return json.loads((root / "content" / (filename + ".json")).read_bytes())

    entries = data("LIBRARY_LEXICON")["entries"]
    phrases = data("FIXED_PHRASES")["phrases"]
    tutorial = data("TUTORIAL_PROMPTS")
    candidates = data("DISTRICT_VOCABULARY_CANDIDATES")["candidates"]
    excluded = [c for c in candidates if not c["selectedForExpansion"]]
    require(Counter(c["reviewStatus"] for c in excluded) == {"needsNativeTranslation": 59, "retired": 1}
            and not any(c.get("promotedLemmaId") for c in excluded),
            "Check candidate boundary")
    require(len(entries) == len({e["lemmaId"] for e in entries}) == 473, "Base identity")
    require(len(phrases) == 18 and all(e["reviewStatus"] == "user_approved"
                                      for e in entries + phrases), "Check approval scope")
    require(len(tutorial["prompts"]) == 2 and tutorial["approval"]["status"] == "user_approved"
            and not tutorial["approval"]["nativeCertificationClaimed"], "Tutorial scope")
    forms = [f for e in entries for f in e["forms"]]
    expected = [(f["formId"], f["pashto"]) for f in forms]
    expected.extend((e["id"], e["pashto"]) for e in phrases + tutorial["prompts"])
    with (docs / "recordings.csv").open(encoding="utf-8", newline="") as source:
        inventory = list(csv.DictReader(source))
    require(sorted(expected) == sorted((r["stable_id"], r["ps"]) for r in inventory),
            "Static recording inventory differs from text sources")
    voices = json.loads((village / "voices.json").read_bytes())
    require(all(r["status"] == "missing" for r in inventory + voices), "Check voice review")
    print("PASS 473 base IDs, 18 phrases, 2 scoped prompts, 59 awaiting translation and one retired candidate excluded")
    print("Form metadata", dict(Counter(f["reviewStatus"] for f in forms)))
    print(len(inventory), "static inventory rows and", len(voices), "starter voice requests missing")


def package(directory):
    files = {}
    for folder, names in [
        (village, ["Saykanda.html", "serve.py", "THREE-LICENSE.txt", "FFLATE-LICENSE.txt"]),
        (docs / "rc1", ["START-HERE.txt", "PLAY.txt", "RELEASE-NOTES.txt",
                        "KNOWN-LIMITATIONS.txt", "OWNER-CHECKLIST.txt"]),
    ]:
        for filename in names:
            files[filename] = (folder / filename).read_bytes()
    require(sha256(files["Saykanda.html"]).hexdigest() == runtime, "Untested runtime")
    files["SHA256SUMS.txt"] = "".join(
        f"{sha256(blob).hexdigest()}  {path}\n" for path, blob in files.items()
    ).encode()
    directory.mkdir(parents=True, exist_ok=True)
    path = directory / (name + ".zip")
    with ZipFile(path, "x") as archive:
        for key, blob in files.items():
            info = ZipInfo(key)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, blob, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as archive:
        require(archive.testzip() is None and archive.namelist() == list(files), "Archive layout")
        for key, blob in files.items():
            require(archive.read(key) == blob, key)
            print("PASS", key, len(blob), sha256(blob).hexdigest())
    checksum = sha256(path.read_bytes()).hexdigest() + "  " + path.name
    with path.with_suffix(".zip.sha256").open("x", encoding="ascii", newline="\n") as out:
        out.write(checksum + "\n")
    print("ZIP", path.stat().st_size, checksum)


if __name__ == "__main__":
    check_language()
    package(Path(sys.argv[1]))
