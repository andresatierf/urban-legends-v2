export { configuration_version as "configuration.version" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_VersionInputs = {
    version: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Version {version}" |
*
* @param {Configuration_VersionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_version: ((inputs: Configuration_VersionInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_VersionInputs, {
    locale?: "en" | "pt";
}, {}>;
