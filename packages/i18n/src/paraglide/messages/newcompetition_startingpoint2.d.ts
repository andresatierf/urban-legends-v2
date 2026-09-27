export { newcompetition_startingpoint2 as "newCompetition.startingPoint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Startingpoint2Inputs = {};
/**
* | output |
* | --- |
* | "Start from" |
*
* @param {Newcompetition_Startingpoint2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_startingpoint2: ((inputs?: Newcompetition_Startingpoint2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Startingpoint2Inputs, {
    locale?: "en" | "pt";
}, {}>;
