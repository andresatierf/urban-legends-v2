export { entries_waiting as "entries.waiting" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_WaitingInputs = {};
/**
* | output |
* | --- |
* | "Waiting" |
*
* @param {Entries_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_waiting: ((inputs?: Entries_WaitingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_WaitingInputs, {
    locale?: "en" | "pt";
}, {}>;
