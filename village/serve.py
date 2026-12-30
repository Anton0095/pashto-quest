"""Optional loopback launcher. Serves only the self-contained game, with no upload handler."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

GAME = Path(__file__).with_name("Saykanda.html").read_bytes()


class Game(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path not in ("/", "/Saykanda.html"):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(GAME)))
        self.send_header("Cache-Control", "no-store")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
            "img-src data: blob:; media-src data: blob:; frame-ancestors 'none'",
        )
        self.end_headers()
        self.wfile.write(GAME)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8174), Game) as server:
        print(
            "Open http://127.0.0.1:8174/ in your browser. Stop with Ctrl+C.", flush=True
        )
        server.serve_forever()
