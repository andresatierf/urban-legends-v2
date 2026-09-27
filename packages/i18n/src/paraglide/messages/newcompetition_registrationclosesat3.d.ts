export { newcompetition_registrationclosesat3 as "newCompetition.registrationClosesAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Newcompetition_Registrationclosesat3Inputs = {};
/**
* | output |
* | --- |
* | "Registration closes" |
*
* @param {Newcompetition_Registrationclosesat3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const newcompetition_registrationclosesat3: ((inputs?: Newcompetition_Registrationclosesat3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Newcompetition_Registrationclosesat3Inputs, {
    locale?: "en" | "pt";
}, {}>;
