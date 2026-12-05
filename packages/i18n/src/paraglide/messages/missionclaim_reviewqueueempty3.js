/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Reviewqueueempty3Inputs */

const en_missionclaim_reviewqueueempty3 = /** @type {(inputs: Missionclaim_Reviewqueueempty3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending claims from the teams you review show up here, oldest first.`)
};

const pt_missionclaim_reviewqueueempty3 = /** @type {(inputs: Missionclaim_Reviewqueueempty3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os pedidos pendentes das equipas que revês aparecem aqui, os mais antigos primeiro.`)
};

/**
* | output |
* | --- |
* | "Pending claims from the teams you review show up here, oldest first." |
*
* @param {Missionclaim_Reviewqueueempty3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_reviewqueueempty3 = /** @type {((inputs?: Missionclaim_Reviewqueueempty3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Reviewqueueempty3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_reviewqueueempty3(inputs)
	return en_missionclaim_reviewqueueempty3(inputs)
});
export { missionclaim_reviewqueueempty3 as "missionClaim.reviewQueueEmpty" }