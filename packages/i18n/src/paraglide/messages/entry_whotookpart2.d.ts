export { entry_whotookpart2 as "entry.whoTookPart" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Whotookpart2Inputs = {};
/**
* | output |
* | --- |
* | "Who took part" |
*
* @param {Entry_Whotookpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_whotookpart2: ((inputs?: Entry_Whotookpart2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Whotookpart2Inputs, {
    locale?: "en" | "pt";
}, {}>;
