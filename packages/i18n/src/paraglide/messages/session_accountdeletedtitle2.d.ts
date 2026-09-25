export { session_accountdeletedtitle2 as "session.accountDeletedTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Accountdeletedtitle2Inputs = {};
/**
* | output |
* | --- |
* | "This account no longer exists" |
*
* @param {Session_Accountdeletedtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_accountdeletedtitle2: ((inputs?: Session_Accountdeletedtitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Accountdeletedtitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
