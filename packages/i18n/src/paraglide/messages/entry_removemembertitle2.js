/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Entry_Removemembertitle2Inputs */

const en_entry_removemembertitle2 = /** @type {(inputs: Entry_Removemembertitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove ${i?.name} from this entry?`)
};

const pt_entry_removemembertitle2 = /** @type {(inputs: Entry_Removemembertitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remover ${i?.name} deste registo?`)
};

/**
* | output |
* | --- |
* | "Remove {name} from this entry?" |
*
* @param {Entry_Removemembertitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_removemembertitle2 = /** @type {((inputs: Entry_Removemembertitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Removemembertitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_removemembertitle2(inputs)
	return en_entry_removemembertitle2(inputs)
});
export { entry_removemembertitle2 as "entry.removeMemberTitle" }