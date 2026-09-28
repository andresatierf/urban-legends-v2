export { overview_requeststitle1 as "overview.requestsTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Requeststitle1Inputs = {};
/**
* | output |
* | --- |
* | "Your requests" |
*
* @param {Overview_Requeststitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_requeststitle1: ((inputs?: Overview_Requeststitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Requeststitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
