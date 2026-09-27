export { newcompetition_registrationopensat3 as "newCompetition.registrationOpensAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Registrationopensat3Inputs = {};
/**
* | output |
* | --- |
* | "Registration opens" |
*
* @param {Newcompetition_Registrationopensat3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_registrationopensat3: ((inputs?: Newcompetition_Registrationopensat3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Registrationopensat3Inputs, {
    locale?: "en" | "pt";
}, {}>;
