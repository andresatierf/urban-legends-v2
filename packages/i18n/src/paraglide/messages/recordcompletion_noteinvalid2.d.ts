export { recordcompletion_noteinvalid2 as "recordCompletion.noteInvalid" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Noteinvalid2Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "A note needs 1 to {max} characters." |
*
* @param {Recordcompletion_Noteinvalid2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_noteinvalid2: ((inputs: Recordcompletion_Noteinvalid2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Noteinvalid2Inputs, {
    locale?: "en" | "pt";
}, {}>;
