export { session_signintitle2 as "session.signInTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Signintitle2Inputs = {};
/**
* | output |
* | --- |
* | "Sign in" |
*
* @param {Session_Signintitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_signintitle2: ((inputs?: Session_Signintitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Signintitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
