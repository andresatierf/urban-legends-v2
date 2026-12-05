/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ reason: NonNullable<unknown> }} Entries_Rejectionreason1Inputs */

const en_entries_rejectionreason1 = /** @type {(inputs: Entries_Rejectionreason1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Rejected: ${i?.reason}`)
};

const pt_entries_rejectionreason1 = /** @type {(inputs: Entries_Rejectionreason1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Rejeitado: ${i?.reason}`)
};

/**
* | output |
* | --- |
* | "Rejected: {reason}" |
*
* @param {Entries_Rejectionreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_rejectionreason1 = /** @type {((inputs: Entries_Rejectionreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Rejectionreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_rejectionreason1(inputs)
	return en_entries_rejectionreason1(inputs)
});
export { entries_rejectionreason1 as "entries.rejectionReason" }