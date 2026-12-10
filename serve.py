import http.server
import socketserver
import socket
import os
import sys
import mimetypes

PORT = int(os.environ.get("PORT", 8090))
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

mimetypes.init()
mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('application/javascript', '.mjs')
mimetypes.add_type('text/css', '.css')
mimetypes.add_type('text/html', '.html')
mimetypes.add_type('image/jpeg', '.jpg')
mimetypes.add_type('image/png', '.png')
mimetypes.add_type('image/svg+xml', '.svg')


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def guess_type(self, path):
        clean_path = path.split('?')[0].split('#')[0]
        if clean_path.endswith('.js') or clean_path.endswith('.mjs'):
            return 'application/javascript'
        if clean_path.endswith('.css'):
            return 'text/css'
        return super().guess_type(clean_path)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


if __name__ == "__main__":
    os.chdir(DIRECTORY)
    local_ip = get_local_ip()
    print("=" * 64)
    print("  THE PHYSICS OF THEOPHANY — RIGOROUS EDITION XR OBSERVATORY")
    print("=" * 64)
    print(f"  Local PC Browser : http://localhost:{PORT}")
    print(f"  VR Headset / LAN : http://{local_ip}:{PORT}")
    print("=" * 64)
    server = ThreadedHTTPServer(("", PORT), Handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        server.shutdown()
        sys.exit(0)
