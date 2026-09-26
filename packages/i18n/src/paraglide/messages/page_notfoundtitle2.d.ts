export { page_notfoundtitle2 as "page.notFoundTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_Notfoundtitle2Inputs = {};
/**
* | output |
* | --- |
* | "Page not found" |
*
* @param {Page_Notfoundtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_notfoundtitle2: ((inputs?: Page_Notfoundtitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_Notfoundtitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
