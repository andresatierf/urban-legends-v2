export { entries_tier as "entries.tier" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_TierInputs = {};
/**
* | output |
* | --- |
* | "Tier" |
*
* @param {Entries_TierInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_tier: ((inputs?: Entries_TierInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_TierInputs, {
    locale?: "en" | "pt";
}, {}>;
