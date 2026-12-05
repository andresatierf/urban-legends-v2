export { entries_removemember1 as "entries.removeMember" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Removemember1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name}" |
*
* @param {Entries_Removemember1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_removemember1: ((inputs: Entries_Removemember1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Removemember1Inputs, {
    locale?: "en" | "pt";
}, {}>;
