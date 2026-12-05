/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Blocked_Competitionended1Inputs */

const en_missions_blocked_competitionended1 = /** @type {(inputs: Missions_Blocked_Competitionended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The competition has ended.`)
};

const pt_missions_blocked_competitionended1 = /** @type {(inputs: Missions_Blocked_Competitionended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A competição terminou.`)
};

/**
* | output |
* | --- |
* | "The competition has ended." |
*
* @param {Missions_Blocked_Competitionended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_blocked_competitionended1 = /** @type {((inputs?: Missions_Blocked_Competitionended1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Blocked_Competitionended1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_blocked_competitionended1(inputs)
	return en_missions_blocked_competitionended1(inputs)
});
export { missions_blocked_competitionended1 as "missions.blocked.competitionEnded" }