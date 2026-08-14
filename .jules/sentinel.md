## 2025-02-28 - Plaintext Password Logging in Frontend
**Vulnerability:** User passwords were leaked in plaintext directly to the browser console logs during the profile password update handler.
**Learning:** Hardcoded debugging statements or simple informational logs can easily capture and expose highly sensitive user data (e.g. credentials) in client-accessible logs.
**Prevention:** Mask, hash, or completely omit sensitive input arguments (such as passwords, credit cards, or tokens) from logging or error messages. Use a secure design process to review log payloads.

## 2026-08-14 - Lack of Backend Input Validation and Uniqueness Checks in User Management
**Vulnerability:** The `/api/users` POST and PUT endpoints accepted unchecked username formatting, overly long inputs, duplicate usernames, and invalid role IDs, enabling Potential Denials of Service (DoS) and authentication/role state desyncs.
**Learning:** Even internal/managerial API endpoints can lead to data pollution, role privilege discrepancies, or resource exhaustion if input constraints (uniqueness, character whitelist, length limits) are not verified on the backend.
**Prevention:** Implement strict regex formatting, parameter type, and length validation at the router level. Ensure unique field constraints are checked against existing data store records before writing changes.
