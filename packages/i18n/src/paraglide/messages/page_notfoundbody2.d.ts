export { page_notfoundbody2 as "page.notFoundBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_Notfoundbody2Inputs = {};
/**
* | output |
* | --- |
* | "This page doesn't exist, or you can't see it." |
*
* @param {Page_Notfoundbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_notfoundbody2: ((inputs?: Page_Notfoundbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_Notfoundbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
