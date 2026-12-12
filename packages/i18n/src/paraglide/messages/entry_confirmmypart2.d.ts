export { entry_confirmmypart2 as "entry.confirmMyPart" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Confirmmypart2Inputs = {};
/**
* | output |
* | --- |
* | "Confirm my part" |
*
* @param {Entry_Confirmmypart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_confirmmypart2: ((inputs?: Entry_Confirmmypart2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Confirmmypart2Inputs, {
    locale?: "en" | "pt";
}, {}>;
