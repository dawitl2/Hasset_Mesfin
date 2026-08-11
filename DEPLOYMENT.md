# Ethio telecom / Plesk deployment

## Build the release

1. Copy `deployment-config.example.json` to `deployment-config.json`.
2. Enter the MySQL host, port, database name, database user, database password, a non-default CMS username, a strong initial CMS password, the final public HTTPS URL, and the private booking recipient email. SMTP is optional.
3. From PowerShell in the project root, run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\build-release.ps1
   ```

The command lints and exports the frontend, validates PHP, generates protected configuration and private tokens, and produces `dist/out.zip`. The checksum is `dist/out.zip.sha256`; credentials and installer/recovery tokens are in the gitignored `dist/deployment-secrets.txt` beside the ZIP.

## Upload and install

1. In Plesk, create the database and database user entered in the private configuration. Grant that user full privileges on that database.
2. Open File Manager for `httpdocs` or `public_html`, upload `dist/out.zip`, and extract its contents directly into that web root. The ZIP already has the correct root layout.
3. Ensure PHP 8.1+ is selected and enable `pdo_mysql`, `mbstring`, `fileinfo`, `json`, `openssl`, and `session`. Apache `mod_rewrite` and `mod_headers` are recommended.
4. Give the web-server user write access to `uploads` (normally directories `0755`; use `0775` only if the host requires group write). Files should remain `0644`.
5. Open the exact installation URL from `deployment-secrets.txt`. The installer tests the database, creates or upgrades the schema, creates the initial administrator once, and seeds the bundled site content without overwriting existing content.
6. Sign in at `/admin/login.php`. Keep `deployment-secrets.txt` offline and change the initial password after the first login if it was shared during setup.

## Updates and backups

- Before an update, export the MySQL database from Plesk/phpMyAdmin and download the entire `uploads` directory.
- Rebuild and upload a new ZIP. Replace application/static files but do not delete the production `uploads` directory or database. Running the protected installer again applies safe schema/seed checks and preserves existing content.
- If credentials are compromised, rotate the MySQL password in Plesk and rebuild with the new value; change the CMS password in Account; replace SMTP credentials; and rebuild to generate new installation/recovery/application tokens.
- The content API automatically falls back to the bundled frontend content when PHP or MySQL is temporarily unavailable. Inquiries require the PHP API and database.

No SSH, Composer, or Node.js process is required on the production server.
