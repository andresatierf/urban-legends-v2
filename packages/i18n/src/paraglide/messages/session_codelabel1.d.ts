export { session_codelabel1 as "session.codeLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Codelabel1Inputs = {};
/**
* | output |
* | --- |
* | "Code" |
*
* @param {Session_Codelabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_codelabel1: ((inputs?: Session_Codelabel1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Codelabel1Inputs, {
    locale?: "en" | "pt";
}, {}>;
