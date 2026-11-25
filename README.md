# Portfolio API — Express.js

პორტფოლიოს ბექენდი Express.js-ით. სამი GET მეთოდი.

## გაშვება

```bash
npm install
npm start
```

სერვერი: http://localhost:3000

## Endpoints

### 1. მომხმარებელი

```
GET /api/user
```

აბრუნებს სახელს, როლს, ბიოს, ლოკაციას, ელფოსტასა და უნარებს.

### 2. პროექტები

```
GET /api/projects
GET /api/projects?stack=React
```

აბრუნებს პროექტების მასივს: `{ count, data: [...] }`.

### 3. უნარები (დამატებითი)

```
GET /api/skills
GET /api/skills?category=frontend
```

აბრუნებს უნარების სიას კატეგორიით ფილტრაციის შესაძლებლობით.

## პასუხის მაგალითი

```json
{
  "count": 3,
  "data": [
    {
      "id": 1,
      "title": "მინიმალისტური ბლოგ-პლატფორმა",
      "stack": ["HTML5", "Tailwind CSS"]
    }
  ]
}
```

## სტატუს კოდები

| კოდი | მნიშვნელობა |
|---|---|
| 200 | წარმატება |
| 404 | მისამართი ვერ მოიძებნა |
| 500 | სერვერის შეცდომა |

## ავტორი

ანდრია ურუმაშვილი — andria.urumashvilite06@geolab.edu.ge
