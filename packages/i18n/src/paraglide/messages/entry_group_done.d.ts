export { entry_group_done as "entry.group.done" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Group_DoneInputs = {};
/**
* | output |
* | --- |
* | "Done" |
*
* @param {Entry_Group_DoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_group_done: ((inputs?: Entry_Group_DoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Group_DoneInputs, {
    locale?: "en" | "pt";
}, {}>;
