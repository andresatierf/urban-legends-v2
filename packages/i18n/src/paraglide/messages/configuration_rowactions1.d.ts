export { configuration_rowactions1 as "configuration.rowActions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Rowactions1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Actions for {name}" |
*
* @param {Configuration_Rowactions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_rowactions1: ((inputs: Configuration_Rowactions1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Rowactions1Inputs, {
    locale?: "en" | "pt";
}, {}>;
