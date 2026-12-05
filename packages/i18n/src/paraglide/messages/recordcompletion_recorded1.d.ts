export { recordcompletion_recorded1 as "recordCompletion.recorded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Recorded1Inputs = {};
/**
* | output |
* | --- |
* | "Completion recorded." |
*
* @param {Recordcompletion_Recorded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_recorded1: ((inputs?: Recordcompletion_Recorded1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Recorded1Inputs, {
    locale?: "en" | "pt";
}, {}>;
