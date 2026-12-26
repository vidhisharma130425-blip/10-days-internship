# Standalone database notes

This folder is the database-focused companion to the Laravel project. The SQL scripts in `../sql` are the source of truth for the learning exercises; `schema.sql` and `seed.sql` provide convenient entry points for someone who opens only this folder.

The normalized design keeps one fact in one table:

- `departments` owns department identity.
- `employees` stores people employed by a department and their salary.
- `facilities` belongs to a department.
- `inspections` records a dated score for a facility and the inspecting user.
- `complaints` belongs to a facility and can optionally point to the inspection that exposed the issue.
- `users` supplies application identities for employees, inspectors, reporters, and assignees.

The Laravel migrations reproduce the same relationships, constraints, and useful indexes in PHP.

