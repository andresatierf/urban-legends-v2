export { entry_confirmmypartin3 as "entry.confirmMyPartIn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Confirmmypartin3Inputs = {
    entry: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Confirm my part in {entry}" |
*
* @param {Entry_Confirmmypartin3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_confirmmypartin3: ((inputs: Entry_Confirmmypartin3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Confirmmypartin3Inputs, {
    locale?: "en" | "pt";
}, {}>;
