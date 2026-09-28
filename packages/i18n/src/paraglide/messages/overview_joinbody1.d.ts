export { overview_joinbody1 as "overview.joinBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Joinbody1Inputs = {};
/**
* | output |
* | --- |
* | "Registration is open: create a Team and become its Captain, or find a Team to join." |
*
* @param {Overview_Joinbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_joinbody1: ((inputs?: Overview_Joinbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Joinbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
