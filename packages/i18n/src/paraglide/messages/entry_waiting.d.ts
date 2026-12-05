export { entry_waiting as "entry.waiting" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_WaitingInputs = {};
/**
* | output |
* | --- |
* | "Waiting" |
*
* @param {Entry_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_waiting: ((inputs?: Entry_WaitingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_WaitingInputs, {
    locale?: "en" | "pt";
}, {}>;
