export { form_who as "form.who" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Form_WhoInputs = {};
/**
* | output |
* | --- |
* | "Who" |
*
* @param {Form_WhoInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const form_who: ((inputs?: Form_WhoInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Form_WhoInputs, {
    locale?: "en" | "pt";
}, {}>;
