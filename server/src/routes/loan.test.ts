import mongoose from "mongoose";
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import app from "../app.js";
import { Book } from "../models/book.js";
import request from "supertest";
import { User } from "../models/user.js";
import { Loan } from "../models/loan.js";

const validUser = {
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  password: "password123",
  role: "member",
};

const loginAs = async (
  role: "member" | "librarian" | "admin",
  email = validUser.email,
) => {
  const agent = request.agent(app);

  const registerResponse = await agent
    .post("/api/auth/register")
    .send({ ...validUser, email });
  if (registerResponse.status !== 201) {
    throw new Error(`register failed with ${registerResponse.status}`);
  }

  await User.updateOne({ email }, { role });

  const loginResponse = await agent.post("/api/auth/login").send({
    email,
    password: validUser.password,
  });
  if (loginResponse.status !== 200) {
    throw new Error(`login failed with ${loginResponse.status}`);
  }

  return agent;
};

const getBookId = async (title = "Book One") => {
  const book = await Book.findOne({ title });
  if (!book) throw new Error(`${title} not found`);
  return book.id as string;
};

describe("POST /api/books/:id/borrow", () => {
  beforeAll(async () => {
    const mongoUrl = process.env.MONGO_URL_TEST;
    if (!mongoUrl) {
      throw new Error("MONGO_URL_TEST is not defined");
    }
    await mongoose.connect(mongoUrl);
  });

  beforeEach(async () => {
    await Loan.deleteMany({});
    await Book.deleteMany({});
    await User.deleteMany({});
    await Book.insertMany([
      {
        title: "Book One",
        author: "Author One",
        publishedYear: 2020,
        isbn: "1234567890",
        copies: 1,
        available: true,
      },
      {
        title: "Book Two",
        author: "Author Two",
        publishedYear: 2021,
        isbn: "0987654321",
        copies: 0,
        available: false,
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  describe("Successful borrow", () => {
    it.each(["member", "librarian", "admin"] as const)(
      "should return 201 when a %s borrows a book",
      async (role) => {
        const id = await getBookId();
        const agent = await loginAs(role);

        const res = await agent.post(`/api/books/${id}/borrow`);

        expect(res.status).toBe(201);
      },
    );

    it("should decrease the copies of the book by 1", async () => {
      const id = await getBookId();
      const agent = await loginAs("member");

      await agent.post(`/api/books/${id}/borrow`);

      const book = await Book.findById(id);
      expect(book?.copies).toBe(0);
    });

    it("should set dueAt to 30 days after borrowedAt", async () => {
      const id = await getBookId();
      const agent = await loginAs("member");

      const res = await agent.post(`/api/books/${id}/borrow`);

      const borrowedAt = new Date(res.body.borrowedAt).getTime();
      const dueAt = new Date(res.body.dueAt).getTime();
      const thirtyDays = 30 * 24 * 60 * 60 * 1000;

      expect(res.status).toBe(201);
      expect(Math.abs(dueAt - borrowedAt - thirtyDays)).toBeLessThan(1000);
    });

    it("should leave returnedAt empty, since the book is not returned yet", async () => {
      const id = await getBookId();
      const agent = await loginAs("member");

      const res = await agent.post(`/api/books/${id}/borrow`);

      expect(res.status).toBe(201);
      expect(res.body.returnedAt).toBeUndefined();
    });

    it("should create a loan with the correct user and book", async () => {
      const id = await getBookId();
      const agent = await loginAs("member");


      const res = await agent.post(`/api/books/${id}/borrow`);

      const user = await User.findOne({ email: validUser.email });
      if (!user) throw new Error("User not found");

      const loan = await Loan.findOne({
        book: new mongoose.Types.ObjectId(id),
        user: user._id,
      });

      expect(res.status).toBe(201);
      expect(loan).not.toBeNull();
      expect(loan?.user.toString()).toBe(user.id);
      expect(loan?.book.toString()).toBe(id);
      expect(loan?.borrowedAt.toISOString()).toBe(res.body.borrowedAt);
      expect(loan?.dueAt.toISOString()).toBe(res.body.dueAt);
      expect(loan?.returnedAt).toBeUndefined();
    });
  });

  describe("Failed borrow", () => {
    it("should return 401 if the user is not authenticated", async () => {
      const id = await getBookId();

      const res = await request(app).post(`/api/books/${id}/borrow`);

      expect(res.status).toBe(401);
    });

    it("should return 400 if the id is not a valid ObjectId", async () => {
      const agent = await loginAs("member");

      const res = await agent.post("/api/books/invalid_id/borrow");

      expect(res.status).toBe(400);
    });

    it("should return 404 if the book does not exist", async () => {
      const agent = await loginAs("member");
      const missingId = new mongoose.Types.ObjectId().toString();

      const res = await agent.post(`/api/books/${missingId}/borrow`);

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Book not found");
    });

    it("should return 409 if the same user borrows the same book twice", async () => {
      const id = await getBookId();
      await Book.updateOne({ _id: id }, { copies: 2 });
      const agent = await loginAs("member");

      const first = await agent.post(`/api/books/${id}/borrow`);
      const res = await agent.post(`/api/books/${id}/borrow`);

      const book = await Book.findById(id);
      expect(first.status).toBe(201);
      expect(res.status).toBe(409);
      expect(book?.copies).toBe(1);
    });

    it("should return 409 if the book has no copies left", async () => {
      const id = await getBookId("Book Two");
      const agent = await loginAs("member");

      const res = await agent.post(`/api/books/${id}/borrow`);

      expect(res.status).toBe(409);
    });

    it("should not change copies or create a loan when the borrow fails", async () => {
      const id = await getBookId("Book Two");
      const agent = await loginAs("member");

      const res = await agent.post(`/api/books/${id}/borrow`);

      const book = await Book.findById(id);
      expect(res.status).toBe(409);
      expect(book?.copies).toBe(0);
      expect(await Loan.countDocuments()).toBe(0);
    });

    it("should return 409 for user B when user A took the last copy", async () => {
      const id = await getBookId();
      const agentA = await loginAs("member", "a@example.com");
      const agentB = await loginAs("member", "b@example.com");

      const first = await agentA.post(`/api/books/${id}/borrow`);
      const res = await agentB.post(`/api/books/${id}/borrow`);

      expect(first.status).toBe(201);
      expect(res.status).toBe(409);
    });
  });
});