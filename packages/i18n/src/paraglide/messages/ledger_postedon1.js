/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Ledger_Postedon1Inputs */

const en_ledger_postedon1 = /** @type {(inputs: Ledger_Postedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Posted ${i?.date}`)
};

const pt_ledger_postedon1 = /** @type {(inputs: Ledger_Postedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Lançado a ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Posted {date}" |
*
* @param {Ledger_Postedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_postedon1 = /** @type {((inputs: Ledger_Postedon1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Postedon1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_postedon1(inputs)
	return en_ledger_postedon1(inputs)
});
export { ledger_postedon1 as "ledger.postedOn" }