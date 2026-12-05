export { entry_removemember1 as "entry.removeMember" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Removemember1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name}" |
*
* @param {Entry_Removemember1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_removemember1: ((inputs: Entry_Removemember1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Removemember1Inputs, {
    locale?: "en" | "pt";
}, {}>;
