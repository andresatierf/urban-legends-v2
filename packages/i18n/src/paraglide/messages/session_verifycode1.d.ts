export { session_verifycode1 as "session.verifyCode" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Verifycode1Inputs = {};
/**
* | output |
* | --- |
* | "Continue" |
*
* @param {Session_Verifycode1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_verifycode1: ((inputs?: Session_Verifycode1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Verifycode1Inputs, {
    locale?: "en" | "pt";
}, {}>;
