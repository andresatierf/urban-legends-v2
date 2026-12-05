/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Nolinkable2Inputs */

const en_missionclaim_nolinkable2 = /** @type {(inputs: Missionclaim_Nolinkable2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team has no entries to link.`)
};

const pt_missionclaim_nolinkable2 = /** @type {(inputs: Missionclaim_Nolinkable2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa não tem registos para associar.`)
};

/**
* | output |
* | --- |
* | "Your team has no entries to link." |
*
* @param {Missionclaim_Nolinkable2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_nolinkable2 = /** @type {((inputs?: Missionclaim_Nolinkable2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Nolinkable2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_nolinkable2(inputs)
	return en_missionclaim_nolinkable2(inputs)
});
export { missionclaim_nolinkable2 as "missionClaim.noLinkable" }