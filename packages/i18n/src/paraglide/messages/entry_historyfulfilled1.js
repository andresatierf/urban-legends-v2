/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Entry_Historyfulfilled1Inputs */

const en_entry_historyfulfilled1 = /** @type {(inputs: Entry_Historyfulfilled1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} fulfilled their part`)
};

const pt_entry_historyfulfilled1 = /** @type {(inputs: Entry_Historyfulfilled1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} completou a sua parte`)
};

/**
* | output |
* | --- |
* | "{name} fulfilled their part" |
*
* @param {Entry_Historyfulfilled1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_historyfulfilled1 = /** @type {((inputs: Entry_Historyfulfilled1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Historyfulfilled1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_historyfulfilled1(inputs)
	return en_entry_historyfulfilled1(inputs)
});
export { entry_historyfulfilled1 as "entry.historyFulfilled" }