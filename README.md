# User Service

A RESTful User Service built with **NestJS**, **MongoDB**, and **Mongoose**. This service provides complete user management functionality including user registration, retrieval, update, and soft deletion. Passwords are securely hashed using **bcrypt**, and request validation is handled using **class-validator**.

---

# Features

- User Registration
- Duplicate Email Validation
- Duplicate Phone Number Validation
- Password Hashing using bcrypt
- Get All Users
- Pagination
- Search Users
- Sorting
- Filtering
- Get User by ID
- Update User
- Soft Delete User
- Swagger API Documentation
- Global Exception Handling
- Global Response Interceptor
- Global Validation Pipe
- MongoDB Integration
- Unit Test Ready

---

# Technology Stack

- NestJS
- TypeScript
- MongoDB
- Mongoose
- Swagger (OpenAPI)
- bcrypt
- class-validator
- class-transformer

---

# Folder Structure

```text
src
│
├── users
│   ├── dto
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   │
│   ├── schemas
│   │   └── user.schema.ts
│   │
│   ├── users.controller.ts
│   ├── users.service.ts
│   ├── users.module.ts
│   ├── users.controller.spec.ts
│   └── users.service.spec.ts
│
├── common
│   ├── filters
│   └── interceptors
│
├── app.module.ts
└── main.ts
```

---

# API Endpoints

## 1. Register User

**POST**

```
POST /users/register
```

### Request Body

```json
{
    "firstName": "Biswanath",
    "lastName": "Bose",
    "email": "biswanath@gmail.com",
    "password": "Password@123",
    "phone": "9876543210",
    "dateOfBirth": "1995-08-15",
    "gender": "MALE",
    "profileImage": "https://example.com/profile.jpg",
    "roles": [
        "CUSTOMER"
    ]
}
```

---

## 2. Get All Users

**GET**

```
GET /users
```

### Query Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| page | Page Number | 1 |
| limit | Records Per Page | 10 |
| search | Search by First Name, Last Name or Email | john |
| status | Active/Inactive | true |
| role | ADMIN / CUSTOMER | ADMIN |
| gender | MALE / FEMALE | MALE |
| sort | Sort Field | createdAt |
| order | asc / desc | desc |

Example

```
GET /users?page=1&limit=10&search=john&status=true
```

---

## 3. Get User By ID

```
GET /users/{id}
```

Example

```
GET /users/6890bfc1e8d9eec4d7b91c44
```

---

## 4. Update User

```
PATCH /users/{id}
```

Example

```json
{
    "firstName": "John",
    "phone": "9999999999"
}
```

If the password is updated, it is automatically hashed before saving.

---

## 5. Delete User (Soft Delete)

```
DELETE /users/{id}
```

Instead of deleting the document permanently, the service updates:

```json
{
    "status": false
}
```

This preserves historical data and follows enterprise best practices.

---

# Search

Search supports:

- First Name
- Last Name
- Email

Example

```
GET /users?search=biswanath
```

---

# Pagination

Example

```
GET /users?page=2&limit=20
```

Response

```json
{
    "users": [],
    "pagination": {
        "total": 120,
        "page": 2,
        "limit": 20,
        "totalPages": 6
    }
}
```

---

# Sorting

Ascending

```
GET /users?sort=firstName&order=asc
```

Descending

```
GET /users?sort=createdAt&order=desc
```

---

# Filtering

## Active Users

```
GET /users?status=true
```

## Inactive Users

```
GET /users?status=false
```

## Admin Users

```
GET /users?role=ADMIN
```

## Customer Users

```
GET /users?role=CUSTOMER
```

## Male Users

```
GET /users?gender=MALE
```

## Female Users

```
GET /users?gender=FEMALE
```

## Combined Filter

```
GET /users?status=true&role=CUSTOMER&search=john
```

---

# Password Security

Passwords are hashed using bcrypt before being stored.

```typescript
const hashedPassword = await bcrypt.hash(password, 10);
```

Passwords are never returned in API responses.

---

# Success Response

```json
{
    "statusCode": 200,
    "message": "Request successful",
    "data": {}
}
```

---

# Error Response

```json
{
    "statusCode": 400,
    "message": "Email already registered.",
    "data": null,
    "timestamp": "2026-08-01T10:30:00.000Z",
    "path": "/users/register"
}
```

---

# Validation

The project uses **class-validator** for request validation.

Validation includes:

- Required Fields
- Email Validation
- Password Validation
- Enum Validation
- Duplicate Email Check
- Duplicate Phone Number Check

---

# Future Enhancements

- JWT Authentication
- Login API
- Refresh Token
- Forgot Password
- Reset Password
- Change Password
- Email Verification
- OTP Verification
- Role-Based Access Control (RBAC)
- Permissions
- Docker
- Redis
- Unit Testing
- Integration Testing
- Microservices
- API Gateway

---

# Author

**Biswanath Bose**

Senior Backend Developer

**Skills**

- Node.js
- NestJS
- TypeScript
- MongoDB
- MySQL
- Redis
- RabbitMQ
- Docker
- Kubernetes
- AWS
- Microservices
- REST APIs
- JWT Authentication
- Swagger