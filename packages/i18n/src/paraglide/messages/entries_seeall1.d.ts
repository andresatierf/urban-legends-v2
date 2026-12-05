export { entries_seeall1 as "entries.seeAll" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Seeall1Inputs = {};
/**
* | output |
* | --- |
* | "See all" |
*
* @param {Entries_Seeall1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_seeall1: ((inputs?: Entries_Seeall1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Seeall1Inputs, {
    locale?: "en" | "pt";
}, {}>;
