import { test } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "opticore-express";
import { HttpStatusCode } from "opticore-http-response";
import { UsersController } from "../../../src/features/users-test/controllers/users.controller";


const request = (fields: { params?: Record<string, string>; body?: unknown }): Request =>
    ({ params: fields.params ?? {}, body: fields.body ?? {} }) as unknown as Request;

/** A response that records the HTTP status the controller sets. */
const response = (): Response & { statusCode: number } => {
    const res = { statusCode: 200, status: (code: number) => { res.statusCode = code; return res; } };

    return res as unknown as Response & { statusCode: number };
};

test("UsersController.create answers 400 (HTTP status and envelope) when a field is missing", async () => {
    const res = response();
    const result = await UsersController.create(request({ body: { firstName: "Ada" } }), res);

    assert.equal(result.status, "error");
    assert.equal(result.statusCode, HttpStatusCode.BAD_REQUEST);
    assert.equal(res.statusCode, HttpStatusCode.BAD_REQUEST);
});

test("UsersController: a created user is read back (one service across requests), updated, then deleted", async () => {
    const created = response();
    const result = await UsersController.create(
        request({ body: { firstName: "Grace", lastName: "Hopper", email: "grace@example.com" } }),
        created,
    );
    assert.equal(result.statusCode, HttpStatusCode.CREATED);
    assert.equal(created.statusCode, HttpStatusCode.CREATED);
    const id: string = (result as { data: { id: string } }).data.id;

    const found = response();
    const user = await UsersController.findById(request({ params: { id } }), found);
    assert.equal(found.statusCode, HttpStatusCode.OK);
    assert.equal((user as { data: { email: string } }).data.email, "grace@example.com");

    const all = response();
    const list = await UsersController.findAll(all);
    assert.equal(all.statusCode, HttpStatusCode.OK);
    assert.ok((list as { data: { data: { id: string }[] } }).data.data.some((item) => item.id === id));

    const updated = await UsersController.update(request({ params: { id }, body: { lastName: "Murray Hopper" } }), response());
    assert.equal((updated as { data: { lastName: string } }).data.lastName, "Murray Hopper");

    const deleted = response();
    await UsersController.delete(request({ params: { id } }), deleted);
    assert.equal(deleted.statusCode, HttpStatusCode.NO_CONTENT);

    const missing = response();
    await UsersController.findById(request({ params: { id } }), missing);
    assert.equal(missing.statusCode, HttpStatusCode.NOT_FOUND);
});

test("UsersController.findById / update / delete answer 404 for an unknown id", async () => {
    const unknown = request({ params: { id: "missing" }, body: { email: "x@example.com" } });

    for (const action of [UsersController.findById, UsersController.update, UsersController.delete]) {
        const res = response();
        const result = await action.call(UsersController, unknown, res);
        assert.equal(result.status, "error");
        assert.equal(result.statusCode, HttpStatusCode.NOT_FOUND);
        assert.equal(res.statusCode, HttpStatusCode.NOT_FOUND);
    }
});
