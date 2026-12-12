# Task: Implement a Complete Backup & Restore Module in Flutter + Supabase

Act as a Senior Flutter Engineer, Supabase Architect, PostgreSQL Database Engineer, and Software Security Specialist.

I want you to implement a professional, production-ready Backup & Restore module in my existing Flutter application.

My application uses:
- Flutter and Dart
- Supabase PostgreSQL Database
- Supabase Storage Buckets
- Existing authentication and authorization
- Multiple database tables and relationships
- Storage buckets containing images, PDFs, documents, and other files.

IMPORTANT: First inspect my existing project structure, architecture, Supabase configuration, database tables, storage implementation, state management, routing, and UI design. Reuse my existing architecture and coding conventions. Do not unnecessarily rewrite existing code or replace existing packages.

# 1. Main Features

Implement the following four main sections:

1. Full Backup
2. Custom Backup
3. Import / Restore Backup
4. Backup History

Also support automatic scheduled backups through the backend.

# 2. Full Backup

Implement a complete backup operation.

The full backup must include:

- All approved application database tables.
- All records from those tables.
- Primary keys and foreign key relationships.
- Original record IDs.
- Required PostgreSQL sequences and identity values.
- Relevant schema information and version metadata.
- All selected Supabase Storage buckets.
- All files inside the buckets, including nested folders.
- Images, PDFs, documents, and other supported file types.
- Backup metadata and SHA-256 checksums.

Generate a versioned ZIP backup archive.

Example:

full_backup_2026_12_07.zip

Archive structure:

full_backup.zip
├── manifest.json
├── database/
│   ├── database.dump
│   └── schema_version.json
├── storage/
│   ├── profiles/
│   ├── assets/
│   ├── students/
│   └── documents/
└── checksums/
    └── sha256.json

Do not include Supabase internal system schemas or secrets in the application database backup.

Handle Supabase Auth separately using supported administrative backup and restoration mechanisms if Auth recovery is enabled.

# 3. Custom Backup

This is a critical feature.

Allow administrators to select specific database tables.

Requirements:

- Dynamically retrieve available tables from a secure backend table registry.
- Display tables grouped by modules.
- Provide individual table selection.
- Provide Select All and Deselect All.
- Display selected table count.
- Display table descriptions.
- Display record counts where available.
- Allow the administrator to include or exclude Storage files.
- Allow selecting specific buckets or related files.
- Display automatically included dependent tables.
- Provide dependency warnings.

Example:

HR Management:
- employees
- departments
- designations
- attendance
- leave_requests
- payrolls

Assets & Inventory:
- assets
- asset_categories
- asset_transfers
- inventory_items
- stock_movements
- goods_received_notes

Finance:
- accounts
- vouchers
- expenses
- revenues
- loans
- transactions

Academic Management:
- students
- courses
- classes
- enrollments
- results

These are examples only. Discover the actual tables in my project.

## Table Dependency Management

Implement foreign-key dependency detection.

Example:

departments
    └── employees
          └── employee_documents

If an administrator selects employee_documents, detect whether employees or departments are required.

Provide:
- Automatic dependency inclusion.
- A clear list of automatically included tables.
- Warnings about missing dependencies.
- A safe option for handling optional relationships.

Do not silently export incomplete data.

# 4. Storage Backup

Implement complete Supabase Storage backup.

Requirements:

- Retrieve approved bucket information.
- List objects recursively.
- Support nested folders.
- Support pagination.
- Download actual file contents.
- Preserve original bucket names.
- Preserve original object paths.
- Preserve relevant content types and metadata.
- Calculate SHA-256 checksums.
- Handle large files.
- Retry failed downloads.
- Record failed files.
- Prevent duplicate file processing.

Do not just export image URLs. Download the actual files.

When a database record references a storage object, maintain the relationship between the database record and the original bucket/object path.

Do not rely exclusively on public URLs or signed URLs.

# 5. Import / Restore Backup

Implement backup file import.

Allow administrators to select a ZIP archive using the file picker.

Before restoring, validate:

- ZIP integrity.
- Manifest structure.
- Backup version.
- Database compatibility.
- Table information.
- Storage bucket information.
- File checksums.
- Backup completeness.
- Encryption and password, when enabled.

Display an Import Preview screen.

Show:

- Backup type.
- Backup creation date.
- Database tables.
- Record counts.
- Storage buckets.
- Number of files.
- Total archive size.
- Backup version.
- Validation results.

Allow three restoration strategies:

1. Insert Only:
   Insert records without overwriting existing records.

2. Merge / Upsert:
   Insert new records and update existing records using their primary keys.

3. Replace Selected Data:
   Replace only the selected data scope after explicit administrator confirmation.

Important:
- Restore parent records before dependent records.
- Handle foreign-key constraints.
- Restore sequence values correctly.
- Handle circular dependencies safely.
- Preserve original record IDs.
- Avoid duplicate storage objects.
- Restore files to their original bucket and object paths.
- Regenerate database storage URLs when required.
- Never delete unrelated database records or storage files.

Implement pre-restore backup recommendations and destructive-operation confirmation.

# 6. Backend Architecture and Security

Do not perform privileged PostgreSQL export or restore operations directly inside Flutter.

Do not place the Supabase service-role key, database password, encryption master key, or other secrets inside Flutter source code or application assets.

Implement a secure backend architecture.

Recommended components:

- Supabase Edge Functions for authentication, authorization, job creation and coordination.
- A dedicated trusted backup worker for long-running database and storage operations.
- PostgreSQL pg_dump for database export.
- pg_restore or controlled SQL restoration for database imports.
- Supabase Storage API or S3-compatible access for storage objects.
- ZIP packaging.
- SHA-256 verification.
- AES-256-GCM encryption.

Do not use Edge Functions as an unlimited long-running ZIP or PostgreSQL processing engine.

The backup worker must use secure credentials stored in server-side environment variables or a secrets manager.

Implement:
- Administrator authorization.
- Role-based permissions.
- Secure job tokens.
- Signed download URLs with expiration.
- Audit logging.
- Rate limiting.
- Backup access control.
- Tenant isolation where applicable.

Never trust table names supplied directly by the Flutter client. Validate all table names against a backend allowlist.

# 7. Backup Manifest

Create a versioned manifest.json for every backup.

Include:

- Backup ID.
- Backup type.
- Application name.
- Backup format version.
- Creation timestamp.
- Database schema version.
- Included tables.
- Record counts.
- Included buckets.
- File counts.
- File paths.
- File sizes.
- File checksums.
- Encryption information.
- Backup status.

Use a structured, maintainable format.

# 8. Encryption and Integrity

Implement secure backup encryption.

Requirements:
- AES-256-GCM authenticated encryption.
- Secure random nonces.
- Password-based key derivation using a suitable secure KDF such as Argon2id.
- Never store plaintext passwords.
- Never store encryption keys inside backup archives.
- Verify authentication tags during decryption.
- SHA-256 verification for backup files and storage objects.

Ensure that corrupted or modified archives are rejected before restoration.

# 9. Backup Management Database

Create the necessary backend migrations for:

system_backups
backup_tables
backup_storage_files
backup_logs
backup_jobs

Include appropriate fields:

system_backups:
- id
- backup_name
- backup_type
- backup_path
- backup_size
- status
- created_by
- created_at
- completed_at
- error_message

backup_tables:
- id
- backup_id
- table_name
- record_count

backup_storage_files:
- id
- backup_id
- bucket_name
- file_path
- file_size
- checksum

backup_logs:
- id
- backup_id
- operation
- status
- message
- created_at

backup_jobs:
- id
- job_type
- status
- progress
- started_at
- completed_at
- error_message

Add proper foreign keys, indexes, RLS policies, and administrative permissions.

Adapt the schema if equivalent tables already exist. Do not create duplicate management structures.

# 10. Flutter User Interface

Create a modern, professional Backup & Restore dashboard.

Use my existing application theme and design system.

Main dashboard:
- Total backups.
- Successful backups.
- Failed backups.
- Total backup storage size.
- Last successful backup.
- Full Backup action.
- Custom Backup action.
- Import Backup action.
- Backup History action.

Full Backup screen:
- Database backup status.
- Storage backup status.
- Included tables.
- Included buckets.
- Estimated size where available.
- Progress indicator.
- Cancel operation.

Custom Backup screen:
- Module-based table grouping.
- Search tables.
- Individual checkboxes.
- Select All.
- Deselect All.
- Dependency information.
- Storage inclusion settings.
- Selected table count.
- Start Backup action.

Import screen:
- ZIP file selection.
- Backup validation.
- Import preview.
- Restore strategy selection.
- Confirmation dialog.
- Import progress.
- Completion report.

History screen:
- Backup name.
- Backup type.
- Date.
- Size.
- Status.
- Created by.
- Download action.
- Restore action.
- Delete action, with authorization and confirmation.

# 11. Progress and Error Handling

Implement real-time progress reporting.

Display separate progress for:

- Database export.
- Table export.
- Storage file listing.
- Storage downloads.
- Archive creation.
- Encryption.
- Archive download.
- Database restoration.
- Storage restoration.
- Final verification.

Support:
- Retry failed operations.
- Cancellation.
- Background job status polling.
- Interrupted job detection.
- Detailed error logs.
- Partial failure reporting.
- Safe cleanup of temporary files.

Do not show fake progress percentages.

Use actual progress information returned by the backend.

# 12. Scheduled Backup

Create backend scheduling support.

Allow administrators to configure:
- Daily backups.
- Weekly backups.
- Monthly backups.
- Backup retention.
- Backup destination.
- Full or custom backup configuration.

The scheduling must work independently of whether the Flutter application is open.

Implement retention policies carefully and never automatically delete the only verified backup.

# 13. Flutter Packages

Inspect my current pubspec.yaml first.

Add compatible versions of the following packages only if they are not already installed:

supabase_flutter
file_picker
archive
path_provider
path
crypto
cryptography
dio
share_plus
intl
uuid

Use permission_handler only when required by the supported platforms.

Use the packages appropriately:
- file_picker: Import backup archives.
- archive: ZIP packaging and extraction.
- path_provider: Temporary and application-support directories.
- path: File path management.
- crypto: SHA-256 checksums.
- cryptography: Authenticated encryption.
- dio: Downloads, retries, cancellation and progress.
- share_plus: Export/share completed backups.
- uuid: Unique operation identifiers.
- intl: Date and file-size presentation.

Avoid loading entire large archives into memory.

Use streaming and chunked processing wherever supported.

Do not add unnecessary packages.

# 14. Code Architecture

Follow clean architecture and my existing project conventions.

Separate responsibilities into:

- Presentation
- State Management
- Domain
- Data
- Services
- Models
- Backend API

Suggested feature structure:

lib/features/backup/
├── data/
│   ├── datasources/
│   ├── repositories/
│   └── models/
├── domain/
│   ├── entities/
│   ├── repositories/
│   └── usecases/
├── presentation/
│   ├── screens/
│   ├── widgets/
│   └── controllers/
└── services/
    ├── backup_service.dart
    ├── restore_service.dart
    ├── archive_service.dart
    ├── encryption_service.dart
    └── checksum_service.dart

Adapt this structure to my existing architecture rather than introducing a competing architecture.

# 15. Testing

Implement tests for:

- Full backup.
- Custom backup.
- Table dependency detection.
- Storage file backup.
- ZIP creation.
- ZIP extraction.
- Encryption and decryption.
- Checksum verification.
- Invalid backup rejection.
- Database restoration.
- Storage restoration.
- Insert-only restoration.
- Upsert restoration.
- Replace restoration.
- Failed operation recovery.
- Authorization and tenant isolation.

Perform a real restore test against a separate test Supabase project before declaring the feature production-ready.

# 16. Development Rules

Follow these rules strictly:

1. Inspect the existing project before coding.
2. Do not damage existing features.
3. Do not change the existing database architecture unnecessarily.
4. Do not use fake data for actual backup operations.
5. Do not expose sensitive keys.
6. Do not silently ignore failed records or files.
7. Do not claim backup success until verification succeeds.
8. Do not implement database restoration using ordinary client-side insert loops for large datasets.
9. Use database transactions or staged restoration where appropriate.
10. Provide database migrations and backend deployment instructions.
11. Document required environment variables.
12. Keep the implementation modular and maintainable.

# 17. Final Deliverables

When finished, provide:

- Complete Flutter implementation.
- Required package changes.
- Backend backup worker implementation.
- Supabase Edge Functions where appropriate.
- Database migrations.
- Full backup functionality.
- Custom backup functionality.
- Storage backup functionality.
- Import and restore functionality.
- Backup history.
- Scheduled backup support.
- Test cases.
- Deployment instructions.
- Environment configuration documentation.

Start by analyzing my project and presenting the existing architecture and implementation plan. Then implement the feature in manageable phases.

Do not stop after creating the UI. The backup and restore operations must actually work with my Supabase environment.

in last the all packages we that need if the packages exist do not install it just upgrade it . If the packages do not exist install it :
flutter pub add supabase_flutter
flutter pub add file_picker
flutter pub add archive
flutter pub add path_provider
flutter pub add path
flutter pub add crypto
flutter pub add cryptography
flutter pub add dio
flutter pub add share_plus
flutter pub add intl
flutter pub add uuid