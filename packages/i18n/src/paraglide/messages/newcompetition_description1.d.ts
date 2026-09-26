export { newcompetition_description1 as "newCompetition.description" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Description1Inputs = {};
/**
* | output |
* | --- |
* | "Description" |
*
* @param {Newcompetition_Description1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_description1: ((inputs?: Newcompetition_Description1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Description1Inputs, {
    locale?: "en" | "pt";
}, {}>;
