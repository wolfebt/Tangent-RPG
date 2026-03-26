import { test, beforeEach, after, describe } from 'node:test';
import assert from 'node:assert';
import { loadApiKey, apiKey, setState } from '../js/state.js';

describe('loadApiKey', () => {
    let mockLocalStorage;
    let originalConsoleLog;
    let loggedMessages = [];

    beforeEach(() => {
        // Reset state with a sentinel value to verify overwrite behavior
        setState({ apiKey: 'initial-key' });

        // Mock localStorage
        mockLocalStorage = {
            getItem: (key) => null
        };
        global.localStorage = mockLocalStorage;

        // Mock console.log
        originalConsoleLog = console.log;
        loggedMessages = [];
        console.log = (...args) => {
            loggedMessages.push(args.join(' '));
        };
    });

    after(() => {
        // Restore console.log
        console.log = originalConsoleLog;
    });

    test('should load API key when present in localStorage', () => {
        mockLocalStorage.getItem = (key) => {
            if (key === 'mapMakerApiKey') return 'test-api-key';
            return null;
        };

        loadApiKey();

        assert.strictEqual(apiKey, 'test-api-key');
        assert.ok(loggedMessages.includes('API Key loaded.'));
    });

    test('should log message when no API key is found and not change current key', () => {
        mockLocalStorage.getItem = () => null;

        loadApiKey();

        // The current implementation of loadApiKey DOES NOT reset apiKey if not found.
        // It only updates it if savedKey is truthy.
        assert.strictEqual(apiKey, 'initial-key');
        assert.ok(loggedMessages.includes('No API Key found in localStorage.'));
    });

    test('should handle empty string in localStorage and not change current key', () => {
        mockLocalStorage.getItem = (key) => {
            if (key === 'mapMakerApiKey') return '';
            return null;
        };

        loadApiKey();

        // Current implementation treats empty string as "not found" because of 'if (savedKey)'
        // where savedKey is '' (falsy).
        assert.strictEqual(apiKey, 'initial-key');
        assert.ok(loggedMessages.includes('No API Key found in localStorage.'));
    });

    test('should handle localStorage error gracefully', () => {
        mockLocalStorage.getItem = () => {
            throw new Error('Security Error');
        };

        loadApiKey();
        assert.strictEqual(apiKey, 'initial-key');
        assert.ok(loggedMessages.some(msg => msg.includes('Error loading API Key')));
        assert.ok(loggedMessages.some(msg => msg.includes('Security Error')));
    });
});
