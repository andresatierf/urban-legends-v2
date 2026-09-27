export { configuration_versions as "configuration.versions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_VersionsInputs = {};
/**
* | output |
* | --- |
* | "Versions" |
*
* @param {Configuration_VersionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_versions: ((inputs?: Configuration_VersionsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_VersionsInputs, {
    locale?: "en" | "pt";
}, {}>;
