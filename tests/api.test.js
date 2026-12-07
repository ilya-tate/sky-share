import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
// Runs against the compiled output, so build first (`npm test` does both)
import { api } from "../static/dist/api.js";

// Fake fetch: records each request and replies with whatever the test sets up
let requests;
const realFetch = globalThis.fetch;

const fakeFetch = (reply) => {
  globalThis.fetch = async (url, options = {}) => {
    requests.push({ url, options });
    return reply();
  };
};

const respondWith = (json, status = 200) =>
  fakeFetch(() => new Response(JSON.stringify(json), { status }));

const respondWithText = (text, status = 200) =>
  fakeFetch(() => new Response(text, { status }));

const failNetwork = () =>
  fakeFetch(() => {
    throw new TypeError("fetch failed");
  });

// Splits a recorded request URL into its path and query params
const parseUrl = (url) => new URL(url, "http://localhost");

beforeEach(() => {
  requests = [];
});

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("api object", () => {
  it("has registerUser, getUserIds, sendPing and trySendFile functions", () => {
    for (const name of [
      "registerUser",
      "getUserIds",
      "sendPing",
      "trySendFile",
    ]) {
      assert.equal(typeof api[name], "function", name);
    }
  });
});

describe("registerUser", () => {
  it("sends one request to /register", async () => {
    respondWith("abc123");

    await api.registerUser();

    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, "/register");
  });

  it("uses GET", async () => {
    respondWith("abc123");

    await api.registerUser();

    assert.equal(requests[0].options.method ?? "GET", "GET");
  });

  it("sends no body", async () => {
    respondWith("abc123");

    await api.registerUser();

    assert.equal(requests[0].options.body, undefined);
  });

  it("resolves to the new client ID", async () => {
    respondWith("abc123");

    assert.equal(await api.registerUser(), "abc123");
  });

  it("treats any 2xx status as success, like 201 Created", async () => {
    respondWith("abc123", 201);

    assert.equal(await api.registerUser(), "abc123");
  });

  it("makes a new request on every call", async () => {
    respondWith("abc123");

    await api.registerUser();
    await api.registerUser();

    assert.equal(requests.length, 2);
  });
});

describe("request errors", () => {
  for (const status of [400, 404, 422, 500, 503]) {
    it(`rejects on ${status}, naming the endpoint and status`, async () => {
      respondWith({ detail: "nope" }, status);

      await assert.rejects(
        api.registerUser(),
        new RegExp(`/register.*${status}`),
      );
    });
  }

  it("rejects with fetch's own error when the network fails", async () => {
    failNetwork();

    await assert.rejects(api.registerUser(), {
      name: "TypeError",
      message: "fetch failed",
    });
  });

  it("rejects when the response isn't valid JSON", async () => {
    respondWithText("<h1>Server error</h1>");

    await assert.rejects(api.registerUser(), SyntaxError);
  });

  it("rejects on an empty 204 response, since there's no JSON to read", async () => {
    fakeFetch(() => new Response(null, { status: 204 }));

    await assert.rejects(api.registerUser(), SyntaxError);
  });

  it("reports errors through the returned promise, not by throwing straight away", async () => {
    failNetwork();

    let promise;
    assert.doesNotThrow(() => {
      promise = api.registerUser();
    });
    await assert.rejects(promise);
  });
});

describe("getUserIds", () => {
  const clientList = {
    clients: [
      { id: "why-not-you", location: null, last_ping_time: 1 },
      {
        id: "get-my-free",
        location: { latitude: 51.5, longitude: -0.1 },
        last_ping_time: 2,
      },
    ],
  };

  it("sends one GET request to /all-clients", async () => {
    respondWith(clientList);

    await api.getUserIds();

    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, "/all-clients");
    assert.equal(requests[0].options.method ?? "GET", "GET");
  });

  it("resolves to just the client IDs, in the server's order", async () => {
    respondWith(clientList);

    assert.deepEqual(await api.getUserIds(), ["why-not-you", "get-my-free"]);
  });

  it("resolves to an empty list when no one is online", async () => {
    respondWith({ clients: [] });

    assert.deepEqual(await api.getUserIds(), []);
  });

  it("rejects naming /all-clients and the status when the server errors", async () => {
    respondWith({ detail: "nope" }, 500);

    await assert.rejects(api.getUserIds(), /\/all-clients.*500/);
  });
});

describe("sendPing", () => {
  it("sends one GET request to /ping with the client ID as a query param", async () => {
    respondWith({ status: "ALIVE" });

    await api.sendPing("abc123");

    assert.equal(requests.length, 1);
    const url = parseUrl(requests[0].url);
    assert.equal(url.pathname, "/ping");
    assert.equal(url.searchParams.get("clientId"), "abc123");
    assert.equal(requests[0].options.method ?? "GET", "GET");
  });

  it("URL-encodes the client ID", async () => {
    respondWith({ status: "ALIVE" });

    await api.sendPing("a b&c=d");

    assert.equal(
      parseUrl(requests[0].url).searchParams.get("clientId"),
      "a b&c=d",
    );
  });

  for (const status of ["ALIVE", "DEAD", "SEND", "RECEIVE", "REJECTED"]) {
    it(`resolves to just the status string when the server says ${status}`, async () => {
      respondWith({ status });

      assert.equal(await api.sendPing("abc123"), status);
    });
  }

  it("rejects naming /ping and the status when the server errors", async () => {
    respondWith({ detail: "nope" }, 422);

    await assert.rejects(api.sendPing("abc123"), /\/ping.*422/);
  });
});
