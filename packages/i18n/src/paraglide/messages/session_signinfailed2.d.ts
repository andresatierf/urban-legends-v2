export { session_signinfailed2 as "session.signInFailed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Signinfailed2Inputs = {};
/**
* | output |
* | --- |
* | "That didn't work. Check the email or code and try again." |
*
* @param {Session_Signinfailed2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_signinfailed2: ((inputs?: Session_Signinfailed2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Signinfailed2Inputs, {
    locale?: "en" | "pt";
}, {}>;
