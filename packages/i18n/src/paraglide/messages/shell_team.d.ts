export { shell_team as "shell.team" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_TeamInputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Shell_TeamInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_team: ((inputs?: Shell_TeamInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_TeamInputs, {
    locale?: "en" | "pt";
}, {}>;
