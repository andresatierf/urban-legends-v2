/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ index: NonNullable<unknown> }} Ledger_Deleteduser1Inputs */

const en_ledger_deleteduser1 = /** @type {(inputs: Ledger_Deleteduser1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Deleted user ${i?.index}`)
};

const pt_ledger_deleteduser1 = /** @type {(inputs: Ledger_Deleteduser1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Utilizador eliminado ${i?.index}`)
};

/**
* | output |
* | --- |
* | "Deleted user {index}" |
*
* @param {Ledger_Deleteduser1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const ledger_deleteduser1 = /** @type {((inputs: Ledger_Deleteduser1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ledger_Deleteduser1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_ledger_deleteduser1(inputs)
	return en_ledger_deleteduser1(inputs)
});
export { ledger_deleteduser1 as "ledger.deletedUser" }