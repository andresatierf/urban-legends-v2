export { newcompetition_create1 as "newCompetition.create" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Create1Inputs = {};
/**
* | output |
* | --- |
* | "Create competition" |
*
* @param {Newcompetition_Create1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_create1: ((inputs?: Newcompetition_Create1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Create1Inputs, {
    locale?: "en" | "pt";
}, {}>;
