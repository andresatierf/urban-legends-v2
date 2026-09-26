export { overview_timezone as "overview.timezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_TimezoneInputs = {
    zone: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Times in {zone}" |
*
* @param {Overview_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_timezone: ((inputs: Overview_TimezoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_TimezoneInputs, {
    locale?: "en" | "pt";
}, {}>;
