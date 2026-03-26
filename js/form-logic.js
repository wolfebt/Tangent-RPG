/**
 * Converts form data to a plain object.
 * @param {HTMLFormElement} formElement
 * @param {typeof FormData} FormDataConstructor
 * @returns {object}
 */
export function getFormDataObject(formElement, FormDataConstructor) {
    if (!formElement) return {};
    const formData = new FormDataConstructor(formElement);
    const data = {};
    for (let [key, value] of formData.entries()) {
        if (data[key]) {
            if (!Array.isArray(data[key])) {
                data[key] = [data[key]];
            }
            data[key].push(value);
        } else {
            data[key] = value;
        }
    }
    return data;
}

/**
 * Gets a string representation of the form state.
 * @param {HTMLFormElement} formElement
 * @param {typeof FormData} FormDataConstructor
 * @returns {string}
 */
export function getFormState(formElement, FormDataConstructor) {
    return JSON.stringify(getFormDataObject(formElement, FormDataConstructor));
}

/**
 * Checks if the form is dirty compared to its initial state.
 * @param {HTMLElement} modalElement
 * @param {string|null} initialFormState
 * @param {HTMLFormElement} formElement
 * @param {typeof FormData} FormDataConstructor
 * @returns {boolean}
 */
export function isFormDirty(modalElement, initialFormState, formElement, FormDataConstructor) {
    if (!modalElement || modalElement.classList.contains('hidden')) return false;
    if (initialFormState === null) return false;
    return initialFormState !== getFormState(formElement, FormDataConstructor);
}
