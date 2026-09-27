export { error_captainmusttransfer2 as "error.captainMustTransfer" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Captainmusttransfer2Inputs = {};
/**
* | output |
* | --- |
* | "Hand the captaincy to another member first." |
*
* @param {Error_Captainmusttransfer2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_captainmusttransfer2: ((inputs?: Error_Captainmusttransfer2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Captainmusttransfer2Inputs, {
    locale?: "en" | "pt";
}, {}>;
