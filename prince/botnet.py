import socket
import sys
import time
import random

def simulate_botnet(target_ip):
    print(f"\n" + "="*50)
    print(f"🚀 NIDS DEMO: BOTNET (C&C HEARTBEAT)")
    print(f"🎯 TARGET : {target_ip}:8080")
    print("="*50)
    
    # Port 8080 = Botnet ARES label.
    for i in range(40):
        try:
            msg = f"BOT_STATUS_{random.randint(100,999)}"
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.sendto(msg.encode('utf-8'), (target_ip, 8080))
            s.close()
            if (i+1) % 10 == 0:
                print(f"[*] Heartbeat {i+1}/40 sent...")
            time.sleep(0.02) # Rapid fire
        except:
            break
    print(f"\n✅ Botnet Heartbeats Complete.")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python simulate_botnet.py [NIDS_IP]")
        sys.exit()
    simulate_botnet(sys.argv[1])
    print("\n✅ Sequence Finished.")