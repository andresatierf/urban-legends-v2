export { entry_youtakepart2 as "entry.youTakePart" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Youtakepart2Inputs = {};
/**
* | output |
* | --- |
* | "You record this Entry, so you take part in it." |
*
* @param {Entry_Youtakepart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_youtakepart2: ((inputs?: Entry_Youtakepart2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Youtakepart2Inputs, {
    locale?: "en" | "pt";
}, {}>;
