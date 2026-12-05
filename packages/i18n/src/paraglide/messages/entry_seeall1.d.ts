export { entry_seeall1 as "entry.seeAll" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Seeall1Inputs = {};
/**
* | output |
* | --- |
* | "See all" |
*
* @param {Entry_Seeall1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_seeall1: ((inputs?: Entry_Seeall1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Seeall1Inputs, {
    locale?: "en" | "pt";
}, {}>;
