export { newcompetition_namerequired2 as "newCompetition.nameRequired" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Namerequired2Inputs = {};
/**
* | output |
* | --- |
* | "Give the competition a name." |
*
* @param {Newcompetition_Namerequired2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_namerequired2: ((inputs?: Newcompetition_Namerequired2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Namerequired2Inputs, {
    locale?: "en" | "pt";
}, {}>;
