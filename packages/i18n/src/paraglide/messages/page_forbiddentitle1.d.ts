export { page_forbiddentitle1 as "page.forbiddenTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_Forbiddentitle1Inputs = {};
/**
* | output |
* | --- |
* | "You can't open this page" |
*
* @param {Page_Forbiddentitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_forbiddentitle1: ((inputs?: Page_Forbiddentitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_Forbiddentitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
