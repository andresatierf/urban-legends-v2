export { shell_switchercurrent1 as "shell.switcherCurrent" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Switchercurrent1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Switch competition, current: {name}" |
*
* @param {Shell_Switchercurrent1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_switchercurrent1: ((inputs: Shell_Switchercurrent1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Switchercurrent1Inputs, {
    locale?: "en" | "pt";
}, {}>;
