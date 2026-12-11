export { shell_tabposition1 as "shell.tabPosition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Tabposition1Inputs = {
    label: NonNullable<unknown>;
    position: NonNullable<unknown>;
    count: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{label}, tab, {position} of {count}" |
*
* @param {Shell_Tabposition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_tabposition1: ((inputs: Shell_Tabposition1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Tabposition1Inputs, {
    locale?: "en" | "pt";
}, {}>;
