import socket
import sys
import time

def simulate_portscan(target_ip):
    print(f"\n" + "="*50)
    print(f"🚀 NIDS DEMO: PORTSCAN")
    print(f"🎯 TARGET : {target_ip} (Ports 70-100)")
    print("="*50)
    
    # Ports 70-110 = PortScan label.
    for port in range(70, 101):
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.settimeout(0.05)
            s.connect_ex((target_ip, port))
            s.close()
            if port % 10 == 0:
                print(f"[*] Probing Port {port}...")
            time.sleep(0.01)
        except:
            pass
    print(f"\n✅ Portscan Sweep Complete. Check NIDS Dashboard.")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python port_scan.py [NIDS_IP]")
        sys.exit()
    simulate_portscan(sys.argv[1])