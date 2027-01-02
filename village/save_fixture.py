"""Independent reader for test assertions on both browser save formats."""
import base64
import gzip
import json


def unpack(raw):
    if isinstance(raw, str) and raw.startswith("gzip1:"):
        return json.loads(gzip.decompress(base64.b64decode(raw[6:], validate=True)))
    return raw


def read_slot(raw):
    state = unpack(raw) if raw.startswith("gzip1:") else json.loads(raw)
    state["education"] = unpack(state["education"])
    return state


def stored(page, key):
    return read_slot(page.evaluate("key=>localStorage.getItem(key)", key))
