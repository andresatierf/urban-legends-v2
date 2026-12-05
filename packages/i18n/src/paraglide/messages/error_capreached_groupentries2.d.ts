export { error_capreached_groupentries2 as "error.capReached.groupEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Capreached_Groupentries2Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "group entry" |
* | "other" | "group entries" |
*
* @param {Error_Capreached_Groupentries2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_capreached_groupentries2: ((inputs: Error_Capreached_Groupentries2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Capreached_Groupentries2Inputs, {
    locale?: "en" | "pt";
}, {}>;
