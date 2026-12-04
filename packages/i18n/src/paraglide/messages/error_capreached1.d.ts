export { error_capreached1 as "error.capReached" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Capreached1Inputs = {};
/**
* | output |
* | --- |
* | "That would go over one of this competition's limits on entries." |
*
* @param {Error_Capreached1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_capreached1: ((inputs?: Error_Capreached1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Capreached1Inputs, {
    locale?: "en" | "pt";
}, {}>;
