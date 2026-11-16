import { test } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "opticore-express";
import { HttpStatusCode } from "opticore-http-response";
import { UsersController } from "../../../src/features/users-test/controllers/users.controller";


const request = (fields: { params?: Record<string, string>; body?: unknown }): Request =>
    ({ params: fields.params ?? {}, body: fields.body ?? {} }) as unknown as Request;
const response = {} as Response;

test("UsersController.create answers 400 when a field is missing", async () => {
    const result = await UsersController.create(request({ body: { firstName: "Ada" } }), response);

    assert.equal(result.status, "error");
    assert.equal(result.statusCode, HttpStatusCode.BAD_REQUEST);
});

test("UsersController.create answers 201 with the new user", async () => {
    const body = { firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" };
    const result = await UsersController.create(request({ body }), response);

    assert.equal(result.status, "success");
    assert.equal(result.statusCode, HttpStatusCode.CREATED);
    assert.equal((result as { data: { email: string } }).data.email, body.email);
});

test("UsersController.findById / update / delete answer 404 for an unknown id", async () => {
    const unknown = request({ params: { id: "missing" }, body: { email: "x@example.com" } });

    for (const result of [
        await UsersController.findById(unknown),
        await UsersController.update(unknown),
        await UsersController.delete(unknown),
    ]) {
        assert.equal(result.status, "error");
        assert.equal(result.statusCode, HttpStatusCode.NOT_FOUND);
    }
});

test("UsersController.findAll answers 200 with a count", async () => {
    const result = await UsersController.findAll();

    assert.equal(result.statusCode, HttpStatusCode.OK);
    assert.equal(typeof (result as { data: { count: number } }).data.count, "number");
});
