export { newcompetition_endsat2 as "newCompetition.endsAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Endsat2Inputs = {};
/**
* | output |
* | --- |
* | "Scoring ends" |
*
* @param {Newcompetition_Endsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_endsat2: ((inputs?: Newcompetition_Endsat2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Endsat2Inputs, {
    locale?: "en" | "pt";
}, {}>;
