export { form_when as "form.when" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Form_WhenInputs = {};
/**
* | output |
* | --- |
* | "When" |
*
* @param {Form_WhenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const form_when: ((inputs?: Form_WhenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Form_WhenInputs, {
    locale?: "en" | "pt";
}, {}>;
