export { session_useanotheremail2 as "session.useAnotherEmail" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Useanotheremail2Inputs = {};
/**
* | output |
* | --- |
* | "Use a different email" |
*
* @param {Session_Useanotheremail2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_useanotheremail2: ((inputs?: Session_Useanotheremail2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Useanotheremail2Inputs, {
    locale?: "en" | "pt";
}, {}>;
