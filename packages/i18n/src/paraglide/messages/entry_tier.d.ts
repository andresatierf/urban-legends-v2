export { entry_tier as "entry.tier" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_TierInputs = {};
/**
* | output |
* | --- |
* | "Tier" |
*
* @param {Entry_TierInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_tier: ((inputs?: Entry_TierInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_TierInputs, {
    locale?: "en" | "pt";
}, {}>;
