export { session_emaillabel1 as "session.emailLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Emaillabel1Inputs = {};
/**
* | output |
* | --- |
* | "Email" |
*
* @param {Session_Emaillabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_emaillabel1: ((inputs?: Session_Emaillabel1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Emaillabel1Inputs, {
    locale?: "en" | "pt";
}, {}>;
