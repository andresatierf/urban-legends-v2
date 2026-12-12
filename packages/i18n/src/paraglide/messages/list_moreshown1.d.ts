export { list_moreshown1 as "list.moreShown" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type List_Moreshown1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} more shown" |
*
* @param {List_Moreshown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const list_moreshown1: ((inputs: List_Moreshown1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<List_Moreshown1Inputs, {
    locale?: "en" | "pt";
}, {}>;
