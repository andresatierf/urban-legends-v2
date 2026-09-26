export { session_sendcode1 as "session.sendCode" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Sendcode1Inputs = {};
/**
* | output |
* | --- |
* | "Send code" |
*
* @param {Session_Sendcode1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_sendcode1: ((inputs?: Session_Sendcode1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Sendcode1Inputs, {
    locale?: "en" | "pt";
}, {}>;
