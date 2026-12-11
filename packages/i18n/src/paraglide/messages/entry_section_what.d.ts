export { entry_section_what as "entry.section.what" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_WhatInputs = {};
/**
* | output |
* | --- |
* | "What" |
*
* @param {Entry_Section_WhatInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_what: ((inputs?: Entry_Section_WhatInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_WhatInputs, {
    locale?: "en" | "pt";
}, {}>;
