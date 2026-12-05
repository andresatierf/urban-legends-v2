/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Entries_Removemembertitle2Inputs */

const en_entries_removemembertitle2 = /** @type {(inputs: Entries_Removemembertitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove ${i?.name} from this entry?`)
};

const pt_entries_removemembertitle2 = /** @type {(inputs: Entries_Removemembertitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remover ${i?.name} deste registo?`)
};

/**
* | output |
* | --- |
* | "Remove {name} from this entry?" |
*
* @param {Entries_Removemembertitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_removemembertitle2 = /** @type {((inputs: Entries_Removemembertitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Removemembertitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_removemembertitle2(inputs)
	return en_entries_removemembertitle2(inputs)
});
export { entries_removemembertitle2 as "entries.removeMemberTitle" }