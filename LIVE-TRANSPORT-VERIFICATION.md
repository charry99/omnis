# Live Transport Verification
Socket options verified: hostname is validated IP, servername original hostname, Host original host, rejectUnauthorized true. Malformed DNS fails closed.
Not verified live: real TLS certificate, socket destination under real DNS rebinding, expired cert.
