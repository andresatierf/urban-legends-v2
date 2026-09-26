export { newcompetition_name1 as "newCompetition.name" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Name1Inputs = {};
/**
* | output |
* | --- |
* | "Name" |
*
* @param {Newcompetition_Name1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_name1: ((inputs?: Newcompetition_Name1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Name1Inputs, {
    locale?: "en" | "pt";
}, {}>;
