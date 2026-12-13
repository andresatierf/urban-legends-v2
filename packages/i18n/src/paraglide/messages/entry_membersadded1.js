/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Membersadded1Inputs */

const en_entry_membersadded1 = /** @type {(inputs: Entry_Membersadded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Members added. They're asked to confirm their part.`)
};

const pt_entry_membersadded1 = /** @type {(inputs: Entry_Membersadded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Membros adicionados. Foi-lhes pedido que confirmem a sua parte.`)
};

/**
* | output |
* | --- |
* | "Members added. They're asked to confirm their part." |
*
* @param {Entry_Membersadded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_membersadded1 = /** @type {((inputs?: Entry_Membersadded1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Membersadded1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_membersadded1(inputs)
	return en_entry_membersadded1(inputs)
});
export { entry_membersadded1 as "entry.membersAdded" }