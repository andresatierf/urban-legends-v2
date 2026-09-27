export { configuration_issue_unknowntimezone1 as "configuration.issue.unknownTimezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Issue_Unknowntimezone1Inputs = {};
/**
* | output |
* | --- |
* | "Pick a time zone from the list." |
*
* @param {Configuration_Issue_Unknowntimezone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_issue_unknowntimezone1: ((inputs?: Configuration_Issue_Unknowntimezone1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Issue_Unknowntimezone1Inputs, {
    locale?: "en" | "pt";
}, {}>;
