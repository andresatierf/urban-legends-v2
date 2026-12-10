export { list_allshown1 as "list.allShown" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type List_Allshown1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "All {count} shown" |
*
* @param {List_Allshown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const list_allshown1: ((inputs: List_Allshown1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<List_Allshown1Inputs, {
    locale?: "en" | "pt";
}, {}>;
