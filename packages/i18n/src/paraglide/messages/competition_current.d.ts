export { competition_current as "competition.current" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_CurrentInputs = {};
/**
* | output |
* | --- |
* | "Current" |
*
* @param {Competition_CurrentInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_current: ((inputs?: Competition_CurrentInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_CurrentInputs, {
    locale?: "en" | "pt";
}, {}>;
