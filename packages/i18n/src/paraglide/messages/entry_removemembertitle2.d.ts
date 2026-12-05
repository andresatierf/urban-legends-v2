export { entry_removemembertitle2 as "entry.removeMemberTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Removemembertitle2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name} from this entry?" |
*
* @param {Entry_Removemembertitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_removemembertitle2: ((inputs: Entry_Removemembertitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Removemembertitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
