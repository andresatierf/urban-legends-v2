export { newcompetition_blank1 as "newCompetition.blank" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Blank1Inputs = {};
/**
* | output |
* | --- |
* | "Blank" |
*
* @param {Newcompetition_Blank1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_blank1: ((inputs?: Newcompetition_Blank1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Blank1Inputs, {
    locale?: "en" | "pt";
}, {}>;
