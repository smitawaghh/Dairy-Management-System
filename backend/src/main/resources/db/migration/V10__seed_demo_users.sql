-- Seeds two intentionally PUBLIC demo accounts for the portfolio deployment
-- of this application. Credentials are documented in README.md because they
-- are meant to be public — never seed real/personal credentials this way.
--
--   admin_demo    / DemoAdmin@2026     (role ADMIN)
--   operator_demo / DemoOperator@2026  (role OPERATOR)
--
-- Password hashes are BCrypt (cost factor 10), generated offline with the
-- project's own spring-security-crypto dependency — never stored/verified
-- as plaintext. ON CONFLICT makes this safe to re-run without creating
-- duplicate rows or erroring if a username already exists.
INSERT INTO app_users (username, password_hash, role, active)
VALUES
    ('admin_demo',    '$2a$10$NCD3gicqAdQD0p/PMtVaWu6WJS3ssC5SisL7ANG0Y7BkEDi5GUM0G', 'ADMIN',    TRUE),
    ('operator_demo', '$2a$10$tASl2toTnmtCdKOy7wdo4.X3qQ37mm4Lvj.XVYZURKv5rO4pnssfm', 'OPERATOR', TRUE)
ON CONFLICT (username) DO NOTHING;
