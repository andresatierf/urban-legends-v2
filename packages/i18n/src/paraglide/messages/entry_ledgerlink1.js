/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Entry_Ledgerlink1Inputs */

const en_entry_ledgerlink1 = /** @type {(inputs: Entry_Ledgerlink1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`See it in ${i?.team}'s points history`)
};

const pt_entry_ledgerlink1 = /** @type {(inputs: Entry_Ledgerlink1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Ver no histórico de pontos de ${i?.team}`)
};

/**
* | output |
* | --- |
* | "See it in {team}'s points history" |
*
* @param {Entry_Ledgerlink1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_ledgerlink1 = /** @type {((inputs: Entry_Ledgerlink1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Ledgerlink1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_ledgerlink1(inputs)
	return en_entry_ledgerlink1(inputs)
});
export { entry_ledgerlink1 as "entry.ledgerLink" }