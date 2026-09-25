export { session_accountdeletedbody2 as "session.accountDeletedBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Accountdeletedbody2Inputs = {};
/**
* | output |
* | --- |
* | "It was deleted, so you've been signed out." |
*
* @param {Session_Accountdeletedbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_accountdeletedbody2: ((inputs?: Session_Accountdeletedbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Accountdeletedbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
