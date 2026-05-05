from scapy.all import conf
for iface in conf.ifaces.values():
    print(f"Desc: {iface.description} | IP: {iface.ip} | Name: {iface.name}")
