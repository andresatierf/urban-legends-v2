export { configuration_issue_minabovemax2 as "configuration.issue.minAboveMax" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Issue_Minabovemax2Inputs = {};
/**
* | output |
* | --- |
* | "The minimum can't be above the maximum." |
*
* @param {Configuration_Issue_Minabovemax2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_issue_minabovemax2: ((inputs?: Configuration_Issue_Minabovemax2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Issue_Minabovemax2Inputs, {
    locale?: "en" | "pt";
}, {}>;
