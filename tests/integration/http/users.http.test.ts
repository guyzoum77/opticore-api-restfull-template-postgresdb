import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { express } from "opticore-express";
import { HttpStatusCode } from "opticore-http-response";
import { UsersTestHandlerRouter } from "../../../src/features/users-test/routes/users.router.handler";


let server: Server;
let baseUrl: string;

before(async () => {
    const app = express();
    const users = UsersTestHandlerRouter();
    app.use(express.json());
    app.use(users.path || "/", users.handler);
    server = app.listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => server.once("listening", () => resolve()));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => new Promise<void>((resolve) => server.close(() => resolve())));

const send = (method: string, path: string, body?: unknown): Promise<Response> =>
    fetch(`${baseUrl}${path}`, {
        method,
        headers: body === undefined ? {} : { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });

test("HTTP: the users routes answer their real status codes (201, 200, 400, 404, 204)", async () => {
    const invalid = await send("POST", "/add-users", { firstName: "Ada" });
    assert.equal(invalid.status, HttpStatusCode.BAD_REQUEST);
    assert.equal((await invalid.json()).statusCode, HttpStatusCode.BAD_REQUEST);

    const created = await send("POST", "/add-users", { firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" });
    assert.equal(created.status, HttpStatusCode.CREATED);
    const id: string = (await created.json()).data.id;

    const found = await send("GET", `/users/${id}`);
    assert.equal(found.status, HttpStatusCode.OK);
    assert.equal((await found.json()).data.email, "ada@example.com");

    const updated = await send("PUT", `/users/${id}`, { lastName: "King" });
    assert.equal(updated.status, HttpStatusCode.OK);

    const deleted = await send("DELETE", `/users/${id}`);
    assert.equal(deleted.status, HttpStatusCode.NO_CONTENT);

    const missing = await send("GET", `/users/${id}`);
    assert.equal(missing.status, HttpStatusCode.NOT_FOUND);
    assert.equal((await missing.json()).statusCode, HttpStatusCode.NOT_FOUND);
});
