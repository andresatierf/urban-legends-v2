export { newcompetition_startsat2 as "newCompetition.startsAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Startsat2Inputs = {};
/**
* | output |
* | --- |
* | "Scoring starts" |
*
* @param {Newcompetition_Startsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_startsat2: ((inputs?: Newcompetition_Startsat2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Startsat2Inputs, {
    locale?: "en" | "pt";
}, {}>;
