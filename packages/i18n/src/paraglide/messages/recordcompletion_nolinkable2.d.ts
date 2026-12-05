export { recordcompletion_nolinkable2 as "recordCompletion.noLinkable" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Nolinkable2Inputs = {};
/**
* | output |
* | --- |
* | "This team has no entries to link." |
*
* @param {Recordcompletion_Nolinkable2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_nolinkable2: ((inputs?: Recordcompletion_Nolinkable2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Nolinkable2Inputs, {
    locale?: "en" | "pt";
}, {}>;
