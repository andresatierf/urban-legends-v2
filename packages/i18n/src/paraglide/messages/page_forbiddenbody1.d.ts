export { page_forbiddenbody1 as "page.forbiddenBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_Forbiddenbody1Inputs = {};
/**
* | output |
* | --- |
* | "Your roles in this competition don't include this section." |
*
* @param {Page_Forbiddenbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_forbiddenbody1: ((inputs?: Page_Forbiddenbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_Forbiddenbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
