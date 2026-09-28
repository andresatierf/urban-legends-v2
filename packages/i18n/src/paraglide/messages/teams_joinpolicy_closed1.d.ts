export { teams_joinpolicy_closed1 as "teams.joinPolicy.closed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Joinpolicy_Closed1Inputs = {};
/**
* | output |
* | --- |
* | "Invite only" |
*
* @param {Teams_Joinpolicy_Closed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_joinpolicy_closed1: ((inputs?: Teams_Joinpolicy_Closed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Joinpolicy_Closed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
