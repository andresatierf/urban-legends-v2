export { lifecycle_pendingentries1 as "lifecycle.pendingEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Pendingentries1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending entry" |
* | "other" | "{count} pending entries" |
*
* @param {Lifecycle_Pendingentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_pendingentries1: ((inputs: Lifecycle_Pendingentries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Pendingentries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
