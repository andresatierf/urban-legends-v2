export { newcompetition_blankdescription2 as "newCompetition.blankDescription" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Blankdescription2Inputs = {};
/**
* | output |
* | --- |
* | "One tier, a two-person group rule, manual review and no caps. You set up the rest in Configuration." |
*
* @param {Newcompetition_Blankdescription2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_blankdescription2: ((inputs?: Newcompetition_Blankdescription2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Blankdescription2Inputs, {
    locale?: "en" | "pt";
}, {}>;
