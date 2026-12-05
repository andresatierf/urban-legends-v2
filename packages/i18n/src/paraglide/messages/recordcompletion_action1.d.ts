export { recordcompletion_action1 as "recordCompletion.action" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Action1Inputs = {};
/**
* | output |
* | --- |
* | "Record completion" |
*
* @param {Recordcompletion_Action1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_action1: ((inputs?: Recordcompletion_Action1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Action1Inputs, {
    locale?: "en" | "pt";
}, {}>;
