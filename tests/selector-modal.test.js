import test from 'node:test';
import assert from 'node:assert';
import { initializeModal, getCurrentModalStateForTesting } from '../js/selector-modal.js';

test('initializeModal correctly initializes state and event listeners', (t) => {
    // Mock DOM elements
    const elements = {
        'selector-modal': { id: 'selector-modal', classList: { add: (c) => {}, remove: (c) => {} }, addEventListener: (e, cb) => {} },
        'selector-modal-title': { id: 'selector-modal-title' },
        'selector-available-list': { id: 'selector-available-list' },
        'selector-search-input': { id: 'selector-search-input', addEventListener: (e, cb) => {} },
        'selector-lists-container': { id: 'selector-lists-container' },
        'selector-save-btn': { id: 'selector-save-btn', addEventListener: (e, cb) => {} },
        'selector-cancel-btn': { id: 'selector-cancel-btn', addEventListener: (e, cb) => {} },
    };

    const listeners = {};

    // Add event listener tracking to mock elements
    Object.values(elements).forEach(el => {
        if (el.addEventListener) {
            el.addEventListener = (event, callback) => {
                if (!listeners[el.id]) listeners[el.id] = {};
                listeners[el.id][event] = callback;
            };
        }
    });

    // Mock global document
    global.document = {
        getElementById: (id) => elements[id] || null
    };

    const mockDb = { name: 'mockFirestore' };
    const mockGetOptions = () => Promise.resolve([]);

    // Run the function
    initializeModal(mockDb, mockGetOptions);

    // Verify state assignment
    const state = getCurrentModalStateForTesting();
    assert.strictEqual(state.db, mockDb);
    assert.strictEqual(state.getCollectionOptions, mockGetOptions);
    assert.strictEqual(state.modalElement, elements['selector-modal']);
    assert.strictEqual(state.modalTitle, elements['selector-modal-title']);
    assert.strictEqual(state.availableList, elements['selector-available-list']);
    assert.strictEqual(state.searchInput, elements['selector-search-input']);
    assert.strictEqual(state.selectionListsContainer, elements['selector-lists-container']);
    assert.strictEqual(state.saveBtn, elements['selector-save-btn']);
    assert.strictEqual(state.cancelBtn, elements['selector-cancel-btn']);

    // Verify event listeners
    assert.ok(listeners['selector-cancel-btn']['click'], 'cancel-btn click listener should be attached');
    assert.ok(listeners['selector-save-btn']['click'], 'save-btn click listener should be attached');
    assert.ok(listeners['selector-search-input']['input'], 'search-input input listener should be attached');

    // Test cancel button listener logic
    let hiddenClassAdded = false;
    elements['selector-modal'].classList.add = (className) => {
        if (className === 'hidden') hiddenClassAdded = true;
    };

    listeners['selector-cancel-btn']['click']();
    assert.strictEqual(hiddenClassAdded, true, 'Clicking cancel should add "hidden" class to modal');

    // Cleanup
    delete global.document;
});
