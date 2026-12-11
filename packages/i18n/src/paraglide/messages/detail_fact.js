/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ label: NonNullable<unknown>, value: NonNullable<unknown> }} Detail_FactInputs */

const en_detail_fact = /** @type {(inputs: Detail_FactInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.label}, ${i?.value}`)
};

const pt_detail_fact = /** @type {(inputs: Detail_FactInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.label}, ${i?.value}`)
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
const detail_fact = /** @type {((inputs: Detail_FactInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Detail_FactInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_detail_fact(inputs)
	return en_detail_fact(inputs)
});
export { detail_fact as "detail.fact" }