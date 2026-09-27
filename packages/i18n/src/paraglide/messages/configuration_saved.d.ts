export { configuration_saved as "configuration.saved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_SavedInputs = {
    version: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Saved as version {version}." |
*
* @param {Configuration_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_saved: ((inputs: Configuration_SavedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_SavedInputs, {
    locale?: "en" | "pt";
}, {}>;
