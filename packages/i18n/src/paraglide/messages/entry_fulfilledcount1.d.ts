export { entry_fulfilledcount1 as "entry.fulfilledCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Fulfilledcount1Inputs = {
    count: NonNullable<unknown>;
    total: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} of {total} confirmed" |
*
* @param {Entry_Fulfilledcount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_fulfilledcount1: ((inputs: Entry_Fulfilledcount1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Fulfilledcount1Inputs, {
    locale?: "en" | "pt";
}, {}>;
