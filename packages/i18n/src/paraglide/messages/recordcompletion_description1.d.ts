export { recordcompletion_description1 as "recordCompletion.description" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Description1Inputs = {};
/**
* | output |
* | --- |
* | "For a completion you saw. The team gets the mission's points at once." |
*
* @param {Recordcompletion_Description1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_description1: ((inputs?: Recordcompletion_Description1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Description1Inputs, {
    locale?: "en" | "pt";
}, {}>;
