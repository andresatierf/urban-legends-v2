export { configuration_grouprulekind2 as "configuration.groupRuleKind" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Grouprulekind2Inputs = {};
/**
* | output |
* | --- |
* | "Counted as" |
*
* @param {Configuration_Grouprulekind2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_grouprulekind2: ((inputs?: Configuration_Grouprulekind2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Grouprulekind2Inputs, {
    locale?: "en" | "pt";
}, {}>;
