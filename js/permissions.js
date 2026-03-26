/**
 * Checks if a user has permission to perform an action on an item based on their role and the application mode.
 * @param {object} state - The application state (must contain userRole, userId, devMode).
 * @param {string} action - The action to perform ('create', 'edit', 'delete').
 * @param {object} [itemData=null] - The data of the item, required for 'edit' and 'delete'.
 * @returns {boolean} - True if the user has permission, false otherwise.
 */
export function checkPermissions(state, action, itemData = null) {
    if (!state) return false;
    const { userRole, userId, devMode } = state;

    // In GAME MODE (devMode is false), no one can perform create/edit/delete actions.
    if (!devMode) {
        return false;
    }

    // In DEV MODE, apply role-based permissions.
    switch (action) {
        case 'create':
            // Any logged-in, non-anonymous user with sufficient role can create.
            return userRole === 'owner' || userRole === 'admin' || userRole === 'contributor';

        case 'edit':
        case 'delete':
            // Owner and admin can always edit/delete.
            if (userRole === 'owner' || userRole === 'admin') {
                return true;
            }
            // Contributors can only edit/delete their own items.
            if (userRole === 'contributor') {
                return itemData ? itemData.creatorId === userId : false;
            }
            // Guests cannot edit/delete.
            return false;

        default:
            return false;
    }
}
