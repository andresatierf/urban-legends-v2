export { entry_confirmedcount1 as "entry.confirmedCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Confirmedcount1Inputs = {
    fulfilled: NonNullable<unknown>;
    total: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{fulfilled} of {total} confirmed" |
*
* @param {Entry_Confirmedcount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_confirmedcount1: ((inputs: Entry_Confirmedcount1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Confirmedcount1Inputs, {
    locale?: "en" | "pt";
}, {}>;
