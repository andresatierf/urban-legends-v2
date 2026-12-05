/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Deletebody1Inputs */

const en_entries_deletebody1 = /** @type {(inputs: Entries_Deletebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The entry and all of its evidence are deleted. This can't be undone.`)
};

const pt_entries_deletebody1 = /** @type {(inputs: Entries_Deletebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O registo e todas as suas provas são apagados. Não é possível desfazer.`)
};

/**
* | output |
* | --- |
* | "The entry and all of its evidence are deleted. This can't be undone." |
*
* @param {Entries_Deletebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_deletebody1 = /** @type {((inputs?: Entries_Deletebody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Deletebody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_deletebody1(inputs)
	return en_entries_deletebody1(inputs)
});
export { entries_deletebody1 as "entries.deleteBody" }