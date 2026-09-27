export { shell_missionclaim1 as "shell.missionClaim" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Missionclaim1Inputs = {};
/**
* | output |
* | --- |
* | "Mission claim" |
*
* @param {Shell_Missionclaim1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_missionclaim1: ((inputs?: Shell_Missionclaim1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Missionclaim1Inputs, {
    locale?: "en" | "pt";
}, {}>;
