export { configuration_issue_duplicate as "configuration.issue.duplicate" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Issue_DuplicateInputs = {};
/**
* | output |
* | --- |
* | "Another tier already has this key." |
*
* @param {Configuration_Issue_DuplicateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_issue_duplicate: ((inputs?: Configuration_Issue_DuplicateInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Issue_DuplicateInputs, {
    locale?: "en" | "pt";
}, {}>;
