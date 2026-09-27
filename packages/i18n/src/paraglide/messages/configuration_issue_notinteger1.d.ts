export { configuration_issue_notinteger1 as "configuration.issue.notInteger" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Issue_Notinteger1Inputs = {};
/**
* | output |
* | --- |
* | "Enter a whole number." |
*
* @param {Configuration_Issue_Notinteger1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_issue_notinteger1: ((inputs?: Configuration_Issue_Notinteger1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Issue_Notinteger1Inputs, {
    locale?: "en" | "pt";
}, {}>;
