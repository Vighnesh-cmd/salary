#!/usr/bin/env python3
import http.server
import socketserver
import os

PORT = 8000
Handler = http.server.SimpleHTTPRequestHandler

os.chdir(os.path.dirname(os.path.abspath(__file__)))

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"Server running at http://0.0.0.0:{PORT}/")
    print(f"Open your phone browser and go to: http://<YOUR_COMPUTER_IP>:{PORT}")
    print("To find your computer IP, run: ipconfig getifaddr en0")
    httpd.serve_forever()
