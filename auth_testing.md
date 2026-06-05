# EvaOne Auth Testing Playbook

Admin credentials (seeded on startup):
- Email: `admin@evaone.ai`
- Password: `admin123`

## API Testing
```
API=https://evaone-mvp-1.preview.emergentagent.com
curl -c c.txt -X POST $API/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@evaone.ai","password":"admin123"}'
curl -b c.txt $API/api/auth/me
```

Login should set `access_token` and `refresh_token` cookies and return the user object. `/me` should return the same user using those cookies.

## Frontend
- AuthContext: GET `/api/auth/me` on mount with `withCredentials: true`.
- ProtectedRoute redirects to `/login` if no user.
- All forms map FastAPI 422 error arrays to strings before rendering.
