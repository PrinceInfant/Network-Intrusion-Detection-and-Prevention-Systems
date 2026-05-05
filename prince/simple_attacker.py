import socket
import threading
import sys
import time

def attack(target_ip, target_port, num_packets):
    # This sends a specific number of packets to simulate an attack
    message = f"GET / HTTP/1.1\r\nHost: {target_ip}\r\nConnection: keep-alive\r\n\r\n"
    packets_sent = 0
    
    while packets_sent < num_packets:
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.settimeout(1)
            s.connect((target_ip, target_port))
            s.send(message.encode('utf-8'))
            s.close()
            packets_sent += 1
            # Reduced printing to keep the terminal clean
            if packets_sent % 20 == 0:
                print(f"[*] {threading.current_thread().name}: Progress {packets_sent}/{num_packets}")
        except Exception:
            # If we get a connection error, it often means the NIDS firewall block is active!
            print(f"[!] {threading.current_thread().name}: Connection Failed - IP likely BLOCKED by NIDS.")
            break 

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python simple_attacker.py [TARGET_IP]")
        sys.exit()
    
    target = sys.argv[1]
    packets_per_thread = 100  # Default: 100 packets per thread
    thread_count = 50        # Default: 50 threads (Total 5,000 packets)
    port = 80 
    
    print(f"\n" + "="*50)
    print(f"🚀 NIDS STRESS TEST: STARTING ATTACK")
    print(f"🎯 TARGET IP : {target}")
    print(f"🧵 THREADS   : {thread_count}")
    print(f"📦 PKTS/THR  : {packets_per_thread}")
    print(f"📈 TOTAL PKTS: {packets_per_thread * thread_count}")
    print("="*50)
    print("\nCheck your Audit Ledger - detection should happen shortly...\n")
    
    threads = []
    for i in range(thread_count):
        t = threading.Thread(target=attack, args=(target, port, packets_per_thread), name=f"Thread-{i+1:02}")
        t.daemon = True
        t.start()
        threads.append(t)
    
    # Wait for completion
    for t in threads:
        try:
            t.join(timeout=0.1) # Small timeout to allow keyboard interrupt
        except KeyboardInterrupt:
            print("\n[!] Attack stopped by user.")
            sys.exit()
            
    print(f"\n✅ ATTACK SEQUENCE COMPLETE.")