export { newcompetition_section_start1 as "newCompetition.section.start" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Section_Start1Inputs = {};
/**
* | output |
* | --- |
* | "Start" |
*
* @param {Newcompetition_Section_Start1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_section_start1: ((inputs?: Newcompetition_Section_Start1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Section_Start1Inputs, {
    locale?: "en" | "pt";
}, {}>;
