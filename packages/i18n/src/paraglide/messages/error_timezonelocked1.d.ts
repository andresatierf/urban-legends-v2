export { error_timezonelocked1 as "error.timezoneLocked" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Timezonelocked1Inputs = {};
/**
* | output |
* | --- |
* | "The time zone can't change once registration has opened." |
*
* @param {Error_Timezonelocked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_timezonelocked1: ((inputs?: Error_Timezonelocked1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Timezonelocked1Inputs, {
    locale?: "en" | "pt";
}, {}>;
