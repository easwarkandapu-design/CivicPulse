# API overview
All routes are prefixed with `/api/`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `auth/register/` | Public | Register citizen |
| POST | `auth/login/` | Public | Obtain JWT pair |
| POST | `auth/refresh/` | Refresh token | Rotate access token |
| GET/PATCH | `auth/me/` | Authenticated | Current profile |
| GET | `workspaces/` | Public | Active city workspaces |
| GET | `departments/` | Authenticated | Active departments; filter by workspace |
| GET/POST | `complaints/` | Authenticated | List visible reports / submit report |
| GET/PATCH/DELETE | `complaints/{uuid}/` | Owner/staff/admin | Read or manage a report (delete restricted by role policy) |
| POST | `complaints/{uuid}/assign/` | Admin | Assign department and staff |
| GET | `notifications/` | Authenticated | Own notifications |
| POST | `notifications/{id}/mark_read/` | Owner | Mark notification read |

Complaint list supports `status`, `category`, `priority`, `workspace`, `department`, `search`, `ordering`, and page pagination. Supply `Authorization: Bearer <access>`.

## Example complaint payload
```json
{
  "title": "Pothole near community park",
  "description": "A deep pothole is creating a hazard for two-wheelers.",
  "category": "ROAD",
  "priority": "HIGH",
  "workspace": 1,
  "address": "Madhapur, Hyderabad",
  "landmark": "Near the public park"
}
```
