export { error_invaliddates1 as "error.invalidDates" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invaliddates1Inputs = {};
/**
* | output |
* | --- |
* | "Check the dates: each phase has to end after it starts." |
*
* @param {Error_Invaliddates1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invaliddates1: ((inputs?: Error_Invaliddates1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invaliddates1Inputs, {
    locale?: "en" | "pt";
}, {}>;
