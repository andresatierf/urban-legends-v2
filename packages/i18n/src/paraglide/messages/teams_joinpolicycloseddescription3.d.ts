export { teams_joinpolicycloseddescription3 as "teams.joinPolicyClosedDescription" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Joinpolicycloseddescription3Inputs = {};
/**
* | output |
* | --- |
* | "Only people the Captain invites can join." |
*
* @param {Teams_Joinpolicycloseddescription3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_joinpolicycloseddescription3: ((inputs?: Teams_Joinpolicycloseddescription3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Joinpolicycloseddescription3Inputs, {
    locale?: "en" | "pt";
}, {}>;
