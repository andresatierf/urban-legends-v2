export { entry_group_waiting as "entry.group.waiting" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Group_WaitingInputs = {};
/**
* | output |
* | --- |
* | "Waiting for review" |
*
* @param {Entry_Group_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_group_waiting: ((inputs?: Entry_Group_WaitingInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Group_WaitingInputs, {
    locale?: "en" | "pt";
}, {}>;
