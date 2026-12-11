export { entry_descriptionfact1 as "entry.descriptionFact" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Descriptionfact1Inputs = {};
/**
* | output |
* | --- |
* | "Description" |
*
* @param {Entry_Descriptionfact1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_descriptionfact1: ((inputs?: Entry_Descriptionfact1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Descriptionfact1Inputs, {
    locale?: "en" | "pt";
}, {}>;
