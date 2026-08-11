## 2025-02-28 - Plaintext Password Logging in Frontend
**Vulnerability:** User passwords were leaked in plaintext directly to the browser console logs during the profile password update handler.
**Learning:** Hardcoded debugging statements or simple informational logs can easily capture and expose highly sensitive user data (e.g. credentials) in client-accessible logs.
**Prevention:** Mask, hash, or completely omit sensitive input arguments (such as passwords, credit cards, or tokens) from logging or error messages. Use a secure design process to review log payloads.
