/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ value: NonNullable<unknown> }} List_Filterapplied1Inputs */

const en_list_filterapplied1 = /** @type {(inputs: List_Filterapplied1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Showing ${i?.value}`)
};

const pt_list_filterapplied1 = /** @type {(inputs: List_Filterapplied1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A mostrar: ${i?.value}`)
};

/**
* | output |
* | --- |
* | "Showing {value}" |
*
* @param {List_Filterapplied1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const list_filterapplied1 = /** @type {((inputs: List_Filterapplied1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<List_Filterapplied1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_list_filterapplied1(inputs)
	return en_list_filterapplied1(inputs)
});
export { list_filterapplied1 as "list.filterApplied" }