import socket

def check_port(host, port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(1)
        try:
            s.connect((host, port))
            print(f"CONNECTED to {host}:{port}")
            return True
        except Exception as e:
            print(f"FAILED to connect to {host}:{port}: {e}")
            return False

print("Checking IPv4 loopback:")
check_port('127.0.0.1', 8000)

print("\nChecking IPv6 loopback:")
check_port('::1', 8000)

print("\nChecking localhost:")
check_port('localhost', 8000)
