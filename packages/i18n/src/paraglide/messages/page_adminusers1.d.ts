export { page_adminusers1 as "page.adminUsers" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_Adminusers1Inputs = {};
/**
* | output |
* | --- |
* | "Users" |
*
* @param {Page_Adminusers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_adminusers1: ((inputs?: Page_Adminusers1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_Adminusers1Inputs, {
    locale?: "en" | "pt";
}, {}>;
