export { configuration_issue_outofrange2 as "configuration.issue.outOfRange" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Issue_Outofrange2Inputs = {};
/**
* | output |
* | --- |
* | "This number is out of range." |
*
* @param {Configuration_Issue_Outofrange2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_issue_outofrange2: ((inputs?: Configuration_Issue_Outofrange2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Issue_Outofrange2Inputs, {
    locale?: "en" | "pt";
}, {}>;
