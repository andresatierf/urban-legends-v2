/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, total: NonNullable<unknown> }} Entry_Fulfilledcount1Inputs */

const en_entry_fulfilledcount1 = /** @type {(inputs: Entry_Fulfilledcount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} of ${i?.total} confirmed`)
};

const pt_entry_fulfilledcount1 = /** @type {(inputs: Entry_Fulfilledcount1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} de ${i?.total} confirmaram`)
};

/**
* | output |
* | --- |
* | "{count} of {total} confirmed" |
*
* @param {Entry_Fulfilledcount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_fulfilledcount1 = /** @type {((inputs: Entry_Fulfilledcount1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Fulfilledcount1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_fulfilledcount1(inputs)
	return en_entry_fulfilledcount1(inputs)
});
export { entry_fulfilledcount1 as "entry.fulfilledCount" }