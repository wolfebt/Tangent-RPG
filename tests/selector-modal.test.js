import { test, describe } from 'node:test';
import assert from 'node:assert';
import * as selectorModal from '../js/selector-modal.js';

// Mock DOM environment
global.document = {
    getElementById: (id) => ({
        id: id,
        textContent: '',
        innerHTML: '',
        value: '',
        classList: {
            add: () => {},
            remove: () => {},
        },
        addEventListener: () => {},
        appendChild: () => {},
        querySelector: () => ({ value: '' }),
        parentElement: {
            querySelector: () => ({ value: '' })
        }
    }),
    createElement: (tag) => ({
        tagName: tag.toUpperCase(),
        className: '',
        innerHTML: '',
        textContent: '',
        appendChild: () => {},
        addEventListener: () => {},
        classList: {
            add: () => {},
            remove: () => {},
        },
    })
};

describe('Selector Modal', () => {
    test('openSelectorModal should reset currentModalState on invalid JSON', async () => {
        // Mock console.error
        const originalConsoleError = console.error;
        let consoleErrorCalled = false;
        console.error = (...args) => {
            consoleErrorCalled = true;
        };

        // Initialize with mocks
        const mockGetCollectionOptions = async () => [];
        selectorModal.initializeModal({}, mockGetCollectionOptions);

        const config = {
            title: 'Test Modal',
            source: 'test-source',
            selectionTypes: []
        };
        const targetFieldKey = 'test-field';
        const invalidJson = '{ invalid: json }';

        // We expect this to not throw and handle the error gracefully
        await selectorModal.openSelectorModal(config, targetFieldKey, invalidJson);

        const state = selectorModal.getCurrentModalState();

        // Assert state is reset to empty object
        assert.deepStrictEqual(state, {});
        // Assert console.error was called
        assert.strictEqual(consoleErrorCalled, true);

        // Restore console.error
        console.error = originalConsoleError;
    });

    test('openSelectorModal should parse valid JSON correctly', async () => {
        const mockGetCollectionOptions = async () => [];
        selectorModal.initializeModal({}, mockGetCollectionOptions);

        const config = {
            title: 'Test Modal',
            source: 'test-source',
            selectionTypes: []
        };
        const targetFieldKey = 'test-field';
        const validJson = JSON.stringify({ test: 'data' });

        await selectorModal.openSelectorModal(config, targetFieldKey, validJson);

        const state = selectorModal.getCurrentModalState();
        assert.deepStrictEqual(state, { test: 'data' });
    });
});
