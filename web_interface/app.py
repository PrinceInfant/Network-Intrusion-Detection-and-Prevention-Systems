from flask import Flask, jsonify, request
from flask_cors import CORS
import threading
import time
import sys
import os

# Add parent directory to path to import realtime_sniffer
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import realtime_sniffer



app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend


@app.route('/api/attacks', methods=['GET'])
def get_attacks():
    # Sync with real Windows Firewall state to ensure the repository is accurate
    realtime_sniffer.sync_blocked_ips()
    
    is_running = monitoring_thread is not None and monitoring_thread.is_alive()
    
    with realtime_sniffer.alert_lock:
        data = {
            "alerts": list(realtime_sniffer.recent_alerts),
            "stats": {
                "total_traffic": realtime_sniffer.stats["total_traffic"],
                "total_attacks": realtime_sniffer.stats["total_attacks"],
                "benign_count": realtime_sniffer.stats["total_traffic"] - realtime_sniffer.stats["total_attacks"],
                "attacks_by_type": realtime_sniffer.stats["attacks_by_type"]
            },
            "blocked_ips": sorted(list(realtime_sniffer.BLOCKED_IPS)),
            "is_monitoring": is_running 
        }
    return jsonify(data)

@app.route('/api/unblock', methods=['POST'])
def unblock_ip_route():
    try:
        data = request.json
        ip = data.get('ip')
        print(f"[API] Received unblock request for IP: {ip}")
        
        if not ip:
            return jsonify({"status": "error", "message": "IP is required"}), 400
        
        success = realtime_sniffer.unblock_ip(ip)
        if success:
            return jsonify({"status": "success", "message": f"IP {ip} unblocked"})
        else:
            return jsonify({"status": "error", "message": f"Firewall mitigation failed. Ensure terminal is running as Administrator."}), 500
    except Exception as e:
        print(f"[API Error] /api/unblock exception: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

monitoring_thread = None

@app.route('/api/monitor/start', methods=['POST'])
def start_monitor():
    global monitoring_thread
    
    # If a thread is alive, check if it's supposed to be stopping
    if monitoring_thread and monitoring_thread.is_alive():
        if realtime_sniffer.stop_sniffer_flag:
            # It's currently stopping, wait a moment for it to die
            monitoring_thread.join(timeout=2)
            if monitoring_thread.is_alive():
                return jsonify({"status": "error", "message": "System is still shutting down. Please wait."}), 400
        else:
            return jsonify({"status": "error", "message": "Monitoring is already running"}), 400
    
    realtime_sniffer.stop_sniffer_flag = False
    realtime_sniffer.reset_stats() 
    monitoring_thread = threading.Thread(target=realtime_sniffer.start_realtime_nids, daemon=True)
    monitoring_thread.start()
    return jsonify({"status": "success", "message": "Monitoring started"})

@app.route('/api/monitor/stop', methods=['POST'])
def stop_monitor():
    realtime_sniffer.stop_sniffer_flag = True
    return jsonify({"status": "success", "message": "Stop signal sent"})

if __name__ == '__main__':
    # We no longer auto-start the sniffer here, let the user trigger it from UI
    print("Starting Flask server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
