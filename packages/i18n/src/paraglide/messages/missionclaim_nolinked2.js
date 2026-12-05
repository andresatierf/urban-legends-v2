/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Nolinked2Inputs */

const en_missionclaim_nolinked2 = /** @type {(inputs: Missionclaim_Nolinked2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No entries linked.`)
};

const pt_missionclaim_nolinked2 = /** @type {(inputs: Missionclaim_Nolinked2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhum registo associado.`)
};

/**
* | output |
* | --- |
* | "No entries linked." |
*
* @param {Missionclaim_Nolinked2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_nolinked2 = /** @type {((inputs?: Missionclaim_Nolinked2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Nolinked2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_nolinked2(inputs)
	return en_missionclaim_nolinked2(inputs)
});
export { missionclaim_nolinked2 as "missionClaim.noLinked" }