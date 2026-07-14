import test from 'node:test';
import assert from 'node:assert';
import { getActiveMap, setState } from '../js/state.js';

test('getActiveMap functionality', async (t) => {
    // Reset state before tests if necessary, although since we run sequentially it might be fine.
    // However, it's better to ensure a clean state.

    await t.test('returns null when activeMapId is null', () => {
        setState({
            activeMapId: null,
            project: { maps: { 'map1': { name: 'Map 1' } } }
        });
        assert.strictEqual(getActiveMap(), null);
    });

    await t.test('returns the correct map object when activeMapId is set', () => {
        const mockMap = { name: 'Map 1', data: {} };
        setState({
            activeMapId: 'map1',
            project: {
                maps: {
                    'map1': mockMap
                }
            }
        });
        assert.strictEqual(getActiveMap(), mockMap);
    });

    await t.test('returns undefined when activeMapId is set but map does not exist', () => {
        setState({
            activeMapId: 'non-existent',
            project: {
                maps: {
                    'map1': { name: 'Map 1' }
                }
            }
        });
        // Based on: return project.maps && activeMapId ? project.maps[activeMapId] : null;
        // project.maps exists, activeMapId exists. project.maps['non-existent'] is undefined.
        assert.strictEqual(getActiveMap(), undefined);
    });

    await t.test('returns null when project.maps is null or undefined', () => {
        // Test with null
        setState({
            activeMapId: 'map1',
            project: {
                maps: null
            }
        });
        assert.strictEqual(getActiveMap(), null);

        // Test with undefined
        setState({
            activeMapId: 'map1',
            project: {
                maps: undefined
            }
        });
        assert.strictEqual(getActiveMap(), null);
    });
});
