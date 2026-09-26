export { session_settingup1 as "session.settingUp" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Settingup1Inputs = {};
/**
* | output |
* | --- |
* | "Setting up your account…" |
*
* @param {Session_Settingup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_settingup1: ((inputs?: Session_Settingup1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Settingup1Inputs, {
    locale?: "en" | "pt";
}, {}>;
