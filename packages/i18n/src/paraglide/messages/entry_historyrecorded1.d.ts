export { entry_historyrecorded1 as "entry.historyRecorded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Historyrecorded1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} recorded this Entry" |
*
* @param {Entry_Historyrecorded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_historyrecorded1: ((inputs: Entry_Historyrecorded1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Historyrecorded1Inputs, {
    locale?: "en" | "pt";
}, {}>;
