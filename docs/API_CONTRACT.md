# API Contract

> **Last Updated:** 2026-03-20

All endpoints use JSON request/response bodies. The base path is `/api`.

UUIDs are represented as strings in JSON. Dates use `YYYY-MM-DD` format.

## Authentication

All endpoints require a valid JWT token in the `Authorization` header, **except** `POST /api/auth/login`.

```
Authorization: Bearer <jwt-token>
```

If the token is missing, invalid, or expired, the API returns `401 Unauthorized`.

See [Security](SECURITY.md) for the full authentication flow.

---

## 0. Auth

### POST /api/auth/login

Authenticate and obtain a JWT token. **No authentication required.**

**Request:**

```json
{
  "username": "admin",
  "password": "your-password"
}
```

**Response 200:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsInJvbGUiOiJBRE1JTiIsImlhdCI6MTcxMTAwMDAwMCwiZXhwIjoxNzExMDg2NDAwfQ...",
  "username": "admin"
}
```

**Response 401:** Invalid credentials (wrong username/password or disabled account). No response body.

**Rate limit:** 5 requests per minute per IP address.

**Validation:**
- `username`: required, non-blank
- `password`: required, non-blank

---

### GET /api/auth/me

Get the currently authenticated user's information. **Requires authentication.**

**Response 200:**

```json
{
  "username": "admin"
}
```

**Response 401:** Not authenticated or token is invalid/expired.

---

### PUT /api/auth/change-password

Change the authenticated user's password. **Requires authentication.**

**Request:**

```json
{
  "oldPassword": "current-password",
  "newPassword": "new-password-min-8-chars"
}
```

**Response 204:** No content. Password changed successfully.

**Response 400:** Old password is incorrect, or new password is shorter than 8 characters.

**Response 401:** Not authenticated.

**Validation:**
- `oldPassword`: required, non-blank, must match the current password
- `newPassword`: required, non-blank, minimum 8 characters

---

## 1. Coaches

> All coach endpoints require authentication.

### GET /api/coaches

List all coaches.

**Response 200:**

```json
[
  {
    "id": "uuid",
    "name": "Coach Mike"
  }
]
```

### POST /api/coaches

Create a new coach.

**Request:**

```json
{
  "name": "Coach Mike"
}
```

**Response 201:**

```json
{
  "id": "uuid",
  "name": "Coach Mike"
}
```

**Validation:**
- `name`: required, non-blank, max 255 chars

### GET /api/coaches/{id}

Get a coach by ID.

**Response 200:**

```json
{
  "id": "uuid",
  "name": "Coach Mike"
}
```

**Response 404:** Coach not found.

### PUT /api/coaches/{id}

Update a coach.

**Request:**

```json
{
  "name": "Coach Michael"
}
```

**Response 200:** Returns the updated coach (same shape as GET).

**Response 404:** Coach not found.

### DELETE /api/coaches/{id}

Delete a coach and cascade to their athletes, workouts, etc.

**Response 204:** No content.

**Response 404:** Coach not found.

---

## 2. Athletes

> All athlete endpoints require authentication.

### GET /api/athletes

List athletes. Supports optional filtering.

**Query Parameters:**
- `coachId` (UUID, optional): Filter by coach.

**Response 200:**

```json
[
  {
    "id": "uuid",
    "name": "Alex Johnson",
    "dateOfBirth": "1995-03-15",
    "coachId": "uuid",
    "coachName": "Coach Mike",
    "notes": "Marathon runner"
  }
]
```

### POST /api/athletes

Create a new athlete.

**Request:**

```json
{
  "name": "Alex Johnson",
  "dateOfBirth": "1995-03-15",
  "coachId": "uuid",
  "notes": "Marathon runner"
}
```

**Response 201:** Returns the created athlete (same shape as list item).

**Validation:**
- `name`: required, non-blank, max 255 chars
- `coachId`: required, must reference an existing coach
- `dateOfBirth`: optional
- `notes`: optional

### GET /api/athletes/{id}

Get an athlete by ID.

**Response 200:** Single athlete object (same shape as list item).

**Response 404:** Athlete not found.

### PUT /api/athletes/{id}

Update an athlete.

**Request:** Same shape as POST.

**Response 200:** Returns the updated athlete.

**Response 404:** Athlete not found.

### DELETE /api/athletes/{id}

Delete an athlete and cascade to their workouts.

**Response 204:** No content.

**Response 404:** Athlete not found.

---

## 3. Exercises

> All exercise endpoints require authentication.

### GET /api/exercises

List all exercise templates.

**Response 200:**

```json
[
  {
    "id": "uuid",
    "name": "Bench Press",
    "description": "Flat barbell bench press",
    "hasSets": true,
    "hasReps": true,
    "hasWeight": true,
    "hasDistance": false,
    "hasTime": false,
    "durationUnit": "SECONDS"
  }
]
```

### POST /api/exercises

Create a new exercise template.

**Request:**

```json
{
  "name": "Bench Press",
  "description": "Flat barbell bench press",
  "hasSets": true,
  "hasReps": true,
  "hasWeight": true,
  "hasDistance": false,
  "hasTime": false,
  "durationUnit": "SECONDS"
}
```

**Response 201:** Returns the created exercise.

**Validation:**
- `name`: required, non-blank, max 255 chars, unique
- `description`: optional
- `hasSets`, `hasReps`, `hasWeight`, `hasDistance`, `hasTime`: optional, default to `false`
- `durationUnit`: `SECONDS` or `MINUTES`, defaults to `SECONDS`; controls presentation.
- Workout `timeExpected` and result `time` values remain integer seconds regardless of the unit.
- At least one parameter flag must be `true`.

### GET /api/exercises/{id}

Get an exercise template by ID.

**Response 200:** Single exercise object.

**Response 404:** Exercise not found.

### PUT /api/exercises/{id}

Update an exercise template.

**Request:** Same shape as POST.

**Response 200:** Returns the updated exercise.

**Response 404:** Exercise not found.

**Response 409:** Cannot update parameter flags if the exercise is already used in workouts with values for those parameters (application-level validation).

### DELETE /api/exercises/{id}

Delete an exercise template.

**Response 204:** No content.

**Response 404:** Exercise not found.

**Response 409:** Cannot delete if the exercise is used in any workout.

---

## 4. Workouts

> All workout endpoints require authentication.

### GET /api/workouts

List workouts with filtering. Used by the calendar to fetch workouts within a date range.

**Query Parameters:**
- `startDate` (DATE, required): Start of date range (inclusive).
- `endDate` (DATE, required): End of date range (inclusive).
- `coachId` (UUID, optional): Filter to athletes belonging to this coach.
- `athleteId` (UUID, optional): Filter to a specific athlete.

If neither `coachId` nor `athleteId` is provided, returns all workouts in the date range.

**Response 200:**

```json
[
  {
    "id": "uuid",
    "athleteId": "uuid",
    "athleteName": "Alex Johnson",
    "coachId": "uuid",
    "coachName": "Coach Mike",
    "label": "Upper Body Strength",
    "date": "2026-03-09",
    "notes": "Focus on form",
    "exerciseCount": 4,
    "hasResults": false
  }
]
```

The `exerciseCount` and `hasResults` fields support the calendar card display without fetching full workout details.

### POST /api/workouts

Create a new workout.

**Request:**

```json
{
  "athleteId": "uuid",
  "label": "Upper Body Strength",
  "date": "2026-03-09",
  "notes": "Focus on form"
}
```

**Response 201:** Returns the created workout (same shape as list item, with `exerciseCount: 0` and `hasResults: false`).

**Validation:**
- `athleteId`: required, must reference an existing athlete
- `label`: required, non-blank, max 255 chars
- `date`: required
- `notes`: optional

### GET /api/workouts/{id}

Get full workout details including exercises and their results.

**Response 200:**

```json
{
  "id": "uuid",
  "athleteId": "uuid",
  "athleteName": "Alex Johnson",
  "coachId": "uuid",
  "coachName": "Coach Mike",
  "label": "Upper Body Strength",
  "date": "2026-03-09",
  "notes": "Focus on form",
  "exercises": [
    {
      "id": "uuid",
      "exerciseId": "uuid",
      "exerciseName": "Bench Press",
      "orderIndex": 0,
      "notes": "Warm up first",
      "setsExpected": 3,
      "repsExpected": 10,
      "weightExpected": 80.00,
      "distanceExpected": null,
      "timeExpected": null,
      "exercise": {
        "id": "uuid",
        "name": "Bench Press",
        "hasSets": true,
        "hasReps": true,
        "hasWeight": true,
        "hasDistance": false,
        "hasTime": false,
        "durationUnit": "SECONDS"
      },
      "result": {
        "id": "uuid",
        "sets": 3,
        "reps": 8,
        "weight": 80.00,
        "distance": null,
        "time": null,
        "notes": "Could not finish last set"
      }
    }
  ]
}
```

The `exercise` nested object provides the parameter flags so the frontend knows which fields to display. The `result` field is `null` if no result has been logged.

**Response 404:** Workout not found.

### PUT /api/workouts/{id}

Update a workout's metadata (does not modify exercises).

**Request:**

```json
{
  "athleteId": "uuid",
  "label": "Upper Body Strength v2",
  "date": "2026-03-10",
  "notes": "Updated notes"
}
```

**Response 200:** Returns the updated workout summary (list item shape).

**Response 404:** Workout not found.

### DELETE /api/workouts/{id}

Delete a workout and cascade to its exercises and results.

**Response 204:** No content.

**Response 404:** Workout not found.

### PATCH /api/workouts/{id}/status

Update a workout's overall status.

**Request:**

```json
{
  "status": "COMPLETED"
}
```

`status` must be `PENDING`, `COMPLETED`, or `MISSED`. When setting a workout to `COMPLETED`, planned exercise values are recorded as results only where no result exists; existing results are preserved.

**Response 200:** Returns the updated workout summary.

**Response 404:** Workout not found.

---

## 5. Workout Exercises

> All workout exercise endpoints require authentication.

Nested under a workout. Manages the exercises within a specific workout.

### POST /api/workouts/{workoutId}/exercises

Add an exercise to a workout.

**Request:**

```json
{
  "exerciseId": "uuid",
  "orderIndex": 0,
  "notes": "Go slow on eccentric",
  "setsExpected": 3,
  "repsExpected": 10,
  "weightExpected": 80.00,
  "distanceExpected": null,
  "timeExpected": null
}
```

**Response 201:** Returns the created workout exercise (same shape as the `exercises[]` item in GET /api/workouts/{id}, including nested `exercise` object, `result` will be `null`).

**Validation:**
- `exerciseId`: required, must reference an existing exercise
- `orderIndex`: required, non-negative integer, must not conflict with existing entries
- Expected value fields: optional, should only be provided for parameters enabled on the exercise template
- `weightExpected` and Kineo load values: non-negative decimal values with at most two fractional digits

### PUT /api/workouts/{workoutId}/exercises/{id}

Update a workout exercise (reorder, change notes, change expected values).

**Request:**

```json
{
  "orderIndex": 1,
  "notes": "Updated notes",
  "setsExpected": 4,
  "repsExpected": 8,
  "weightExpected": 85.00,
  "distanceExpected": null,
  "timeExpected": null
}
```

Note: `exerciseId` cannot be changed. To swap an exercise, delete and re-create.

**Response 200:** Returns the updated workout exercise.

**Response 404:** Workout or workout exercise not found.

**Validation:** `weightExpected` and Kineo load values must be non-negative decimal values with at most two fractional digits.

### DELETE /api/workouts/{workoutId}/exercises/{id}

Remove an exercise from a workout (cascades to its result).

**Response 204:** No content.

**Response 404:** Workout or workout exercise not found.

### PUT /api/workouts/{workoutId}/exercises/reorder

Bulk reorder exercises within a workout.

**Request:**

```json
{
  "orderedIds": ["uuid-1", "uuid-3", "uuid-2"]
}
```

The array contains all workout exercise IDs in the desired order. The backend assigns `order_index` values 0, 1, 2, ... based on array position.

**Response 200:**

```json
{
  "success": true
}
```

**Response 400:** If the provided IDs don't match the workout's exercises.

---

## 6. Exercise Results

> All exercise result endpoints require authentication.

Manages actual performance results for a workout exercise.

### PUT /api/workout-exercises/{workoutExerciseId}/result

Create or update the result for a workout exercise (upsert).

**Request:**

```json
{
  "sets": 3,
  "reps": 8,
  "weight": 80.00,
  "distance": null,
  "time": null,
  "notes": "Could not finish last set"
}
```

**Response 200:** Returns the result.

```json
{
  "id": "uuid",
  "workoutExerciseId": "uuid",
  "sets": 3,
  "reps": 8,
  "weight": 80.00,
  "distance": null,
  "time": null,
  "notes": "Could not finish last set"
}
```

**Response 404:** Workout exercise not found.

**Validation:** `weight` and Kineo load values must be non-negative decimal values with at most two fractional digits.

### GET /api/workout-exercises/{workoutExerciseId}/result

Get the result for a workout exercise.

**Response 200:** Returns the result (same shape as PUT response).

**Response 404:** Workout exercise or result not found.

### DELETE /api/workout-exercises/{workoutExerciseId}/result

Clear/delete the result for a workout exercise.

**Response 204:** No content.

**Response 404:** Workout exercise not found.

---

## 7. Error Response Format

All error responses follow a consistent format:

```json
{
  "status": 404,
  "error": "Not Found",
  "message": "Athlete not found with id: uuid",
  "timestamp": "2026-03-06T10:30:00Z"
}
```

**Common HTTP status codes:**
- `400` Bad Request: Validation errors
- `401` Unauthorized: Missing, invalid, or expired JWT token
- `403` Forbidden: Authenticated but not authorized (currently unused — all authenticated users have full access)
- `404` Not Found: Resource not found
- `409` Conflict: Business rule violation (e.g., deleting an exercise in use)
- `429` Too Many Requests: Rate limit exceeded (see [Security — Rate Limiting](SECURITY.md#rate-limiting))
- `500` Internal Server Error: Unexpected errors

For validation errors (400), the response includes field-level details:

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "timestamp": "2026-03-06T10:30:00Z",
  "fieldErrors": {
    "name": "must not be blank",
    "coachId": "must reference an existing coach"
  }
}
```
## Data snapshots

All endpoints require JWT authentication.

### `GET /api/data/export`

Downloads a versioned ZIP containing `manifest.json` and one UTF-8 CSV per
operational entity. Response content type is `application/zip`.

### `POST /api/data/validate`

Accepts multipart field `file`. Validates the complete snapshot without
changing data and returns:

```json
{
  "formatVersion": 2,
  "exportedAt": "2026-09-01T08:00:00Z",
  "files": {
    "coaches.csv": 4,
    "athletes.csv": 20,
    "exercises.csv": 50,
    "workouts.csv": 200,
    "workout_exercises.csv": 800,
    "exercise_results.csv": 600
  }
}
```

Invalid packages return `400` with file/row/field details in `fieldErrors`.
Archives over 20 MB return `413`.

### `POST /api/data/import?confirm=true`

Revalidates and atomically replaces all operational data. Login accounts and
Flyway metadata are retained. Missing confirmation returns `400`.
