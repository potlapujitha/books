const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to the local JSON file
const filePath = path.join(__dirname, "books.json");

// Function to read books safely
function readBooks() {
  try {
    if (!fs.existsSync(filePath)) return [];
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
}

// Function to write books safely
function writeBooks(books) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(books, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

/* ----------------------- ROUTES ----------------------- */

// ✅ GET /books → return all books
app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});

// ✅ BONUS: GET /books/available → return available books
app.get("/books/available", (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter((b) => b.available);
  res.json(availableBooks);
});

// ✅ POST /books → add new book
app.post("/books", (req, res) => {
  const { title, author, available } = req.body;

  if (!title || !author || typeof available !== "boolean") {
    return res.status(400).json({ error: "Invalid book data" });
  }

  const books = readBooks();
  const newId = books.length ? books[books.length - 1].id + 1 : 1;

  const newBook = { id: newId, title, author, available };
  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

// ✅ PUT /books/:id → update existing book
app.put("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;

  const books = readBooks();
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (title !== undefined) books[index].title = title;
  if (author !== undefined) books[index].author = author;
  if (available !== undefined) books[index].available = available;

  writeBooks(books);
  res.json(books[index]);
});

// ✅ DELETE /books/:id → delete book by id
app.delete("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  const deleted = books.splice(index, 1)[0];
  writeBooks(books);

  res.json({ message: "Book deleted successfully", deleted });
});

// ✅ Handle invalid routes LAST
app.all("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

/* ----------------------- START SERVER ----------------------- */
app.listen(PORT, () => {
  console.log(`📚 Server running at http://localhost:${PORT}`);
});
