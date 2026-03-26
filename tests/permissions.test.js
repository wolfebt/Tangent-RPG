import { test, describe } from 'node:test';
import assert from 'node:assert';
import { checkPermissions } from '../js/permissions.js';

describe('checkPermissions', () => {
    const userId = 'user123';

    describe('GAME MODE (devMode: false)', () => {
        const state = { devMode: false, userRole: 'owner', userId: userId };

        test('should deny "create" even for owner', () => {
            assert.strictEqual(checkPermissions(state, 'create'), false);
        });

        test('should deny "edit" even for owner', () => {
            assert.strictEqual(checkPermissions(state, 'edit', { creatorId: userId }), false);
        });

        test('should deny "delete" even for owner', () => {
            assert.strictEqual(checkPermissions(state, 'delete', { creatorId: userId }), false);
        });
    });

    describe('DEV MODE (devMode: true)', () => {
        describe('Role: owner', () => {
            const state = { devMode: true, userRole: 'owner', userId: userId };

            test('should allow "create"', () => {
                assert.strictEqual(checkPermissions(state, 'create'), true);
            });

            test('should allow "edit" on any item', () => {
                assert.strictEqual(checkPermissions(state, 'edit', { creatorId: 'otherUser' }), true);
            });

            test('should allow "delete" on any item', () => {
                assert.strictEqual(checkPermissions(state, 'delete', { creatorId: 'otherUser' }), true);
            });
        });

        describe('Role: admin', () => {
            const state = { devMode: true, userRole: 'admin', userId: userId };

            test('should allow "create"', () => {
                assert.strictEqual(checkPermissions(state, 'create'), true);
            });

            test('should allow "edit" on any item', () => {
                assert.strictEqual(checkPermissions(state, 'edit', { creatorId: 'otherUser' }), true);
            });

            test('should allow "delete" on any item', () => {
                assert.strictEqual(checkPermissions(state, 'delete', { creatorId: 'otherUser' }), true);
            });
        });

        describe('Role: contributor', () => {
            const state = { devMode: true, userRole: 'contributor', userId: userId };

            test('should allow "create"', () => {
                assert.strictEqual(checkPermissions(state, 'create'), true);
            });

            test('should allow "edit" on owned item', () => {
                assert.strictEqual(checkPermissions(state, 'edit', { creatorId: userId }), true);
            });

            test('should deny "edit" on unowned item', () => {
                assert.strictEqual(checkPermissions(state, 'edit', { creatorId: 'otherUser' }), false);
            });

            test('should allow "delete" on owned item', () => {
                assert.strictEqual(checkPermissions(state, 'delete', { creatorId: userId }), true);
            });

            test('should deny "delete" on unowned item', () => {
                assert.strictEqual(checkPermissions(state, 'delete', { creatorId: 'otherUser' }), false);
            });

            test('should deny "edit" if itemData is null', () => {
                assert.strictEqual(checkPermissions(state, 'edit', null), false);
            });
        });

        describe('Role: guest', () => {
            const state = { devMode: true, userRole: 'guest', userId: userId };

            test('should deny "create"', () => {
                assert.strictEqual(checkPermissions(state, 'create'), false);
            });

            test('should deny "edit"', () => {
                assert.strictEqual(checkPermissions(state, 'edit', { creatorId: userId }), false);
            });

            test('should deny "delete"', () => {
                assert.strictEqual(checkPermissions(state, 'delete', { creatorId: userId }), false);
            });
        });
    });

    describe('Edge Cases', () => {
        test('should return false if state is null', () => {
            assert.strictEqual(checkPermissions(null, 'create'), false);
        });

        test('should return false for unknown action', () => {
            const state = { devMode: true, userRole: 'owner', userId: userId };
            assert.strictEqual(checkPermissions(state, 'unknown'), false);
        });
    });
});
