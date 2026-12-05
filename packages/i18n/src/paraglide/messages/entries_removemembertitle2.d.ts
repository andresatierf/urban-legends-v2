export { entries_removemembertitle2 as "entries.removeMemberTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Removemembertitle2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name} from this entry?" |
*
* @param {Entries_Removemembertitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_removemembertitle2: ((inputs: Entries_Removemembertitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Removemembertitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
