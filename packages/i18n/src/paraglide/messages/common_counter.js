/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, limit: NonNullable<unknown> }} Common_CounterInputs */

const en_common_counter = /** @type {(inputs: Common_CounterInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} of ${i?.limit}`)
};

const pt_common_counter = /** @type {(inputs: Common_CounterInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} de ${i?.limit}`)
};

/**
* | output |
* | --- |
* | "{count} of {limit}" |
*
* @param {Common_CounterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const common_counter = /** @type {((inputs: Common_CounterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Common_CounterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_common_counter(inputs)
	return en_common_counter(inputs)
});
export { common_counter as "common.counter" }