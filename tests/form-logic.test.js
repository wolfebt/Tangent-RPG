import test from 'node:test';
import assert from 'node:assert';
import { getFormDataObject, getFormState, isFormDirty } from '../js/form-logic.js';

// Mock FormData for Node.js environment
class MockFormData {
    constructor(formElement) {
        this.data = new Map();
        if (formElement && formElement.elements) {
            for (const el of formElement.elements) {
                if (el.name) {
                    if (el.type === 'checkbox' || el.type === 'radio') {
                        if (el.checked) {
                            this._append(el.name, el.value);
                        }
                    } else {
                        this._append(el.name, el.value);
                    }
                }
            }
        }
    }

    _append(key, value) {
        if (!this.data.has(key)) {
            this.data.set(key, []);
        }
        this.data.get(key).push(value);
    }

    entries() {
        const entries = [];
        for (const [key, values] of this.data.entries()) {
            for (const value of values) {
                entries.push([key, value]);
            }
        }
        return entries[Symbol.iterator]();
    }
}

test('getFormDataObject converts form elements to object', () => {
    const mockForm = {
        elements: [
            { name: 'name', value: 'Test User', type: 'text' },
            { name: 'role', value: 'admin', type: 'text' },
            { name: 'skills', value: 'climbing', type: 'checkbox', checked: true },
            { name: 'skills', value: 'swimming', type: 'checkbox', checked: true },
            { name: 'skills', value: 'flying', type: 'checkbox', checked: false }
        ]
    };

    const result = getFormDataObject(mockForm, MockFormData);
    assert.deepStrictEqual(result, {
        name: 'Test User',
        role: 'admin',
        skills: ['climbing', 'swimming']
    });
});

test('getFormDataObject returns empty object for null form', () => {
    const result = getFormDataObject(null, MockFormData);
    assert.deepStrictEqual(result, {});
});

test('getFormState returns JSON string of form data', () => {
    const mockForm = {
        elements: [
            { name: 'field1', value: 'value1', type: 'text' }
        ]
    };

    const result = getFormState(mockForm, MockFormData);
    assert.strictEqual(result, JSON.stringify({ field1: 'value1' }));
});

test('isFormDirty returns false if modal is missing', () => {
    const result = isFormDirty(null, '{"a":"b"}', {}, MockFormData);
    assert.strictEqual(result, false);
});

test('isFormDirty returns false if modal is hidden', () => {
    const mockModal = { classList: { contains: (cls) => cls === 'hidden' } };
    const result = isFormDirty(mockModal, '{"a":"b"}', {}, MockFormData);
    assert.strictEqual(result, false);
});

test('isFormDirty returns false if initial state is null', () => {
    const mockModal = { classList: { contains: () => false } };
    const result = isFormDirty(mockModal, null, {}, MockFormData);
    assert.strictEqual(result, false);
});

test('isFormDirty returns false if state matches initial', () => {
    const mockModal = { classList: { contains: () => false } };
    const mockForm = {
        elements: [{ name: 'field', value: 'value', type: 'text' }]
    };
    const initialState = JSON.stringify({ field: 'value' });

    const result = isFormDirty(mockModal, initialState, mockForm, MockFormData);
    assert.strictEqual(result, false);
});

test('isFormDirty returns true if state differs from initial', () => {
    const mockModal = { classList: { contains: () => false } };
    const mockForm = {
        elements: [{ name: 'field', value: 'changed', type: 'text' }]
    };
    const initialState = JSON.stringify({ field: 'value' });

    const result = isFormDirty(mockModal, initialState, mockForm, MockFormData);
    assert.strictEqual(result, true);
});

test('isFormDirty handles empty/null fields', () => {
    const mockModal = { classList: { contains: () => false } };
    const mockForm = {
        elements: [{ name: 'field', value: '', type: 'text' }]
    };
    const initialState = JSON.stringify({ field: null }); // Simulating a difference

    const result = isFormDirty(mockModal, initialState, mockForm, MockFormData);
    assert.strictEqual(result, true);
});
