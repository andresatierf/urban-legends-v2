export { common_appname1 as "common.appName" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Common_Appname1Inputs = {};
/**
* | output |
* | --- |
* | "Urban Legends" |
*
* @param {Common_Appname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const common_appname1: ((inputs?: Common_Appname1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Common_Appname1Inputs, {
    locale?: "en" | "pt";
}, {}>;
