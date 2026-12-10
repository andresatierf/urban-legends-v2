/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} List_Moreshown1Inputs */

const en_list_moreshown1 = /** @type {(inputs: List_Moreshown1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} more shown`)
};

const pt_list_moreshown1 = /** @type {(inputs: List_Moreshown1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Mais ${i?.count} mostrados`)
};

/**
* | output |
* | --- |
* | "{count} more shown" |
*
* @param {List_Moreshown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const list_moreshown1 = /** @type {((inputs: List_Moreshown1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<List_Moreshown1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_list_moreshown1(inputs)
	return en_list_moreshown1(inputs)
});
export { list_moreshown1 as "list.moreShown" }