export { error_invalidmissionwindow2 as "error.invalidMissionWindow" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidmissionwindow2Inputs = {};
/**
* | output |
* | --- |
* | "The mission must end after it starts." |
*
* @param {Error_Invalidmissionwindow2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidmissionwindow2: ((inputs?: Error_Invalidmissionwindow2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidmissionwindow2Inputs, {
    locale?: "en" | "pt";
}, {}>;
