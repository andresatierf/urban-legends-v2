/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} List_Allshown1Inputs */

const en_list_allshown1 = /** @type {(inputs: List_Allshown1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`All ${i?.count} shown`)
};

const pt_list_allshown1 = /** @type {(inputs: List_Allshown1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Todos os ${i?.count} mostrados`)
};

/**
* | output |
* | --- |
* | "All {count} shown" |
*
* @param {List_Allshown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const list_allshown1 = /** @type {((inputs: List_Allshown1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<List_Allshown1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_list_allshown1(inputs)
	return en_list_allshown1(inputs)
});
export { list_allshown1 as "list.allShown" }