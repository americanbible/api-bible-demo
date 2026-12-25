import {
  AuthError,
  BadRequestError,
  NetworkError,
  NotFoundError,
  ServerError,
} from "@americanbible/api-bible-sdk";
import { describe, expect, it, vi } from "vitest";
import { orNotFound } from "@/utils/api";

//`notFound()` from Next.js only works while a page renders, so it is replaced with
//one that throws an error the tests can recognize
const notFoundError = vi.hoisted(() => new Error("notFound() was called"));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw notFoundError;
  },
}));

describe("orNotFound", () => {
  it("returns the response when the request succeeds", async () => {
    await expect(orNotFound(Promise.resolve({ data: 1 }))).resolves.toEqual({
      data: 1,
    });
  });

  it("shows the 404 page when the API answers 404", async () => {
    const error = new NotFoundError("Not Found", 404, "");
    await expect(orNotFound(Promise.reject(error))).rejects.toBe(notFoundError);
  });

  it("shows the 404 page when the API answers 400 for a malformed ID", async () => {
    const error = new BadRequestError("Bad Request", 400, "");
    await expect(orNotFound(Promise.reject(error))).rejects.toBe(notFoundError);
  });

  it.each([
    ["an auth error", new AuthError("Unauthorized", 401, "")],
    ["a server error", new ServerError("Server Error", 500, "")],
    ["a network error", new NetworkError("fetch failed")],
    ["any other error", new Error("boom")],
  ])("rethrows %s", async (_, error) => {
    await expect(orNotFound(Promise.reject(error))).rejects.toBe(error);
  });
});
