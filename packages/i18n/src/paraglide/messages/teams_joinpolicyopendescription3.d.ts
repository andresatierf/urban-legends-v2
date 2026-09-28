export { teams_joinpolicyopendescription3 as "teams.joinPolicyOpenDescription" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Joinpolicyopendescription3Inputs = {};
/**
* | output |
* | --- |
* | "Anyone can ask to join, and the Captain accepts or rejects each request." |
*
* @param {Teams_Joinpolicyopendescription3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_joinpolicyopendescription3: ((inputs?: Teams_Joinpolicyopendescription3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Joinpolicyopendescription3Inputs, {
    locale?: "en" | "pt";
}, {}>;
