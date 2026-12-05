/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ reason: NonNullable<unknown> }} Entry_Rejectionreason1Inputs */

const en_entry_rejectionreason1 = /** @type {(inputs: Entry_Rejectionreason1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reason: ${i?.reason}`)
};

const pt_entry_rejectionreason1 = /** @type {(inputs: Entry_Rejectionreason1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Motivo: ${i?.reason}`)
};

/**
* | output |
* | --- |
* | "Reason: {reason}" |
*
* @param {Entry_Rejectionreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_rejectionreason1 = /** @type {((inputs: Entry_Rejectionreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Rejectionreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_rejectionreason1(inputs)
	return en_entry_rejectionreason1(inputs)
});
export { entry_rejectionreason1 as "entry.rejectionReason" }