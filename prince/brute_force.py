import socket
import sys
import time

def simulate_bruteforce(target_ip):
    print(f"\n" + "="*50)
    print(f"🚀 NIDS DEMO: BRUTE FORCE ATTACK")
    print(f"🎯 TARGET : {target_ip}:80")
    print("="*50)
    
    # Send 60 packets. Total volume 60 (>= 40) triggers 'Brute Force' label.
    for i in range(60):
        try:
            payload = f"USER admin\nPASS pass{i}\n"
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.settimeout(0.5)
            s.connect((target_ip, 80))
            s.send(payload.encode('utf-8'))
            s.close()
            if (i+1) % 15 == 0:
                print(f"[*] Password attempt {i+1}/60 sent...")
            time.sleep(0.01)
        except:
            break
    print(f"\n✅ Brute Force Pulse Complete. Check NIDS Dashboard.")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python brute_force.py [NIDS_IP]")
        sys.exit()
    simulate_bruteforce(sys.argv[1])