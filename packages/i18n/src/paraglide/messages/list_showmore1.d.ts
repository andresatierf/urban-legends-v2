export { list_showmore1 as "list.showMore" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type List_Showmore1Inputs = {};
/**
* | output |
* | --- |
* | "Show more" |
*
* @param {List_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const list_showmore1: ((inputs?: List_Showmore1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<List_Showmore1Inputs, {
    locale?: "en" | "pt";
}, {}>;
