export { configuration_conflict as "configuration.conflict" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_ConflictInputs = {};
/**
* | output |
* | --- |
* | "Someone else saved a new version while you were editing. Reload to see it; your changes here will be discarded." |
*
* @param {Configuration_ConflictInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_conflict: ((inputs?: Configuration_ConflictInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_ConflictInputs, {
    locale?: "en" | "pt";
}, {}>;
