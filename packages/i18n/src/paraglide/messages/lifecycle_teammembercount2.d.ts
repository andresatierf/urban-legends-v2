export { lifecycle_teammembercount2 as "lifecycle.teamMemberCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Teammembercount2Inputs = {
    count: NonNullable<unknown>;
    name: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{name} ({count} member)" |
* | "other" | "{name} ({count} members)" |
*
* @param {Lifecycle_Teammembercount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_teammembercount2: ((inputs: Lifecycle_Teammembercount2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Teammembercount2Inputs, {
    locale?: "en" | "pt";
}, {}>;
