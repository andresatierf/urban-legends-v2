export { configuration_issue_exceedsteamsize2 as "configuration.issue.exceedsTeamSize" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Issue_Exceedsteamsize2Inputs = {};
/**
* | output |
* | --- |
* | "This is more than the largest team allowed." |
*
* @param {Configuration_Issue_Exceedsteamsize2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_issue_exceedsteamsize2: ((inputs?: Configuration_Issue_Exceedsteamsize2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Issue_Exceedsteamsize2Inputs, {
    locale?: "en" | "pt";
}, {}>;
