/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Membersadded1Inputs */

const en_entries_membersadded1 = /** @type {(inputs: Entries_Membersadded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Members added. They're asked to fulfil.`)
};

const pt_entries_membersadded1 = /** @type {(inputs: Entries_Membersadded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Membros adicionados. Foi-lhes pedido que cumpram a sua parte.`)
};

/**
* | output |
* | --- |
* | "Members added. They're asked to fulfil." |
*
* @param {Entries_Membersadded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_membersadded1 = /** @type {((inputs?: Entries_Membersadded1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Membersadded1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_membersadded1(inputs)
	return en_entries_membersadded1(inputs)
});
export { entries_membersadded1 as "entries.membersAdded" }