export { configuration_issue_empty as "configuration.issue.empty" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Issue_EmptyInputs = {};
/**
* | output |
* | --- |
* | "This can't be empty." |
*
* @param {Configuration_Issue_EmptyInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_issue_empty: ((inputs?: Configuration_Issue_EmptyInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Issue_EmptyInputs, {
    locale?: "en" | "pt";
}, {}>;
