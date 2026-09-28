export { overview_requestsheading1 as "overview.requestsHeading" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Requestsheading1Inputs = {};
/**
* | output |
* | --- |
* | "Your requests" |
*
* @param {Overview_Requestsheading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_requestsheading1: ((inputs?: Overview_Requestsheading1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Requestsheading1Inputs, {
    locale?: "en" | "pt";
}, {}>;
