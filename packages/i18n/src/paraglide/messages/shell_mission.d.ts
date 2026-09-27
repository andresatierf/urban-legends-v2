export { shell_mission as "shell.mission" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_MissionInputs = {};
/**
* | output |
* | --- |
* | "Mission" |
*
* @param {Shell_MissionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_mission: ((inputs?: Shell_MissionInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_MissionInputs, {
    locale?: "en" | "pt";
}, {}>;
