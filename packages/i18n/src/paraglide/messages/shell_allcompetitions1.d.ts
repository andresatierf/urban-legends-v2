export { shell_allcompetitions1 as "shell.allCompetitions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Allcompetitions1Inputs = {};
/**
* | output |
* | --- |
* | "All competitions" |
*
* @param {Shell_Allcompetitions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_allcompetitions1: ((inputs?: Shell_Allcompetitions1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Allcompetitions1Inputs, {
    locale?: "en" | "pt";
}, {}>;
