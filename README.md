# Assignment 2 — Products API (Express 5, MVC)

The Products API from Assignment 1, rebuilt with Express 5 in an MVC-style structure with custom middleware. Records are stored in `data/products.json`.

## Student information

- **Full name:** Aisha Baglankyzy
- **Group:** SE-2537
- **Last digit of student ID:** 4
- **Variant:** 4 — Products (`/api/products`), filter field `category`

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start        # start the server
npm run dev      # start with auto-restart on file changes
```

The server listens on `http://localhost:3000`. Set `PORT` to change it: `PORT=4000 npm start`.

## Endpoints

| Method | Path | Success | Errors |
| :--- | :--- | :--- | :--- |
| GET | `/` | 200, API info | — |
| GET | `/api/products` | 200, list; optional `?category=<value>` (case-insensitive) | — |
| GET | `/api/products/:id` | 200 | 404 |
| POST | `/api/products` | 201 + `Location` header | 400 |
| PUT | `/api/products/:id` | 200 (all fields required) | 400, 404 |
| PATCH | `/api/products/:id` | 200 (only the fields sent are validated) | 400, 404 |
| DELETE | `/api/products/:id` | 204, empty body | 404 |

An unsupported method on a known path returns 405 with an `Allow` header. Any other path returns 404. Unexpected errors return 500 with a generic message and the request ID.

### Product fields

| Field | Type | Rule |
| :--- | :--- | :--- |
| `name` | string | required, non-empty |
| `category` | string | required, non-empty |
| `price` | number | required, `>= 0` |
| `inStock` | boolean | required |

`id`, `createdAt` and `updatedAt` are set by the server; values sent by the client are ignored.

## Architecture

Every request first passes through the application middleware in `src/app.js`: `requestId` gives it an ID, `logger` starts timing it, and `express.json()` parses the body. The router in `src/routes/products.routes.js` then matches the method and path; for POST, PUT and PATCH it runs the `validate` middleware, which applies the rules from the model and answers 400 if the body is invalid. Next, the controller reads `req`, calls the model, chooses the status code and sends the JSON response. The model in `src/models/products.model.js` is the only layer that reads or writes the data file, and it knows nothing about `req` or `res`. If no route matches, `notFound` answers 404, and an error thrown anywhere, including in async code, reaches `errorHandler`, which is registered last.

## What Express replaced

| Written by hand in Assignment 1 | Express in Assignment 2 |
| :--- | :--- |
| `if` chains on `pathname` and `method` in `router.js` | `express.Router()` and `router.route()` |
| A regular expression and `decodeURIComponent` to get the id | `/:id` and `req.params.id` |
| `new URL()` and `searchParams.get('category')` | `req.query.category` |
| `parseBody()`, which collected stream chunks and called `JSON.parse` | `express.json()` and `req.body` |
| `sendJson()` with `writeHead`, `JSON.stringify` and `Content-Type` | `res.status().json()` and `res.set()` |
| `try/catch` around `route()` in `server.js` | Express 5 passes rejected promises to the error handler |

## Postman

Import `postman/assignment2.postman_collection.json` and start the server. The collection has a request for each endpoint and 5 error cases. Run it from top to bottom: "Create product" saves the new id, which the PUT, PATCH and DELETE requests use.

## AI usage statement

none