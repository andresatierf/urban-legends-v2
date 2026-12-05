export { entries_whotookpart2 as "entries.whoTookPart" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Whotookpart2Inputs = {};
/**
* | output |
* | --- |
* | "Who took part" |
*
* @param {Entries_Whotookpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_whotookpart2: ((inputs?: Entries_Whotookpart2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Whotookpart2Inputs, {
    locale?: "en" | "pt";
}, {}>;
