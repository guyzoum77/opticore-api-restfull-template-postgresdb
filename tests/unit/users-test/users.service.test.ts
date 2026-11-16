import { test } from "node:test";
import assert from "node:assert/strict";
import { UsersService } from "../../../src/features/users-test/services/users.service";


test("UsersService creates, reads, updates and deletes a user", async () => {
    const service = new UsersService();
    const created = await service.create({ firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" });

    assert.match(created.id, /^[0-9a-f-]{36}$/);
    assert.deepEqual(await service.findById(created.id), created);
    assert.equal((await service.findAll()).length, 1);

    const updated = await service.update(created.id, { email: "ada@lovelace.dev" });
    assert.equal(updated?.email, "ada@lovelace.dev");
    assert.equal(updated?.firstName, "Ada");

    assert.equal(await service.delete(created.id), true);
    assert.equal(await service.findById(created.id), null);
    assert.equal((await service.findAll()).length, 0);
});

test("UsersService returns null / false for an unknown id", async () => {
    const service = new UsersService();

    assert.equal(await service.findById("missing"), null);
    assert.equal(await service.update("missing", { email: "x@example.com" }), null);
    assert.equal(await service.delete("missing"), false);
});
