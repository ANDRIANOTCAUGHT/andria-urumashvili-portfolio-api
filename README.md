# Portfolio API — Express.js (CRUD)

პორტფოლიოს ბექენდი Express.js-ით. სამი რესურსი, თითოეულზე სრული **CRUD**.

## გაშვება

```bash
npm install
npm start
```

სერვერი: http://localhost:3000

## რესურსები

| რესურსი | მისამართი | მეთოდები |
|---|---|---|
| მომხმარებელი | `/api/user` | GET, POST, PUT, PATCH, DELETE |
| პროექტები | `/api/projects` | GET, GET/:id, POST, PUT/:id, PATCH/:id, DELETE/:id |
| უნარები | `/api/skills` | GET, GET/:id, POST, PUT/:id, PATCH/:id, DELETE/:id |

---

## 1. მომხმარებელი

| მეთოდი | მისამართი | აღწერა | სტატუსი |
|---|---|---|---|
| GET | `/api/user` | მონაცემების წაკითხვა | 200 / 404 |
| POST | `/api/user` | შექმნა (თუ წაშლილია) | 201 / 409 / 400 |
| PUT | `/api/user` | სრული განახლება | 200 / 404 / 400 |
| PATCH | `/api/user` | ნაწილობრივი განახლება | 200 / 404 / 400 |
| DELETE | `/api/user` | წაშლა | 200 / 404 |

```bash
curl http://localhost:3000/api/user
curl -X PATCH http://localhost:3000/api/user -H "Content-Type: application/json" -d "{\"location\":\"თბილისი\"}"
curl -X DELETE http://localhost:3000/api/user
```

## 2. პროექტები

| მეთოდი | მისამართი | აღწერა |
|---|---|---|
| GET | `/api/projects` | სია (`?stack=React` ფილტრი) |
| GET | `/api/projects/:id` | ერთი პროექტი |
| POST | `/api/projects` | დამატება (`title` სავალდებულო) |
| PUT | `/api/projects/:id` | სრული რედაქტირება |
| PATCH | `/api/projects/:id` | ნაწილობრივი რედაქტირება |
| DELETE | `/api/projects/:id` | წაშლა |

```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"ახალი პროექტი\",\"description\":\"აღწერა\",\"stack\":[\"React\"]}"

curl -X PATCH http://localhost:3000/api/projects/1 \
  -H "Content-Type: application/json" -d "{\"title\":\"განახლებული სათაური\"}"

curl -X DELETE http://localhost:3000/api/projects/1
```

## 3. უნარები

| მეთოდი | მისამართი | აღწერა |
|---|---|---|
| GET | `/api/skills` | სია (`?category=backend`) |
| GET | `/api/skills/:id` | ერთი უნარი |
| POST | `/api/skills` | დამატება (`name` სავალდებულო) |
| PUT | `/api/skills/:id` | სრული რედაქტირება |
| PATCH | `/api/skills/:id` | ნაწილობრივი რედაქტირება |
| DELETE | `/api/skills/:id` | წაშლა |

```bash
curl -X POST http://localhost:3000/api/skills \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Express.js\",\"level\":\"სწავლის პროცესში\",\"category\":\"backend\"}"
```

---

## სტატუს კოდები

| კოდი | მნიშვნელობა |
|---|---|
| 200 | წარმატება |
| 201 | რესურსი შეიქმნა |
| 400 | არასწორი მოთხოვნა (ვალიდაცია) |
| 404 | რესურსი ვერ მოიძებნა |
| 409 | კონფლიქტი (მომხმარებელი უკვე არსებობს) |
| 500 | სერვერის შეცდომა |

## ტესტირება

```bash
npm start          # ერთ ტერმინალში
npm test           # მეორეში — 26 შემოწმება
```

ან გამოიყენეთ `api.http` Thunder Client / REST Client-ით.

## სტრუქტურა

```
server.js      routes + ვალიდაცია
store.js       in-memory საცავი
data.js        საწყისი მონაცემები
crud-test.mjs  ავტომატური ტესტები
api.http       მოთხოვნების მაგალითები
```

> მონაცემები ინახება მეხსიერებაში — სერვერის გადატვირთვისას ბრუნდება საწყის მდგომარეობაში.

## ავტორი

ანდრია ურუმაშვილი — andria.urumashvilite06@geolab.edu.ge
