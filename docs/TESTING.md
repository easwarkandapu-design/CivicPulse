# Verification checklist

Backend automated tests are in `backend/apps/accounts/tests.py` and cover complaint creation, generated ticket IDs, citizen data isolation and public workspace discovery. Run:

```bash
cd backend
python manage.py test
```

Frontend production compilation:

```bash
cd frontend
npm run build
```

Manual acceptance checks:
1. Register a citizen and sign in.
2. Seed city workspaces and departments; select a workspace in the complaint form.
3. Submit a report and verify its ticket ID in My complaints.
4. Create an administrator via `createsuperuser`, then set `role=ADMIN` in Django admin.
5. Sign in as admin, update complaint status and verify the citizen receives an in-app notification.
6. Verify one citizen cannot retrieve another citizen's complaint UUID.

This delivery has been source-reviewed and includes automated tests, but it has not been run against a live PostgreSQL server or browser in this environment. Run the commands above locally before deployment.
