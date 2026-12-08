# Vistula Task Manager Extended

**Student ID:** 74294
**GitHub:** [74294-dj](https://github.com/74294-dj)

**Deployed application:** https://74294-dj.github.io/Vistula-task-manager-extended/
**Statistics page:** https://74294-dj.github.io/Vistula-task-manager-extended/statistics.html
**info.json:** https://74294-dj.github.io/Vistula-task-manager-extended/info.json

A task manager built with HTML, CSS and JavaScript, hosted on GitHub Pages. It talks directly to the Supabase (PostgreSQL) REST API; there is no separate backend.

## Features
- Create, edit, delete tasks and mark them completed/incomplete
- Create categories, assign and change a task's category
- Category name shown next to each task
- Filter by category and/or completion status
- Statistics page (total, completed, incomplete, percentage, tasks per category) with a **Refresh Statistics** button

## Database structure
Full SQL (tables, relationship, sample data, RLS policies) is in [`database.sql`](database.sql).

**categories**

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | Primary key, generated automatically |
| name | TEXT | Required |

**tasks**

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | Primary key, generated automatically |
| title | TEXT | Required |
| description | TEXT | Optional |
| completed | BOOLEAN | Default `false` |
| category_id | BIGINT | Foreign key → `categories.id` |

## Relationship between tasks and categories
One-to-many: one category can contain many tasks, and each task belongs to exactly one category via the foreign key `tasks.category_id → categories.id`. A category that still has tasks cannot be deleted (`ON DELETE RESTRICT`). Related data is fetched in one request with Supabase's embedded resources: `tasks?select=*,categories(name)`.

## Row Level Security
RLS is enabled on both tables. For this demonstration database, the `anon` role may select/insert on `categories` and select/insert/update/delete on `tasks`. Only the public anon key is used; no service role key or database password is stored in the repository.

## Configuration
`config.json` holds the public Supabase URL and anon (publishable) key.

## Example REST API requests
Replace `<URL>` and `<ANON_KEY>` with the values from `config.json`.

```bash
# GET all categories
curl "<URL>/rest/v1/categories?select=*" -H "apikey: <ANON_KEY>"

# POST a category
curl -X POST "<URL>/rest/v1/categories" -H "apikey: <ANON_KEY>" \
  -H "Content-Type: application/json" -H "Prefer: return=representation" \
  -d '{"name":"Hobby"}'

# GET tasks with category names
curl "<URL>/rest/v1/tasks?select=*,categories(name)" -H "apikey: <ANON_KEY>"

# GET tasks from category 1
curl "<URL>/rest/v1/tasks?category_id=eq.1" -H "apikey: <ANON_KEY>"

# GET incomplete tasks
curl "<URL>/rest/v1/tasks?completed=eq.false" -H "apikey: <ANON_KEY>"

# PATCH task 1 (change category and title)
curl -X PATCH "<URL>/rest/v1/tasks?id=eq.1" -H "apikey: <ANON_KEY>" \
  -H "Content-Type: application/json" -H "Prefer: return=representation" \
  -d '{"title":"Updated title","category_id":2}'
```

## Pull Requests (team collaboration)
- Partner's PR into this repository (statistics page): <https://github.com/74294-dj/Vistula-task-manager-extended/pull/1#top>
- My PR into my partner's repository (equivalent functionality): <https://github.com/vistula-team-project-74294/patch-1>

## Run locally
Serve the folder with any static server (e.g. `python -m http.server`) and open `http://localhost:8000`. Opening `index.html` directly via `file://` will not work because `config.json` is loaded with `fetch`.
