export { shell_fulfilparticipation1 as "shell.fulfilParticipation" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Fulfilparticipation1Inputs = {};
/**
* | output |
* | --- |
* | "Fulfil participation" |
*
* @param {Shell_Fulfilparticipation1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_fulfilparticipation1: ((inputs?: Shell_Fulfilparticipation1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Fulfilparticipation1Inputs, {
    locale?: "en" | "pt";
}, {}>;
