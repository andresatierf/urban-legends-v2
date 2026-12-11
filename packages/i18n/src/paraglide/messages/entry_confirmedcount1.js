/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ fulfilled: NonNullable<unknown>, total: NonNullable<unknown> }} Entry_Confirmedcount1Inputs */

const en_entry_confirmedcount1 = /** @type {(inputs: Entry_Confirmedcount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.fulfilled} of ${i?.total} confirmed`)
};

const pt_entry_confirmedcount1 = /** @type {(inputs: Entry_Confirmedcount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.fulfilled} de ${i?.total} confirmadas`)
};

/**
* | output |
* | --- |
* | "{fulfilled} of {total} confirmed" |
*
* @param {Entry_Confirmedcount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_confirmedcount1 = /** @type {((inputs: Entry_Confirmedcount1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Confirmedcount1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_confirmedcount1(inputs)
	return en_entry_confirmedcount1(inputs)
});
export { entry_confirmedcount1 as "entry.confirmedCount" }