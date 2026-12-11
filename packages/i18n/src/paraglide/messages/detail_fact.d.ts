export { detail_fact as "detail.fact" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_FactInputs = {
    label: NonNullable<unknown>;
    value: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{label}, {value}" |
*
* @param {Detail_FactInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_fact: ((inputs: Detail_FactInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_FactInputs, {
    locale?: "en" | "pt";
}, {}>;
