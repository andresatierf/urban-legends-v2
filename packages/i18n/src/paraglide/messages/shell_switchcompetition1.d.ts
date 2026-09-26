export { shell_switchcompetition1 as "shell.switchCompetition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Switchcompetition1Inputs = {};
/**
* | output |
* | --- |
* | "Switch competition" |
*
* @param {Shell_Switchcompetition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_switchcompetition1: ((inputs?: Shell_Switchcompetition1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Switchcompetition1Inputs, {
    locale?: "en" | "pt";
}, {}>;
