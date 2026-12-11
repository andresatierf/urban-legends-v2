export { form_what as "form.what" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Form_WhatInputs = {};
/**
* | output |
* | --- |
* | "What" |
*
* @param {Form_WhatInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const form_what: ((inputs?: Form_WhatInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Form_WhatInputs, {
    locale?: "en" | "pt";
}, {}>;
