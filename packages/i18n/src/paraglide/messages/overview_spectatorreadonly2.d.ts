export { overview_spectatorreadonly2 as "overview.spectatorReadOnly" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Spectatorreadonly2Inputs = {};
/**
* | output |
* | --- |
* | "Registration is closed: you are following this competition." |
*
* @param {Overview_Spectatorreadonly2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_spectatorreadonly2: ((inputs?: Overview_Spectatorreadonly2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Spectatorreadonly2Inputs, {
    locale?: "en" | "pt";
}, {}>;
