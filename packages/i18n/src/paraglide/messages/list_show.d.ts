export { list_show as "list.show" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type List_ShowInputs = {};
/**
* | output |
* | --- |
* | "Show" |
*
* @param {List_ShowInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const list_show: ((inputs?: List_ShowInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<List_ShowInputs, {
    locale?: "en" | "pt";
}, {}>;
