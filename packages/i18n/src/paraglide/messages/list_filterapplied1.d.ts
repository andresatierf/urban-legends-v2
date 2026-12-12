export { list_filterapplied1 as "list.filterApplied" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type List_Filterapplied1Inputs = {
    value: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Showing {value}" |
*
* @param {List_Filterapplied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const list_filterapplied1: ((inputs: List_Filterapplied1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<List_Filterapplied1Inputs, {
    locale?: "en" | "pt";
}, {}>;
